# Notification Logic Document
## Pakka — Consistency Tracker App — v1

---

## 1. Overview

This document defines every notification in the app — when it fires, what it says, where it deep links, and how it behaves. Any AI coding agent must refer to this document before implementing any notification logic. Do not add notifications not defined here without updating this document first.

---

## 2. Notification Types

| # | Type | Trigger | Recipient |
|---|---|---|---|
| 1 | Morning check-in | Daily scheduled — user's set time | Tracker |
| 2 | Evening check-in | Daily scheduled — user's set time | Tracker |
| 3 | Late nudge | Daily conditional — 10:30pm if no evening habits logged | Tracker |
| 4 | Coach note | Coach saves a weekly note | Tracker |
| 5 | Coach message | Coach sends a message in thread | Tracker |
| 6 | Tracker message | Tracker sends a message in thread | Coach |

---

## 3. Notification Definitions

---

### 3.1 Morning Check-in
**Type:** Scheduled local notification
**Default time:** 7:00am
**Configurable:** Yes — user sets time in Settings → Notifications
**Repeats:** Daily

**Content:**
```
Title: Time to show up. 🌤
Body: Your morning habits are waiting.
```

**Deep link:** `/today?filter=morning`
**Behaviour on tap:** Opens Today screen, morning section prominent, evening section dimmed

**Suppression rules:**
- Suppressed if app is currently open and active (foreground)
- Suppressed if user has already logged all morning habits for today
- Not suppressed if app is in background or closed

**Expo implementation:**
```javascript
await Notifications.scheduleNotificationAsync({
  content: {
    title: "Time to show up. 🌤",
    body: "Your morning habits are waiting.",
    data: { url: '/today?filter=morning' }
  },
  trigger: {
    hour: morning_hour,
    minute: morning_minute,
    repeats: true
  }
})
```

---

### 3.2 Evening Check-in
**Type:** Scheduled local notification
**Default time:** 9:30pm
**Configurable:** Yes — user sets time in Settings → Notifications
**Repeats:** Daily

**Content:**
```
Title: End your day right. 🌙
Body: Check in before you sleep.
```

**Deep link:** `/today?filter=evening`
**Behaviour on tap:** Opens Today screen, unchecked evening habits visually flagged

**Suppression rules:**
- Suppressed if app is currently open and active (foreground)
- Suppressed if user has already logged all evening habits for today
- Not suppressed if app is in background or closed

**Expo implementation:**
```javascript
await Notifications.scheduleNotificationAsync({
  content: {
    title: "End your day right. 🌙",
    body: "Check in before you sleep.",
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

### 3.3 Late Nudge
**Type:** Conditional scheduled local notification
**Fixed time:** 10:30pm every night
**Configurable:** No — time is fixed in v1
**Repeats:** Daily — but fires conditionally based on logging state

**Content:**
```
Title: Still here? 👀
Body: You haven't logged your evening habits yet.
```

**Deep link:** `/today?filter=evening`
**Behaviour on tap:** Opens Today screen, unchecked evening habits flagged

**Condition logic:**
```javascript
// Check at 10:30pm — fire nudge only if:
// - At least one evening-tagged habit exists for this user
// - None of the evening-tagged habits have a habit_log for today

async function shouldFireLateNudge(userId) {
  const today = new Date().toISOString().slice(0, 10)

  // Get evening habits
  const { data: eveningHabits } = await supabase
    .from('habits')
    .select('id')
    .eq('user_id', userId)
    .in('time_tag', ['evening', 'both'])
    .eq('is_active', true)

  if (!eveningHabits || eveningHabits.length === 0) return false

  // Check if any have been logged today
  const habitIds = eveningHabits.map(h => h.id)
  const { data: logs } = await supabase
    .from('habit_logs')
    .select('id')
    .eq('user_id', userId)
    .eq('log_date', today)
    .in('habit_id', habitIds)
    .limit(1)

  // Fire nudge only if zero evening logs exist for today
  return !logs || logs.length === 0
}
```

**Suppression rules:**
- Suppressed if app is currently open and active (foreground)
- Suppressed if any evening-tagged habit has been logged today
- Suppressed if user has no active evening-tagged habits
- Not suppressed if app is in background or closed

**Implementation note:**
Schedule the 10:30pm notification daily. In the notification handler, run `shouldFireLateNudge()` and cancel the notification programmatically if condition is not met. Alternatively, use a background task to check and cancel before it fires.

---

### 3.4 Coach Note Notification
**Type:** Event-triggered
**Trigger:** Coach saves a weekly note (first non-null save — not on every edit keystroke)
**Recipient:** Tracker

**Content:**
```
Title: Note from Coach 📝
Body: Tap to read.
```

**Deep link:** `/chat?tab=coach`
**Behaviour on tap:** Opens Chat → Coach tab, weekly note card visible at top of thread

**Trigger logic:**
```javascript
// Fire notification when:
// - coach_notes.note_text changes from null to a non-null string
// - OR coach updates a note after tracker has read it (is_read resets)
// Do NOT fire on every keystroke — fire on explicit save action only

