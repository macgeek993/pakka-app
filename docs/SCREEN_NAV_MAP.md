# Screen + Navigation Map
## Pakka — Consistency Tracker App — v1

---

## 1. Overview

This document maps every screen in the app, what it contains, how the user gets to it, and how it connects to other screens. Read alongside the PRD for feature detail and the Tech Stack doc for Expo Router file structure.

---

## 2. Navigation Architecture

### Tracker Mode — 5-part bottom nav
```
[Week]  [Insights]  [● Today ●]  [Chat]  [☰]
```

### Coach Mode — 4-part bottom nav
```
[Chat]  [Reviews]  [Insights]  [☰]
```

### Top-level flow
```
App Launch
    ↓
Splash Screen (if loading time required)
    ↓
Welcome Screen
    ↓
Auth — Sign Up / Log In
    ↓
Role Selection (new users only)
    ↓
Onboarding Setup
    ↓
Today Screen (tracker) / Chat Screen (coach)
```

---

## 3. Expo Router File Structure

```
pakka/app/
  _layout.jsx                   → Root layout — handles splash, auth gate, role-based nav
  index.jsx                     → Redirects to /welcome or /(tabs)/today based on auth state

  (auth)/
    welcome.jsx                 → Welcome screen
    login.jsx                   → Log in screen
    signup.jsx                  → Sign up screen
    role-select.jsx             → Role selection (new users only)
    onboarding-tracker.jsx      → Tracker setup — name, notification times
    onboarding-coach.jsx        → Coach setup — enter link code

  (tracker)/
    _layout.jsx                 → Tracker tab bar layout (5-part)
    today.jsx                   → Today screen
    week.jsx                    → Week grid screen
    insights.jsx                → Insights screen (Pulse + Trends tabs)
    chat.jsx                    → Chat screen (Coach + Journal tabs)

  (coach)/
    _layout.jsx                 → Coach tab bar layout (4-part)
    chat.jsx                    → Coach Chat screen (tracker thread list)
    reviews.jsx                 → Coach Reviews screen
    insights.jsx                → Coach Insights screen (tracker list)
    tracker/
      [trackerId].jsx           → Individual tracker's Insights view

  (shared)/
    settings.jsx                → Settings screen (accessible from side menu)
    profile.jsx                 → Profile screen
    habit-edit.jsx              → Add / edit a habit
    day-detail.jsx              → Day detail card (pop-up, not full screen)
    week-detail.jsx             → Week detail card (pop-up, not full screen)
```

---

## 4. Screen-by-Screen Map

---

### 4.1 Splash Screen
**File:** handled by Expo splash config — not a route
**Trigger:** app launch, while JS is loading
**Content:**
- Pakka wordmark centred on Soft Dusk background (`#F7F6FA`)
- Disappears the moment app is ready — no artificial delay
**Navigates to:** Welcome (if not logged in) or Today (if session exists)

---

### 4.2 Welcome Screen
**File:** `(auth)/welcome.jsx`
**Trigger:** first app open, or logged out state
**Content:**
- Pakka wordmark — DM Serif Display, animates in softly via Moti
- Tagline: *"show up. every day."* — fades in after wordmark
- Two buttons: **Sign Up** and **Log In**
- Minimal, nothing else
**Navigates to:**
- Sign Up → `(auth)/signup.jsx`
- Log In → `(auth)/login.jsx`

---

### 4.3 Sign Up Screen
**File:** `(auth)/signup.jsx`
**Trigger:** tapping Sign Up on Welcome
**Content:**
- Email and password fields
- Confirm password field
- Sign Up button
- "Already have an account? Log in" link
- Handled by Clerk components
**Navigates to:** `(auth)/role-select.jsx` on success

---

### 4.4 Log In Screen
**File:** `(auth)/login.jsx`
**Trigger:** tapping Log In on Welcome
**Content:**
- Email and password fields
- Log In button
- "Forgot password?" link (Clerk handles reset flow)
- "Don't have an account? Sign up" link
- Handled by Clerk components
**Navigates to:** Today screen (tracker) or Chat screen (coach) based on `active_role`

---

### 4.5 Role Selection Screen
**File:** `(auth)/role-select.jsx`
**Trigger:** new user, immediately after sign up
**Content:**
- Heading: *"How will you use Pakka?"*
- Two large tap cards:
  - **I'm tracking myself** — brief description
  - **I'm a coach** — brief description
