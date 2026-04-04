# Steam Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a client-side React dashboard that connects to the Steam Web API to display game libraries, Steam Family shared games, favorites, and achievement tracking with community guides and personal notes.

**Architecture:** Feature-based modular SPA with React + TypeScript + Vite. TanStack Query for API caching, Zustand for global state persisted to localStorage, Tailwind CSS with custom Nothing design tokens. A minimal CORS proxy forwards Steam API requests. react-i18next for English/Spanish i18n.

**Tech Stack:** React 18, TypeScript, Vite, TanStack Query, Zustand, Tailwind CSS, react-i18next, React Router v6

---

## File Map

```
my-steam-dashboard/
├── proxy/
│   ├── cloudflare-worker.js          # Cloudflare Workers CORS proxy
│   ├── vercel-edge.ts                # Vercel Edge Function CORS proxy
│   └── netlify-function.ts           # Netlify Function CORS proxy
├── src/
│   ├── main.tsx                      # App entry point, providers
│   ├── App.tsx                       # Router + layout
│   ├── i18n.ts                       # i18next configuration
│   ├── locales/
│   │   ├── en.json                   # English translations
│   │   └── es.json                   # Spanish translations
│   ├── types/
│   │   └── steam.ts                  # Steam API response types + UserData interface
│   ├── api/
│   │   ├── steam-client.ts           # Steam API client (fetch wrapper via proxy)
│   │   ├── query-keys.ts             # TanStack Query key factories
│   │   └── queries.ts                # TanStack Query hooks (useOwnedGames, usePlayerAchievements, etc.)
│   ├── stores/
│   │   └── user-store.ts             # Zustand store (API key, prefs, favorites, notes, collections)
│   ├── hooks/
│   │   └── use-data-export.ts        # JSON export/import logic
│   ├── components/
│   │   ├── Container.tsx             # Max-width centered container
│   │   ├── Divider.tsx               # Horizontal divider line
│   │   ├── Heading.tsx               # Space Grotesk heading (h1-h4)
│   │   ├── Text.tsx                  # Inter body text
│   │   ├── Label.tsx                 # Uppercase monospace label
│   │   ├── Badge.tsx                 # Tag/status badge
│   │   ├── Button.tsx                # Primary/secondary/danger/ghost variants
│   │   ├── Input.tsx                 # Text input with label
│   │   ├── SearchBar.tsx             # Search input with icon
│   │   ├── Select.tsx                # Dropdown select
│   │   ├── Toggle.tsx                # On/off toggle switch
│   │   ├── ProgressBar.tsx           # Thin progress bar (white/red variants)
│   │   ├── Loader.tsx                # Loading spinner/skeleton
│   │   ├── EmptyState.tsx            # Empty state placeholder
│   │   ├── Toast.tsx                 # Toast notification
│   │   ├── Tabs.tsx                  # Tab navigation component
│   │   └── NavBar.tsx                # Top navigation bar
│   ├── features/
│   │   ├── auth/
│   │   │   ├── AuthGate.tsx          # Wraps app, shows setup if no API key
│   │   │   └── ApiKeySetup.tsx       # API key + Steam ID entry form
│   │   ├── library/
│   │   │   ├── LibraryPage.tsx       # Main library page with stats + filters + grid
│   │   │   ├── StatsBar.tsx          # Top stats row (total games, playtime, etc.)
│   │   │   ├── FilterBar.tsx         # Search + filter dropdowns + view toggle
│   │   │   ├── GameGrid.tsx          # Grid view of game cards
│   │   │   ├── GameList.tsx          # List view of games
│   │   │   └── GameCard.tsx          # Individual game card (owned/family/favorited variants)
│   │   ├── family/
│   │   │   ├── FamilyPage.tsx        # Family page with member tabs + game list
│   │   │   ├── MemberTabs.tsx        # Family member tab selector
│   │   │   └── FamilyGameRow.tsx     # Single family game row
│   │   ├── favorites/
│   │   │   └── FavoritesPage.tsx     # Favorites grid page
│   │   ├── achievements/
│   │   │   ├── AchievementsPage.tsx  # Per-game achievement detail page
│   │   │   ├── GameHeader.tsx        # Game banner + progress + actions
│   │   │   ├── AchievementRow.tsx    # Single achievement row (expandable)
│   │   │   └── GuideSection.tsx      # Community guide + user notes (expanded view)
│   │   └── settings/
│   │       └── SettingsPage.tsx      # Settings form (API key, theme, language, export/import)
│   └── test/
│       ├── setup.ts                  # Vitest setup (jsdom, testing-library)
│       ├── stores/
│       │   └── user-store.test.ts    # Zustand store tests
│       ├── api/
│       │   └── steam-client.test.ts  # Steam API client tests
│       ├── hooks/
│       │   └── use-data-export.test.ts
│       ├── components/
│       │   ├── Button.test.tsx       # Button component tests
│       │   ├── Badge.test.tsx        # Badge component tests
│       │   ├── ProgressBar.test.tsx  # ProgressBar component tests
│       │   ├── Tabs.test.tsx         # Tabs component tests
│       │   └── NavBar.test.tsx       # NavBar component tests
│       └── features/
│           ├── auth/
│           │   └── ApiKeySetup.test.tsx
│           ├── library/
│           │   ├── StatsBar.test.tsx
│           │   ├── FilterBar.test.tsx
│           │   └── GameCard.test.tsx
│           ├── family/
│           │   └── FamilyGameRow.test.tsx
│           ├── achievements/
│           │   ├── AchievementRow.test.tsx
│           │   └── GuideSection.test.tsx
│           └── settings/
│               └── SettingsPage.test.tsx
├── index.html
├── tailwind.config.ts
├── postcss.config.js
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── vitest.config.ts
├── package.json
├── .gitignore
└── .env.example
```

---

### Task 1: Project Scaffolding + Vite + Tailwind + Nothing Design Tokens

**Files:**
- Create: `package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `tailwind.config.ts`, `postcss.config.js`, `src/main.tsx`, `src/App.tsx`, `.gitignore`, `.env.example`

- [ ] **Step 1: Initialize Vite project**

```bash
cd /home/jorius/Repositories/GitHub/Private/my-steam-dashboard
npm create vite@latest . -- --template react-ts
```

When prompted, confirm overwriting the existing directory.

- [ ] **Step 2: Install core dependencies**

```bash
npm install react-router-dom @tanstack/react-query zustand react-i18next i18next i18next-browser-languagedetector
npm install -D tailwindcss @tailwindcss/vite vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom @types/node
```

- [ ] **Step 3: Configure Tailwind with Nothing design tokens**

Replace `tailwind.config.ts`:

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    fontFamily: {
      heading: ['"Space Grotesk"', "sans-serif"],
      mono: ['"JetBrains Mono"', "monospace"],
      body: ['"Inter"', "sans-serif"],
    },
    extend: {
      colors: {
        nothing: {
          bg: "var(--bg-primary)",
          surface: "var(--bg-surface)",
          elevated: "var(--bg-elevated)",
          "border-default": "var(--border-default)",
          "border-muted": "var(--border-muted)",
          "text-primary": "var(--text-primary)",
          "text-secondary": "var(--text-secondary)",
          "text-muted": "var(--text-muted)",
          "text-dim": "var(--text-dim)",
          accent: "#FF0000",
        },
      },
      borderRadius: {
        none: "0px",
      },
    },
  },
  plugins: [],
};

export default config;
```

- [ ] **Step 4: Configure Vite with Tailwind plugin**

Replace `vite.config.ts`:

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

- [ ] **Step 5: Create CSS with Nothing theme variables**

Replace `src/index.css`:

```css
@import "tailwindcss";

@theme {
  --font-heading: "Space Grotesk", sans-serif;
  --font-mono: "JetBrains Mono", monospace;
  --font-body: "Inter", sans-serif;

  --color-nothing-bg: var(--bg-primary);
  --color-nothing-surface: var(--bg-surface);
  --color-nothing-elevated: var(--bg-elevated);
  --color-nothing-border-default: var(--border-default);
  --color-nothing-border-muted: var(--border-muted);
  --color-nothing-text-primary: var(--text-primary);
  --color-nothing-text-secondary: var(--text-secondary);
  --color-nothing-text-muted: var(--text-muted);
  --color-nothing-text-dim: var(--text-dim);
  --color-nothing-accent: #ff0000;
}

:root,
[data-theme="dark"] {
  --bg-primary: #000000;
  --bg-surface: #0a0a0a;
  --bg-elevated: #1a1a1a;
  --border-default: #333333;
  --border-muted: #1a1a1a;
  --text-primary: #ffffff;
  --text-secondary: #cccccc;
  --text-muted: #666666;
  --text-dim: #444444;
}

[data-theme="light"] {
  --bg-primary: #fafafa;
  --bg-surface: #ffffff;
  --bg-elevated: #f5f5f5;
  --border-default: #e0e0e0;
  --border-muted: #eeeeee;
  --text-primary: #000000;
  --text-secondary: #333333;
  --text-muted: #999999;
  --text-dim: #cccccc;
}

* {
  border-radius: 0 !important;
}

body {
  margin: 0;
  background-color: var(--bg-primary);
  color: var(--text-primary);
  font-family: "Inter", sans-serif;
  -webkit-font-smoothing: antialiased;
}
```

- [ ] **Step 6: Add Google Fonts to index.html**

Replace `index.html`:

```html
<!doctype html>
<html lang="en" data-theme="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>STEAM.DASH</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@500;600;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 7: Set up minimal App.tsx and main.tsx**

Replace `src/App.tsx`:

```tsx
export default function App() {
  return (
    <div className="min-h-screen bg-nothing-bg text-nothing-text-primary">
      <h1 className="font-heading text-3xl font-bold tracking-tight p-8">
        STEAM.DASH
      </h1>
    </div>
  );
}
```

Replace `src/main.tsx`:

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

- [ ] **Step 8: Create .gitignore and .env.example**

Create `.gitignore`:

```
node_modules/
dist/
.env
.env.local
.superpowers/
```

Create `.env.example`:

```
VITE_PROXY_URL=http://localhost:8787
```

- [ ] **Step 9: Configure Vitest**

Create `vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    css: false,
  },
});
```

Create `src/test/setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 10: Verify build and dev server**

```bash
npm run dev -- --open
```

Expected: Browser opens showing "STEAM.DASH" in Space Grotesk on a black background.

```bash
npm run build
```

Expected: Build completes without errors.

- [ ] **Step 11: Commit**

```bash
git add .
git commit -S -m "feat: scaffold Vite + React + Tailwind with Nothing design tokens"
```

---

### Task 2: TypeScript Types + Steam API Client

**Files:**
- Create: `src/types/steam.ts`, `src/api/steam-client.ts`, `src/api/query-keys.ts`, `src/test/api/steam-client.test.ts`

- [ ] **Step 1: Write Steam API types**

Create `src/types/steam.ts`:

```ts
// --- Steam API response types ---

export interface SteamGame {
  appid: number;
  name: string;
  playtime_forever: number; // minutes
  playtime_2weeks?: number;
  img_icon_url: string;
  has_community_visible_stats?: boolean;
}

export interface OwnedGamesResponse {
  response: {
    game_count: number;
    games: SteamGame[];
  };
}

export interface PlayerSummary {
  steamid: string;
  personaname: string;
  avatarfull: string;
  profileurl: string;
  personastate: number;
  gameid?: string;
  gameextrainfo?: string;
}

export interface PlayerSummariesResponse {
  response: {
    players: PlayerSummary[];
  };
}

export interface PlayerAchievement {
  apiname: string;
  achieved: number; // 0 or 1
  unlocktime: number;
}

export interface PlayerAchievementsResponse {
  playerstats: {
    steamID: string;
    gameName: string;
    achievements: PlayerAchievement[];
    success: boolean;
  };
}

export interface AchievementSchema {
  name: string;
  defaultvalue: number;
  displayName: string;
  hidden: number;
  description: string;
  icon: string;
  icongray: string;
}

export interface GameSchemaResponse {
  game: {
    gameName: string;
    availableGameStats?: {
      achievements?: AchievementSchema[];
    };
  };
}

export interface GlobalAchievementPercentage {
  name: string;
  percent: number;
}

export interface GlobalAchievementsResponse {
  achievementpercentages: {
    achievements: GlobalAchievementPercentage[];
  };
}

export interface AppDetails {
  success: boolean;
  data: {
    type: string;
    name: string;
    steam_appid: number;
    genres?: { id: string; description: string }[];
    categories?: { id: number; description: string }[];
    metacritic?: { score: number; url: string };
    short_description: string;
    header_image: string;
  };
}

export interface FamilyGroup {
  familyGroupid: string;
  name: string;
  members: FamilyMember[];
}

export interface FamilyMember {
  steamid: string;
  role: number;
}

export interface FamilySharedApp {
  appid: number;
  owner_steamids: string[];
}

// --- User data (localStorage) ---

export interface UserData {
  steamApiKey: string;
  steamId: string;
  theme: "dark" | "light";
  language: "en" | "es";
  proxyUrl: string;
  favorites: string[];
  collections: Record<string, { name: string; gameIds: string[] }>;
  trackedGames: string[];
  achievementNotes: Record<string, Record<string, string>>;
}
```

- [ ] **Step 2: Write failing test for Steam API client**

Create `src/test/api/steam-client.test.ts`:

```ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { SteamClient } from "../../api/steam-client";

const mockFetch = vi.fn();
global.fetch = mockFetch;

describe("SteamClient", () => {
  let client: SteamClient;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new SteamClient({
      apiKey: "TEST_KEY",
      steamId: "76561198012345678",
      proxyUrl: "https://proxy.example.com",
    });
  });

  it("fetches owned games through proxy", async () => {
    const mockResponse = {
      response: { game_count: 1, games: [{ appid: 440, name: "TF2", playtime_forever: 100, img_icon_url: "abc" }] },
    };
    mockFetch.mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(mockResponse) });

    const result = await client.getOwnedGames();

    expect(mockFetch).toHaveBeenCalledWith(
      "https://proxy.example.com/IPlayerService/GetOwnedGames/v0001/?key=TEST_KEY&steamid=76561198012345678&include_appinfo=1&include_played_free_games=1&format=json",
    );
    expect(result.response.games).toHaveLength(1);
    expect(result.response.games[0].name).toBe("TF2");
  });

  it("fetches player summary through proxy", async () => {
    const mockResponse = {
      response: { players: [{ steamid: "76561198012345678", personaname: "TestUser", avatarfull: "", profileurl: "", personastate: 1 }] },
    };
    mockFetch.mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(mockResponse) });

    const result = await client.getPlayerSummary();

    expect(mockFetch).toHaveBeenCalledWith(
      "https://proxy.example.com/ISteamUser/GetPlayerSummaries/v0002/?key=TEST_KEY&steamids=76561198012345678&format=json",
    );
    expect(result.response.players[0].personaname).toBe("TestUser");
  });

  it("fetches player achievements for a game", async () => {
    const mockResponse = {
      playerstats: { steamID: "123", gameName: "TF2", achievements: [{ apiname: "ach1", achieved: 1, unlocktime: 0 }], success: true },
    };
    mockFetch.mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(mockResponse) });

    const result = await client.getPlayerAchievements(440);

    expect(mockFetch).toHaveBeenCalledWith(
      "https://proxy.example.com/ISteamUserStats/GetPlayerAchievements/v0001/?key=TEST_KEY&steamid=76561198012345678&appid=440&format=json",
    );
    expect(result.playerstats.achievements).toHaveLength(1);
  });

  it("throws on non-ok response", async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 403, statusText: "Forbidden" });

    await expect(client.getOwnedGames()).rejects.toThrow("Steam API error: 403 Forbidden");
  });

  it("validates API key with a test call", async () => {
    const mockResponse = {
      response: { players: [{ steamid: "123", personaname: "User", avatarfull: "", profileurl: "", personastate: 0 }] },
    };
    mockFetch.mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(mockResponse) });

    const result = await client.validateKey();

    expect(result).toEqual({ valid: true, playerName: "User" });
  });

  it("returns invalid when validation fails", async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 403, statusText: "Forbidden" });

    const result = await client.validateKey();

    expect(result).toEqual({ valid: false, playerName: null });
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

```bash
npx vitest run src/test/api/steam-client.test.ts
```

Expected: FAIL — module `../../api/steam-client` not found.

- [ ] **Step 4: Implement Steam API client**

Create `src/api/steam-client.ts`:

```ts
import type {
  OwnedGamesResponse,
  PlayerSummariesResponse,
  PlayerAchievementsResponse,
  GameSchemaResponse,
  GlobalAchievementsResponse,
} from "../types/steam";

interface SteamClientConfig {
  apiKey: string;
  steamId: string;
  proxyUrl: string;
}

export class SteamClient {
  private apiKey: string;
  private steamId: string;
  private proxyUrl: string;

  constructor(config: SteamClientConfig) {
    this.apiKey = config.apiKey;
    this.steamId = config.steamId;
    this.proxyUrl = config.proxyUrl.replace(/\/$/, "");
  }

  private async request<T>(path: string, params: Record<string, string> = {}): Promise<T> {
    const query = new URLSearchParams({
      key: this.apiKey,
      ...params,
      format: "json",
    }).toString();
    const url = `${this.proxyUrl}/${path}?${query}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Steam API error: ${res.status} ${res.statusText}`);
    }
    return res.json();
  }

  async getOwnedGames(): Promise<OwnedGamesResponse> {
    return this.request("IPlayerService/GetOwnedGames/v0001", {
      steamid: this.steamId,
      include_appinfo: "1",
      include_played_free_games: "1",
    });
  }

  async getPlayerSummary(): Promise<PlayerSummariesResponse> {
    return this.request("ISteamUser/GetPlayerSummaries/v0002", {
      steamids: this.steamId,
    });
  }

  async getPlayerAchievements(appId: number): Promise<PlayerAchievementsResponse> {
    return this.request("ISteamUserStats/GetPlayerAchievements/v0001", {
      steamid: this.steamId,
      appid: String(appId),
    });
  }

  async getGameSchema(appId: number): Promise<GameSchemaResponse> {
    return this.request("ISteamUserStats/GetSchemaForGame/v2", {
      appid: String(appId),
    });
  }

  async getGlobalAchievements(appId: number): Promise<GlobalAchievementsResponse> {
    return this.request("ISteamUserStats/GetGlobalAchievementPercentagesForApp/v0002", {
      gameid: String(appId),
    });
  }

  async getPlayerSummaries(steamIds: string[]): Promise<PlayerSummariesResponse> {
    return this.request("ISteamUser/GetPlayerSummaries/v0002", {
      steamids: steamIds.join(","),
    });
  }

  async validateKey(): Promise<{ valid: boolean; playerName: string | null }> {
    try {
      const data = await this.getPlayerSummary();
      const player = data.response.players[0];
      return { valid: true, playerName: player?.personaname ?? null };
    } catch {
      return { valid: false, playerName: null };
    }
  }
}
```

- [ ] **Step 5: Create query keys**

Create `src/api/query-keys.ts`:

```ts
export const queryKeys = {
  ownedGames: (steamId: string) => ["ownedGames", steamId] as const,
  playerSummary: (steamId: string) => ["playerSummary", steamId] as const,
  playerAchievements: (steamId: string, appId: number) => ["playerAchievements", steamId, appId] as const,
  gameSchema: (appId: number) => ["gameSchema", appId] as const,
  globalAchievements: (appId: number) => ["globalAchievements", appId] as const,
  playerSummaries: (steamIds: string[]) => ["playerSummaries", ...steamIds] as const,
  appDetails: (appId: number) => ["appDetails", appId] as const,
};
```

- [ ] **Step 6: Run tests to verify they pass**

```bash
npx vitest run src/test/api/steam-client.test.ts
```

Expected: All 6 tests PASS.

- [ ] **Step 7: Commit**

```bash
git add src/types/steam.ts src/api/steam-client.ts src/api/query-keys.ts src/test/api/steam-client.test.ts
git commit -S -m "feat: add Steam API types, client, and query keys"
```

---

### Task 3: Zustand Store + Data Export/Import

**Files:**
- Create: `src/stores/user-store.ts`, `src/hooks/use-data-export.ts`, `src/test/stores/user-store.test.ts`, `src/test/hooks/use-data-export.test.ts`

- [ ] **Step 1: Write failing test for Zustand store**

Create `src/test/stores/user-store.test.ts`:

```ts
import { describe, it, expect, beforeEach } from "vitest";
import { useUserStore } from "../../stores/user-store";

describe("useUserStore", () => {
  beforeEach(() => {
    useUserStore.setState(useUserStore.getInitialState());
  });

  it("has correct initial state", () => {
    const state = useUserStore.getState();
    expect(state.steamApiKey).toBe("");
    expect(state.steamId).toBe("");
    expect(state.theme).toBe("dark");
    expect(state.language).toBe("en");
    expect(state.favorites).toEqual([]);
    expect(state.collections).toEqual({});
    expect(state.trackedGames).toEqual([]);
    expect(state.achievementNotes).toEqual({});
  });

  it("sets API key and Steam ID", () => {
    useUserStore.getState().setCredentials("MY_KEY", "76561198012345678");
    const state = useUserStore.getState();
    expect(state.steamApiKey).toBe("MY_KEY");
    expect(state.steamId).toBe("76561198012345678");
  });

  it("toggles theme", () => {
    expect(useUserStore.getState().theme).toBe("dark");
    useUserStore.getState().toggleTheme();
    expect(useUserStore.getState().theme).toBe("light");
    useUserStore.getState().toggleTheme();
    expect(useUserStore.getState().theme).toBe("dark");
  });

  it("sets language", () => {
    useUserStore.getState().setLanguage("es");
    expect(useUserStore.getState().language).toBe("es");
  });

  it("toggles favorite", () => {
    useUserStore.getState().toggleFavorite("440");
    expect(useUserStore.getState().favorites).toEqual(["440"]);
    useUserStore.getState().toggleFavorite("440");
    expect(useUserStore.getState().favorites).toEqual([]);
  });

  it("manages collections", () => {
    useUserStore.getState().createCollection("backlog", "Backlog");
    expect(useUserStore.getState().collections).toEqual({ backlog: { name: "Backlog", gameIds: [] } });

    useUserStore.getState().addToCollection("backlog", "440");
    expect(useUserStore.getState().collections.backlog.gameIds).toEqual(["440"]);

    useUserStore.getState().removeFromCollection("backlog", "440");
    expect(useUserStore.getState().collections.backlog.gameIds).toEqual([]);

    useUserStore.getState().deleteCollection("backlog");
    expect(useUserStore.getState().collections).toEqual({});
  });

  it("toggles tracked game", () => {
    useUserStore.getState().toggleTrackedGame("730");
    expect(useUserStore.getState().trackedGames).toEqual(["730"]);
    useUserStore.getState().toggleTrackedGame("730");
    expect(useUserStore.getState().trackedGames).toEqual([]);
  });

  it("sets and deletes achievement notes", () => {
    useUserStore.getState().setAchievementNote("440", "ach1", "Do X then Y");
    expect(useUserStore.getState().achievementNotes).toEqual({ "440": { ach1: "Do X then Y" } });

    useUserStore.getState().setAchievementNote("440", "ach1", "");
    expect(useUserStore.getState().achievementNotes).toEqual({ "440": {} });
  });

  it("sets proxy URL", () => {
    useUserStore.getState().setProxyUrl("https://my-proxy.com");
    expect(useUserStore.getState().proxyUrl).toBe("https://my-proxy.com");
  });

  it("exports user data", () => {
    useUserStore.getState().setCredentials("KEY", "123");
    useUserStore.getState().toggleFavorite("440");
    const exported = useUserStore.getState().exportData();
    expect(exported.steamApiKey).toBe("KEY");
    expect(exported.favorites).toEqual(["440"]);
  });

  it("imports user data", () => {
    useUserStore.getState().importData({
      steamApiKey: "IMPORTED",
      steamId: "999",
      theme: "light",
      language: "es",
      proxyUrl: "https://imported.proxy",
      favorites: ["730"],
      collections: {},
      trackedGames: ["440"],
      achievementNotes: {},
    });
    const state = useUserStore.getState();
    expect(state.steamApiKey).toBe("IMPORTED");
    expect(state.steamId).toBe("999");
    expect(state.theme).toBe("light");
    expect(state.favorites).toEqual(["730"]);
  });

  it("clears all data", () => {
    useUserStore.getState().setCredentials("KEY", "123");
    useUserStore.getState().toggleFavorite("440");
    useUserStore.getState().clearAll();
    const state = useUserStore.getState();
    expect(state.steamApiKey).toBe("");
    expect(state.favorites).toEqual([]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run src/test/stores/user-store.test.ts
```

Expected: FAIL — module `../../stores/user-store` not found.

- [ ] **Step 3: Implement Zustand store**

Create `src/stores/user-store.ts`:

```ts
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserData } from "../types/steam";

const DEFAULT_PROXY_URL = import.meta.env.VITE_PROXY_URL ?? "http://localhost:8787";

interface UserStore extends UserData {
  setCredentials: (apiKey: string, steamId: string) => void;
  toggleTheme: () => void;
  setLanguage: (lang: "en" | "es") => void;
  setProxyUrl: (url: string) => void;
  toggleFavorite: (appId: string) => void;
  createCollection: (id: string, name: string) => void;
  addToCollection: (collectionId: string, appId: string) => void;
  removeFromCollection: (collectionId: string, appId: string) => void;
  deleteCollection: (collectionId: string) => void;
  toggleTrackedGame: (appId: string) => void;
  setAchievementNote: (appId: string, achievementId: string, note: string) => void;
  exportData: () => UserData;
  importData: (data: UserData) => void;
  clearAll: () => void;
}

const initialState: UserData = {
  steamApiKey: "",
  steamId: "",
  theme: "dark",
  language: "en",
  proxyUrl: DEFAULT_PROXY_URL,
  favorites: [],
  collections: {},
  trackedGames: [],
  achievementNotes: {},
};

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      setCredentials: (apiKey, steamId) => set({ steamApiKey: apiKey, steamId }),

      toggleTheme: () => set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),

      setLanguage: (lang) => set({ language: lang }),

      setProxyUrl: (url) => set({ proxyUrl: url }),

      toggleFavorite: (appId) =>
        set((s) => ({
          favorites: s.favorites.includes(appId)
            ? s.favorites.filter((id) => id !== appId)
            : [...s.favorites, appId],
        })),

      createCollection: (id, name) =>
        set((s) => ({
          collections: { ...s.collections, [id]: { name, gameIds: [] } },
        })),

      addToCollection: (collectionId, appId) =>
        set((s) => {
          const col = s.collections[collectionId];
          if (!col || col.gameIds.includes(appId)) return s;
          return {
            collections: {
              ...s.collections,
              [collectionId]: { ...col, gameIds: [...col.gameIds, appId] },
            },
          };
        }),

      removeFromCollection: (collectionId, appId) =>
        set((s) => {
          const col = s.collections[collectionId];
          if (!col) return s;
          return {
            collections: {
              ...s.collections,
              [collectionId]: { ...col, gameIds: col.gameIds.filter((id) => id !== appId) },
            },
          };
        }),

      deleteCollection: (collectionId) =>
        set((s) => {
          const { [collectionId]: _, ...rest } = s.collections;
          return { collections: rest };
        }),

      toggleTrackedGame: (appId) =>
        set((s) => ({
          trackedGames: s.trackedGames.includes(appId)
            ? s.trackedGames.filter((id) => id !== appId)
            : [...s.trackedGames, appId],
        })),

      setAchievementNote: (appId, achievementId, note) =>
        set((s) => {
          const gameNotes = { ...s.achievementNotes[appId] };
          if (note === "") {
            delete gameNotes[achievementId];
          } else {
            gameNotes[achievementId] = note;
          }
          return {
            achievementNotes: { ...s.achievementNotes, [appId]: gameNotes },
          };
        }),

      exportData: () => {
        const s = get();
        return {
          steamApiKey: s.steamApiKey,
          steamId: s.steamId,
          theme: s.theme,
          language: s.language,
          proxyUrl: s.proxyUrl,
          favorites: s.favorites,
          collections: s.collections,
          trackedGames: s.trackedGames,
          achievementNotes: s.achievementNotes,
        };
      },

      importData: (data) => set({ ...data }),

      clearAll: () => set({ ...initialState }),
    }),
    {
      name: "steam-dash-user-data",
    },
  ),
);
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run src/test/stores/user-store.test.ts
```

Expected: All 12 tests PASS.

- [ ] **Step 5: Write failing test for data export hook**

Create `src/test/hooks/use-data-export.test.ts`:

```ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { exportToFile, importFromFile } from "../../hooks/use-data-export";
import { useUserStore } from "../../stores/user-store";

