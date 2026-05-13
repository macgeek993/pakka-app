# Component Spec Document (7A)
## Pakka — Consistency Tracker App — v1

---

## 1. Overview

This document defines the complete visual language of Pakka. It covers design tokens, typography, every UI component with its states and prop interface, screen-level layout specs, animation specs, and the icon system. Any AI coding agent must refer to this document before writing any UI code. Never hardcode colour values, font sizes, or spacing — always reference the tokens defined here.

---

## 2. Design Tokens

### 2.1 Colours — Tracker Mode

```javascript
colors: {
  background: {
    base: '#F7F6FA',        // lavender white — main app background
    card: '#EEEAF4',        // soft lilac gray — card surfaces
    elevated: '#E8E4F0',    // slightly darker — nested cards, inputs
  },
  text: {
    primary: '#28223A',     // deep plum
    secondary: '#8C7EA0',   // muted mauve
    disabled: '#C4B8D4',    // very muted
    inverse: '#F7F6FA',     // on dark backgrounds
  },
  accent: {
    tracker: '#8A72C4',     // soft violet — CTAs, active states, tracker mode
    trackerLight: '#C4B8E8', // light violet — backgrounds, badges
  },
  border: {
    default: '#DDD8E8',     // standard border
    strong: '#C4B8D4',      // emphasized border
  },
  status: {
    met: '#72B08A',         // muted emerald
    nearMet: '#A8C8A0',     // soft sage light
    partial: '#E8D490',     // pale gold
    low: '#EAB48A',         // dusty peach
    missed: '#E89AAA',      // soft red
    notLogged: '#E8E4F0',   // background elevated
  },
  feedback: {
    offline: '#DEB84A',     // warm amber — offline indicator
    error: '#E89AAA',       // soft red — reuses missed colour
    success: '#72B08A',     // muted emerald — reuses met colour
  },
  morning: {
    gradientStart: '#F7F5EE', // warm morning tone
    gradientEnd: '#F7F6FA',   // neutral
  },
  evening: {
    gradientStart: '#F7F6FA', // neutral
    gradientEnd: '#2A2440',   // deep dusk — evening base
  },
}
```

### 2.2 Colours — Coach Mode

```javascript
colors_coach: {
  background: {
    base: '#F3F6FA',        // cooler tint — distinct from tracker
    card: '#E8EDF4',        // cooler gray
    elevated: '#DDE4EE',
  },
  accent: {
    coach: '#5A8AC4',       // slate teal — CTAs in coach mode
    coachLight: '#B0CCE8',  // light teal — badges, backgrounds
  },
  // All other tokens inherit from tracker mode colours
}
```

### 2.3 Spacing Scale

```javascript
spacing: {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
}
```

### 2.4 Border Radius

```javascript
radius: {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,   // fully rounded — pills, dots, avatars
}
```

### 2.5 Shadows

```javascript
shadows: {
  sm: {
    shadowColor: '#28223A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#28223A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  lg: {
    shadowColor: '#28223A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.10,
    shadowRadius: 20,
    elevation: 8,
  },
}
```

### 2.6 Opacity

```javascript
opacity: {
  disabled: 0.4,
  dimmed: 0.6,
  overlay: 0.5,   // background overlay behind card pop-ups
}
```

---

## 3. Typography

### 3.1 Font Families

```javascript
fonts: {
  display: 'DMSerifDisplay_400Regular',   // DM Serif Display — headers only
  body: 'DMSans_400Regular',              // DM Sans Regular — body, labels
  bodyMedium: 'DMSans_500Medium',         // DM Sans Medium — emphasis
  bodyBold: 'DMSans_700Bold',             // DM Sans Bold — strong emphasis
}
```

### 3.2 Type Scale

