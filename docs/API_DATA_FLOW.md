# API + Data Flow Document
## Pakka — Consistency Tracker App — v1

---

## 1. Overview

This document maps every meaningful user action in the app to its data operation. For each action it defines: which Supabase table is read or written, the payload shape, offline behaviour, and any notification triggers.

Any AI coding agent must refer to this document before writing any Supabase query, data fetch, or write operation. Do not invent data flows — if an action is not mapped here, check the PRD and Schema docs and add it before implementing.

---

## 2. Conventions

- All reads use Supabase REST API via the JS client
- All writes check NetInfo connection state first — offline writes go to AsyncStorage queue
- Authenticated user ID is always available as `clerk.user.id` — mapped to `users.id` in Supabase
- Timestamps are always ISO 8601 UTC strings
- Week start date is always calculated as the most recent Monday relative to the current date

---

## 3. Helper Functions (used across all actions)

```javascript
// Get current week start date (always Monday)
function getWeekStartDate(date = new Date()) {
  const day = date.getDay()
  const diff = date.getDate() - day + (day === 0 ? -6 : 1)
  const monday = new Date(date.setDate(diff))
  return monday.toISOString().slice(0, 10) // YYYY-MM-DD
}

// Get or create week record for current user
async function getOrCreateWeek(userId, weekStartDate) {
  const weekEndDate = new Date(weekStartDate)
  weekEndDate.setDate(weekEndDate.getDate() + 6)

  const { data, error } = await supabase
    .from('weeks')
    .upsert({
      user_id: userId,
      week_start_date: weekStartDate,
      week_end_date: weekEndDate.toISOString().slice(0, 10)
    }, { onConflict: 'user_id, week_start_date' })
    .select()
    .single()

  return data
}

// Check connection and queue if offline
async function writeWithOfflineSupport(table, operation, payload) {
  const netInfo = await NetInfo.fetch()
  if (netInfo.isConnected) {
    return await supabase.from(table)[operation](payload)
  } else {
    await queueOfflineWrite({ table, operation, payload })
    return { queued: true }
  }
}
```

---

## 4. Auth Actions

---

### 4.1 Sign Up
**Trigger:** User submits sign up form
**Handled by:** Clerk
**Supabase write after Clerk success:**
```javascript
// Insert user record in Supabase
table: users
operation: insert
payload: {
  id: clerk.user.id,
  display_name: "",          // set in onboarding
  roles: ["tracker"],        // default, updated in role selection
  active_role: "tracker",
  push_token: null,          // set after notification permission
  notification_morning_time: "07:00",
  notification_evening_time: "21:30",
  weight_unit: "kg",
  week_start_day: "monday"
}
```
**Navigates to:** Role Selection screen

---

### 4.2 Log In
**Trigger:** User submits log in form
**Handled by:** Clerk
**Supabase read after Clerk success:**
```javascript
table: users
operation: select
filter: id = clerk.user.id
```
**Result:** Load user record, check `active_role`, mount correct nav

---

### 4.3 Log Out
**Trigger:** User taps Log Out (in Profile or Settings)
**Handled by:** Clerk
**Local action:** Clear AsyncStorage offline queue on logout
**Navigates to:** Welcome screen

---

### 4.4 Role Switch (Tracker ↔ Coach)
**Trigger:** User taps role toggle in side menu
**Supabase write:**
```javascript
table: users
operation: update
filter: id = clerk.user.id
payload: {
  active_role: "coach" | "tracker"  // whichever is being switched to
}
```
**Local action:** Update Clerk `publicMetadata.activeRole`
**UI action:** Trigger Moti cross-fade, unmount current nav, mount new nav
**Offline behaviour:** Queue the write — role switch still happens locally, syncs on reconnect

---

## 5. Onboarding Actions

---

### 5.1 Save Display Name + Notification Times
**Trigger:** User completes tracker onboarding setup
**Supabase write:**
```javascript
table: users
operation: update
filter: id = clerk.user.id
payload: {
  display_name: string,
  roles: ["tracker"] | ["coach"] | ["tracker", "coach"],
  notification_morning_time: "HH:MM",
  notification_evening_time: "HH:MM"
}
```

---

### 5.2 Seed Default Habits
**Trigger:** Immediately after display name is saved — first time only
**Supabase read:**
```javascript
table: habit_defaults
operation: select all
```
**Supabase write:**
```javascript
table: habits
operation: insert (bulk — 8 rows)
payload per row: {
  user_id: clerk.user.id,
  name: habit_defaults.name,
  label: habit_defaults.label,
  icon: habit_defaults.icon,
  input_type: habit_defaults.input_type,
  time_tag: habit_defaults.time_tag,
  goal_threshold: habit_defaults.goal_threshold,
  goal_unit: habit_defaults.goal_unit,
  secondary_type: habit_defaults.secondary_type,
  secondary_options: habit_defaults.secondary_options,
  display_order: habit_defaults.display_order,
  is_active: true,
  seeded_from: habit_defaults.id
}
```
**Note:** Only runs once. Check for existing habits before seeding to avoid duplicates.