describe("data export/import", () => {
  beforeEach(() => {
    useUserStore.setState(useUserStore.getInitialState());
  });

  it("exportToFile creates a downloadable JSON blob", () => {
    useUserStore.getState().setCredentials("KEY", "123");
    useUserStore.getState().toggleFavorite("440");

    const createObjectURL = vi.fn(() => "blob:url");
    const revokeObjectURL = vi.fn();
    global.URL.createObjectURL = createObjectURL;
    global.URL.revokeObjectURL = revokeObjectURL;

    const clickSpy = vi.fn();
    vi.spyOn(document, "createElement").mockReturnValueOnce({
      click: clickSpy,
      set href(_: string) {},
      set download(_: string) {},
    } as unknown as HTMLAnchorElement);

    exportToFile();

    expect(createObjectURL).toHaveBeenCalledOnce();
    expect(clickSpy).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:url");
  });

  it("importFromFile reads and applies JSON data", async () => {
    const data = JSON.stringify({
      steamApiKey: "IMPORTED",
      steamId: "999",
      theme: "light",
      language: "es",
      proxyUrl: "https://proxy",
      favorites: ["730"],
      collections: {},
      trackedGames: [],
      achievementNotes: {},
    });

    const file = new File([data], "backup.json", { type: "application/json" });
    await importFromFile(file);

    expect(useUserStore.getState().steamApiKey).toBe("IMPORTED");
    expect(useUserStore.getState().favorites).toEqual(["730"]);
  });

  it("importFromFile rejects invalid JSON", async () => {
    const file = new File(["not json"], "bad.json", { type: "application/json" });
    await expect(importFromFile(file)).rejects.toThrow();
  });
});
```

- [ ] **Step 6: Run test to verify it fails**

```bash
npx vitest run src/test/hooks/use-data-export.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 7: Implement data export/import**

Create `src/hooks/use-data-export.ts`:

```ts
import { useUserStore } from "../stores/user-store";
import type { UserData } from "../types/steam";

export function exportToFile() {
  const data = useUserStore.getState().exportData();
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `steam-dash-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importFromFile(file: File): Promise<void> {
  const text = await file.text();
  const data: UserData = JSON.parse(text);
  if (!data.steamApiKey || !data.steamId) {
    throw new Error("Invalid backup file: missing required fields");
  }
  useUserStore.getState().importData(data);
}
```

- [ ] **Step 8: Run tests to verify they pass**

```bash
npx vitest run src/test/hooks/use-data-export.test.ts
```

Expected: All 3 tests PASS.

- [ ] **Step 9: Commit**

```bash
git add src/stores/ src/hooks/ src/test/stores/ src/test/hooks/
git commit -S -m "feat: add Zustand user store with persist and JSON export/import"
```

---

### Task 4: i18n Setup

**Files:**
- Create: `src/i18n.ts`, `src/locales/en.json`, `src/locales/es.json`
- Modify: `src/main.tsx`

- [ ] **Step 1: Create English locale file**

Create `src/locales/en.json`:

```json
{
  "nav": {
    "library": "Library",
    "family": "Family",
    "favorites": "Favorites",
    "achievements": "Achievements",
    "settings": "Settings"
  },
  "auth": {
    "title": "Welcome to STEAM.DASH",
    "apiKeyLabel": "Steam API Key",
    "apiKeyPlaceholder": "Enter your Steam API key",
    "steamIdLabel": "Steam ID",
    "steamIdPlaceholder": "Enter your Steam ID (76561198...)",
    "connect": "Connect",
    "validating": "Validating...",
    "invalidKey": "Invalid API key. Please check and try again.",
    "getKeyHint": "Get your API key from Steam"
  },
  "library": {
    "title": "Library",
    "stats": {
      "totalGames": "Total Games",
      "totalPlaytime": "Total Playtime",
      "perfectGames": "Perfect Games",
      "avgCompletion": "Avg. Completion"
    },
    "filters": {
      "search": "Search by name, genre, tag...",
      "genre": "Genre",
      "status": "Status",
      "playtime": "Playtime",
      "sort": "Sort",
      "results": "{{count}} results"
    },
    "status": {
      "completed": "Completed",
      "inProgress": "In Progress",
      "notStarted": "Not Started",
      "noAchievements": "No Achievements"
    },
    "sort": {
      "name": "Name",
      "playtime": "Playtime",
      "completion": "Completion %",
      "recent": "Recently Played",
      "metacritic": "Metacritic"
    },
    "card": {
      "owned": "OWNED",
      "family": "FAMILY",
      "hoursPlayed": "{{hours}}h",
      "neverPlayed": "Never played"
    }
  },
  "family": {
    "title": "Family",
    "all": "ALL",
    "games": "{{count}} games",
    "ownedBy": "Owned by:",
    "played": "{{hours}}h played",
    "notPlayed": "Not played"
  },
  "favorites": {
    "title": "Favorites",
    "empty": "No favorite games yet. Star games from your library to add them here."
  },
  "achievements": {
    "title": "Achievements",
    "locked": "Locked",
    "unlocked": "Unlocked",
    "all": "All",
    "status": {
      "locked": "LOCKED",
      "unlocked": "UNLOCKED"
    },
    "globalUnlock": "{{percent}}% of players unlocked",
    "track": "TRACK",
    "untrack": "UNTRACK",
    "guide": {
      "communityGuide": "COMMUNITY GUIDE",
      "myNotes": "MY NOTES",
      "noGuide": "No community guide available.",
      "addNote": "Add a note...",
      "saveNote": "Save"
    }
  },
  "settings": {
    "title": "Settings",
    "apiKey": "Steam API Key",
    "steamId": "Steam ID",
    "proxyUrl": "CORS Proxy URL",
    "theme": "Theme",
    "language": "Language",
    "show": "Show",
    "hide": "Hide",
    "data": "Data Management",
    "exportData": "Export Data",
    "importData": "Import Data",
    "clearAll": "Clear All",
    "clearConfirm": "Are you sure? This will delete all your data.",
    "importSuccess": "Data imported successfully.",
    "importError": "Failed to import data. Invalid file."
  },
  "common": {
    "loading": "Loading...",
    "error": "Something went wrong.",
    "retry": "Retry",
    "hours": "h",
    "noData": "No data available."
  }
}
```

- [ ] **Step 2: Create Spanish locale file**

Create `src/locales/es.json`:

```json
{
  "nav": {
    "library": "Biblioteca",
    "family": "Familia",
    "favorites": "Favoritos",
    "achievements": "Logros",
    "settings": "Ajustes"
  },
  "auth": {
    "title": "Bienvenido a STEAM.DASH",
    "apiKeyLabel": "Clave API de Steam",
    "apiKeyPlaceholder": "Ingresa tu clave API de Steam",
    "steamIdLabel": "Steam ID",
    "steamIdPlaceholder": "Ingresa tu Steam ID (76561198...)",
    "connect": "Conectar",
    "validating": "Validando...",
    "invalidKey": "Clave API no válida. Por favor, revisa e intenta de nuevo.",
    "getKeyHint": "Obtén tu clave API en Steam"
  },
  "library": {
    "title": "Biblioteca",
    "stats": {
      "totalGames": "Juegos Totales",
      "totalPlaytime": "Tiempo Total",
      "perfectGames": "Juegos Perfectos",
      "avgCompletion": "Completado Prom."
    },
    "filters": {
      "search": "Buscar por nombre, género, etiqueta...",
      "genre": "Género",
      "status": "Estado",
      "playtime": "Tiempo de juego",
      "sort": "Ordenar",
      "results": "{{count}} resultados"
    },
    "status": {
      "completed": "Completado",
      "inProgress": "En progreso",
      "notStarted": "Sin empezar",
      "noAchievements": "Sin logros"
    },
    "sort": {
      "name": "Nombre",
      "playtime": "Tiempo de juego",
      "completion": "% Completado",
      "recent": "Jugado recientemente",
      "metacritic": "Metacritic"
    },
    "card": {
      "owned": "PROPIO",
      "family": "FAMILIA",
      "hoursPlayed": "{{hours}}h",
      "neverPlayed": "Nunca jugado"
    }
  },
  "family": {
    "title": "Familia",
    "all": "TODOS",
    "games": "{{count}} juegos",
    "ownedBy": "Propiedad de:",
    "played": "{{hours}}h jugadas",
    "notPlayed": "Sin jugar"
  },
  "favorites": {
    "title": "Favoritos",
    "empty": "Aún no tienes juegos favoritos. Marca juegos con estrella desde tu biblioteca."
  },
  "achievements": {
    "title": "Logros",
    "locked": "Bloqueados",
    "unlocked": "Desbloqueados",
    "all": "Todos",
    "status": {
      "locked": "BLOQUEADO",
      "unlocked": "DESBLOQUEADO"
    },
    "globalUnlock": "{{percent}}% de jugadores lo desbloquearon",
    "track": "SEGUIR",
    "untrack": "DEJAR DE SEGUIR",
    "guide": {
      "communityGuide": "GUÍA DE LA COMUNIDAD",
      "myNotes": "MIS NOTAS",
      "noGuide": "No hay guía de la comunidad disponible.",
      "addNote": "Agregar una nota...",
      "saveNote": "Guardar"
    }
  },
  "settings": {
    "title": "Ajustes",
    "apiKey": "Clave API de Steam",
    "steamId": "Steam ID",
    "proxyUrl": "URL del Proxy CORS",
    "theme": "Tema",
    "language": "Idioma",
    "show": "Mostrar",
    "hide": "Ocultar",
    "data": "Gestión de Datos",
    "exportData": "Exportar Datos",
    "importData": "Importar Datos",
    "clearAll": "Borrar Todo",
    "clearConfirm": "¿Estás seguro? Esto eliminará todos tus datos.",
    "importSuccess": "Datos importados exitosamente.",
    "importError": "Error al importar datos. Archivo no válido."
  },
  "common": {
    "loading": "Cargando...",
    "error": "Algo salió mal.",
    "retry": "Reintentar",
    "hours": "h",
    "noData": "No hay datos disponibles."
  }
}
```

- [ ] **Step 3: Create i18n configuration**

Create `src/i18n.ts`:

```ts
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import en from "./locales/en.json";
import es from "./locales/es.json";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      es: { translation: es },
    },
    fallbackLng: "en",
    supportedLngs: ["en", "es"],
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ["localStorage", "navigator"],
      lookupLocalStorage: "steam-dash-language",
      caches: ["localStorage"],
    },
  });

export default i18n;
```

- [ ] **Step 4: Import i18n in main.tsx**

Replace `src/main.tsx`:

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./i18n";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

- [ ] **Step 5: Verify dev server still works**

```bash
npm run dev
```

Expected: No errors, app loads.

- [ ] **Step 6: Commit**

```bash
git add src/i18n.ts src/locales/ src/main.tsx
git commit -S -m "feat: add i18n with English and Spanish locales"
```

---

### Task 5: Nothing Design UI Components

**Files:**
- Create: All files in `src/components/`
- Create: `src/test/components/Button.test.tsx`, `src/test/components/Badge.test.tsx`, `src/test/components/ProgressBar.test.tsx`, `src/test/components/Tabs.test.tsx`

- [ ] **Step 1: Write failing tests for Button**

Create `src/test/components/Button.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "../../components/Button";

describe("Button", () => {
  it("renders with text", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole("button", { name: "Click me" })).toBeInTheDocument();
  });

  it("handles click", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Click</Button>);
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("renders primary variant by default", () => {
    render(<Button>Primary</Button>);
    const btn = screen.getByRole("button");
    expect(btn.className).toContain("bg-nothing-text-primary");
  });

  it("renders danger variant", () => {
    render(<Button variant="danger">Delete</Button>);
    const btn = screen.getByRole("button");
    expect(btn.className).toContain("text-nothing-accent");
  });

  it("is disabled when disabled prop is true", () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByRole("button")).toBeDisabled();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run src/test/components/Button.test.tsx
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement all UI components**

Create `src/components/Button.tsx`:

```tsx
import { type ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
}

const variants = {
  primary:
    "bg-nothing-text-primary text-nothing-bg border border-transparent hover:opacity-90",
  secondary:
    "bg-transparent text-nothing-text-primary border border-nothing-text-primary hover:opacity-80",
  danger:
    "bg-transparent text-nothing-accent border border-nothing-accent hover:opacity-80",
  ghost:
    "bg-transparent text-nothing-text-muted border border-dotted border-nothing-border-default hover:text-nothing-text-primary",
};

export function Button({ variant = "primary", className = "", children, ...props }: ButtonProps) {
  return (
    <button
      className={`px-6 py-2.5 font-heading text-[13px] font-semibold uppercase tracking-[2px] transition-opacity disabled:opacity-40 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
```

Create `src/components/Container.tsx`:

```tsx
import { type ReactNode } from "react";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>;
}
```

Create `src/components/Divider.tsx`:

```tsx
export function Divider({ className = "" }: { className?: string }) {
  return <hr className={`border-nothing-border-default ${className}`} />;
}
```

Create `src/components/Heading.tsx`:

```tsx
import { type ReactNode } from "react";

type Level = "h1" | "h2" | "h3" | "h4";

const sizes: Record<Level, string> = {
  h1: "text-3xl font-bold tracking-tight",
  h2: "text-2xl font-semibold tracking-tight",
  h3: "text-lg font-medium",
  h4: "text-base font-medium",
};

export function Heading({ level = "h2", children, className = "" }: { level?: Level; children: ReactNode; className?: string }) {
  const Tag = level;
  return <Tag className={`font-heading text-nothing-text-primary ${sizes[level]} ${className}`}>{children}</Tag>;
}
```

Create `src/components/Text.tsx`:

```tsx
import { type ReactNode } from "react";

export function Text({ children, muted = false, className = "" }: { children: ReactNode; muted?: boolean; className?: string }) {
  return (
    <p className={`font-body text-sm leading-relaxed ${muted ? "text-nothing-text-muted" : "text-nothing-text-secondary"} ${className}`}>
      {children}
    </p>
  );
}
```

Create `src/components/Label.tsx`:

```tsx
import { type ReactNode } from "react";

export function Label({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`font-mono text-[10px] uppercase tracking-[2px] text-nothing-text-muted ${className}`}>
      {children}
    </span>
  );
}
```

Create `src/components/Badge.tsx`:

```tsx
interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "accent" | "active" | "muted";
  dotted?: boolean;
  className?: string;
}

const variants = {
  default: "text-nothing-text-muted border-nothing-border-default",
  accent: "text-nothing-accent border-nothing-accent",
  active: "text-nothing-bg bg-nothing-text-primary border-nothing-text-primary",
  muted: "text-nothing-text-dim border-nothing-border-default",
};

