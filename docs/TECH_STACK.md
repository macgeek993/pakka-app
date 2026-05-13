# Tech Stack Document
## Roz / Pakka — Consistency Tracker App — v1

---

## 1. Overview

This document defines every tool in the stack, why it exists, what it owns, and how it connects to everything else. Any AI coding agent working on this project must treat this as the source of truth for all technology decisions. Do not introduce new tools or swap existing ones without updating this document first.

---

## 2. Stack at a Glance

| Layer | Tool | Cost |
|---|---|---|
| Mobile framework | Expo (React Native) | Free |
| App builds + distribution | Expo EAS (free tier) | Free |
| Navigation | Expo Router v3 | Free |
| Styling | NativeWind v4 | Free |
| Animation | Moti (built on Reanimated) | Free |
| Authentication | Clerk (student Pro) | Free |
| Database + API | Supabase (free tier) | Free |
| Offline queue | AsyncStorage + NetInfo | Free |
| Image export | Supabase Edge Function (Satori) | Free |
| Push notifications | Expo Notifications | Free |
| Design reference | Figma (free tier) | Free |
| UI generation | Stitch by Google Labs / Magic Patterns | Free tier |

**Total monthly cost: $0**

---

## 3. Layer-by-Layer Detail

### 3.1 Expo (React Native)
**What it is:** A framework on top of React Native that abstracts the native layer, build tooling, and device APIs so you can build for iOS and Android from a single codebase.

**What it owns:**
- All mobile UI and screen logic
- Device API access — camera roll, notifications, clipboard, permissions
- Navigation via Expo Router
- Local state management via React context and useState

**Key packages:**
```
expo
expo-router
expo-notifications
expo-media-library
expo-clipboard
expo-linking
@react-native-async-storage/async-storage
@react-native-community/netinfo
moti
react-native-reanimated
```

**Platform targets:**
- iOS — primary tester on iPhone
- Android — coach tester on Pixel

---

### 3.2 Expo Router v3
**What it is:** File-system based navigation for Expo. Folder structure defines screens and routes — no manual screen registration needed.

**Why this over React Navigation:** Handles deep linking from push notifications almost automatically. Morning notification → `/today?filter=morning`. Evening notification → `/today?filter=evening`. React Navigation requires manual deep link wiring.

**Folder structure:**
```
app/
  (tabs)/
    today.jsx           → Today screen (centre button)
    week.jsx            → Week grid
    insights.jsx        → Insights (Pulse + Trends tabs)
    chat.jsx            → Chat (Coach + Journal tabs)
  coach/
    (tabs)/
      chat.jsx          → Coach Chat (tracker thread list)
      reviews.jsx       → Coach Reviews
      insights.jsx      → Coach Insights (tracker list)
  (auth)/
    login.jsx           → Login
    signup.jsx          → Sign up
  _layout.jsx           → Root layout, handles role-based nav switching
```

**Deep link map:**
| Notification | Deep Link | Behaviour |
|---|---|---|
| Morning | `/today?filter=morning` | Morning habits highlighted, evening dimmed |
| Evening | `/today?filter=evening` | Unchecked habits flagged |
| Coach note | `/chat?tab=coach` | Opens Chat → Coach tab |
| Coach message | `/chat?tab=coach` | Opens Chat → Coach tab |

---

### 3.3 NativeWind v4
**What it is:** Tailwind CSS for React Native. Allows Tailwind utility classes via the `className` prop on React Native components.

**Why this:** Stitch and Magic Patterns output Tailwind classes. NativeWind v4 means those classes translate to React Native with minimal rework.

**Setup:**
```javascript
// tailwind.config.js
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
}
```

**Standing instruction for all AI coding sessions:**
> Before writing any UI code, check whether the input is a web React component (uses div, p, className with standard Tailwind) or a React Native component (uses View, Text, NativeWind className). If the input is web React, convert it to React Native + NativeWind v4 before proceeding. Never use div, span, or p in React Native files.

---

### 3.4 Moti (Animation)
**What it is:** A declarative animation library for React Native built on top of `react-native-reanimated`. Simple API, works cleanly with Expo.

**Why this:** Powers the sun-to-moon background gradient transition on the Today screen. As time of day shifts, the background tone transitions smoothly between morning (lighter, warmer) and evening (deeper, cooler) within the Soft Dusk palette. Also used for card pop-up animations on the Week screen and mode-switch cross-fade between tracker and coach modes.

