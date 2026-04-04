import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Loader } from "../../components/Loader";
import { EmptyState } from "../../components/EmptyState";
import { StatsBar } from "./StatsBar";
import { FilterBar } from "./FilterBar";
import { GameGrid } from "./GameGrid";
import { GameList } from "./GameList";
import { useOwnedGames } from "../../api/queries";
import type { SteamGame } from "../../types/steam";

type EnrichedGame = SteamGame & { ownership: "owned" | "family"; achievementProgress?: { unlocked: number; total: number } };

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

  const totalPlaytimeHours = useMemo(() => Math.round(games.reduce((sum, g) => sum + g.playtime_forever, 0) / 60), [games]);

  if (isLoading) return <Loader />;
  if (error) return <EmptyState message={t("common.error")} />;

  return (
    <div>
      <StatsBar totalGames={games.length} totalPlaytimeHours={totalPlaytimeHours} perfectGames={0} avgCompletion={0} />
      <FilterBar search={search} onSearchChange={setSearch} statusFilter={statusFilter} onStatusChange={setStatusFilter} sortBy={sortBy} onSortChange={setSortBy} viewMode={viewMode} onViewModeChange={setViewMode} resultCount={filteredGames.length} />
      {filteredGames.length === 0 ? <EmptyState message={t("common.noData")} /> : viewMode === "grid" ? <GameGrid games={filteredGames} /> : <GameList games={filteredGames} />}
    </div>
  );
}
