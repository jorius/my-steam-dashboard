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
      {games.map((game) => <GameListRow key={game.appid} game={game} t={t} />)}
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
    <Link to={`/game/${game.appid}`} className="flex items-center gap-3 px-5 py-3 border-b border-nothing-border-muted hover:bg-nothing-elevated transition-colors">
      <div className="w-10 h-10 bg-nothing-elevated flex-shrink-0 overflow-hidden">
        {game.img_icon_url && <img src={`https://media.steampowered.com/steamcommunity/public/images/apps/${game.appid}/${game.img_icon_url}.jpg`} alt={game.name} className="w-full h-full object-cover" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-heading text-sm font-semibold text-nothing-text-primary truncate">{game.name}</span>
          {isFavorite && <span className="text-nothing-text-primary text-xs">★</span>}
        </div>
        {progress && progress.total > 0 && <ProgressBar value={pct} variant={isFamily ? "accent" : "default"} className="mt-1 max-w-[200px]" />}
      </div>
      <span className="font-mono text-[11px] text-nothing-text-muted">{hours > 0 ? t("library.card.hoursPlayed", { hours }) : t("library.card.neverPlayed")}</span>
      {progress && progress.total > 0 && <span className={`font-mono text-[11px] ${isFamily ? "text-nothing-accent" : "text-nothing-text-muted"}`}>{progress.unlocked}/{progress.total}</span>}
      <Badge variant={isFamily ? "accent" : "default"} dotted={isFamily}>{isFamily ? t("library.card.family") : t("library.card.owned")}</Badge>
    </Link>
  );
}