| Token | Font | Size | Weight | Line Height | Usage |
|---|---|---|---|---|---|
| `display.xl` | DM Serif Display | 32 | 400 | 40 | App name, splash |
| `display.lg` | DM Serif Display | 24 | 400 | 32 | Week date header, report title |
| `display.md` | DM Serif Display | 20 | 400 | 28 | Section headers |
| `heading.lg` | DM Sans | 18 | 700 | 24 | Screen titles |
| `heading.md` | DM Sans | 16 | 500 | 22 | Card titles, tab headers |
| `heading.sm` | DM Sans | 14 | 500 | 20 | List item titles |
| `body.lg` | DM Sans | 16 | 400 | 24 | Body text, notes |
| `body.md` | DM Sans | 14 | 400 | 20 | Standard body |
| `body.sm` | DM Sans | 12 | 400 | 18 | Secondary body, captions |
| `label.lg` | DM Sans | 14 | 500 | 20 | Habit labels, nav labels |
| `label.md` | DM Sans | 12 | 500 | 16 | Small labels, tags |
| `label.sm` | DM Sans | 11 | 500 | 14 | Very small labels |
| `number.lg` | DM Sans | 28 | 700 | 32 | Large metric numbers |
| `number.md` | DM Sans | 20 | 500 | 24 | Summary card numbers |
| `number.sm` | DM Sans | 14 | 500 | 18 | Inline numbers |
| `caption` | DM Sans | 11 | 400 | 14 | Timestamps, footnotes |

---

## 4. Components

---

### 4.1 HabitRow
The primary logging row on the Today screen. Renders different input controls based on habit input type.

**Visual:** Full-width row with habit icon and label on left, input control in centre/right, status dot on far right. Subtle bottom border separating rows.

**States:** default, logging (input active), completed (status met), missed, disabled (future day)

**Variants by input type:**
- `boolean` — single tap circle toggle
- `fraction` — three-segment tap selector (0 / ½ / 1)
- `numeric` — tap to open inline number input with unit label
- `boolean_with_note` — toggle + text field appears below when toggled on
- `boolean_with_selector` — toggle + selector chips appear below when toggled on

**Props:**
```typescript
interface HabitRowProps {
  habit: {
    id: string
    label: string
    icon: string
    inputType: 'boolean' | 'fraction' | 'numeric' | 'boolean_with_note' | 'boolean_with_selector'
    goalThreshold?: number
    goalUnit?: string
    secondaryType?: 'note' | 'selector'
    secondaryOptions?: string[]
  }
  log?: {
    primaryValue: string | null
    secondaryValue: string | null
    status: 'met' | 'partial' | 'missed' | null
    statusIsOverridden: boolean
  }
  isToday: boolean
  onLogChange: (primaryValue: string, secondaryValue?: string) => void
  onStatusOverride: (status: 'met' | 'partial' | 'missed') => void
}
```

---

### 4.2 StatusDot
Colour indicator showing habit completion status. Tappable to override.

**Visual:** Small filled circle, 12px diameter. Colour maps to status spectrum. Tap opens a three-option override picker (met / partial / missed as colour swatches).

**States:** met, partial, missed, notLogged, overridden (shows a small edit indicator)

**Props:**
```typescript
interface StatusDotProps {
  status: 'met' | 'partial' | 'missed' | null
  isOverridden: boolean
  numericPercent?: number   // for spectrum interpolation on numeric habits
  onOverride: (status: 'met' | 'partial' | 'missed') => void
  size?: 'sm' | 'md'       // sm = 10px, md = 12px (default)
}
```

---

### 4.3 WeekGrid
The full habit grid on the Week screen. Container component that renders GridCells.

**Visual:** Table layout. Left column = habit icon + label. 7 day columns. Row for each active habit.

**Variants:** `compressed` (colour only, no text in cells) | `expanded` (value + colour in cells)

**Props:**
```typescript
interface WeekGridProps {
  habits: Habit[]
  logs: HabitLog[]        // all logs for the week
  weekDates: Date[]       // array of 7 dates Mon–Sun
  variant: 'compressed' | 'expanded'
  todayIndex: number      // 0–6, which column is today
  onCellTap: (habitId: string, date: Date) => void
  onRowTap: (habitId: string) => void
  onColumnTap: (date: Date) => void
}
```

---

