# Steam Dashboard — Design Spec

## Overview

A client-side React dashboard that connects to the Steam Web API to give users a personalized view of their game library, Steam Family shared games, favorites, and achievement tracking with community guides and personal notes.

**Target users:** Any Steam gamer who wants better visibility into their library, achievements, and family-shared games.

## Tech Stack

- **Framework:** React 18+ with TypeScript
- **Build:** Vite
- **Routing:** React Router v6
- **Data fetching & caching:** TanStack Query (React Query)
- **Global state:** Zustand (API key, theme, language, user prefs)
- **Styling:** Tailwind CSS with custom Nothing design tokens
- **i18n:** react-i18next with JSON locale files (English + Spanish at launch)
- **CORS proxy:** Minimal proxy function (deployable to Cloudflare Workers, Vercel Edge Functions, or Netlify Functions)

## Architecture

### Feature-Based Modular Structure

```
src/
  components/          # Shared Nothing design UI kit
  features/
    auth/              # API key entry, validation, storage
    library/           # Game library browsing, filtering, search
    family/            # Steam Family games, owners, shared progress
    favorites/         # Favorite games management
    achievements/      # Achievement tracker, guides, notes
  hooks/               # Shared hooks (useSteamApi, useLocalStorage, etc.)
  api/                 # Steam API client, types, query keys
  utils/               # Helpers (caching, JSON export/import, etc.)
  types/               # Shared TypeScript types
  locales/
    en.json            # English translations
    es.json            # Spanish translations
  App.tsx
  main.tsx
proxy/                 # CORS proxy (Cloudflare Worker / Vercel / Netlify)
```

Each feature module owns its own components, hooks, and API calls. Shared UI components live in `src/components/` as a Nothing design kit.

### No Backend

- Pure client-side SPA
- Steam API key stored in `localStorage`
- All user data (favorites, tracked achievements, notes, settings) stored in `localStorage`
- JSON export/import for backup and device transfer
- Steam API is the single source of truth for game/achievement data

### CORS Proxy

The Steam Web API does not support CORS. A minimal proxy (~20 lines) forwards requests and adds CORS headers. No business logic, no state. Deployable to:

- Cloudflare Workers (free tier)
- Vercel Edge Functions (free tier)
- Netlify Functions (free tier)

The proxy URL is configurable in settings so users can point to their own instance.

## Authentication

- **Steam API Key only** — users obtain a key from Steam and paste it into the app
- Key is validated by making a test API call on entry
- Key stored in `localStorage`, shown/hidden in settings
- Steam ID entered alongside the API key (or auto-detected from key validation)
- No server-side OAuth, no user accounts, no passwords

## Pages & Features

### 1. Library (Home)

The main hub. Shows the user's complete game library with powerful filtering.

**Stats bar (top):**
- Total games owned
- Total playtime hours
- Perfect games (100% achievements)
- Average completion percentage