- Option to select both
- Continue button
**Navigates to:**
- Tracker only → `(auth)/onboarding-tracker.jsx`
- Coach only → `(auth)/onboarding-coach.jsx`
- Both → `(auth)/onboarding-tracker.jsx` first, then coach setup

---

### 4.6 Onboarding — Tracker Setup
**File:** `(auth)/onboarding-tracker.jsx`
**Trigger:** new tracker user, after role selection
**Content:**
- Step 1 — Display name input: *"What should we call you?"*
- Step 2 — Notification times: *"When should Pakka check in?"* — morning time picker, evening time picker, skip option
- Step 3 — Brief habit intro: shows the 8 default habits as a preview with icons and labels, *"These are your starting habits. You can edit them anytime."* — confirm button
- Progress dots at top
**Navigates to:** Today screen — first load shows empty state intro prompt

---

### 4.7 Onboarding — Coach Setup
**File:** `(auth)/onboarding-coach.jsx`
**Trigger:** new coach user, after role selection (or after tracker onboarding if dual role)
**Content:**
- *"Enter your tracker's link code"* — 6-digit code input field
- *"Don't have a code yet? Skip for now"* — can link later from side menu
- Confirm button
**Navigates to:** Coach Chat screen

---

### 4.8 Today Screen *(Tracker — Centre Button)*
**File:** `(tracker)/today.jsx`
**Default landing screen for tracker mode**

**Header:**
- Pakka wordmark left, amber offline dot right (visible when offline)
- Current date and day centred below wordmark
- Left / right arrows to navigate between days

**Body:**
- Coach note card — pinned at top if one exists for the current week (read only)
- **Morning section** — morning-tagged habits
- **Evening section** — evening-tagged habits
- Background gradient shifts subtly based on time of day (Moti animation)
  - Morning (6am–12pm): lighter, warmer base
  - Afternoon (12pm–6pm): neutral
  - Evening (6pm–12am): deeper, cooler base
  - Transition duration: 2000ms, smooth

**Each habit row contains:**
- Icon + label on left
- Input control appropriate to habit type:
  - Boolean → tap to toggle (filled circle = met, empty = missed)
  - Fraction → three-tap selector (0 / ½ / 1)
  - Numeric → tap to open number input
  - Boolean with note → toggle + text field below when toggled on
  - Boolean with selector → toggle + selector chips below when toggled on
- Status colour dot on right (auto-calculated, tap to override)

**Footer:**
- Daily notes text input — *"Notes for today..."*
- Cheat meal counter — label, minus button, count, plus button

**Empty state (first ever open):**
- Brief intro overlay: *"Here are your daily habits. Tap to log as you go."*
- Dismiss on tap anywhere

**Navigates to:**
- Left / right arrows → adjacent day's Today view (same screen, different date)
- Coach note card tap → Chat → Coach tab
- Habit row long press → habit edit sheet

---

### 4.9 Week Screen *(Tracker)*
**File:** `(tracker)/week.jsx`

**Header:**
- Week date range (e.g. "5–11 May")
- Left / right arrows to navigate between weeks
- Toggle button top right — Compressed / Expanded

**Compressed view (default):**
- 8 rows × 7 columns grid
- Left column: habit icon + single-word label
- Each cell: colour spectrum status only, no text
- Today's column: subtle highlight border
- Column headers: M T W T F S S, today bolded

**Expanded view:**
- Same grid structure
- Each cell shows logged value + status colour
- Text sized to fit cell

**Interactions:**
- Tap a row → day-detail card pop-up slides up showing full habit detail for that habit across all 7 days
- Tap a column header → week-detail card pop-up slides up showing that day's full log summary
- Tap outside card or X icon → card dismisses
- Toggle switch → animates between compressed and expanded

**Navigates to:**
- Card pop-ups are overlay components — not separate routes
- No navigation away from this screen via taps

---

### 4.10 Insights Screen *(Tracker)*
**File:** `(tracker)/insights.jsx`
**Two internal tabs: Pulse (default) and Trends**

**Pulse tab:**
- Period selector at top — Day / Week / Month (segmented control)
- **Day view:** today vs yesterday — per-habit comparison, status colours
- **Week view:** this week vs last week — summary cards (movement days, trainer sessions, kriya days, cheat meals, weight change), habit consistency bars with % and colour
- **Month view:** this month vs last month — same summary cards, habit bars
- Wins field (editable text) — scoped to selected week
- Adjustments field (editable text) — scoped to selected week
- Export button — *"Share as Image"* (PNG via Edge Function) and *"Share as Text"* (WhatsApp format)

