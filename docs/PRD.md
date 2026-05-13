# Product Requirements Document
## Roz / Pakka — Consistency Tracker App — v1

---

## 1. Overview

A cross-platform mobile app for tracking daily health and fitness habits, reviewing weekly performance, and enabling a coach to observe progress and leave recommendations. Built to replace a manual paper tracker, with structured logging, visual dashboards, WhatsApp-ready weekly exports, and an async coach-tracker communication layer.

---

## 2. Users

### Tracker
The person logging daily habits. Has full access to all screens, notifications, and export features. Can also hold a coach role simultaneously — role is switched via the side menu.

### Coach
Linked to one or more trackers. Reviews weekly performance, leaves notes, and communicates via Chat. Has a distinct app mode with slightly different UI and navigation. Can also be a tracker themselves.

### Dual Role
A single account can hold both tracker and coach roles. The side menu contains a role toggle — **Switch to Coach** / **Switch to Tracker** — that switches the entire app context. Visual differentiation makes it immediately clear which mode is active (see Section 7).

### Linking Flow
1. Tracker generates a 6-digit code in Settings
2. Coach enters the code in their app
3. They are linked — coach immediately sees tracker's current and historical data
4. Code expires after 24 hours and is single-use

---

## 3. Habits

### Default Habit List

| # | Habit | Input Type | Time Tag | Icon | Label |
|---|-------|------------|----------|------|-------|
| 1 | Ate Healthy | Boolean | Both | 🥗 | Eat |
| 2 | Protein Goal Met | Fraction (0 / ½ / 1) | Evening | 💪 | Protein |
| 3 | 2.5–3L Water | Numeric — litres, 1 decimal | Evening | 💧 | Water |
| 4 | 8–10K Steps | Numeric — steps in K | Evening | 👟 | Steps |
| 5 | Morning Exercise | Boolean + text note | Morning | 🏃 | Move |
| 6 | Kriya / Breathwork | Boolean + selector (SK / PS / SK+PS) | Morning | 🧘 | Kriya |
| 7 | Trainer (T/S) | Boolean + selector (T / S) | Evening | 🏋️ | Train |
| 8 | Extra Movement | Boolean + text note | Both | ⚡ | Extra |

### Habit Configuration
- Each habit has a single-word label and an emoji icon
- Both are editable by the user in Settings → Habits
- App suggests defaults (above) on first launch
- User can add, remove, reorder, and change time tag per habit
- Input type is fixed per habit in v1 (editable in v2)

### Status + Colour Spectrum
Each habit log has a status: **met**, **partial**, or **missed**.

- App auto-calculates status based on logged value vs goal threshold
- User can manually override status by tapping the colour indicator
- Colour spectrum is soft, muted, and easy on the eyes — no neon or alarm tones

| Status | Boolean habits | Numeric habits |
|---|---|---|
| Met | Soft sage green `#72B08A` | `#72B08A` — at or above goal |
| Partial | Soft amber `#E8D490` | Spectrum interpolated by % of goal |
| Missed | Dusty rose `#E89AAA` | `#E89AAA` — well below goal |
| Not logged | Muted gray | Muted gray |

**Numeric spectrum interpolation (% of goal threshold):**
- 0–25% → `#E89AAA` soft red
- 26–50% → `#EAB48A` dusty peach
- 51–75% → `#E8D490` pale gold
- 76–99% → `#A8C8A0` soft sage light
- 100%+ → `#72B08A` muted emerald

---

## 4. Navigation

### Tracker Mode — 5-part bottom nav
```
[Week]  [Insights]  [● Today ●]  [Chat]  [☰]
```
- **Today** — large centre button, primary daily action, default landing screen
- **Week** — weekly grid view
- **Insights** — Pulse + Trends as internal tabs
- **Chat** — Coach tab (default) + Journal tab
- **☰** — side menu

### Coach Mode — 4-part bottom nav
```
[Chat]  [Reviews]  [Insights]  [☰]
```
- **Chat** — WhatsApp-style conversation list, one thread per tracker
- **Reviews** — Todoist-style weekly note queue
- **Insights** — tracker list, drill into any tracker's data
- **☰** — side menu

---

## 5. Screens — Tracker Mode