---

### 5.3 Coach Enters Link Code
**Trigger:** Coach submits 6-digit code in onboarding or Settings
**Supabase read (via Edge Function — not direct table access):**
```javascript
// Edge Function: validate-link-code
input: { code: string, coach_id: string }
checks:
  - code exists in link_codes table
  - code is not expired (expires_at > now())
  - code is not already used (is_used = false)
returns: { valid: boolean, tracker_id: string | null }
```
**On valid code — Supabase writes:**
```javascript
// 1. Create the link
table: coach_tracker_links
operation: insert
payload: {
  coach_id: clerk.user.id,
  tracker_id: tracker_id_from_code,
  status: "active"
}

// 2. Mark code as used
table: link_codes
operation: update
filter: code = entered_code
payload: { is_used: true }
```

---

### 5.4 Generate Link Code (Tracker)
**Trigger:** Tracker taps "Generate Code" in Settings → Coach Link
**Supabase write:**
```javascript
table: link_codes
operation: insert
payload: {
  tracker_id: clerk.user.id,
  code: generateSixDigitCode(),  // random alphanumeric
  expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  is_used: false
}
```
**Returns:** 6-digit code displayed to user

---

## 6. Today Screen Actions

---

### 6.1 Load Today's Habits
**Trigger:** Today screen mounts or date changes
**Supabase reads:**
```javascript
// 1. Load user's active habits
table: habits
operation: select
filter: user_id = clerk.user.id AND is_active = true
order: display_order ASC

// 2. Load today's habit logs
table: habit_logs
operation: select
filter: user_id = clerk.user.id AND log_date = today

// 3. Load today's daily note + cheat meal count
table: daily_notes
operation: select
filter: user_id = clerk.user.id AND note_date = today

// 4. Load coach note for current week (if exists)
table: coach_notes
operation: select
filter: tracker_id = clerk.user.id AND week_id = current_week_id
```
**Note:** Coach note is the same record shown in Chat → Coach tab. One record, two UI surfaces.

---

### 6.2 Log a Habit Value
**Trigger:** User taps or enters a value for a habit on Today screen
**Pre-action:** Get or create week record (`getOrCreateWeek`)
**Auto-calculate status before write:**
```javascript
function calculateStatus(inputType, primaryValue, goalThreshold) {
  if (inputType === 'boolean') {
    return primaryValue === true ? 'met' : 'missed'
  }
  if (inputType === 'fraction') {
    if (primaryValue === 1) return 'met'
    if (primaryValue === 0.5) return 'partial'
    return 'missed'
  }
  if (inputType === 'numeric') {
    const pct = (primaryValue / goalThreshold) * 100
    if (pct >= 100) return 'met'
    if (pct >= 76) return 'met'       // colour: #A8C8A0
    if (pct >= 51) return 'partial'   // colour: #E8D490
    if (pct >= 26) return 'partial'   // colour: #EAB48A
    return 'missed'                   // colour: #E89AAA
  }
  if (inputType === 'boolean_with_secondary') {
    return primaryValue === true ? 'met' : 'missed'
  }
}
```
**Supabase write:**
```javascript
table: habit_logs
operation: upsert
conflict: (user_id, habit_id, log_date)
payload: {
  user_id: clerk.user.id,
  habit_id: habit.id,
  week_id: current_week_id,
  log_date: today,
  primary_value: string,         // cast to string regardless of input type
  secondary_value: string | null,
  status: calculateStatus(...),
  status_auto_calc: calculateStatus(...),
  status_is_overridden: false
}
```
**Offline behaviour:** Queue write, update UI optimistically

---

### 6.3 Override Status Colour
**Trigger:** User taps status colour dot and selects a different colour
**Supabase write:**
```javascript
table: habit_logs
operation: update
filter: user_id = clerk.user.id AND habit_id = habit.id AND log_date = today
payload: {
  status: "met" | "partial" | "missed",  // manually selected
  status_is_overridden: true
}
```
**Offline behaviour:** Queue write, update UI optimistically

---