### 4.4 GridCell
Individual cell in the WeekGrid.

**Visual:** Rounded rectangle, colour fill based on status spectrum. In expanded mode shows logged value as text.

**States:** met, partial, missed, notLogged, today (highlighted border), selected (tapped state)

**Props:**
```typescript
interface GridCellProps {
  status: 'met' | 'partial' | 'missed' | null
  numericPercent?: number
  value?: string            // shown in expanded mode only
  isToday: boolean
  inputType: string         // determines colour calculation
  onTap: () => void
}
```

---

### 4.5 CardPopup
Overlay card that slides up from the bottom. Used for day detail and habit week detail on Week screen, and day/week cells on Trends.

**Visual:** White card with rounded top corners (radius.xl), slides up over a dimmed background overlay. X button top right. Handle bar at top centre.

**States:** hidden, animating-in, visible, animating-out

**Props:**
```typescript
interface CardPopupProps {
  isVisible: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  snapPoint?: 'half' | 'full'   // how tall the card opens
}
```

---

### 4.6 CoachNoteCard
Displays the coach's weekly note. Appears on Today screen and pinned at top of Chat → Coach tab.

**Visual:** Soft card with coach accent colour left border stripe. Coach label at top, note text below. On Today screen — compact read-only. In Chat — slightly expanded, tappable to open full thread.

**States:** empty (no note yet — shows placeholder text), populated, unread (subtle highlight)

**Props:**
```typescript
interface CoachNoteCardProps {
  noteText: string | null
  weekLabel: string           // e.g. "Week of 5–11 May"
  coachName: string
  isUnread: boolean
  context: 'today' | 'chat'  // controls size and tap behaviour
  onTap?: () => void
}
```

---

### 4.7 MessageBubble
Individual message in the Chat thread.

**Visual:** Rounded bubble. Sent messages (by current user) — right-aligned, accent colour background. Received messages — left-aligned, card background. Timestamp below bubble in caption style.

**Variants:** `sent` | `received`

**Props:**
```typescript
interface MessageBubbleProps {
  text: string
  timestamp: string         // formatted time string
  variant: 'sent' | 'received'
  isRead?: boolean          // shown as read receipt on sent messages
  authorName?: string       // shown above received messages (coach name or tracker name)
}
```

---

### 4.8 SummaryCard
Metric display card on Pulse tab. Shows a single calculated metric.

**Visual:** Card with metric label at top, large number below, optional unit or change indicator. Soft background.

**Props:**
```typescript
interface SummaryCardProps {
  label: string           // e.g. "Movement Days"
  value: number | string  // e.g. 5 or "78kg"
  unit?: string           // e.g. "/ 7" or "kg"
  change?: number         // week-on-week delta, shown with + / - sign
  changeDirection?: 'up' | 'down' | 'neutral'
}
```

---

### 4.9 ConsistencyBar
Habit completion percentage bar on Pulse tab.

**Visual:** Full-width row. Habit icon + label on left, filled bar in centre (colour = status spectrum colour for that %), percentage number on right.

**Props:**
```typescript
interface ConsistencyBarProps {
  habit: { label: string; icon: string }
  percent: number         // 0–100
  previousPercent?: number // for week-on-week comparison, shown as ghost bar
}
```

---

### 4.10 HeatMapCell
Individual day cell on the Trends heat map calendar.

**Visual:** Square cell, colour fill based on daily completion %. Rounded corners (radius.sm). Date number inside in small text if space allows.

**States:** notLogged (gray), missed (soft red) → met (muted emerald) via spectrum

**Props:**
```typescript
interface HeatMapCellProps {
  date: Date
  completionPercent: number | null   // null = not logged
  isToday: boolean
  onTap: (date: Date) => void
}
```

---

### 4.11 StreakCell
Individual week cell on the habit streak grid.

**Visual:** Rectangular cell, colour fill based on that habit's completion % for that week. Rounded corners.

**Props:**
```typescript
interface StreakCellProps {
  weekStartDate: Date
  habitId: string
  completionPercent: number | null
  onTap: (weekStartDate: Date, habitId: string) => void
}
```