// In v1: triggered locally when coach saves note
// In v2: triggered via Supabase webhook → Expo Push API
```

**Suppression rules:**
- Suppressed if tracker app is currently open on Chat → Coach tab (foreground + correct screen)
- Not suppressed if app is in background, closed, or open on any other screen

---

### 3.5 Coach Message Notification
**Type:** Event-triggered
**Trigger:** Coach sends a message (inserts a row in `coach_note_comments`)
**Recipient:** Tracker

**Content:**
```
Title: New message from your coach 💬
Body: Tap to read.
```

**Deep link:** `/chat?tab=coach`
**Behaviour on tap:** Opens Chat → Coach tab, scrolls to latest message

**Suppression rules:**
- Suppressed if tracker app is currently open on Chat → Coach tab (foreground + correct screen)
- Not suppressed otherwise

**Note:** Delivered as a separate notification from 3.4 — coach note and coach message are distinct interactions that link to different cards within the same tab.

---

### 3.6 Tracker Message Notification
**Type:** Event-triggered
**Trigger:** Tracker sends a message (inserts a row in `coach_note_comments`)
**Recipient:** Coach

**Content:**
```
Title: Message from [tracker display_name] 💬
Body: Tap to read.
```

**Deep link:** `/chat` (coach mode) → opens that tracker's thread
**Behaviour on tap:** Opens Coach Chat screen, scrolls to that tracker's thread and latest message

**Suppression rules:**
- Suppressed if coach app is currently open on that tracker's chat thread (foreground + correct screen)
- Not suppressed otherwise

---

## 4. Notification Permission Flow

**Trigger:** First app launch, during onboarding (after display name is set)

```javascript
async function requestNotificationPermission() {
  const { status: existingStatus } = await Notifications.getPermissionsAsync()

  if (existingStatus === 'granted') {
    await registerPushToken()
    await scheduleLocalNotifications()
    return
  }

  const { status } = await Notifications.requestPermissionsAsync()

  if (status === 'granted') {
    await registerPushToken()
    await scheduleLocalNotifications()
  } else {
    // Permission denied — show prompt in Settings
    // Store denied state in AsyncStorage
    await AsyncStorage.setItem('notification_permission_denied', 'true')
  }
}
```

**If permission denied:**
- Onboarding continues normally — notifications are optional
- Settings → Notifications shows a banner: *"Notifications are off. Tap to enable in your phone settings."*
- Tapping the banner opens device Settings via `expo-linking`

---

## 5. Notification Scheduling — Full Flow

Called on:
- First successful login (after permission granted)
- Any change to notification times in Settings
- App foregrounds after being backgrounded (re-validate schedule)

```javascript
async function scheduleAllNotifications(morningTime, eveningTime) {
  // Cancel all existing scheduled notifications first
  await Notifications.cancelAllScheduledNotificationsAsync()

  const [morningHour, morningMinute] = morningTime.split(':').map(Number)
  const [eveningHour, eveningMinute] = eveningTime.split(':').map(Number)

  // Morning check-in
  await Notifications.scheduleNotificationAsync({
    identifier: 'morning-checkin',
    content: {
      title: "Time to show up. 🌤",
      body: "Your morning habits are waiting.",
      data: { url: '/today?filter=morning' }
    },
    trigger: { hour: morningHour, minute: morningMinute, repeats: true }
  })

  // Evening check-in
  await Notifications.scheduleNotificationAsync({
    identifier: 'evening-checkin',
    content: {
      title: "End your day right. 🌙",
      body: "Check in before you sleep.",
      data: { url: '/today?filter=evening' }
    },
    trigger: { hour: eveningHour, minute: eveningMinute, repeats: true }
  })

  // Late nudge — always 10:30pm, conditional on logging state
  await Notifications.scheduleNotificationAsync({
    identifier: 'late-nudge',
    content: {
      title: "Still here? 👀",
      body: "You haven't logged your evening habits yet.",
      data: { url: '/today?filter=evening' }
    },
    trigger: { hour: 22, minute: 30, repeats: true }
  })
}
```

---

## 6. Foreground Suppression Handler

When a notification fires while the app is in the foreground:

```javascript
Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const url = notification.request.content.data?.url
    const currentRoute = getCurrentRoute() // from Expo Router

    // Suppress if user is already on the target screen
    if (url === '/today?filter=morning' && currentRoute === '/today') {
      return { shouldShowAlert: false, shouldPlaySound: false, shouldSetBadge: false }
    }
    if (url === '/today?filter=evening' && currentRoute === '/today') {
      return { shouldShowAlert: false, shouldPlaySound: false, shouldSetBadge: false }
    }
    if (url === '/chat?tab=coach' && currentRoute === '/chat' && activeTab === 'coach') {
      return { shouldShowAlert: false, shouldPlaySound: false, shouldSetBadge: false }
    }

    // Show all other notifications
    return { shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: true }
  }
})
```

---

## 7. Deep Link Handler

When user taps a notification:

```javascript
// In _layout.jsx — root layout
useEffect(() => {
  const subscription = Notifications.addNotificationResponseReceivedListener(response => {
    const url = response.notification.request.content.data?.url
    if (url) {
      router.push(url)
    }
  })
  return () => subscription.remove()
}, [])
```

---

## 8. Notification Identifiers

| Identifier | Type |
|---|---|
| `morning-checkin` | Scheduled local |
| `evening-checkin` | Scheduled local |
| `late-nudge` | Scheduled local (conditional) |
| `coach-note-{weekId}` | Event-triggered |
| `coach-message-{commentId}` | Event-triggered |
| `tracker-message-{commentId}` | Event-triggered |

Using identifiers allows targeted cancellation — e.g. cancel `late-nudge` programmatically if evening habits are logged before 10:30pm.

---

## 9. Cancellation Logic

**Cancel late nudge when evening habits are logged:**
```javascript
// Called whenever a habit_log is saved for an evening-tagged habit
async function cancelLateNudgeIfLogged(userId) {
  const shouldFire = await shouldFireLateNudge(userId)
  if (!shouldFire) {
    await Notifications.cancelScheduledNotificationAsync('late-nudge')
    // Reschedule for tomorrow
    await Notifications.scheduleNotificationAsync({
      identifier: 'late-nudge',
      content: {
        title: "Still here? 👀",
        body: "You haven't logged your evening habits yet.",
        data: { url: '/today?filter=evening' }
      },
      trigger: { hour: 22, minute: 30, repeats: true }
    })
  }
}
```

---

## 10. v2 — Remote Push Notifications

In v1 all event-triggered notifications (coach note, coach message, tracker message) are fired locally on the sending device. This works for MVP but has a limitation — if the sender's app is closed, the notification won't fire.

In v2 this moves to a proper remote push flow:
```
User action (coach saves note)
  → Supabase database trigger
  → Supabase Edge Function
  → Expo Push API (api.expo.dev/v2/push/send)
  → Recipient's device
```

Push tokens are already stored in `users.push_token` in v1 so the upgrade path is clean.

---

## 11. Summary Table

| Notification | Time | Configurable | Conditional | Separate from others |
|---|---|---|---|---|
| Morning check-in | User set (default 7am) | Yes | No | Yes |
| Evening check-in | User set (default 9:30pm) | Yes | No | Yes |
| Late nudge | 10:30pm fixed | No | Yes — only if no evening habits logged | Yes |
| Coach note | On save | No | No | Yes |
| Coach message | On send | No | No | Yes |
| Tracker message | On send | No | No | Yes |

---

*Document version: 1.0 — last updated May 2026*
