# Pakka — Documentation

Read in this order:
1. PRD.md — what the app is and does
2. TECH_STACK.md — every tool and why
3. DATABASE_SCHEMA.md — all tables, fields, relationships
4. SCREEN_NAV_MAP.md — every screen and how they connect
5. API_DATA_FLOW.md — what the app reads and writes at each action
6. NOTIFICATION_LOGIC.md — notification triggers and behaviour
7. COMPONENT_SPEC.md — UI components and design system
8. CHANGELOG.md — build history

## Component Docs

When starting a build session for a specific screen, paste `components/CORE.md` first always, then the relevant component file. CORE.md is the foundation everything else depends on.

- `components/CORE.md` — tokens, typography, layout constants, theme file
- `components/LOGGING.md` — HabitRow, StatusDot, FractionSelector, SelectorChips, CheatMealCounter
- `components/DISPLAY.md` — WeekGrid, GridCell, HeatMapCell, StreakCell, SummaryCard, ConsistencyBar
- `components/SHELL.md` — BottomNavBar, SideMenu, RoleToggle, CardPopup, OfflineIndicator
- `components/CHAT.md` — MessageBubble, CoachNoteCard
- `components/MISC.md` — EmptyState, OnboardingStep, LinkCodeDisplay, TimeGradientBackground