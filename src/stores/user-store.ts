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
          const rest = Object.fromEntries(
            Object.entries(s.collections).filter(([key]) => key !== collectionId),
          );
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