export function Badge({ children, variant = "default", dotted = false, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-block font-mono text-[11px] px-2.5 py-0.5 border ${dotted ? "border-dotted" : "border-solid"} ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
```

Create `src/components/Input.tsx`:

```tsx
import { type InputHTMLAttributes } from "react";
import { Label } from "./Label";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Input({ label, className = "", ...props }: InputProps) {
  return (
    <div className={className}>
      {label && <Label className="mb-1 block">{label}</Label>}
      <input
        className="w-full bg-nothing-surface border border-nothing-border-default text-nothing-text-primary px-3 py-2.5 font-body text-sm outline-none placeholder:text-nothing-text-dim focus:border-nothing-text-muted transition-colors"
        {...props}
      />
    </div>
  );
}
```

Create `src/components/SearchBar.tsx`:

```tsx
import { type InputHTMLAttributes } from "react";

export function SearchBar({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type="search"
      className={`bg-nothing-surface border border-nothing-border-default text-nothing-text-primary px-3 py-1.5 font-body text-sm outline-none placeholder:text-nothing-text-dim focus:border-nothing-text-muted transition-colors ${className}`}
      {...props}
    />
  );
}
```

Create `src/components/Select.tsx`:

```tsx
interface SelectProps {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  className?: string;
}

export function Select({ label, value, options, onChange, className = "" }: SelectProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`bg-nothing-surface border border-nothing-border-default text-nothing-text-muted px-2.5 py-1.5 font-mono text-[11px] outline-none cursor-pointer ${className}`}
      aria-label={label}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
```

Create `src/components/Toggle.tsx`:

```tsx
interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  className?: string;
}

export function Toggle({ checked, onChange, label, className = "" }: ToggleProps) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 items-center border border-nothing-border-default transition-colors ${
        checked ? "bg-nothing-text-primary" : "bg-nothing-surface"
      } ${className}`}
    >
      <span
        className={`inline-block h-3 w-3 transform transition-transform ${
          checked ? "translate-x-5 bg-nothing-bg" : "translate-x-1 bg-nothing-text-muted"
        }`}
      />
    </button>
  );
}
```

Create `src/components/ProgressBar.tsx`:

```tsx
interface ProgressBarProps {
  value: number; // 0-100
  variant?: "default" | "accent";
  className?: string;
}

export function ProgressBar({ value, variant = "default", className = "" }: ProgressBarProps) {
  const fillColor = variant === "accent" ? "bg-nothing-accent" : "bg-nothing-text-primary";
  return (
    <div className={`h-0.5 bg-nothing-elevated ${className}`}>
      <div
        className={`h-full transition-all ${fillColor}`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
```

Create `src/components/Loader.tsx`:

```tsx
export function Loader({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center py-12 ${className}`}>
      <div className="font-mono text-sm text-nothing-text-muted animate-pulse">Loading...</div>
    </div>
  );
}
```

Create `src/components/EmptyState.tsx`:

```tsx
import { Text } from "./Text";

export function EmptyState({ message, className = "" }: { message: string; className?: string }) {
  return (
    <div className={`flex items-center justify-center py-16 ${className}`}>
      <Text muted>{message}</Text>
    </div>
  );
}
```

Create `src/components/Toast.tsx`:

```tsx
import { useEffect } from "react";

interface ToastProps {
  message: string;
  variant?: "info" | "error";
  onClose: () => void;
  duration?: number;
}

export function Toast({ message, variant = "info", onClose, duration = 3000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 border px-4 py-3 font-mono text-sm ${
        variant === "error"
          ? "border-nothing-accent text-nothing-accent bg-nothing-surface"
          : "border-nothing-border-default text-nothing-text-primary bg-nothing-surface"
      }`}
    >
      {message}
    </div>
  );
}
```

Create `src/components/Tabs.tsx`:

```tsx
interface Tab {
  id: string;
  label: string;
  count?: number;
}

interface TabsProps {
  tabs: Tab[];
  activeId: string;
  onSelect: (id: string) => void;
  accentActive?: boolean;
  className?: string;
}

export function Tabs({ tabs, activeId, onSelect, accentActive = false, className = "" }: TabsProps) {
  return (
    <div className={`flex gap-0 border-b border-nothing-border-muted ${className}`}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeId;
        return (
          <button
            key={tab.id}
            onClick={() => onSelect(tab.id)}
            className={`px-5 py-2.5 font-mono text-[11px] uppercase tracking-[1px] border-b-2 transition-colors ${
              isActive
                ? accentActive
                  ? "text-nothing-accent border-nothing-accent"
                  : "text-nothing-text-primary border-nothing-text-primary"
                : "text-nothing-text-muted border-transparent hover:text-nothing-text-secondary"
            }`}
          >
            {tab.label}
            {tab.count !== undefined && ` (${tab.count})`}
          </button>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 4: Write remaining component tests**

Create `src/test/components/Badge.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Badge } from "../../components/Badge";

describe("Badge", () => {
  it("renders text", () => {
    render(<Badge>RPG</Badge>);
    expect(screen.getByText("RPG")).toBeInTheDocument();
  });

  it("renders accent variant", () => {
    render(<Badge variant="accent">LOCKED</Badge>);
    expect(screen.getByText("LOCKED").className).toContain("text-nothing-accent");
  });

  it("renders dotted border", () => {
    render(<Badge dotted>FAMILY</Badge>);
    expect(screen.getByText("FAMILY").className).toContain("border-dotted");
  });
});
```

Create `src/test/components/ProgressBar.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { ProgressBar } from "../../components/ProgressBar";

describe("ProgressBar", () => {
  it("renders with correct width", () => {
    const { container } = render(<ProgressBar value={75} />);
    const fill = container.querySelector("[style]");
    expect(fill).toHaveStyle({ width: "75%" });
  });

  it("clamps value to 0-100", () => {
    const { container } = render(<ProgressBar value={150} />);
    const fill = container.querySelector("[style]");
    expect(fill).toHaveStyle({ width: "100%" });
  });

  it("renders accent variant", () => {
    const { container } = render(<ProgressBar value={50} variant="accent" />);
    const fill = container.querySelector("[style]");
    expect(fill?.className).toContain("bg-nothing-accent");
  });
});
```

Create `src/test/components/Tabs.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tabs } from "../../components/Tabs";

const tabs = [
  { id: "locked", label: "Locked", count: 5 },
  { id: "unlocked", label: "Unlocked", count: 30 },
  { id: "all", label: "All", count: 35 },
];

describe("Tabs", () => {
  it("renders all tabs", () => {
    render(<Tabs tabs={tabs} activeId="locked" onSelect={() => {}} />);
    expect(screen.getByText("Locked (5)")).toBeInTheDocument();
    expect(screen.getByText("Unlocked (30)")).toBeInTheDocument();
    expect(screen.getByText("All (35)")).toBeInTheDocument();
  });

  it("calls onSelect when tab clicked", async () => {
    const onSelect = vi.fn();
    render(<Tabs tabs={tabs} activeId="locked" onSelect={onSelect} />);
    await userEvent.click(screen.getByText("Unlocked (30)"));
    expect(onSelect).toHaveBeenCalledWith("unlocked");
  });

  it("highlights active tab", () => {
    render(<Tabs tabs={tabs} activeId="locked" onSelect={() => {}} />);
    const activeBtn = screen.getByText("Locked (5)");
    expect(activeBtn.className).toContain("text-nothing-text-primary");
  });
});
```

- [ ] **Step 5: Run all component tests**

```bash
npx vitest run src/test/components/
```

Expected: All tests PASS.

- [ ] **Step 6: Commit**

```bash
git add src/components/ src/test/components/
git commit -S -m "feat: add Nothing design UI component library"
```

---

### Task 6: NavBar + Theme/Language Toggles + Router Setup

**Files:**
- Create: `src/components/NavBar.tsx`, `src/test/components/NavBar.test.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Write failing test for NavBar**

Create `src/test/components/NavBar.test.tsx`:

```tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { NavBar } from "../../components/NavBar";
import { useUserStore } from "../../stores/user-store";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const map: Record<string, string> = {
        "nav.library": "Library",
        "nav.family": "Family",
        "nav.favorites": "Favorites",
        "nav.achievements": "Achievements",
      };
      return map[key] ?? key;
    },
    i18n: { language: "en", changeLanguage: vi.fn() },
  }),
}));

describe("NavBar", () => {
  beforeEach(() => {
    useUserStore.setState(useUserStore.getInitialState());
  });

  it("renders logo and nav links", () => {
    render(
      <MemoryRouter>
        <NavBar />
      </MemoryRouter>,
    );
    expect(screen.getByText("STEAM.DASH")).toBeInTheDocument();
    expect(screen.getByText("Library")).toBeInTheDocument();
    expect(screen.getByText("Family")).toBeInTheDocument();
    expect(screen.getByText("Favorites")).toBeInTheDocument();
  });

  it("toggles theme on click", async () => {
    render(
      <MemoryRouter>
        <NavBar />
      </MemoryRouter>,
    );
    const themeBtn = screen.getByLabelText("Toggle theme");
    expect(useUserStore.getState().theme).toBe("dark");
    await userEvent.click(themeBtn);
    expect(useUserStore.getState().theme).toBe("light");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run src/test/components/NavBar.test.tsx
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement NavBar**

Create `src/components/NavBar.tsx`:

```tsx
import { NavLink, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useUserStore } from "../stores/user-store";

const navItems = [
  { to: "/", key: "nav.library" },
  { to: "/family", key: "nav.family" },
  { to: "/favorites", key: "nav.favorites" },
];

export function NavBar() {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useUserStore();

  const toggleLanguage = () => {
    const next = i18n.language === "en" ? "es" : "en";
    i18n.changeLanguage(next);
    useUserStore.getState().setLanguage(next as "en" | "es");
  };

  return (
    <nav className="flex items-center justify-between px-6 py-3 border-b border-nothing-border-muted bg-nothing-bg">
      <div className="flex items-center gap-8">
        <Link to="/" className="font-heading text-base font-bold tracking-[3px] text-nothing-text-primary uppercase">
          STEAM.DASH
        </Link>
        <div className="flex gap-6">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `font-mono text-xs uppercase tracking-[2px] pb-0.5 transition-colors ${
                  isActive
                    ? "text-nothing-text-primary border-b border-nothing-text-primary"
                    : "text-nothing-text-muted hover:text-nothing-text-secondary"
                }`
              }
            >
              {t(item.key)}
            </NavLink>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <button
          onClick={toggleLanguage}
          className="font-mono text-xs text-nothing-text-muted hover:text-nothing-text-primary uppercase tracking-wider transition-colors"
          aria-label="Toggle language"
        >
          {i18n.language === "en" ? "ES" : "EN"}
        </button>
        <button
          onClick={toggleTheme}
          className="text-base transition-opacity hover:opacity-80"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? "☀️" : "🌙"}
        </button>
        <Link
          to="/settings"
          className="w-7 h-7 flex items-center justify-center border border-nothing-border-default text-nothing-text-muted hover:text-nothing-text-primary text-sm transition-colors"
          aria-label="Settings"
        >
          ⚙
        </Link>
      </div>
    </nav>
  );
}
```

- [ ] **Step 4: Set up Router in App.tsx**

Replace `src/App.tsx`:

```tsx
import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NavBar } from "./components/NavBar";
import { Container } from "./components/Container";
import { useUserStore } from "./stores/user-store";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15 * 60 * 1000, // 15 minutes
      retry: 1,
    },
  },
});

// Placeholder pages — will be replaced in later tasks
function LibraryPage() {
  return <div className="py-8 font-heading text-xl">Library</div>;
}
function FamilyPage() {
  return <div className="py-8 font-heading text-xl">Family</div>;
}
function FavoritesPage() {
  return <div className="py-8 font-heading text-xl">Favorites</div>;
}
function AchievementsPage() {
  return <div className="py-8 font-heading text-xl">Achievements</div>;
}
function SettingsPage() {
  return <div className="py-8 font-heading text-xl">Settings</div>;
}

function ThemeSync() {
  const theme = useUserStore((s) => s.theme);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);
  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ThemeSync />
        <div className="min-h-screen bg-nothing-bg text-nothing-text-primary">
          <NavBar />
          <Container>
            <Routes>
              <Route path="/" element={<LibraryPage />} />
              <Route path="/family" element={<FamilyPage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/game/:appId" element={<AchievementsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </Container>
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
```

- [ ] **Step 5: Run NavBar tests**

```bash
npx vitest run src/test/components/NavBar.test.tsx
```

Expected: All tests PASS.

- [ ] **Step 6: Verify routing in browser**

```bash
npm run dev
```

Expected: NavBar visible with working links. Clicking Library/Family/Favorites navigates correctly. Theme toggle switches dark/light. Language toggle switches EN/ES.

- [ ] **Step 7: Commit**

```bash
git add src/components/NavBar.tsx src/test/components/NavBar.test.tsx src/App.tsx
git commit -S -m "feat: add NavBar with routing, theme toggle, and language toggle"
```

---

### Task 7: Auth Gate + API Key Setup

**Files:**
- Create: `src/features/auth/AuthGate.tsx`, `src/features/auth/ApiKeySetup.tsx`, `src/test/features/auth/ApiKeySetup.test.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Write failing test for ApiKeySetup**

Create `src/test/features/auth/ApiKeySetup.test.tsx`:

```tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApiKeySetup } from "../../../features/auth/ApiKeySetup";
import { useUserStore } from "../../../stores/user-store";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const map: Record<string, string> = {
        "auth.title": "Welcome to STEAM.DASH",
        "auth.apiKeyLabel": "Steam API Key",
        "auth.apiKeyPlaceholder": "Enter your Steam API key",
        "auth.steamIdLabel": "Steam ID",
        "auth.steamIdPlaceholder": "Enter your Steam ID (76561198...)",
        "auth.connect": "Connect",
        "auth.validating": "Validating...",
        "auth.invalidKey": "Invalid API key. Please check and try again.",
      };
      return map[key] ?? key;
    },
  }),
}));

const mockValidateKey = vi.fn();
vi.mock("../../../api/steam-client", () => ({
  SteamClient: vi.fn().mockImplementation(() => ({
    validateKey: mockValidateKey,
  })),
}));

describe("ApiKeySetup", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useUserStore.setState(useUserStore.getInitialState());
  });

  it("renders setup form", () => {
    render(<ApiKeySetup />);
    expect(screen.getByText("Welcome to STEAM.DASH")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your Steam API key")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your Steam ID (76561198...)")).toBeInTheDocument();
  });

  it("validates and saves credentials on submit", async () => {
    mockValidateKey.mockResolvedValueOnce({ valid: true, playerName: "TestUser" });

    render(<ApiKeySetup />);
    await userEvent.type(screen.getByPlaceholderText("Enter your Steam API key"), "VALID_KEY");
    await userEvent.type(screen.getByPlaceholderText("Enter your Steam ID (76561198...)"), "76561198012345678");
    await userEvent.click(screen.getByText("Connect"));

    await waitFor(() => {
      expect(useUserStore.getState().steamApiKey).toBe("VALID_KEY");
      expect(useUserStore.getState().steamId).toBe("76561198012345678");
    });
  });

  it("shows error on invalid key", async () => {
    mockValidateKey.mockResolvedValueOnce({ valid: false, playerName: null });

    render(<ApiKeySetup />);
    await userEvent.type(screen.getByPlaceholderText("Enter your Steam API key"), "BAD_KEY");
    await userEvent.type(screen.getByPlaceholderText("Enter your Steam ID (76561198...)"), "76561198012345678");
    await userEvent.click(screen.getByText("Connect"));

    await waitFor(() => {
      expect(screen.getByText("Invalid API key. Please check and try again.")).toBeInTheDocument();
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run src/test/features/auth/ApiKeySetup.test.tsx
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement ApiKeySetup**

Create `src/features/auth/ApiKeySetup.tsx`:

```tsx
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Heading } from "../../components/Heading";
import { Text } from "../../components/Text";
import { useUserStore } from "../../stores/user-store";
import { SteamClient } from "../../api/steam-client";