---

### 4.12 BottomNavBar
The main navigation bar. Two variants — tracker (5-part) and coach (4-part).

**Visual:** Fixed bottom bar, background matches mode (tracker or coach base colour). Active tab icon uses bold/fill weight + accent colour. Inactive tabs use regular weight + secondary text colour. Today button (tracker only) is elevated — larger, circular, accent background.

**Tracker variant items:** Week, Insights, Today (centre, elevated), Chat, Menu
**Coach variant items:** Chat, Reviews, Insights, Menu

**Props:**
```typescript
interface BottomNavBarProps {
  variant: 'tracker' | 'coach'
  activeTab: string
  onTabPress: (tab: string) => void
  chatUnreadCount?: number    // badge on Chat tab
  reviewsPendingCount?: number // badge on Reviews tab (coach only)
}
```

---

### 4.13 SideMenu
Slide-in overlay menu from the right.

**Visual:** Full-height panel, 80% screen width, background = card colour for active mode. Dimmed overlay on left remainder. User avatar (initials) + name + email at top. Menu items as full-width tappable rows with icon + label. Role toggle at top of items list if dual role.

**States:** hidden, visible

**Props:**
```typescript
interface SideMenuProps {
  isVisible: boolean
  onClose: () => void
  user: { displayName: string; email: string; roles: string[]; activeRole: string }
  onNavigate: (destination: string) => void
  onRoleSwitch: () => void
  appVersion: string
}
```

---

### 4.14 RoleToggle
The mode-switch control inside the side menu.

**Visual:** Full-width row with two states — "Switch to Coach" (in tracker mode) or "Switch to Tracker" (in coach mode). Shows current mode label + accent colour indicator. Animated cross-fade on switch.

**Props:**
```typescript
interface RoleToggleProps {
  activeRole: 'tracker' | 'coach'
  onSwitch: () => void
  isLoading?: boolean   // while role switch is saving
}
```

---

### 4.15 OfflineIndicator
Amber dot in the app header indicating offline state.

**Visual:** Small filled circle (8px), warm amber colour (`#DEB84A`). Appears in top right of header. Fades in when offline, fades out when sync completes.

**Props:**
```typescript
interface OfflineIndicatorProps {
  isOffline: boolean
  isSyncing?: boolean   // shows subtle pulse animation while queue is flushing
}
```

---

### 4.16 CheatMealCounter
Tap-based counter for daily cheat meals on Today screen.

**Visual:** Horizontal row — minus button, count number, plus button. Count displayed in `number.md` style. Buttons are circular, outlined. Minus button disabled when count = 0.

**Props:**
```typescript
interface CheatMealCounterProps {
  count: number
  onIncrement: () => void
  onDecrement: () => void
  max?: number    // optional cap — default no max
}
```

---

### 4.17 FractionSelector
Three-state tap selector for the Protein habit.

**Visual:** Three connected pill segments — 0, ½, 1. Selected segment fills with accent colour. Unselected segments are outlined.

**Props:**
```typescript
interface FractionSelectorProps {
  value: 0 | 0.5 | 1 | null
  onChange: (value: 0 | 0.5 | 1) => void
  disabled?: boolean
}
```

---

### 4.18 SelectorChips
Multi-option chip selector for Trainer (T/S) and Kriya (SK/PS/SK+PS) habits.

**Visual:** Row of pill chips. Selected chip fills with accent colour. Unselected chips are outlined. Only one chip selectable at a time.

**Props:**
```typescript
interface SelectorChipsProps {
  options: string[]           // e.g. ['T', 'S'] or ['SK', 'PS', 'SK+PS']
  selected: string | null
  onChange: (selected: string) => void
  disabled?: boolean
}
```

---

### 4.19 TimeGradientBackground
The animated background on the Today screen that shifts between morning and evening tones.

**Visual:** Full-screen background colour that transitions smoothly based on time of day. Not a literal image — a colour interpolation. Uses Moti animated background colour.