**Trends tab:**
- Time period selector — 4W / 8W / 12W / All (pill buttons)
- **Heat map** — calendar grid, colour intensity per day
- **Habit streak grid** — below heat map, one row per habit, one column per week
- Both update when time period changes
- Tap any heat map cell → day summary card pop-up
- Tap any streak grid cell → week summary card pop-up

**Navigates to:**
- Card pop-ups are overlay components
- Export → share sheet (image or WhatsApp)

---

### 4.11 Chat Screen *(Tracker)*
**File:** `(tracker)/chat.jsx`
**Two internal tabs: Coach (default) and Journal**

**Coach tab (default):**
- Coach note card pinned at top — current week's note from coach
  - If no note yet: *"Your coach hasn't left a note this week yet"*
- Message thread below — chronological, oldest at top
- Text input + send button at bottom
- Unread messages — badge on Chat tab icon in nav bar
- Empty state: *"This is your space with your coach. They'll leave weekly notes and you can chat here."*

**Journal tab:**
- Date-grouped list of daily notes — most recent at top
- Each date entry shows that day's note text
- Tap any entry → expands inline to edit
- New entry button — opens today's note (or creates one if none exists)
- Search bar at top
- Empty state: *"Your journal lives here. Daily notes and reflections, just for you."*

**Navigates to:**
- Coach note card tap → expands inline, no navigation
- Daily note entry → inline edit, no navigation

---

### 4.12 Side Menu *(Tracker)*
**Trigger:** tapping ☰ in nav bar
**Slides in from right, overlay on current screen**

**Content (top to bottom):**
- Profile avatar + display name + email
- **Switch to Coach** toggle (only visible if user has coach role) — triggers mode cross-fade
- Divider
- Settings
- Divider
- Request a Feature
- Help
- Rate Pakka
- Divider
- Version number
- Message from the Creator

**Navigates to:**
- Settings → `(shared)/settings.jsx`
- Profile → `(shared)/profile.jsx`
- Switch to Coach → unmounts tracker nav, mounts coach nav with cross-fade animation

---

### 4.13 Settings Screen
**File:** `(shared)/settings.jsx`
**Accessible from:** Side menu (both modes)

**Sections:**
- **Notifications** — morning time picker, evening time picker, enable / disable toggles
- **Habits** — list of active habits with icon + label, drag to reorder, tap to edit, + button to add new, swipe to deactivate
- **Preferences** — week start day (Monday — MVP), weight unit (kg — MVP)
- **Coach Link** — generate 6-digit code, view linked coach name, unlink option
- **Account** — display name edit, email (read only), change password, delete account

**Navigates to:**
- Habit tap → `(shared)/habit-edit.jsx`
- Back → previous screen

---

### 4.14 Habit Edit Screen
**File:** `(shared)/habit-edit.jsx`
**Trigger:** tapping a habit in Settings → Habits, or long pressing a habit row on Today

**Content:**
- Icon picker — emoji grid, scrollable
- Label field — single word, character limit 12
- Time tag selector — Morning / Evening / Both
- Goal threshold field (numeric habits only)
- Input type display (read only in v1)
- Save and Cancel buttons
- Delete habit option (with confirmation)

**Navigates to:** Back to Settings on save or cancel

---

### 4.15 Coach Chat Screen *(Coach Mode)*
**File:** `(coach)/chat.jsx`
**Default landing screen for coach mode**

**Header:**
- **Coach** badge — slate teal
- Search icon

**Body:**
- List of linked trackers as conversation threads
- Each thread item:
  - Tracker avatar + display name
  - Last message preview + timestamp
  - Unread count badge if unread messages exist
  - Current week consistency score pill (e.g. "71%")
- Threads sorted by: unread first, then most recent activity
- Empty state: *"No trackers linked yet. Ask your tracker for their link code."*

**Navigates to:**
- Tap a thread → full conversation view (same screen, thread detail state)
- Thread detail:
  - Coach note card pinned at top (editable by coach)
  - Message thread below
  - Text input + send at bottom
  - Back arrow → returns to thread list

---

### 4.16 Coach Reviews Screen *(Coach Mode)*
**File:** `(coach)/reviews.jsx`

**Header:**
- *"Reviews"* title
- Pending count badge

**Body:**
- **Pending** section at top — trackers whose week needs a note
  - Each item: tracker name, week dates, consistency score, *"Note pending"* indicator
- **Done** section below — completed notes, collapsed by default
  - Each item: tracker name, week dates, consistency score, *"Note left"* indicator
- Empty state: *"All caught up. No pending reviews."*