export function ApiKeySetup() {
  const { t } = useTranslation();
  const proxyUrl = useUserStore((s) => s.proxyUrl);
  const [apiKey, setApiKey] = useState("");
  const [steamId, setSteamId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const client = new SteamClient({ apiKey, steamId, proxyUrl });
      const result = await client.validateKey();

      if (result.valid) {
        useUserStore.getState().setCredentials(apiKey, steamId);
      } else {
        setError(t("auth.invalidKey"));
      }
    } catch {
      setError(t("auth.invalidKey"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-nothing-bg">
      <form onSubmit={handleSubmit} className="w-full max-w-md p-8 border border-nothing-border-default bg-nothing-surface">
        <Heading level="h2" className="mb-2">
          {t("auth.title")}
        </Heading>
        <Text muted className="mb-8">
          {t("auth.getKeyHint")}
        </Text>

        <Input
          label={t("auth.apiKeyLabel")}
          placeholder={t("auth.apiKeyPlaceholder")}
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          className="mb-4"
          required
        />

        <Input
          label={t("auth.steamIdLabel")}
          placeholder={t("auth.steamIdPlaceholder")}
          value={steamId}
          onChange={(e) => setSteamId(e.target.value)}
          className="mb-6"
          required
        />

        {error && <Text className="text-nothing-accent mb-4">{error}</Text>}

        <Button type="submit" disabled={loading || !apiKey || !steamId}>
          {loading ? t("auth.validating") : t("auth.connect")}
        </Button>
      </form>
    </div>
  );
}
```

- [ ] **Step 4: Implement AuthGate**

Create `src/features/auth/AuthGate.tsx`:

```tsx
import { type ReactNode } from "react";
import { useUserStore } from "../../stores/user-store";
import { ApiKeySetup } from "./ApiKeySetup";

export function AuthGate({ children }: { children: ReactNode }) {
  const apiKey = useUserStore((s) => s.steamApiKey);
  const steamId = useUserStore((s) => s.steamId);

  if (!apiKey || !steamId) {
    return <ApiKeySetup />;
  }

  return <>{children}</>;
}
```

- [ ] **Step 5: Wrap App with AuthGate**

In `src/App.tsx`, import `AuthGate` and wrap the router content:

Add import at top:
```tsx
import { AuthGate } from "./features/auth/AuthGate";
```

Wrap the layout div inside `BrowserRouter` with `AuthGate`:
```tsx
<BrowserRouter>
  <ThemeSync />
  <AuthGate>
    <div className="min-h-screen bg-nothing-bg text-nothing-text-primary">
      <NavBar />
      <Container>
        <Routes>
          <Route path="/" element={<LibraryPage />} />
          <Route path="/family" element={<FamilyPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/game/:appId" element={<AchievementsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </Container>
    </div>
  </AuthGate>
</BrowserRouter>
```

- [ ] **Step 6: Run tests**

```bash
npx vitest run src/test/features/auth/
```

Expected: All 3 tests PASS.

- [ ] **Step 7: Commit**

```bash
git add src/features/auth/ src/test/features/auth/ src/App.tsx
git commit -S -m "feat: add auth gate with API key setup and validation"
```

---

### Task 8: TanStack Query Hooks

**Files:**
- Create: `src/api/queries.ts`

- [ ] **Step 1: Implement query hooks**

Create `src/api/queries.ts`:

```tsx
import { useQuery } from "@tanstack/react-query";
import { SteamClient } from "./steam-client";
import { queryKeys } from "./query-keys";
import { useUserStore } from "../stores/user-store";

function useSteamClient(): SteamClient {
  const { steamApiKey, steamId, proxyUrl } = useUserStore();
  return new SteamClient({ apiKey: steamApiKey, steamId, proxyUrl });
}

export function useOwnedGames() {
  const client = useSteamClient();
  const steamId = useUserStore((s) => s.steamId);
  return useQuery({
    queryKey: queryKeys.ownedGames(steamId),
    queryFn: () => client.getOwnedGames(),
    staleTime: 30 * 60 * 1000, // 30 min — heavy endpoint
  });
}

export function usePlayerSummary() {
  const client = useSteamClient();
  const steamId = useUserStore((s) => s.steamId);
  return useQuery({
    queryKey: queryKeys.playerSummary(steamId),
    queryFn: () => client.getPlayerSummary(),
    staleTime: 5 * 60 * 1000, // 5 min — lightweight
  });
}

export function usePlayerAchievements(appId: number) {
  const client = useSteamClient();
  const steamId = useUserStore((s) => s.steamId);
  return useQuery({
    queryKey: queryKeys.playerAchievements(steamId, appId),
    queryFn: () => client.getPlayerAchievements(appId),
    staleTime: 15 * 60 * 1000,
    enabled: appId > 0,
  });
}

export function useGameSchema(appId: number) {
  const client = useSteamClient();
  return useQuery({
    queryKey: queryKeys.gameSchema(appId),
    queryFn: () => client.getGameSchema(appId),
    staleTime: 60 * 60 * 1000, // 1 hour — rarely changes
    enabled: appId > 0,
  });
}

export function useGlobalAchievements(appId: number) {
  const client = useSteamClient();
  return useQuery({
    queryKey: queryKeys.globalAchievements(appId),
    queryFn: () => client.getGlobalAchievements(appId),
    staleTime: 30 * 60 * 1000,
    enabled: appId > 0,
  });
}

export function usePlayerSummaries(steamIds: string[]) {
  const client = useSteamClient();
  return useQuery({
    queryKey: queryKeys.playerSummaries(steamIds),
    queryFn: () => client.getPlayerSummaries(steamIds),
    staleTime: 5 * 60 * 1000,
    enabled: steamIds.length > 0,
  });
}
```

- [ ] **Step 2: Verify build**

```bash
npm run build
```

Expected: Build completes without errors.

- [ ] **Step 3: Commit**

```bash
git add src/api/queries.ts
git commit -S -m "feat: add TanStack Query hooks for Steam API endpoints"
```

---

### Task 9: Library Page — StatsBar + FilterBar + GameCard + Grid/List

**Files:**
- Create: `src/features/library/LibraryPage.tsx`, `src/features/library/StatsBar.tsx`, `src/features/library/FilterBar.tsx`, `src/features/library/GameCard.tsx`, `src/features/library/GameGrid.tsx`, `src/features/library/GameList.tsx`
- Create: `src/test/features/library/StatsBar.test.tsx`, `src/test/features/library/FilterBar.test.tsx`, `src/test/features/library/GameCard.test.tsx`
- Modify: `src/App.tsx` — replace placeholder

- [ ] **Step 1: Write failing test for StatsBar**

Create `src/test/features/library/StatsBar.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatsBar } from "../../../features/library/StatsBar";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const map: Record<string, string> = {
        "library.stats.totalGames": "Total Games",
        "library.stats.totalPlaytime": "Total Playtime",
        "library.stats.perfectGames": "Perfect Games",
        "library.stats.avgCompletion": "Avg. Completion",
      };
      return map[key] ?? key;
    },
  }),
}));

describe("StatsBar", () => {
  it("renders stats with formatted values", () => {
    render(
      <StatsBar
        totalGames={142}
        totalPlaytimeHours={1247}
        perfectGames={12}
        avgCompletion={68}
      />,
    );
    expect(screen.getByText("Total Games")).toBeInTheDocument();
    expect(screen.getByText("142")).toBeInTheDocument();
    expect(screen.getByText("1,247h")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("68%")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run src/test/features/library/StatsBar.test.tsx
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement StatsBar**

Create `src/features/library/StatsBar.tsx`:

```tsx
import { useTranslation } from "react-i18next";
import { Label } from "../../components/Label";

interface StatsBarProps {
  totalGames: number;
  totalPlaytimeHours: number;
  perfectGames: number;
  avgCompletion: number;
}

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex-1 px-5 py-4 border-r border-nothing-border-muted last:border-r-0">
      <Label>{label}</Label>
      <div className="font-mono text-2xl text-nothing-text-primary mt-1">{value}</div>
    </div>
  );
}

export function StatsBar({ totalGames, totalPlaytimeHours, perfectGames, avgCompletion }: StatsBarProps) {
  const { t } = useTranslation();
  return (
    <div className="flex border-b border-nothing-border-muted">
      <StatItem label={t("library.stats.totalGames")} value={String(totalGames)} />
      <StatItem label={t("library.stats.totalPlaytime")} value={`${totalPlaytimeHours.toLocaleString()}h`} />
      <StatItem label={t("library.stats.perfectGames")} value={String(perfectGames)} />
      <StatItem label={t("library.stats.avgCompletion")} value={`${avgCompletion}%`} />
    </div>
  );
}
```

- [ ] **Step 4: Write failing test for GameCard**

Create `src/test/features/library/GameCard.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { GameCard } from "../../../features/library/GameCard";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) => {
      if (key === "library.card.hoursPlayed") return `${opts?.hours}h`;
      if (key === "library.card.owned") return "OWNED";
      if (key === "library.card.family") return "FAMILY";
      if (key === "library.card.neverPlayed") return "Never played";
      return key;
    },
  }),
}));

vi.mock("../../../stores/user-store", () => ({
  useUserStore: (selector: (s: Record<string, unknown>) => unknown) =>
    selector({ favorites: ["440"] }),
}));

describe("GameCard", () => {
  it("renders game name and playtime", () => {
    render(
      <MemoryRouter>
        <GameCard
          appId={730}
          name="CS2"
          playtimeMinutes={6000}
          imgIconUrl="abc"
          achievementProgress={{ unlocked: 20, total: 50 }}
          ownership="owned"
        />
      </MemoryRouter>,
    );
    expect(screen.getByText("CS2")).toBeInTheDocument();
    expect(screen.getByText("100h")).toBeInTheDocument();
    expect(screen.getByText("OWNED")).toBeInTheDocument();
  });

  it("renders family badge for family games", () => {
    render(
      <MemoryRouter>
        <GameCard
          appId={730}
          name="CS2"
          playtimeMinutes={0}
          imgIconUrl="abc"
          ownership="family"
        />
      </MemoryRouter>,
    );
    expect(screen.getByText("FAMILY")).toBeInTheDocument();
  });

  it("shows favorite star for favorited games", () => {
    render(
      <MemoryRouter>
        <GameCard
          appId={440}
          name="TF2"
          playtimeMinutes={3000}
          imgIconUrl="abc"
          ownership="owned"
        />
      </MemoryRouter>,
    );
    expect(screen.getByText("★")).toBeInTheDocument();
  });
});
```

- [ ] **Step 5: Implement GameCard**

Create `src/features/library/GameCard.tsx`:

```tsx
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Badge } from "../../components/Badge";
import { ProgressBar } from "../../components/ProgressBar";
import { useUserStore } from "../../stores/user-store";

interface GameCardProps {
  appId: number;
  name: string;
  playtimeMinutes: number;
  imgIconUrl: string;
  achievementProgress?: { unlocked: number; total: number };
  ownership: "owned" | "family";
}

export function GameCard({ appId, name, playtimeMinutes, imgIconUrl, achievementProgress, ownership }: GameCardProps) {
  const { t } = useTranslation();
  const isFavorite = useUserStore((s) => s.favorites.includes(String(appId)));

  const hours = Math.round(playtimeMinutes / 60);
  const completionPct = achievementProgress && achievementProgress.total > 0
    ? Math.round((achievementProgress.unlocked / achievementProgress.total) * 100)
    : 0;

  const isFamily = ownership === "family";
  const borderClass = isFavorite
    ? "border-nothing-text-primary border-2"
    : isFamily
      ? "border-dotted border-nothing-border-default"
      : "border-nothing-border-default";

  return (
    <Link to={`/game/${appId}`} className={`block border bg-nothing-surface overflow-hidden hover:opacity-90 transition-opacity ${borderClass}`}>
      <div className="h-[120px] bg-nothing-elevated flex items-center justify-center relative">
        {imgIconUrl ? (
          <img
            src={`https://media.steampowered.com/steamcommunity/public/images/apps/${appId}/${imgIconUrl}.jpg`}
            alt={name}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="font-heading text-xs text-nothing-text-dim uppercase tracking-[3px]">No Image</span>
        )}
        {isFavorite && (
          <span className="absolute top-2 right-2 text-nothing-text-primary text-base">★</span>
        )}
      </div>
      <div className="p-3">
        <div className="flex justify-between items-center">
          <span className={`font-heading text-sm font-semibold truncate ${isFamily ? "text-nothing-text-secondary" : "text-nothing-text-primary"}`}>
            {name}
          </span>
          <Badge variant={isFamily ? "accent" : "default"} dotted={isFamily} className="ml-2 flex-shrink-0">
            {isFamily ? t("library.card.family") : t("library.card.owned")}
          </Badge>
        </div>
        <div className="font-mono text-[11px] text-nothing-text-muted mt-1.5">
          {hours > 0
            ? t("library.card.hoursPlayed", { hours })
            : t("library.card.neverPlayed")}
          {achievementProgress && achievementProgress.total > 0 && (
            <> · {achievementProgress.unlocked}/{achievementProgress.total}</>
          )}
        </div>
        {achievementProgress && achievementProgress.total > 0 && (
          <ProgressBar value={completionPct} variant={isFamily ? "accent" : "default"} className="mt-2" />
        )}
      </div>
    </Link>
  );
}
```

- [ ] **Step 6: Implement FilterBar**

Create `src/features/library/FilterBar.tsx`:

```tsx
import { useTranslation } from "react-i18next";
import { SearchBar } from "../../components/SearchBar";
import { Select } from "../../components/Select";

interface FilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusChange: (value: string) => void;
  sortBy: string;
  onSortChange: (value: string) => void;
  viewMode: "grid" | "list";
  onViewModeChange: (mode: "grid" | "list") => void;
  resultCount: number;
}