**What it owns:**
- Today screen background gradient transition (time-based)
- Week screen card pop-up open / close animation
- Coach / tracker mode switch cross-fade
- Any other micro-animations in the UI

**Usage pattern:**
```javascript
import { MotiView } from 'moti'

// Background gradient shift example
<MotiView
  animate={{ backgroundColor: isEvening ? '#2A2640' : '#F7F6FA' }}
  transition={{ type: 'timing', duration: 2000 }}
/>
```

**Does NOT own:** Navigation transitions (Expo Router), data fetching, notifications.

---

### 3.5 Clerk (Authentication)
**What it is:** Fully managed authentication and user management.

**What it owns:**
- User sign-up and login (email + password in v1)
- Session management and token refresh
- User roles: `tracker` and `coach` — one account can hold both, stored in `publicMetadata`
- JWT tokens passed to Supabase for RLS enforcement

**User metadata shape:**
```javascript
user.publicMetadata = {
  roles: ["tracker"] | ["coach"] | ["tracker", "coach"],
  displayName: string,
  activeRole: "tracker" | "coach"  // tracks current active mode
}
```

**First login flows:**
- Tracker → set display name and notification times
- Coach → enter tracker's 6-digit link code

**Supabase integration:**
- Clerk issues JWT on login
- Supabase verifies Clerk JWTs
- RLS policies use `auth.uid()` mapped to Clerk user ID
- Reference: https://clerk.com/docs/integrations/databases/supabase

---

### 3.6 Supabase (Database + API + Storage + Edge Functions)
**What it is:** Open-source backend on PostgreSQL. Hosted database, auto-generated REST API, file storage, and serverless edge functions.

**Why over Firebase:** Data is relational — users, weeks, habits, logs all linked. PostgreSQL handles this naturally. No custom Express server needed.

**What it owns:**
- All persistent data (see Database Schema document)
- Auto-generated REST API
- Row Level Security — access rules at database level
- Supabase Storage — weekly export PNG files
- Edge Functions — server-side image generation

**Supabase client setup:**
```javascript
import { createClient } from '@supabase/supabase-js'
import AsyncStorage from '@react-native-async-storage/async-storage'

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
    }
  }
)
```

**RLS policy logic (plain English — SQL in Schema doc):**
- Tracker reads and writes only their own data
- Coach reads data for linked trackers only
- Coach writes only to `coach_notes` and `coach_note_comments`, scoped to linked trackers
- No cross-user data access outside these rules

---

### 3.7 Offline Support (AsyncStorage + NetInfo)
**What it is:** Lightweight offline queue using two Expo libraries.

**How it works:**
1. Every write checks connection via `NetInfo`
2. Online → write directly to Supabase
3. Offline → serialise write to AsyncStorage under key `offline_queue`
4. Amber dot appears in header
5. Connection restored → queue flushes to Supabase in order
6. Failed writes stay in queue, retry on next connection

**Offline indicator:**
- Amber dot top right of header
- Label: "Offline — syncing when reconnected"
- Disappears when sync completes

**Queue item shape:**
```javascript
{
  id: uuid,
  table: "habit_logs" | "daily_notes" | "weekly_reflections",
  operation: "upsert" | "insert" | "update",
  payload: { ...rowData },
  timestamp: ISO string,
}
```

---

### 3.8 Supabase Edge Function — Image Export
**What it is:** Serverless Deno function. Takes week data as JSON, returns a PNG weekly summary card.

**Libraries inside:**
```
satori          // JSX → SVG
@resvg/resvg-js // SVG → PNG (Deno-compatible)
```

**Flow:**
1. User taps "Share as Image" on Pulse tab
2. App posts week data JSON to `/functions/v1/generate-report-image`
3. Edge function renders summary card as PNG
4. PNG returned to app
5. Saved to camera roll via `expo-media-library`
6. WhatsApp share sheet opens

---

### 3.9 Expo Notifications (Push Notifications)
**What it owns:**
- Permission request on first launch
- Device push token registration
- Token stored in Supabase against user record
- Two scheduled daily local notifications per device

| Notification | Default | Configurable | Deep Link |
|---|---|---|---|
| Morning | 7:00 am | Yes | `/today?filter=morning` |
| Evening | 9:30 pm | Yes | `/today?filter=evening` |