**Navigates to:**
- Tap any item → Review Detail
  - Left panel: tracker's week summary (habit grid, summary cards, weight)
  - Right panel / bottom sheet: note editor — write or edit weekly note, Save button
  - Mark as done on save

---

### 4.17 Coach Insights Screen *(Coach Mode)*
**File:** `(coach)/insights.jsx`

**Body:**
- List of linked trackers
- Each item: tracker name, avatar, current week consistency score, weight change this week
- Tap any tracker → their full Insights view (Pulse + Trends), read only

**Individual tracker Insights:**
**File:** `(coach)/tracker/[trackerId].jsx`
- Identical to tracker's own Insights screen — Pulse + Trends tabs
- Read only — no editing
- Week comparison available — select any two weeks, side-by-side with deltas
- Back arrow → returns to tracker list

---

### 4.18 Profile Screen
**File:** `(shared)/profile.jsx`
**Accessible from:** Side menu

**Content:**
- Avatar (initials-based in MVP)
- Display name (editable inline)
- Email (read only)
- Role badges — Tracker / Coach
- Member since date
- Stats summary — total weeks tracked, longest streak, current streak

**Navigates to:** Back to side menu

---

## 5. Pop-up / Overlay Components
These are not separate routes — they render as overlays on top of the current screen.

| Component | Trigger | Content |
|---|---|---|
| Day detail card | Tap column header on Week screen | Full log summary for that day — all habits, values, notes, cheat meals |
| Habit week card | Tap a row on Week screen | That habit's status across all 7 days with values |
| Heat map day card | Tap a day cell on Trends | That day's habit summary |
| Streak week card | Tap a week cell on Trends | That week's habit summary |
| Status colour override | Tap status dot on Today | Three colour options — met / partial / missed, tap to select |

All overlays:
- Slide up from bottom or fade in
- Dismissed by tapping outside or tapping X icon
- Animated via Moti

---

## 6. Deep Link Map

| Trigger | Deep Link | Lands on |
|---|---|---|
| Morning notification | `/today?filter=morning` | Today — morning section prominent |
| Evening notification | `/today?filter=evening` | Today — unchecked habits flagged |
| Coach note notification | `/chat?tab=coach` | Chat → Coach tab |
| Coach message notification | `/chat?tab=coach` | Chat → Coach tab |
| Coach review reminder | `/reviews` | Coach Reviews screen |

---

## 7. Auth + Role Gate Logic

Handled in `_layout.jsx`:

```
App opens
  → Check Clerk session
    → No session → Welcome screen
    → Session exists → Check active_role
      → tracker → Mount tracker tab nav → Today
      → coach → Mount coach tab nav → Chat
      → both → Mount based on active_role in user metadata
```

Role switch (side menu toggle):
```
User taps Switch to Coach / Switch to Tracker
  → Update active_role in Supabase users table + Clerk metadata
  → Unmount current nav
  → Cross-fade animation (Moti)
  → Mount new nav
  → Land on default screen for new role
```

---

## 8. Screen Inventory

| # | Screen | File | Mode |
|---|---|---|---|
| 1 | Splash | Expo config | Both |
| 2 | Welcome | (auth)/welcome.jsx | Both |
| 3 | Sign Up | (auth)/signup.jsx | Both |
| 4 | Log In | (auth)/login.jsx | Both |
| 5 | Role Selection | (auth)/role-select.jsx | Both |
| 6 | Onboarding — Tracker | (auth)/onboarding-tracker.jsx | Tracker |
| 7 | Onboarding — Coach | (auth)/onboarding-coach.jsx | Coach |
| 8 | Today | (tracker)/today.jsx | Tracker |
| 9 | Week | (tracker)/week.jsx | Tracker |
| 10 | Insights | (tracker)/insights.jsx | Tracker |
| 11 | Chat | (tracker)/chat.jsx | Tracker |
| 12 | Side Menu | overlay component | Both |
| 13 | Settings | (shared)/settings.jsx | Both |
| 14 | Habit Edit | (shared)/habit-edit.jsx | Tracker |
| 15 | Profile | (shared)/profile.jsx | Both |
| 16 | Coach Chat | (coach)/chat.jsx | Coach |
| 17 | Coach Reviews | (coach)/reviews.jsx | Coach |
| 18 | Coach Insights | (coach)/insights.jsx | Coach |
| 19 | Tracker Detail (coach view) | (coach)/tracker/[trackerId].jsx | Coach |

**Total screens: 19**
**Overlay components: 5**

---

*Document version: 1.0 — last updated May 2026*