### 5.1 Today (Centre Button — Default Home)
- Default landing screen on every app open
- Shows current date and day of week in header
- Left / right navigation arrows to move between days
- **Morning section** at top — morning-tagged habits
- **Evening section** below — evening-tagged habits
- Subtle background gradient shifts based on time of day — soft morning tone in AM, deeper evening tone in PM
- Sun-to-moon transition animation using Soft Dusk palette (implemented via `expo-moti` or `react-native-reanimated`) — subtle, not intrusive
- Unchecked evening habits visually flagged after 6pm
- Cheat meal counter — tap + / - to increment or decrement, default 0
- Coach note card pinned at top if one exists for the current week — read only for tracker
- Offline indicator — amber dot in header when offline, disappears on sync

### 5.2 Week
Two views toggled at top of screen.

**Compressed view (default):**
- 7 columns × 8 rows colour bar grid
- Habit icon + single-word label on left of each row
- Cells show colour spectrum status only — no text in cells
- Today's column subtly highlighted
- Navigate between weeks via left / right arrows in header
- Tap a row → card pop-up expands with full habit detail for that habit across the week
- Tap a column header → card pop-up expands with that day's full log summary
- Tap outside card or X icon to close

**Expanded view:**
- Full detail visible in each cell — logged value + status colour
- Same tap-to-expand interactions

### 5.3 Insights
Two internal tabs — **Pulse** and **Trends**.

**Pulse tab:**
- Performance comparisons — day vs day, week vs week, month vs month
- Summary cards per period: movement days, trainer sessions, kriya days, cheat meals, weight change
- Habit consistency bars per period
- Wins and adjustments fields (editable) for the selected week
- Export — image (v1), PDF (v2)

**Trends tab:**
- Heat map calendar — each day a colour-coded cell, intensity = % of habits met that day
- Habit streak grid — one row per habit, one column per week, colour = completion % that week
- Selectable time periods — 4 weeks, 8 weeks, 12 weeks, all time
- Tapping any cell opens that day's log summary as a card pop-up
- v3 — AI-generated recommendations based on pattern data

### 5.4 Chat
Two internal tabs — **Coach** (default) and **Journal**.

**Coach tab (default):**
- Ongoing conversation thread with linked coach
- Coach's weekly note for current week pinned as a card at top of thread
- Free-flowing messages below — not tied to specific weeks
- Unread messages indicated with badge on Chat tab icon
- Push notification sent when coach leaves a note or message

**Journal tab:**
- Private — coach cannot see this
- Daily notes surfaced by date — tap a date to view that day's note
- Free-form entries for reflections, ideas, observations
- Searchable

### 5.5 Side Menu — Tracker Mode
- **Switch to Coach** toggle (only visible if user also has coach role)
- Profile
- Settings
  - Notification times (morning + evening, configurable)
  - Habit management (add, edit, reorder, icon, label)
  - Week start day (Monday in MVP, configurable in production)
  - Weight unit (kg in MVP, configurable in production)
  - Manage coach link (generate 6-digit code, view linked coach)
- Request a Feature
- Help
- Rate the App
- Version
- Message from the Creator

---

## 6. Screens — Coach Mode

### 6.1 Chat (Default Home — Coach)
- List of linked trackers as conversation threads
- WhatsApp-style — tracker name, avatar, last message preview, timestamp
- Unread messages bubble to top
- Tap a thread → full conversation with that tracker
- Coach's weekly note for current week pinned as card at top of each thread
- Push notification sent to coach when tracker sends a message

### 6.2 Reviews
- Todoist-style list of trackers needing a weekly note
- Each item: tracker name, week dates, consistency score, note status (pending / done)
- Pending reviews at top, completed below
- Tap any item → tracker's week summary + note editor side by side
- Mark as done when note is complete

### 6.3 Insights (Coach)
- List of linked trackers
- Tap any tracker → their full Insights view (Pulse + Trends), read only
- Week-on-week comparison — select any two weeks, side-by-side with deltas highlighted

### 6.4 Side Menu — Coach Mode
- **Switch to Tracker** toggle (always visible)
- **Coach** badge visible in header to indicate active mode
- Profile
- Settings
- Request a Feature
- Help
- Rate the App
- Version
- Message from the Creator