### 6.4 Update Cheat Meal Count
**Trigger:** User taps + or - on cheat meal counter
**Pre-action:** Get or create daily_notes record for today
**Supabase write:**
```javascript
table: daily_notes
operation: upsert
conflict: (user_id, note_date)
payload: {
  user_id: clerk.user.id,
  week_id: current_week_id,
  note_date: today,
  cheat_meal_count: new_count  // increment or decrement from current value
}
```
**Offline behaviour:** Queue write, update UI optimistically

---

### 6.5 Write Daily Note
**Trigger:** User types in the daily notes field (debounced — saves 1 second after last keystroke)
**Supabase write:**
```javascript
table: daily_notes
operation: upsert
conflict: (user_id, note_date)
payload: {
  user_id: clerk.user.id,
  week_id: current_week_id,
  note_date: today,
  note_text: string
}
```
**Offline behaviour:** Queue write

---

## 7. Week Screen Actions

---

### 7.1 Load Week Grid
**Trigger:** Week screen mounts or week changes via navigation arrows
**Supabase reads:**
```javascript
// 1. Load habits
table: habits
operation: select
filter: user_id = clerk.user.id AND is_active = true
order: display_order ASC

// 2. Load all habit logs for the week
table: habit_logs
operation: select
filter: user_id = clerk.user.id
  AND log_date >= week_start_date
  AND log_date <= week_end_date
```

---

### 7.2 Edit a Cell on Week Grid
**Trigger:** User taps a cell in expanded view or via card pop-up
**Same flow as 6.2 Log a Habit Value** — same upsert, different `log_date`

---

### 7.3 Load Day Detail Card
**Trigger:** User taps a column header on Week screen
**Supabase reads:**
```javascript
// 1. Habit logs for that day (already loaded in 7.1 — filter in memory)
// 2. Daily note for that day
table: daily_notes
operation: select
filter: user_id = clerk.user.id AND note_date = selected_date
```
**Note:** No new network call if week data is already loaded — filter in memory

---

## 8. Insights Screen Actions

---

### 8.1 Load Pulse — Week Comparison
**Trigger:** Pulse tab mounts or period selector changes to Week
**Supabase reads:**
```javascript
// Current week
table: habit_logs + weeks + daily_notes
filter: user_id = clerk.user.id AND week_id = current_week_id

// Previous week
table: habit_logs + weeks + daily_notes
filter: user_id = clerk.user.id AND week_id = previous_week_id
```
**Calculated in app:**
- Movement days: count of days where Move or Extra habit = met
- Trainer sessions: count of days where Train = met
- Kriya days: count of days where Kriya = met
- Cheat meals: sum of `daily_notes.cheat_meal_count` for the week
- Weight change: `weeks.weight_end - weeks.weight_start`
- Habit consistency %: per habit, count of met / 7 × 100

---

### 8.2 Save Wins + Adjustments
**Trigger:** User edits wins or adjustments text fields on Pulse tab (debounced)
**Supabase write:**
```javascript
table: weeks
operation: update
filter: id = current_week_id AND user_id = clerk.user.id
payload: {
  wins_text: string,
  adjustments_text: string
}
```
**Offline behaviour:** Queue write

---

### 8.3 Trigger Image Export
**Trigger:** User taps "Share as Image" on Pulse tab
**Edge Function call:**
```javascript
POST /functions/v1/generate-report-image
payload: {
  week: { start_date, end_date },
  habits: [{ label, icon, completion_pct, status_colour }],
  summary: { movement_days, trainer_sessions, kriya_days, cheat_meals },
  weight: { start, end, change },
  wins: string,
  adjustments: string,
  coach_note: string | null
}
returns: PNG binary
```
**App action:** Save PNG to camera roll via `expo-media-library`, open WhatsApp share sheet

---

### 8.4 Trigger WhatsApp Text Export
**Trigger:** User taps "Share as Text" on Pulse tab
**App action (no Supabase call):**
- Format week data into WhatsApp text template (see PRD Section 10)
- Copy to clipboard via `expo-clipboard`
- Open WhatsApp via `expo-linking`

---

### 8.5 Load Trends — Heat Map
**Trigger:** Trends tab mounts or time period changes
**Supabase read:**
```javascript
table: habit_logs
operation: select
filter: user_id = clerk.user.id
  AND log_date >= period_start_date
  AND log_date <= today
select columns: log_date, status
```
**Calculated in app:**
- Per day: average status score (met=1, partial=0.5, missed=0)
- Colour mapped to spectrum

---

### 8.6 Load Trends — Habit Streak Grid
**Trigger:** Same load as 8.5 — calculated from same dataset
**Calculated in app:**
- Per habit per week: count of met / 7 × 100
- Colour mapped to spectrum

---

## 9. Chat Screen Actions — Tracker

---

