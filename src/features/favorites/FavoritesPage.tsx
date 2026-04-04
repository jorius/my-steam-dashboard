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
      <div className="px-5 py-6"><Heading level="h2">{t("favorites.title")}</Heading></div>
      {favoriteGames.length === 0 ? <EmptyState message={t("favorites.empty")} /> : <GameGrid games={favoriteGames} />}
    </div>
  );
}