---

## 7. Visual Differentiation — Coach Mode vs Tracker Mode

| Element | Tracker Mode | Coach Mode |
|---|---|---|
| Background base | Lavender white `#F7F6FA` | Cooler tint `#F3F6FA` |
| Card surface | Soft lilac gray `#EEEAF4` | Cooler gray `#E8EDF4` |
| Accent / CTA | Soft violet `#8A72C4` | Slate teal `#5A8AC4` |
| Header badge | None | **Coach** badge in slate teal |
| Role toggle label | "Switch to Coach" | "Switch to Tracker" |

Mode transition — subtle cross-fade on background and accent colour when toggling roles.

---

## 8. Notifications

Two daily push notifications per tracker. Times configurable in Settings.

| Notification | Default Time | Deep Link | Content |
|---|---|---|---|
| Morning | 7:00 am | Today — morning filter | Morning habits highlighted, evening dimmed |
| Evening | 9:30 pm | Today — evening filter | Unchecked habits flagged |

Additional notifications:
- Coach leaves weekly note → tracker notified → deep links to Chat → Coach tab
- Tracker sends message → coach notified → deep links to Chat thread
- Coach leaves comment → tracker notified → deep links to Chat → Coach tab

- Permission requested on first app launch
- Managed via Expo Notifications
- Push tokens stored in Supabase against user record
- Permission denied → Settings shows prompt to re-enable

---

## 9. Zepp / Steps Integration

- Step count is a manual entry field per day in v1
- Field labelled: *"Zepp sync coming soon"*
- Developer note in code: `// TODO: wire Zepp Health API here — OAuth flow required`
- Apple Health / OKOK scale integration explicitly out of scope
- Weight = single manual kg entry per week only

---

## 10. WhatsApp Export

Available on Pulse tab within Insights.

### Text Format
```
📅 Week: [date range]

✅ Habit Summary
• Eat: X/7
• Protein: X/7
• Water: X/7
• Steps: X/7
• Move: X/7
• Kriya: X/7
• Train: X/7
• Extra: X/7

⚖️ Weight: [start]kg → [end]kg ([change]kg)

🏆 Wins: [wins text]
🔁 Next Week: [adjustments text]

💬 Coach Note: [note text]
```
Copies to clipboard → opens WhatsApp.

### Image Format
- Weekly summary card rendered as PNG via Supabase Edge Function (Satori)
- Saved to camera roll
- WhatsApp share sheet opens automatically

### PDF Export — v2
Full weekly report as formatted PDF. Useful for coach sharing with clients.

### Custom Report Builder — v3
Select metrics, custom layout, export as image / PDF / CSV.

---

## 11. Data & Storage

- All data stored in Supabase (PostgreSQL)
- Offline queue via AsyncStorage — writes queued when offline, flushed on reconnection
- Offline indicator — amber dot in header, disappears on sync
- Historical weeks preserved indefinitely
- Data scoped by user via Row Level Security

---

## 12. Authentication

- Handled by Clerk (free Pro — student plan)
- Email + password in v1
- One account can hold both tracker and coach roles
- First login flow:
  - Tracker → set display name, notification times
  - Coach → enter tracker's 6-digit link code
- Session management and token refresh handled by Clerk

---

## 13. Out of Scope — v1

- Zepp auto-sync
- Apple Health / OKOK integration
- Multiple coaches per tracker
- Social or community features
- Paid tiers
- Custom habit input types
- PDF export (v2)
- Custom report builder (v3)
- AI recommendations (v3)
- CSV import / export (v3)

---

## 14. Future Versions

| Feature | Version |
|---|---|
| Zepp step auto-sync | v2 |
| PDF export | v2 |
| Apple Health weight sync | v2 |
| One coach → many trackers | v2 |
| Accountability partner mode | v2 |
| AI recommendations in Trends | v3 |
| Custom report builder | v3 |
| CSV import / export | v3 |

---

## 15. Testing

- Primary tester (tracker): iPhone
- Secondary tester (coach): Android (Pixel)
- Build distribution via Expo EAS free tier

---

*Document version: 2.0 — last updated May 2026*