Additional event-triggered notifications (coach note, message, comment) sent via Supabase webhook → Expo push API in v2. Local only in MVP.

---

### 3.10 Figma (Design Reference)
**What it owns:**
- Master component library
- Soft Dusk colour palette and coach mode variant
- Typography system — DM Sans + DM Serif Display
- All screen designs before any code is written
- Single source of truth for visual decisions

**Workflow:**
1. Generate screen ideas in Stitch or Magic Patterns
2. Refine and store in Figma as permanent reference
3. Hand Figma frames to Gemini as visual context when building
4. Any design decision not in Figma doesn't exist yet

---

### 3.11 Stitch + Magic Patterns (UI Generation)
**Stitch:** Quick low-fidelity layouts and basic screens.
**Magic Patterns:** Data-driven UI — habit grids, dashboards, report cards.

Both output web React. All output goes into Figma first, then handed to Gemini for conversion to React Native + NativeWind v4 (see standing instruction in 3.3).

---

## 4. Design System — Soft Dusk Palette

### Tracker Mode
| Purpose | Hex |
|---|---|
| Background | `#F7F6FA` |
| Card surface | `#EEEAF4` |
| Text primary | `#28223A` |
| Text secondary | `#8C7EA0` |
| Accent / CTA | `#8A72C4` (soft violet) |
| Offline indicator | `#DEB84A` (warm amber) |
| Border | `#DDD8E8` |

### Coach Mode
| Purpose | Hex |
|---|---|
| Background | `#F3F6FA` (cooler tint) |
| Card surface | `#E8EDF4` |
| Accent / CTA | `#5A8AC4` (slate teal) |
| Coach badge | `#5A8AC4` |

### Habit Status Spectrum
| Status | Hex |
|---|---|
| Met (100%+) | `#72B08A` |
| Near (76–99%) | `#A8C8A0` |
| Partial (51–75%) | `#E8D490` |
| Low (26–50%) | `#EAB48A` |
| Missed (0–25%) | `#E89AAA` |
| Not logged | Background default |

### Typography
| Role | Font | Weight |
|---|---|---|
| Headers, week dates, report titles | DM Serif Display | Regular |
| Body, labels, numbers, navigation | DM Sans | Regular / Medium |

Both available via `expo-google-fonts`.

---

## 5. Environment Variables

Set in `.env.local` for development and EAS Secrets for production builds.

```bash
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=
```

**Never commit `.env.local` to version control.** Add to `.gitignore` before first commit.

---

## 6. Build + Deployment Flow

```
Code in Cursor (Gemini as primary agent)
        ↓
Push to GitHub
        ↓
EAS Build (eas build --platform all)
        ↓
iOS .ipa → install on iPhone via EAS link
Android .apk → install on Pixel via direct download
        ↓
OTA updates for JS-only changes (eas update)
```

For day-to-day development: use Expo Go on both devices. Only run full EAS builds when testing notifications or camera roll.

---

## 7. What Is Deliberately Not In This Stack

| Tool | Why excluded |
|---|---|
| WatermelonDB | Overkill for this data volume |
| Express / Node backend | Supabase auto-generated API replaces it |
| Heroku | No backend server needed |
| Redux / Zustand | React context is sufficient |
| Firebase | Supabase better suited for relational data |
| React Navigation | Expo Router covers all needs with less setup |
| Lottie | Moti is sufficient for the animations needed |

---

## 8. AI Coding Agent Standing Instructions

Any AI agent (Gemini, Claude, Codex) working on this project must follow these rules:

1. **Check input type before writing UI** — web React or React Native? Convert using NativeWind v4.
2. **Never use div, span, p, or non-NativeWind className in React Native files.**
3. **Always use Expo Router** — never import from `@react-navigation`.
4. **All writes must check NetInfo first** — never write directly to Supabase without offline queue check.
5. **Never hardcode Supabase URLs or keys** — always use environment variables.
6. **Never store auth tokens manually** — Clerk and Supabase handle all token management.
7. **Refer to Database Schema doc** before writing any Supabase query or table reference.
8. **Refer to PRD** before adding any feature or screen not already specified.
9. **Use Moti for all animations** — do not introduce Lottie or Animated API directly unless Moti cannot achieve the effect.
10. **Respect role context** — tracker mode and coach mode have different nav structures, colour bases, and data access patterns. Never mix them.

---

*Document version: 2.0 — last updated May 2026*