**Time zones:**
- 6am–12pm: morning gradient (`#F7F5EE` → `#F7F6FA`)
- 12pm–6pm: neutral (`#F7F6FA`)
- 6pm–12am: evening deepens progressively toward `#2A2440`
- 12am–6am: deep evening (`#2A2440`)

**Props:**
```typescript
interface TimeGradientBackgroundProps {
  currentHour: number     // 0–23
  children: React.ReactNode
}
```

---

### 4.20 EmptyState
Reusable empty state component for screens and tabs with no data.

**Visual:** Centred layout — Phosphor icon at top (large, secondary colour), heading below, body text below that, optional CTA button.

**Props:**
```typescript
interface EmptyStateProps {
  icon: string              // Phosphor icon name
  heading: string
  body: string
  ctaLabel?: string
  onCta?: () => void
}
```

---

### 4.21 OnboardingStep
Step card used in the onboarding flow.

**Visual:** Full-screen card with progress dots at top, heading in display font, content area in centre, primary CTA button at bottom, optional skip link.

**Props:**
```typescript
interface OnboardingStepProps {
  totalSteps: number
  currentStep: number
  heading: string
  children: React.ReactNode
  ctaLabel: string
  onCta: () => void
  skipLabel?: string
  onSkip?: () => void
}
```

---

### 4.22 LinkCodeDisplay
The 6-digit link code displayed in Settings → Coach Link.

**Visual:** Large monospaced display of the 6 characters with generous spacing. Below it — expiry countdown ("Expires in 23h 45m") and a Regenerate button. Copy button alongside the code.

**Props:**
```typescript
interface LinkCodeDisplayProps {
  code: string
  expiresAt: string       // ISO timestamp
  onRegenerate: () => void
  onCopy: () => void
}
```

---

## 5. Screen-Level Layout Specs

```javascript
layout: {
  safeAreaTop: 'dynamic',          // use useSafeAreaInsets()
  safeAreaBottom: 'dynamic',
  headerHeight: 56,                // pts
  bottomNavHeight: 64,             // pts (80 for tracker — Today button taller)
  screenPadding: 16,               // horizontal padding on all screens
  cardPadding: 16,                 // internal padding on cards
  sectionGap: 24,                  // vertical gap between sections
  listItemHeight: 56,              // standard list row height
  habitRowHeight: 64,              // habit row on Today (taller for breathing room)
  gridCellSize: 36,                // week grid cell — compressed
  gridCellSizeExpanded: 48,        // week grid cell — expanded
  heatMapCellSize: 28,             // heat map calendar cell
  streakCellWidth: 32,             // streak grid cell width
  streakCellHeight: 28,            // streak grid cell height
}
```

---

## 6. Animation Specs

All animations use Moti unless otherwise noted.

| Animation | Component | Duration | Easing | Trigger |
|---|---|---|---|---|
| Background gradient shift | TimeGradientBackground | 2000ms | `timing` | Hour changes |
| Mode switch cross-fade | Root layout | 400ms | `timing` | Role toggle tap |
| Card pop-up slide up | CardPopup | 300ms | `spring` (damping 20) | Cell/row tap |
| Card pop-up dismiss | CardPopup | 200ms | `timing` | Outside tap or X |
| Side menu slide in | SideMenu | 280ms | `spring` (damping 24) | ☰ tap |
| Side menu slide out | SideMenu | 200ms | `timing` | Outside tap or close |
| Offline dot fade in | OfflineIndicator | 300ms | `timing` | Goes offline |
| Offline dot fade out | OfflineIndicator | 500ms | `timing` | Sync complete |
| Offline dot pulse | OfflineIndicator | 800ms loop | `easeInOut` | While syncing |
| Welcome wordmark fade in | Welcome screen | 600ms | `timing`, delay 200ms | Screen mount |
| Welcome tagline fade in | Welcome screen | 600ms | `timing`, delay 600ms | After wordmark |
| Welcome buttons fade in | Welcome screen | 400ms | `timing`, delay 1000ms | After tagline |
| Status dot override picker | StatusDot | 200ms | `spring` | Dot tap |
| Habit row secondary expand | HabitRow | 250ms | `spring` | Toggle on |
| Tab badge pop | BottomNavBar | 200ms | `spring` (bouncy) | Unread count increases |