export function FilterBar({
  search, onSearchChange,
  statusFilter, onStatusChange,
  sortBy, onSortChange,
  viewMode, onViewModeChange,
  resultCount,
}: FilterBarProps) {
  const { t } = useTranslation();

  const statusOptions = [
    { value: "all", label: t("achievements.all") },
    { value: "completed", label: t("library.status.completed") },
    { value: "inProgress", label: t("library.status.inProgress") },
    { value: "notStarted", label: t("library.status.notStarted") },
    { value: "noAchievements", label: t("library.status.noAchievements") },
  ];

  const sortOptions = [
    { value: "name", label: t("library.sort.name") },
    { value: "playtime", label: t("library.sort.playtime") },
    { value: "completion", label: t("library.sort.completion") },
    { value: "recent", label: t("library.sort.recent") },
  ];

  return (
    <div className="flex items-center gap-3 px-5 py-3 border-b border-nothing-border-muted">
      <SearchBar
        placeholder={t("library.filters.search")}
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className="w-52"
      />
      <Select label={t("library.filters.status")} value={statusFilter} options={statusOptions} onChange={onStatusChange} />
      <Select label={t("library.filters.sort")} value={sortBy} options={sortOptions} onChange={onSortChange} />
      <div className="flex-1" />
      <span className="font-mono text-[11px] text-nothing-text-muted">
        {t("library.filters.results", { count: resultCount })}
      </span>
      <button
        onClick={() => onViewModeChange("list")}
        className={`font-mono text-sm ${viewMode === "list" ? "text-nothing-text-primary" : "text-nothing-text-muted"}`}
        aria-label="List view"
      >
        ☰
      </button>
      <button
        onClick={() => onViewModeChange("grid")}
        className={`font-mono text-sm ${viewMode === "grid" ? "text-nothing-text-primary" : "text-nothing-text-muted"}`}
        aria-label="Grid view"
      >
        ⊞
      </button>
    </div>
  );
}
```

- [ ] **Step 7: Implement GameGrid and GameList**

Create `src/features/library/GameGrid.tsx`:

```tsx
import { GameCard } from "./GameCard";
import type { SteamGame } from "../../types/steam";

interface GameGridProps {
  games: (SteamGame & { ownership: "owned" | "family"; achievementProgress?: { unlocked: number; total: number } })[];
}

export function GameGrid({ games }: GameGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-px bg-nothing-border-muted p-px">
      {games.map((game) => (
        <GameCard
          key={game.appid}
          appId={game.appid}
          name={game.name}
          playtimeMinutes={game.playtime_forever}
          imgIconUrl={game.img_icon_url}
          achievementProgress={game.achievementProgress}
          ownership={game.ownership}
        />
      ))}
    </div>
  );
}
```

Create `src/features/library/GameList.tsx`:

```tsx
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Badge } from "../../components/Badge";
import { ProgressBar } from "../../components/ProgressBar";
import { useUserStore } from "../../stores/user-store";
import type { SteamGame } from "../../types/steam";

interface GameListProps {
  games: (SteamGame & { ownership: "owned" | "family"; achievementProgress?: { unlocked: number; total: number } })[];
}

export function GameList({ games }: GameListProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col">
      {games.map((game) => (
        <GameListRow key={game.appid} game={game} t={t} />
      ))}
    </div>
  );
}

function GameListRow({ game, t }: { game: GameListProps["games"][0]; t: (key: string, opts?: Record<string, unknown>) => string }) {
  const isFavorite = useUserStore((s) => s.favorites.includes(String(game.appid)));
  const hours = Math.round(game.playtime_forever / 60);
  const isFamily = game.ownership === "family";
  const progress = game.achievementProgress;
  const pct = progress && progress.total > 0 ? Math.round((progress.unlocked / progress.total) * 100) : 0;

  return (
    <Link
      to={`/game/${game.appid}`}
      className="flex items-center gap-3 px-5 py-3 border-b border-nothing-border-muted hover:bg-nothing-elevated transition-colors"
    >
      <div className="w-10 h-10 bg-nothing-elevated flex-shrink-0 overflow-hidden">
        {game.img_icon_url && (
          <img
            src={`https://media.steampowered.com/steamcommunity/public/images/apps/${game.appid}/${game.img_icon_url}.jpg`}
            alt={game.name}
            className="w-full h-full object-cover"
          />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-heading text-sm font-semibold text-nothing-text-primary truncate">{game.name}</span>
          {isFavorite && <span className="text-nothing-text-primary text-xs">★</span>}
        </div>
        {progress && progress.total > 0 && (
          <ProgressBar value={pct} variant={isFamily ? "accent" : "default"} className="mt-1 max-w-[200px]" />
        )}
      </div>
      <span className="font-mono text-[11px] text-nothing-text-muted">
        {hours > 0 ? t("library.card.hoursPlayed", { hours }) : t("library.card.neverPlayed")}
      </span>
      {progress && progress.total > 0 && (
        <span className={`font-mono text-[11px] ${isFamily ? "text-nothing-accent" : "text-nothing-text-muted"}`}>
          {progress.unlocked}/{progress.total}
        </span>
      )}
      <Badge variant={isFamily ? "accent" : "default"} dotted={isFamily}>
        {isFamily ? t("library.card.family") : t("library.card.owned")}
      </Badge>
    </Link>
  );
}
```

- [ ] **Step 8: Implement LibraryPage**

Create `src/features/library/LibraryPage.tsx`:

```tsx
import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Heading } from "../../components/Heading";
import { Loader } from "../../components/Loader";
import { EmptyState } from "../../components/EmptyState";
import { StatsBar } from "./StatsBar";
import { FilterBar } from "./FilterBar";
import { GameGrid } from "./GameGrid";
import { GameList } from "./GameList";
import { useOwnedGames } from "../../api/queries";
import type { SteamGame } from "../../types/steam";

type EnrichedGame = SteamGame & {
  ownership: "owned" | "family";
  achievementProgress?: { unlocked: number; total: number };
};

export function LibraryPage() {
  const { t } = useTranslation();
  const { data, isLoading, error } = useOwnedGames();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const games: EnrichedGame[] = useMemo(() => {
    if (!data?.response?.games) return [];
    return data.response.games.map((g) => ({ ...g, ownership: "owned" as const }));
  }, [data]);

  const filteredGames = useMemo(() => {
    let result = [...games];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter((g) => g.name.toLowerCase().includes(q));
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case "playtime": return b.playtime_forever - a.playtime_forever;
        case "recent": return (b.playtime_2weeks ?? 0) - (a.playtime_2weeks ?? 0);
        case "name": default: return a.name.localeCompare(b.name);
      }
    });

    return result;
  }, [games, search, sortBy]);

  const totalPlaytimeHours = useMemo(
    () => Math.round(games.reduce((sum, g) => sum + g.playtime_forever, 0) / 60),
    [games],
  );

  if (isLoading) return <Loader />;
  if (error) return <EmptyState message={t("common.error")} />;

  return (
    <div>
      <StatsBar
        totalGames={games.length}
        totalPlaytimeHours={totalPlaytimeHours}
        perfectGames={0}
        avgCompletion={0}
      />
      <FilterBar
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        resultCount={filteredGames.length}
      />
      {filteredGames.length === 0 ? (
        <EmptyState message={t("common.noData")} />
      ) : viewMode === "grid" ? (
        <GameGrid games={filteredGames} />
      ) : (
        <GameList games={filteredGames} />
      )}
    </div>
  );
}
```

- [ ] **Step 9: Update App.tsx to use LibraryPage**

In `src/App.tsx`, replace the `LibraryPage` placeholder:

Remove the placeholder function and add import:
```tsx
import { LibraryPage } from "./features/library/LibraryPage";
```

Delete the placeholder `function LibraryPage()` definition.

- [ ] **Step 10: Run library tests**

```bash
npx vitest run src/test/features/library/
```

Expected: All tests PASS.

- [ ] **Step 11: Commit**

```bash
git add src/features/library/ src/test/features/library/ src/App.tsx
git commit -S -m "feat: add Library page with stats bar, filters, game grid, and list view"
```

---

### Task 10: Family Page

**Files:**
- Create: `src/features/family/FamilyPage.tsx`, `src/features/family/MemberTabs.tsx`, `src/features/family/FamilyGameRow.tsx`
- Create: `src/test/features/family/FamilyGameRow.test.tsx`
- Modify: `src/App.tsx` — replace placeholder

- [ ] **Step 1: Write failing test for FamilyGameRow**

Create `src/test/features/family/FamilyGameRow.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { FamilyGameRow } from "../../../features/family/FamilyGameRow";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) => {
      if (key === "family.ownedBy") return "Owned by:";
      if (key === "family.played") return `${opts?.hours}h played`;
      if (key === "family.notPlayed") return "Not played";
      return key;
    },
  }),
}));

