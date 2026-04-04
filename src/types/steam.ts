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