---

## 7. Icon System

**Library:** Phosphor Icons — `phosphor-react-native`

**Import pattern:**
```javascript
import { CalendarBlank, ChartBar, House, ChatCircle, List } from 'phosphor-react-native'
```

**Weight usage:**
- Active nav tab icon: `weight="fill"`
- Inactive nav tab icon: `weight="regular"`
- Action icons (buttons, CTAs): `weight="regular"`
- Decorative / illustrative icons (empty states): `weight="thin"`
- Status icons (online, offline): `weight="fill"`

**Size scale:**
```javascript
iconSizes: {
  xs: 16,
  sm: 20,
  md: 24,    // standard
  lg: 32,
  xl: 48,    // empty state illustrations
}
```

**Icon map:**

| Purpose | Phosphor Icon | Weight |
|---|---|---|
| Today / home (nav) | `House` | fill / regular |
| Week / calendar (nav) | `CalendarBlank` | fill / regular |
| Insights / chart (nav) | `ChartBar` | fill / regular |
| Chat / message (nav) | `ChatCircle` | fill / regular |
| Reviews / clipboard (nav) | `ClipboardText` | fill / regular |
| Menu / hamburger | `List` | regular |
| Close / X | `X` | regular |
| Arrow left | `ArrowLeft` | regular |
| Arrow right | `ArrowRight` | regular |
| Plus | `Plus` | regular |
| Minus | `Minus` | regular |
| Send | `PaperPlaneRight` | fill |
| Edit / pencil | `PencilSimple` | regular |
| Settings / gear | `Gear` | regular |
| Drag handle | `DotsSixVertical` | regular |
| Check / tick | `Check` | bold |
| Search | `MagnifyingGlass` | regular |
| Bell / notifications | `Bell` | regular |
| Share / export | `ShareNetwork` | regular |
| Save to camera roll | `DownloadSimple` | regular |
| Trash / delete | `Trash` | regular |
| Offline / no wifi | `WifiSlash` | fill |
| Sun (morning) | `Sun` | fill |
| Moon (evening) | `Moon` | fill |
| Lock | `Lock` | regular |
| Eye (show password) | `Eye` | regular |
| Eye off (hide password) | `EyeSlash` | regular |
| User / person | `User` | regular |
| Star / coach badge | `Medal` | fill |
| Copy | `Copy` | regular |
| Refresh / regenerate | `ArrowsClockwise` | regular |
| Coach note | `NotePencil` | regular |
| Journal / reflection | `BookOpen` | regular |
| Streak / fire | `Lightning` | fill |

---

## 8. Component Usage by Screen

| Screen | Components used |
|---|---|
| Welcome | — (custom layout, Moti animations) |
| Onboarding | OnboardingStep |
| Today | TimeGradientBackground, HabitRow, StatusDot, CoachNoteCard, CheatMealCounter, FractionSelector, SelectorChips, OfflineIndicator |
| Week | WeekGrid, GridCell, CardPopup, OfflineIndicator |
| Insights — Pulse | SummaryCard, ConsistencyBar, CardPopup |
| Insights — Trends | HeatMapCell, StreakCell, CardPopup |
| Chat — Coach | CoachNoteCard, MessageBubble, EmptyState |
| Chat — Journal | EmptyState |
| Coach Chat | MessageBubble, CoachNoteCard, EmptyState |
| Coach Reviews | SummaryCard, EmptyState |
| Coach Insights | ConsistencyBar, HeatMapCell, StreakCell |
| Settings | LinkCodeDisplay |
| Habit Edit | SelectorChips, FractionSelector |
| Side Menu | SideMenu, RoleToggle |
| All screens | BottomNavBar, OfflineIndicator |

---

*Document version: 1.0 — last updated May 2026*