describe("FamilyGameRow", () => {
  it("renders game name, owner, and playtime", () => {
    render(
      <MemoryRouter>
        <FamilyGameRow
          appId={570}
          name="Dota 2"
          ownerName="Player_2"
          playtimeMinutes={1800}
          imgIconUrl="abc"
          achievementProgress={{ unlocked: 10, total: 30 }}
        />
      </MemoryRouter>,
    );
    expect(screen.getByText("Dota 2")).toBeInTheDocument();
    expect(screen.getByText("Player_2")).toBeInTheDocument();
    expect(screen.getByText("30h played")).toBeInTheDocument();
    expect(screen.getByText("10/30")).toBeInTheDocument();
  });

  it("shows not played for zero playtime", () => {
    render(
      <MemoryRouter>
        <FamilyGameRow appId={570} name="Dota 2" ownerName="Player_2" playtimeMinutes={0} imgIconUrl="" />
      </MemoryRouter>,
    );
    expect(screen.getByText("Not played")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run src/test/features/family/FamilyGameRow.test.tsx
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement FamilyGameRow**

Create `src/features/family/FamilyGameRow.tsx`:

```tsx
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

interface FamilyGameRowProps {
  appId: number;
  name: string;
  ownerName: string;
  playtimeMinutes: number;
  imgIconUrl: string;
  achievementProgress?: { unlocked: number; total: number };
}

export function FamilyGameRow({ appId, name, ownerName, playtimeMinutes, imgIconUrl, achievementProgress }: FamilyGameRowProps) {
  const { t } = useTranslation();
  const hours = Math.round(playtimeMinutes / 60);
  const hasProgress = achievementProgress && achievementProgress.total > 0;

  return (
    <Link
      to={`/game/${appId}`}
      className={`flex items-center gap-3 px-5 py-3 border-b border-nothing-border-muted hover:bg-nothing-elevated transition-colors ${
        playtimeMinutes === 0 ? "opacity-50" : ""
      }`}
    >
      <div className="w-10 h-10 bg-nothing-elevated flex-shrink-0 overflow-hidden">
        {imgIconUrl && (
          <img
            src={`https://media.steampowered.com/steamcommunity/public/images/apps/${appId}/${imgIconUrl}.jpg`}
            alt={name}
            className="w-full h-full object-cover"
          />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-heading text-sm font-semibold text-nothing-text-primary truncate">{name}</div>
        <div className="font-mono text-[10px] text-nothing-text-muted">
          {t("family.ownedBy")} <span className="text-nothing-accent">{ownerName}</span>
        </div>
      </div>
      <span className="font-mono text-[11px] text-nothing-text-muted">
        {hours > 0 ? t("family.played", { hours }) : t("family.notPlayed")}
      </span>
      {hasProgress && (
        <span className="font-mono text-[11px] text-nothing-accent">
          {achievementProgress.unlocked}/{achievementProgress.total}
        </span>
      )}
    </Link>
  );
}
```

- [ ] **Step 4: Implement MemberTabs**

Create `src/features/family/MemberTabs.tsx`:

```tsx
import { useTranslation } from "react-i18next";

interface Member {
  steamid: string;
  name: string;
  gameCount: number;
}

interface MemberTabsProps {
  members: Member[];
  totalGameCount: number;
  activeId: string;
  onSelect: (id: string) => void;
}

export function MemberTabs({ members, totalGameCount, activeId, onSelect }: MemberTabsProps) {
  const { t } = useTranslation();

  return (
    <div className="flex gap-0 border-b border-nothing-border-muted">
      <button
        onClick={() => onSelect("all")}
        className={`px-5 py-4 border-b-2 transition-colors ${
          activeId === "all"
            ? "border-nothing-accent"
            : "border-transparent"
        }`}
      >
        <div className={`font-heading text-sm ${activeId === "all" ? "text-nothing-text-primary" : "text-nothing-text-muted"}`}>
          {t("family.all")}
        </div>
        <div className="font-mono text-[10px] text-nothing-text-muted mt-0.5">
          {t("family.games", { count: totalGameCount })}
        </div>
      </button>
      {members.map((member) => (
        <button
          key={member.steamid}
          onClick={() => onSelect(member.steamid)}
          className={`px-5 py-4 border-b-2 transition-colors ${
            activeId === member.steamid
              ? "border-nothing-accent"
              : "border-transparent"
          }`}
        >
          <div className={`font-heading text-sm ${activeId === member.steamid ? "text-nothing-text-primary" : "text-nothing-text-muted"}`}>
            {member.name}
          </div>
          <div className="font-mono text-[10px] text-nothing-text-muted mt-0.5">
            {t("family.games", { count: member.gameCount })}
          </div>
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 5: Implement FamilyPage**

Create `src/features/family/FamilyPage.tsx`:

```tsx
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Heading } from "../../components/Heading";
import { Loader } from "../../components/Loader";
import { EmptyState } from "../../components/EmptyState";
import { MemberTabs } from "./MemberTabs";
import { FamilyGameRow } from "./FamilyGameRow";

// Note: Steam Family API integration depends on API availability.
// This page uses placeholder data structure; real data will come from
// IFamilyGroupsService endpoints once connected.

interface FamilyGameData {
  appId: number;
  name: string;
  ownerSteamId: string;
  ownerName: string;
  playtimeMinutes: number;
  imgIconUrl: string;
  achievementProgress?: { unlocked: number; total: number };
}

export function FamilyPage() {
  const { t } = useTranslation();
  const [activeMember, setActiveMember] = useState("all");

  // Placeholder: Family data will be fetched from Steam API
  // For now, show empty state until Family API integration
  const members: { steamid: string; name: string; gameCount: number }[] = [];
  const familyGames: FamilyGameData[] = [];
  const isLoading = false;

  const filteredGames = activeMember === "all"
    ? familyGames
    : familyGames.filter((g) => g.ownerSteamId === activeMember);

  if (isLoading) return <Loader />;

  return (
    <div>
      <div className="px-5 py-6">
        <Heading level="h2">{t("family.title")}</Heading>
      </div>
      {members.length === 0 ? (
        <EmptyState message={t("common.noData")} />
      ) : (
        <>
          <MemberTabs
            members={members}
            totalGameCount={familyGames.length}
            activeId={activeMember}
            onSelect={setActiveMember}
          />
          {filteredGames.length === 0 ? (
            <EmptyState message={t("common.noData")} />
          ) : (
            filteredGames.map((game) => (
              <FamilyGameRow
                key={game.appId}
                appId={game.appId}
                name={game.name}
                ownerName={game.ownerName}
                playtimeMinutes={game.playtimeMinutes}
                imgIconUrl={game.imgIconUrl}
                achievementProgress={game.achievementProgress}
              />
            ))
          )}
        </>
      )}
    </div>
  );
}
```

- [ ] **Step 6: Update App.tsx — replace FamilyPage placeholder**

In `src/App.tsx`, replace the placeholder:

Add import:
```tsx
import { FamilyPage } from "./features/family/FamilyPage";
```

Delete the placeholder `function FamilyPage()` definition.

- [ ] **Step 7: Run family tests**

```bash
npx vitest run src/test/features/family/
```

Expected: All tests PASS.

- [ ] **Step 8: Commit**

```bash
git add src/features/family/ src/test/features/family/ src/App.tsx
git commit -S -m "feat: add Family page with member tabs and game rows"
```

---

### Task 11: Favorites Page

**Files:**
- Create: `src/features/favorites/FavoritesPage.tsx`
- Modify: `src/App.tsx` — replace placeholder

- [ ] **Step 1: Implement FavoritesPage**

Create `src/features/favorites/FavoritesPage.tsx`:

```tsx
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Heading } from "../../components/Heading";
import { Loader } from "../../components/Loader";
import { EmptyState } from "../../components/EmptyState";
import { GameGrid } from "../library/GameGrid";
import { useOwnedGames } from "../../api/queries";
import { useUserStore } from "../../stores/user-store";

export function FavoritesPage() {
  const { t } = useTranslation();
  const { data, isLoading } = useOwnedGames();
  const favorites = useUserStore((s) => s.favorites);

  const favoriteGames = useMemo(() => {
    if (!data?.response?.games) return [];
    return data.response.games
      .filter((g) => favorites.includes(String(g.appid)))
      .map((g) => ({ ...g, ownership: "owned" as const }));
  }, [data, favorites]);

  if (isLoading) return <Loader />;

  return (
    <div>
      <div className="px-5 py-6">
        <Heading level="h2">{t("favorites.title")}</Heading>
      </div>
      {favoriteGames.length === 0 ? (
        <EmptyState message={t("favorites.empty")} />
      ) : (
        <GameGrid games={favoriteGames} />
      )}
    </div>
  );
}
```

- [ ] **Step 2: Update App.tsx — replace placeholder**

Add import:
```tsx
import { FavoritesPage } from "./features/favorites/FavoritesPage";
```

Delete the placeholder `function FavoritesPage()` definition.

- [ ] **Step 3: Verify build**

```bash
npm run build
```

Expected: Build completes without errors.

- [ ] **Step 4: Commit**

```bash
git add src/features/favorites/ src/App.tsx
git commit -S -m "feat: add Favorites page with filtered game grid"
```

---

### Task 12: Achievement Tracker Page

**Files:**
- Create: `src/features/achievements/AchievementsPage.tsx`, `src/features/achievements/GameHeader.tsx`, `src/features/achievements/AchievementRow.tsx`, `src/features/achievements/GuideSection.tsx`
- Create: `src/test/features/achievements/AchievementRow.test.tsx`, `src/test/features/achievements/GuideSection.test.tsx`
- Modify: `src/App.tsx` — replace placeholder

- [ ] **Step 1: Write failing test for AchievementRow**

Create `src/test/features/achievements/AchievementRow.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AchievementRow } from "../../../features/achievements/AchievementRow";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) => {
      if (key === "achievements.status.locked") return "LOCKED";
      if (key === "achievements.status.unlocked") return "UNLOCKED";
      if (key === "achievements.globalUnlock") return `${opts?.percent}% of players unlocked`;
      return key;
    },
  }),
}));

describe("AchievementRow", () => {
  it("renders achievement name and description", () => {
    render(
      <AchievementRow
        name="Test Achievement"
        description="Do something cool"
        icon="icon.jpg"
        iconGray="icon_gray.jpg"
        achieved={false}
        globalPercent={42.5}
        onToggleExpand={() => {}}
        expanded={false}
      />,
    );
    expect(screen.getByText("Test Achievement")).toBeInTheDocument();
    expect(screen.getByText("Do something cool")).toBeInTheDocument();
    expect(screen.getByText("LOCKED")).toBeInTheDocument();
    expect(screen.getByText("42.5% of players unlocked")).toBeInTheDocument();
  });

  it("shows unlocked badge when achieved", () => {
    render(
      <AchievementRow
        name="Done"
        description="Already done"
        icon="icon.jpg"
        iconGray="icon_gray.jpg"
        achieved={true}
        globalPercent={90}
        onToggleExpand={() => {}}
        expanded={false}
      />,
    );
    expect(screen.getByText("UNLOCKED")).toBeInTheDocument();
  });

  it("calls onToggleExpand when clicked", async () => {
    const onToggle = vi.fn();
    render(
      <AchievementRow
        name="Test"
        description="Desc"
        icon=""
        iconGray=""
        achieved={false}
        globalPercent={10}
        onToggleExpand={onToggle}
        expanded={false}
      />,
    );
    await userEvent.click(screen.getByText("Test"));
    expect(onToggle).toHaveBeenCalledOnce();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run src/test/features/achievements/AchievementRow.test.tsx
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement AchievementRow**

Create `src/features/achievements/AchievementRow.tsx`:

```tsx
import { type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Badge } from "../../components/Badge";

interface AchievementRowProps {
  name: string;
  description: string;
  icon: string;
  iconGray: string;
  achieved: boolean;
  globalPercent: number;
  onToggleExpand: () => void;
  expanded: boolean;
  children?: ReactNode;
}

export function AchievementRow({
  name, description, icon, iconGray, achieved, globalPercent,
  onToggleExpand, expanded, children,
}: AchievementRowProps) {
  const { t } = useTranslation();

  return (
    <div className="border-b border-nothing-border-muted">
      <button
        onClick={onToggleExpand}
        className="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-nothing-elevated transition-colors"
      >
        <div className="w-12 h-12 bg-nothing-elevated border border-nothing-border-default flex-shrink-0 overflow-hidden">
          <img
            src={achieved ? icon : iconGray}
            alt={name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className={`font-heading text-sm font-semibold ${achieved ? "text-nothing-text-muted" : "text-nothing-text-primary"}`}>
            {name}
          </div>
          <div className={`font-body text-xs mt-0.5 ${achieved ? "text-nothing-text-dim" : "text-nothing-text-muted"}`}>
            {description}
          </div>
          <div className="font-mono text-[10px] text-nothing-text-dim mt-1">
            {t("achievements.globalUnlock", { percent: globalPercent.toFixed(1) })}
          </div>
        </div>
        <Badge variant={achieved ? "muted" : "accent"}>
          {achieved ? t("achievements.status.unlocked") : t("achievements.status.locked")}
        </Badge>
        <span className="text-nothing-text-muted text-sm">{expanded ? "▴" : "▾"}</span>
      </button>
      {expanded && children}
    </div>
  );
}
```

- [ ] **Step 4: Write failing test for GuideSection**

Create `src/test/features/achievements/GuideSection.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { GuideSection } from "../../../features/achievements/GuideSection";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const map: Record<string, string> = {
        "achievements.guide.communityGuide": "COMMUNITY GUIDE",
        "achievements.guide.myNotes": "MY NOTES",
        "achievements.guide.noGuide": "No community guide available.",
        "achievements.guide.addNote": "Add a note...",
        "achievements.guide.saveNote": "Save",
      };
      return map[key] ?? key;
    },
  }),
}));

describe("GuideSection", () => {
  it("shows no guide message when no guide provided", () => {
    render(<GuideSection communityGuide={null} userNote="" onSaveNote={() => {}} />);
    expect(screen.getByText("COMMUNITY GUIDE")).toBeInTheDocument();
    expect(screen.getByText("No community guide available.")).toBeInTheDocument();
  });

  it("renders community guide text", () => {
    render(<GuideSection communityGuide="Do X then Y" userNote="" onSaveNote={() => {}} />);
    expect(screen.getByText("Do X then Y")).toBeInTheDocument();
  });

  it("renders user note and allows editing", async () => {
    const onSave = vi.fn();
    render(<GuideSection communityGuide={null} userNote="My existing note" onSaveNote={onSave} />);
    expect(screen.getByDisplayValue("My existing note")).toBeInTheDocument();

    await userEvent.clear(screen.getByDisplayValue("My existing note"));
    await userEvent.type(screen.getByPlaceholderText("Add a note..."), "Updated note");
    await userEvent.click(screen.getByText("Save"));

    expect(onSave).toHaveBeenCalledWith("Updated note");
  });
});
```

- [ ] **Step 5: Implement GuideSection**

Create `src/features/achievements/GuideSection.tsx`:

```tsx
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Badge } from "../../components/Badge";
import { Button } from "../../components/Button";

interface GuideSectionProps {
  communityGuide: string | null;
  userNote: string;
  onSaveNote: (note: string) => void;
}

export function GuideSection({ communityGuide, userNote, onSaveNote }: GuideSectionProps) {
  const { t } = useTranslation();
  const [note, setNote] = useState(userNote);

  return (
    <div className="pl-20 pr-5 pb-4">
      <div className="border border-dotted border-nothing-border-default p-3 bg-nothing-surface">
        <Badge variant="default" className="mb-2">{t("achievements.guide.communityGuide")}</Badge>
        <div className="font-body text-xs text-nothing-text-muted leading-relaxed">
          {communityGuide ?? t("achievements.guide.noGuide")}
        </div>

        <div className="mt-3 pt-3 border-t border-dotted border-nothing-border-default">
          <Badge variant="active" className="mb-2">{t("achievements.guide.myNotes")}</Badge>
          <div className="flex gap-2 mt-1">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t("achievements.guide.addNote")}
              className="flex-1 bg-nothing-bg border border-nothing-border-default text-nothing-text-secondary px-2 py-1.5 font-body text-xs outline-none"
            />
            <Button variant="secondary" onClick={() => onSaveNote(note)} className="!px-3 !py-1.5 !text-[10px]">
              {t("achievements.guide.saveNote")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Implement GameHeader**

Create `src/features/achievements/GameHeader.tsx`:

```tsx
import { useTranslation } from "react-i18next";
import { Heading } from "../../components/Heading";
import { Badge } from "../../components/Badge";
import { ProgressBar } from "../../components/ProgressBar";
import { useUserStore } from "../../stores/user-store";

interface GameHeaderProps {
  appId: number;
  name: string;
  playtimeHours: number;
  unlocked: number;
  total: number;
  headerImage?: string;
}

export function GameHeader({ appId, name, playtimeHours, unlocked, total, headerImage }: GameHeaderProps) {
  const { t } = useTranslation();
  const isFavorite = useUserStore((s) => s.favorites.includes(String(appId)));
  const isTracked = useUserStore((s) => s.trackedGames.includes(String(appId)));
  const toggleFavorite = useUserStore((s) => s.toggleFavorite);
  const toggleTracked = useUserStore((s) => s.toggleTrackedGame);
  const pct = total > 0 ? Math.round((unlocked / total) * 100) : 0;

  return (
    <div className="flex gap-5 px-5 py-5 border-b border-nothing-border-muted">
      <div className="w-[120px] h-14 bg-nothing-elevated flex-shrink-0 overflow-hidden">
        {headerImage && <img src={headerImage} alt={name} className="w-full h-full object-cover" />}
      </div>
      <div className="flex-1">
        <Heading level="h2">{name}</Heading>
        <div className="font-mono text-xs text-nothing-text-muted mt-1">
          {playtimeHours}h · {unlocked}/{total} {t("nav.achievements").toLowerCase()} · <span className="text-nothing-text-primary">{pct}%</span>
        </div>
        <ProgressBar value={pct} className="mt-2 max-w-[300px]" />
      </div>
      <div className="flex gap-2 items-start">
        <button
          onClick={() => toggleFavorite(String(appId))}
          className={`text-base ${isFavorite ? "text-nothing-text-primary" : "text-nothing-text-dim"}`}
          aria-label="Toggle favorite"
        >
          {isFavorite ? "★" : "☆"}
        </button>
        <button
          onClick={() => toggleTracked(String(appId))}
          aria-label="Toggle track"
        >
          <Badge variant={isTracked ? "accent" : "default"}>
            {isTracked ? t("achievements.untrack") : t("achievements.track")}
          </Badge>
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 7: Implement AchievementsPage**

Create `src/features/achievements/AchievementsPage.tsx`:

```tsx
import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Loader } from "../../components/Loader";
import { EmptyState } from "../../components/EmptyState";
import { Tabs } from "../../components/Tabs";
import { GameHeader } from "./GameHeader";
import { AchievementRow } from "./AchievementRow";
import { GuideSection } from "./GuideSection";
import { usePlayerAchievements, useGameSchema, useGlobalAchievements, useOwnedGames } from "../../api/queries";
import { useUserStore } from "../../stores/user-store";

export function AchievementsPage() {
  const { t } = useTranslation();
  const { appId: appIdParam } = useParams<{ appId: string }>();
  const appId = Number(appIdParam);

  const { data: ownedData } = useOwnedGames();
  const { data: playerAch, isLoading: loadingAch } = usePlayerAchievements(appId);
  const { data: schema, isLoading: loadingSchema } = useGameSchema(appId);
  const { data: globalAch } = useGlobalAchievements(appId);

  const achievementNotes = useUserStore((s) => s.achievementNotes);
  const setAchievementNote = useUserStore((s) => s.setAchievementNote);

  const [activeTab, setActiveTab] = useState("locked");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const gameInfo = ownedData?.response?.games?.find((g) => g.appid === appId);
  const playtimeHours = gameInfo ? Math.round(gameInfo.playtime_forever / 60) : 0;

  const achievements = useMemo(() => {
    if (!playerAch?.playerstats?.achievements || !schema?.game?.availableGameStats?.achievements) return [];

    const schemaMap = new Map(schema.game.availableGameStats.achievements.map((a) => [a.name, a]));
    const globalMap = new Map(globalAch?.achievementpercentages?.achievements?.map((a) => [a.name, a.percent]) ?? []);

    return playerAch.playerstats.achievements.map((pa) => {
      const s = schemaMap.get(pa.apiname);
      return {
        apiname: pa.apiname,
        achieved: pa.achieved === 1,
        displayName: s?.displayName ?? pa.apiname,
        description: s?.description ?? "",
        icon: s?.icon ?? "",
        iconGray: s?.icongray ?? "",
        globalPercent: globalMap.get(pa.apiname) ?? 0,
      };
    });
  }, [playerAch, schema, globalAch]);

  const lockedCount = achievements.filter((a) => !a.achieved).length;
  const unlockedCount = achievements.filter((a) => a.achieved).length;

  const tabs = [
    { id: "locked", label: t("achievements.locked"), count: lockedCount },
    { id: "unlocked", label: t("achievements.unlocked"), count: unlockedCount },
    { id: "all", label: t("achievements.all"), count: achievements.length },
  ];

  const filtered = achievements.filter((a) => {
    if (activeTab === "locked") return !a.achieved;
    if (activeTab === "unlocked") return a.achieved;
    return true;
  });

  if (loadingAch || loadingSchema) return <Loader />;
  if (!playerAch?.playerstats?.success) return <EmptyState message={t("common.noData")} />;

  return (
    <div>
      <GameHeader
        appId={appId}
        name={playerAch.playerstats.gameName}
        playtimeHours={playtimeHours}
        unlocked={unlockedCount}
        total={achievements.length}
      />
      <Tabs tabs={tabs} activeId={activeTab} onSelect={setActiveTab} accentActive />
      {filtered.length === 0 ? (
        <EmptyState message={t("common.noData")} />
      ) : (
        filtered.map((ach) => (
          <AchievementRow
            key={ach.apiname}
            name={ach.displayName}
            description={ach.description}
            icon={ach.icon}
            iconGray={ach.iconGray}
            achieved={ach.achieved}
            globalPercent={ach.globalPercent}
            expanded={expandedId === ach.apiname}
            onToggleExpand={() => setExpandedId(expandedId === ach.apiname ? null : ach.apiname)}
          >
            <GuideSection
              communityGuide={null}
              userNote={achievementNotes[String(appId)]?.[ach.apiname] ?? ""}
              onSaveNote={(note) => setAchievementNote(String(appId), ach.apiname, note)}
            />
          </AchievementRow>
        ))
      )}
    </div>
  );
}
```

- [ ] **Step 8: Update App.tsx — replace placeholder**

Add import:
```tsx
import { AchievementsPage } from "./features/achievements/AchievementsPage";
```

Delete the placeholder `function AchievementsPage()` definition.

- [ ] **Step 9: Run achievement tests**

```bash
npx vitest run src/test/features/achievements/
```

Expected: All tests PASS.

- [ ] **Step 10: Commit**

```bash
git add src/features/achievements/ src/test/features/achievements/ src/App.tsx
git commit -S -m "feat: add Achievement Tracker page with expandable rows and guide sections"
```

---

### Task 13: Settings Page

**Files:**
- Create: `src/features/settings/SettingsPage.tsx`, `src/test/features/settings/SettingsPage.test.tsx`
- Modify: `src/App.tsx` — replace placeholder

- [ ] **Step 1: Write failing test for SettingsPage**

Create `src/test/features/settings/SettingsPage.test.tsx`:

```tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SettingsPage } from "../../../features/settings/SettingsPage";
import { useUserStore } from "../../../stores/user-store";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const map: Record<string, string> = {
        "settings.title": "Settings",
        "settings.apiKey": "Steam API Key",
        "settings.steamId": "Steam ID",
        "settings.proxyUrl": "CORS Proxy URL",
        "settings.show": "Show",
        "settings.hide": "Hide",
        "settings.data": "Data Management",
        "settings.exportData": "Export Data",
        "settings.importData": "Import Data",
        "settings.clearAll": "Clear All",
        "settings.clearConfirm": "Are you sure? This will delete all your data.",
      };
      return map[key] ?? key;
    },
  }),
}));