### 9.1 Load Coach Thread
**Trigger:** Chat screen mounts or Coach tab selected
**Supabase reads:**
```javascript
// 1. Coach note for current week (pinned card)
table: coach_notes
operation: select
filter: tracker_id = clerk.user.id
  AND week_id = current_week_id

// 2. Comment thread
table: coach_note_comments
operation: select
filter: coach_note_id = current_coach_note_id
order: created_at ASC

// 3. If no coach note exists for current week yet — create an empty one
table: coach_notes
operation: upsert
payload: {
  coach_id: linked_coach_id,
  tracker_id: clerk.user.id,
  week_id: current_week_id,
  note_text: null
}
```

---

### 9.2 Send a Message (Tracker → Coach)
**Trigger:** User taps send in Coach thread
**Supabase write:**
```javascript
table: coach_note_comments
operation: insert
payload: {
  coach_note_id: current_coach_note_id,
  author_id: clerk.user.id,
  comment_text: string,
  is_read: false
}
```
**Notification trigger:** Push notification to coach
**Offline behaviour:** Queue write, show message optimistically in thread

---

### 9.3 Mark Messages as Read
**Trigger:** User opens Coach thread — marks all unread coach messages as read
**Supabase write:**
```javascript
table: coach_note_comments
operation: update
filter: coach_note_id = current_coach_note_id
  AND author_id = linked_coach_id
  AND is_read = false
payload: {
  is_read: true,
  read_at: now()
}
```

---

### 9.4 Load Journal Tab
**Trigger:** User taps Journal tab in Chat screen
**Supabase read:**
```javascript
table: daily_notes
operation: select
filter: user_id = clerk.user.id
order: note_date DESC
```
**Note:** Same records as daily notes on Today screen — one record, two UI surfaces

---

### 9.5 Create or Edit Journal Entry
**Trigger:** User taps a date entry or new entry button in Journal tab
**Same flow as 6.5 Write Daily Note** — same upsert on `daily_notes`

---

## 10. Coach Actions

---

### 10.1 Load Coach Chat Thread List
**Trigger:** Coach Chat screen mounts
**Supabase reads:**
```javascript
// 1. Load linked trackers
table: coach_tracker_links
operation: select
filter: coach_id = clerk.user.id AND status = "active"

// 2. For each tracker — load latest comment
table: coach_note_comments
operation: select
filter: coach_note_id IN (coach_notes where coach_id = clerk.user.id)
order: created_at DESC
limit: 1 per tracker

// 3. Unread count per tracker
table: coach_note_comments
operation: select count
filter: author_id = tracker_id AND is_read = false
```

---

### 10.2 Send a Message (Coach → Tracker)
**Trigger:** Coach taps send in a tracker's thread
**Same flow as 9.2** — same insert on `coach_note_comments`
**Notification trigger:** Push notification to tracker

---

### 10.3 Load Reviews Queue
**Trigger:** Coach Reviews screen mounts
**Supabase read:**
```javascript
// Current week for all linked trackers
table: weeks
operation: select
filter: user_id IN (linked tracker IDs)
  AND week_start_date = current_week_start_date

// Left join coach_notes to find pending
table: coach_notes
operation: select
filter: coach_id = clerk.user.id
  AND week_id IN (week IDs from above)
```
**Calculated in app:**
- Pending = week exists but no coach note, or coach note has null `note_text`
- Done = coach note exists with non-null `note_text`
- Only current week shown in pending — historical weeks not surfaced as pending

---

### 10.4 Write or Edit Weekly Note
**Trigger:** Coach types in note editor on Reviews screen
**Supabase write (debounced):**
```javascript
table: coach_notes
operation: upsert
conflict: (coach_id, tracker_id, week_id)
payload: {
  coach_id: clerk.user.id,
  tracker_id: selected_tracker_id,
  week_id: selected_week_id,
  note_text: string
}
```
**Notification trigger:** Push notification to tracker when note is first saved (not on every keystroke — trigger on first non-null save only)
**Offline behaviour:** Queue write

---

### 10.5 Load Tracker Insights (Coach View)
**Trigger:** Coach taps a tracker in Coach Insights screen
**Supabase reads:**
```javascript
// Same reads as 8.5 and 8.6 — scoped to tracker_id instead of clerk.user.id
table: habit_logs
filter: user_id = selected_tracker_id
  AND log_date >= period_start_date

table: weeks
filter: user_id = selected_tracker_id
order: week_start_date DESC
```
**RLS note:** Coach can only read data for linked trackers — enforced at database level

---

## 11. Settings Actions

---