**Filter bar:**
- Text search (by game name)
- Genre / Tags dropdown (Steam's built-in categories + community tags)
- Completion status: Completed / In Progress / Not Started / No Achievements
- Playtime: Sort/filter by hours played, recently played, never played
- Metacritic / review score filter
- Multiplayer / co-op filter
- Custom collections: User-created lists (e.g. "Play next", "Backlog", "Couch co-op night")
- Sort: Name, playtime, completion %, recently played, Metacritic score
- View toggle: Grid / List

**Game grid/list:**
- Game art thumbnail
- Game name
- Playtime and achievement progress (e.g. "40/42 · 95%")
- Progress bar
- Visual distinction for ownership:
  - Solid border = owned
  - Dotted border + red accent = Family shared game
  - White/black border (theme-dependent) = favorited
- Clicking a game navigates to the Achievement Tracker detail view

### 2. Family

Shows games available through Steam Family sharing and the user's progress on them.

**Member tabs:**
- "ALL" tab shows every shared game across all family members
- One tab per family member showing their shared games
- Each tab displays member name and game count

**Game list:**
- Game name and thumbnail
- Genre tags
- Owner name (highlighted in red)
- User's playtime on the shared game
- User's achievement progress (fraction + half-circle icon for in-progress)
- Games the user has never played are visually muted

### 3. Favorites

Simple grid of starred games.

- Games are favorited/unfavorited via a star toggle (available on game cards in Library and Family views, and on the game detail header in Achievement Tracker)
- Favorites page shows a clean grid of all starred games with white/black borders
- Same card format as Library but without filters — just the curated list
- Favorites stored in `localStorage` and included in JSON export

### 4. Achievement Tracker (Game Detail)

Per-game view focused on achievement hunting.

**Game header:**
- Game art banner
- Game name, total playtime
- Achievement progress: fraction + percentage + progress bar
- Favorite toggle (star)
- "Track" button to add game to a tracked games list

**Achievement tabs:**
- Locked (count) — default view, the achievements you're hunting
- Unlocked (count)
- All (count)

**Achievement rows:**
- Achievement icon
- Achievement name and description
- Global unlock percentage (e.g. "4.2% of players unlocked")
- Status badge: LOCKED (red) / UNLOCKED (muted)
- Expandable: click to reveal guide section

**Guide section (expanded):**
- **Community guide:** Fetched from Steam community guides via the Steam Web API (`ISteamRemoteStorage/GetPublishedFileDetails` or Steam community guide URLs). If no guide is available for a specific achievement, the section shows "No community guide available." Clearly labeled "COMMUNITY GUIDE".
- **User notes:** Personal notes written by the user. Labeled "MY NOTES". Editable inline. Stored in `localStorage`, included in JSON export.
- Sources are always explicitly labeled so the user knows what they're reading.
- AI-generated guides are deferred to a future release.

### 5. Settings

- **Steam API Key:** Input field with show/hide toggle
- **Steam ID:** Display field (auto-detected or manually entered)
- **Theme toggle:** Dark / Light (also accessible from nav bar)
- **Language:** English / Spanish (also accessible from nav bar)
- **CORS proxy URL:** Configurable endpoint
- **Data management:**
  - Export Data: Downloads all user data (favorites, notes, collections, tracked games, settings) as a single JSON file
  - Import Data: Loads a previously exported JSON file, merging or replacing current data
  - Clear All Data: Wipes all `localStorage` data with confirmation prompt

## Navigation

Top navigation bar:
- **Left:** STEAM.DASH logo/wordmark + page links (Library, Family, Favorites, Achievements)
- **Right:** Language toggle, theme toggle (moon/sun icon), username, settings gear icon
- Active page indicated by underline on the nav link

## Design System: Nothing

Industrial, minimal, monochrome aesthetic inspired by Nothing's design language.

### Design Tokens

**Dark theme (default):**
| Token | Value | Usage |
|-------|-------|-------|
| `bg-primary` | `#000000` | Page background |
| `bg-surface` | `#0A0A0A` | Cards, inputs, panels |
| `bg-elevated` | `#1A1A1A` | Hover states, icon backgrounds |
| `border-default` | `#333333` | Standard borders |
| `border-muted` | `#1A1A1A` | Subtle dividers |
| `text-primary` | `#FFFFFF` | Headings, primary content |
| `text-secondary` | `#CCCCCC` | Body text |
| `text-muted` | `#666666` | Labels, captions |
| `text-dim` | `#444444` | Disabled, unlocked achievements |
| `accent` | `#FF0000` | Family games, locked badges, red highlights |

**Light theme:**
| Token | Value | Usage |
|-------|-------|-------|
| `bg-primary` | `#FAFAFA` | Page background |
| `bg-surface` | `#FFFFFF` | Cards, inputs, panels |
| `bg-elevated` | `#F5F5F5` | Hover states, icon backgrounds |
| `border-default` | `#E0E0E0` | Standard borders |
| `border-muted` | `#EEEEEE` | Subtle dividers |
| `text-primary` | `#000000` | Headings, primary content |
| `text-secondary` | `#333333` | Body text |
| `text-muted` | `#999999` | Labels, captions |
| `text-dim` | `#CCCCCC` | Disabled, unlocked achievements |
| `accent` | `#FF0000` | Same across both themes |

### Typography

| Role | Font | Usage |
|------|------|-------|
| Headings | Space Grotesk (700, 600, 500) | Page titles, game names, section headers |
| Data | JetBrains Mono | Numbers, stats, playtime, achievement counts |
| Body | Inter | Descriptions, guide text, notes |

### Visual Rules

- **No border-radius** — all corners are sharp (0px)
- **Borders:** 1px solid for owned/standard elements, 1px dotted for Family shared elements
- **Favorite indicator:** Thicker border in primary text color (white in dark, black in light)
- **Progress bars:** 2-3px height, flat. White fill for owned, red fill for family games.
- **Spacing:** 4px base grid. Generous in nav/overview areas, tight in data-dense areas (game grids, achievement tables).
- **Animations:** Minimal. Subtle opacity transitions on hover. No bouncing, sliding, or decorative motion.
- **Red is the only color.** Everything else is grayscale.

### Component Library

| Category | Components |
|----------|-----------|
| Layout | `Container`, `Grid`, `Sidebar`, `Divider` |
| Typography | `Heading`, `Text`, `Label`, `Badge` |
| Input | `Button`, `Input`, `SearchBar`, `Select`, `Toggle` |
| Data | `Card`, `GameCard`, `AchievementRow`, `ProgressBar`, `Table` |
| Feedback | `Loader`, `EmptyState`, `Toast` |
| Navigation | `NavBar`, `Tabs`, `Breadcrumb` |

## Internationalization

- **Framework:** react-i18next
- **Languages at launch:** English (`en`), Spanish (`es`)
- **Locale files:** `src/locales/en.json`, `src/locales/es.json`
- **Namespacing:** Keys organized by feature (e.g. `library.filters.genre`, `achievements.status.locked`, `settings.exportData`)
- **Language toggle:** Accessible from nav bar and settings page
- **Detection:** Respects browser language on first visit, persisted to `localStorage` after manual selection
- **Infrastructure:** Adding new languages requires only adding a new JSON file and registering it — no code changes

## Data Flow

```
User enters Steam API Key
  → Stored in localStorage
  → All API calls go through: Browser → CORS Proxy → Steam Web API
  → Responses cached by TanStack Query (configurable stale time, default 15-30 min)
  → UI renders from cache, refetches on user action or stale timeout

User data (favorites, notes, collections, tracked games):
  → Stored in localStorage via Zustand persist middleware
  → Exportable as JSON file
  → Importable from JSON file
```

## Data Model (localStorage JSON)

```typescript
interface UserData {
  steamApiKey: string;
  steamId: string;
  theme: 'dark' | 'light';
  language: 'en' | 'es';
  proxyUrl: string;
  favorites: string[];                    // Array of Steam app IDs
  collections: {
    [collectionId: string]: {
      name: string;
      gameIds: string[];
    };
  };
  trackedGames: string[];                 // App IDs of games being tracked for achievements
  achievementNotes: {
    [appId: string]: {
      [achievementId: string]: string;    // User's personal notes per achievement
    };
  };
}
```

## Cache Strategy

- **TanStack Query** handles all caching
- Default stale time: 15 minutes
- On-demand refetch: user can manually refresh via a refresh button
- Heavy endpoints (full library, all achievements for a game) use longer stale times (30 min)
- Lightweight endpoints (player summary) use shorter stale times (5 min)
- No background sync — data only fetches when the user visits a page or triggers a refresh

## Steam API Endpoints Used

| Endpoint | Purpose |
|----------|---------|
| `IPlayerService/GetOwnedGames` | User's game library with playtime |
| `ISteamUser/GetPlayerSummaries` | User profile info, online status |
| `ISteamUserStats/GetPlayerAchievements` | Per-game achievement status |
| `ISteamUserStats/GetSchemaForGame` | Achievement names, descriptions, icons |
| `ISteamUserStats/GetGlobalAchievementPercentagesForApp` | Global unlock percentages |
| `IStoreService/GetAppList` or Store API | Game metadata (genre, tags, Metacritic) |
| `IFamilyGroupsService/GetSharedLibraryApps` | Family shared games |
| `IFamilyGroupsService/GetFamilyGroup` | Family member info |

## Deployment

The SPA and CORS proxy are deployed separately:

**Frontend (static SPA):**
- Deployable to Cloudflare Pages, Vercel, or Netlify
- Single `dist/` folder output from Vite build
- No server-side rendering needed

**CORS Proxy:**
- Cloudflare Worker, Vercel Edge Function, or Netlify Function
- ~20 lines of code, stateless
- Forwards requests to `api.steampowered.com` with CORS headers
- Proxy URL configurable in the app settings

## Future Enhancements (Out of Scope for V1)

- AI-generated achievement guides (bring your own LLM API key)
- Additional languages beyond English and Spanish
- Game recommendations based on library analysis
- Steam wishlist integration
- Price tracking and sale notifications
- Social features (share collections, compare progress with friends)