describe("SettingsPage", () => {
  beforeEach(() => {
    useUserStore.setState({
      ...useUserStore.getInitialState(),
      steamApiKey: "TEST_KEY",
      steamId: "76561198012345678",
    });
  });

  it("renders settings form", () => {
    render(<SettingsPage />);
    expect(screen.getByText("Settings")).toBeInTheDocument();
    expect(screen.getByText("Steam API Key")).toBeInTheDocument();
    expect(screen.getByText("Steam ID")).toBeInTheDocument();
  });

  it("toggles API key visibility", async () => {
    render(<SettingsPage />);
    const toggleBtn = screen.getByText("Show");
    const input = screen.getByDisplayValue("TEST_KEY");
    expect(input).toHaveAttribute("type", "password");

    await userEvent.click(toggleBtn);
    expect(input).toHaveAttribute("type", "text");
    expect(screen.getByText("Hide")).toBeInTheDocument();
  });

  it("renders export/import/clear buttons", () => {
    render(<SettingsPage />);
    expect(screen.getByText("Export Data")).toBeInTheDocument();
    expect(screen.getByText("Import Data")).toBeInTheDocument();
    expect(screen.getByText("Clear All")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run src/test/features/settings/SettingsPage.test.tsx
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement SettingsPage**

Create `src/features/settings/SettingsPage.tsx`:

```tsx
import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Heading } from "../../components/Heading";
import { Input } from "../../components/Input";
import { Button } from "../../components/Button";
import { Label } from "../../components/Label";
import { Divider } from "../../components/Divider";
import { Toast } from "../../components/Toast";
import { useUserStore } from "../../stores/user-store";
import { exportToFile, importFromFile } from "../../hooks/use-data-export";

export function SettingsPage() {
  const { t } = useTranslation();
  const { steamApiKey, steamId, proxyUrl, setProxyUrl, clearAll } = useUserStore();
  const [showKey, setShowKey] = useState(false);
  const [toast, setToast] = useState<{ message: string; variant: "info" | "error" } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await importFromFile(file);
      setToast({ message: t("settings.importSuccess"), variant: "info" });
    } catch {
      setToast({ message: t("settings.importError"), variant: "error" });
    }
    e.target.value = "";
  };

  const handleClear = () => {
    if (window.confirm(t("settings.clearConfirm"))) {
      clearAll();
    }
  };

  return (
    <div className="py-8 max-w-lg">
      <Heading level="h2" className="mb-6">{t("settings.title")}</Heading>

      <div className="mb-5">
        <Label className="mb-1 block">{t("settings.apiKey")}</Label>
        <div className="flex gap-2">
          <input
            type={showKey ? "text" : "password"}
            value={steamApiKey}
            readOnly
            className="flex-1 bg-nothing-surface border border-nothing-border-default text-nothing-text-primary px-3 py-2 font-mono text-xs outline-none"
          />
          <Button variant="ghost" onClick={() => setShowKey(!showKey)} className="!px-3 !py-2 !text-[11px]">
            {showKey ? t("settings.hide") : t("settings.show")}
          </Button>
        </div>
      </div>

      <Input
        label={t("settings.steamId")}
        value={steamId}
        readOnly
        className="mb-5"
      />

      <Input
        label={t("settings.proxyUrl")}
        value={proxyUrl}
        onChange={(e) => setProxyUrl(e.target.value)}
        className="mb-6"
      />

      <Divider className="mb-6" />

      <Label className="mb-3 block">{t("settings.data")}</Label>
      <div className="flex gap-3">
        <Button onClick={exportToFile}>
          {t("settings.exportData")}
        </Button>
        <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
          {t("settings.importData")}
        </Button>
        <Button variant="danger" onClick={handleClear}>
          {t("settings.clearAll")}
        </Button>
        <input ref={fileInputRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
      </div>

      {toast && <Toast message={toast.message} variant={toast.variant} onClose={() => setToast(null)} />}
    </div>
  );
}
```

- [ ] **Step 4: Update App.tsx — replace placeholder**

Add import:
```tsx
import { SettingsPage } from "./features/settings/SettingsPage";
```

Delete the placeholder `function SettingsPage()` definition.

- [ ] **Step 5: Run settings tests**

```bash
npx vitest run src/test/features/settings/
```

Expected: All tests PASS.

- [ ] **Step 6: Commit**

```bash
git add src/features/settings/ src/test/features/settings/ src/App.tsx
git commit -S -m "feat: add Settings page with API key display, proxy config, and data export/import"
```

---

### Task 14: CORS Proxy

**Files:**
- Create: `proxy/cloudflare-worker.js`, `proxy/vercel-edge.ts`, `proxy/netlify-function.ts`

- [ ] **Step 1: Implement Cloudflare Worker proxy**

Create `proxy/cloudflare-worker.js`:

```js
export default {
  async fetch(request) {
    const url = new URL(request.url);
    const targetPath = url.pathname + url.search;
    const targetUrl = `https://api.steampowered.com${targetPath}`;

    const headers = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    const response = await fetch(targetUrl);
    const body = await response.text();

    return new Response(body, {
      status: response.status,
      headers: {
        ...headers,
        "Content-Type": response.headers.get("Content-Type") || "application/json",
      },
    });
  },
};
```

- [ ] **Step 2: Implement Vercel Edge Function proxy**

Create `proxy/vercel-edge.ts`:

```ts
export const config = { runtime: "edge" };

export default async function handler(request: Request) {
  const url = new URL(request.url);
  const targetPath = url.pathname.replace(/^\/api\/proxy/, "") + url.search;
  const targetUrl = `https://api.steampowered.com${targetPath}`;

  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (request.method === "OPTIONS") {
    return new Response(null, { headers });
  }

  const response = await fetch(targetUrl);
  const body = await response.text();

  return new Response(body, {
    status: response.status,
    headers: {
      ...headers,
      "Content-Type": response.headers.get("Content-Type") || "application/json",
    },
  });
}
```

- [ ] **Step 3: Implement Netlify Function proxy**

Create `proxy/netlify-function.ts`:

```ts
import type { Context } from "@netlify/functions";

export default async (request: Request, context: Context) => {
  const url = new URL(request.url);
  const targetPath = url.pathname.replace(/^\/.netlify\/functions\/proxy/, "") + url.search;
  const targetUrl = `https://api.steampowered.com${targetPath}`;

  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (request.method === "OPTIONS") {
    return new Response(null, { headers });
  }

  const response = await fetch(targetUrl);
  const body = await response.text();

  return new Response(body, {
    status: response.status,
    headers: {
      ...headers,
      "Content-Type": response.headers.get("Content-Type") || "application/json",
    },
  });
};
```

- [ ] **Step 4: Commit**

```bash
git add proxy/
git commit -S -m "feat: add CORS proxy implementations for Cloudflare, Vercel, and Netlify"
```

---

### Task 15: Final Integration — Clean Up App.tsx + Run All Tests

**Files:**
- Modify: `src/App.tsx` — ensure all placeholders are removed and all imports are correct

- [ ] **Step 1: Verify final App.tsx has no placeholders**

Read `src/App.tsx` and ensure:
- All placeholder page functions are deleted
- All real page components are imported
- Routes point to real components

Final `src/App.tsx` should look like:

```tsx
import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NavBar } from "./components/NavBar";
import { Container } from "./components/Container";
import { AuthGate } from "./features/auth/AuthGate";
import { LibraryPage } from "./features/library/LibraryPage";
import { FamilyPage } from "./features/family/FamilyPage";
import { FavoritesPage } from "./features/favorites/FavoritesPage";
import { AchievementsPage } from "./features/achievements/AchievementsPage";
import { SettingsPage } from "./features/settings/SettingsPage";
import { useUserStore } from "./stores/user-store";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15 * 60 * 1000,
      retry: 1,
    },
  },
});

function ThemeSync() {
  const theme = useUserStore((s) => s.theme);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);
  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ThemeSync />
        <AuthGate>
          <div className="min-h-screen bg-nothing-bg text-nothing-text-primary">
            <NavBar />
            <Container>
              <Routes>
                <Route path="/" element={<LibraryPage />} />
                <Route path="/family" element={<FamilyPage />} />
                <Route path="/favorites" element={<FavoritesPage />} />
                <Route path="/game/:appId" element={<AchievementsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Routes>
            </Container>
          </div>
        </AuthGate>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
```

- [ ] **Step 2: Run all tests**

```bash
npx vitest run
```

Expected: All tests PASS.

- [ ] **Step 3: Run production build**

```bash
npm run build
```

Expected: Build completes without errors.

- [ ] **Step 4: Commit final cleanup if needed**

```bash
git add -A
git commit -S -m "chore: final cleanup and integration verification"
```

---

## Summary

| Task | Description | Est. Files |
|------|-------------|-----------|
| 1 | Project scaffolding + Vite + Tailwind + Nothing tokens | 12 |
| 2 | TypeScript types + Steam API client | 4 |
| 3 | Zustand store + data export/import | 4 |
| 4 | i18n setup (English + Spanish) | 4 |
| 5 | Nothing design UI components | 17 |
| 6 | NavBar + theme/language toggles + router | 3 |
| 7 | Auth gate + API key setup | 4 |
| 8 | TanStack Query hooks | 1 |
| 9 | Library page (stats, filters, grid, list) | 8 |
| 10 | Family page | 5 |
| 11 | Favorites page | 1 |
| 12 | Achievement tracker page | 6 |
| 13 | Settings page | 2 |
| 14 | CORS proxy (3 providers) | 3 |
| 15 | Final integration + test run | 1 |