### 11.1 Save Notification Times
**Trigger:** User updates time pickers in Settings → Notifications
**Supabase write:**
```javascript
table: users
operation: update
filter: id = clerk.user.id
payload: {
  notification_morning_time: "HH:MM",
  notification_evening_time: "HH:MM"
}
```
**Local action:** Reschedule Expo Notifications with new times

---

### 11.2 Add a New Habit
**Trigger:** User saves a new habit in Settings → Habits
**Supabase write:**
```javascript
table: habits
operation: insert
payload: {
  user_id: clerk.user.id,
  name: string,
  label: string,          // single word
  icon: string,           // emoji
  input_type: string,
  time_tag: string,
  goal_threshold: number | null,
  goal_unit: string | null,
  secondary_type: string | null,
  secondary_options: string[] | null,
  display_order: max_existing_order + 1,
  is_active: true,
  seeded_from: null
}
```

---

### 11.3 Edit an Existing Habit
**Trigger:** User saves changes in habit edit screen
**Supabase write:**
```javascript
table: habits
operation: update
filter: id = habit.id AND user_id = clerk.user.id
payload: {
  name: string,
  label: string,
  icon: string,
  time_tag: string,
  goal_threshold: number | null,
  display_order: integer
}
```

---

### 11.4 Reorder Habits
**Trigger:** User drag-reorders habits list in Settings
**Supabase write:**
```javascript
// Bulk update display_order for all affected habits
table: habits
operation: update (multiple rows)
payload per row: { id: habit.id, display_order: new_order }
```

---

### 11.5 Deactivate a Habit
**Trigger:** User swipes to deactivate in Settings → Habits
**Supabase write:**
```javascript
table: habits
operation: update
filter: id = habit.id AND user_id = clerk.user.id
payload: { is_active: false }
```
**Note:** Does not delete habit or historical logs — just hides from Today and Week screens

---

### 11.6 Delete Account
**Trigger:** User confirms account deletion in Settings → Account
**Actions:**
1. Delete all user data from Supabase (cascade deletes via FK constraints)
2. Delete Clerk user account
3. Clear AsyncStorage
4. Navigate to Welcome screen
**Note:** Full cascade delete spec to be defined in v2. MVP — flag for manual admin action.

---

## 12. Notification Actions

---

### 12.1 Register Push Token
**Trigger:** App launches, notification permission granted
**Expo action:** `Notifications.getExpoPushTokenAsync()`
**Supabase write:**
```javascript
table: users
operation: update
filter: id = clerk.user.id
payload: { push_token: expo_push_token }
```

---

### 12.2 Schedule Daily Notifications
**Trigger:** App launches, or notification times updated in Settings
**Expo action:**
```javascript
// Cancel existing scheduled notifications first
await Notifications.cancelAllScheduledNotificationsAsync()

// Schedule morning
await Notifications.scheduleNotificationAsync({
  content: {
    title: "Morning check-in 🌤",
    body: "Log your morning habits",
    data: { url: '/today?filter=morning' }
  },
  trigger: {
    hour: morning_hour,
    minute: morning_minute,
    repeats: true
  }
})

// Schedule evening
await Notifications.scheduleNotificationAsync({
  content: {
    title: "Evening check-in 🌙",
    body: "How did today go?",
    data: { url: '/today?filter=evening' }
  },
  trigger: {
    hour: evening_hour,
    minute: evening_minute,
    repeats: true
  }
})
```

---

## 13. Offline Queue — Flush on Reconnect

**Trigger:** NetInfo fires `isConnected: true` after offline period
```javascript
async function flushOfflineQueue() {
  const queue = await AsyncStorage.getItem('offline_queue')
  if (!queue) return

  const writes = JSON.parse(queue)

  for (const write of writes) {
    try {
      await supabase.from(write.table)[write.operation](write.payload)
    } catch (error) {
      // Leave failed writes in queue for next retry
      console.error('Sync failed for:', write.id, error)
    }
  }

  // Remove successfully synced items
  await AsyncStorage.removeItem('offline_queue')
  // Hide offline indicator
}
```

---

## 14. Known Gaps — To Spec in Later Docs

| Gap | Where it surfaces | Resolution |
|---|---|---|
| Coach note appears on Today screen AND Chat → Coach tab | Today screen (6.1) and Chat (9.1) | Same `coach_notes` record — two UI surfaces, one data source |
| Delete account cascade | Settings (11.6) | Full cascade spec deferred to v2 |
| Push notifications for coach messages | Currently local only | Remote push via Supabase webhook → Expo Push API in v2 |
| Week comparison (select any two weeks) | Insights — Trends tab | Same read pattern as 8.1 — parameterise with two week IDs |

---

*Document version: 1.0 — last updated May 2026*
