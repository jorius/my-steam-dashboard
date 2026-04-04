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
    ? Math.round((achievementProgress.unlocked / achievementProgress.total) * 100) : 0;
  const isFamily = ownership === "family";
  const borderClass = isFavorite ? "border-nothing-text-primary border-2" : isFamily ? "border-dotted border-nothing-border-default" : "border-nothing-border-default";

  return (
    <Link to={`/game/${appId}`} className={`block border bg-nothing-surface overflow-hidden hover:opacity-90 transition-opacity ${borderClass}`}>
      <div className="h-[120px] bg-nothing-elevated flex items-center justify-center relative">
        {imgIconUrl ? (
          <img src={`https://media.steampowered.com/steamcommunity/public/images/apps/${appId}/${imgIconUrl}.jpg`} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span className="font-heading text-xs text-nothing-text-dim uppercase tracking-[3px]">No Image</span>
        )}
        {isFavorite && <span className="absolute top-2 right-2 text-nothing-text-primary text-base">★</span>}
      </div>
      <div className="p-3">
        <div className="flex justify-between items-center">
          <span className={`font-heading text-sm font-semibold truncate ${isFamily ? "text-nothing-text-secondary" : "text-nothing-text-primary"}`}>{name}</span>
          <Badge variant={isFamily ? "accent" : "default"} dotted={isFamily} className="ml-2 flex-shrink-0">
            {isFamily ? t("library.card.family") : t("library.card.owned")}
          </Badge>
        </div>
        <div className="font-mono text-[11px] text-nothing-text-muted mt-1.5">
          <span>{hours > 0 ? t("library.card.hoursPlayed", { hours }) : t("library.card.neverPlayed")}</span>
          {achievementProgress && achievementProgress.total > 0 && <span> · {achievementProgress.unlocked}/{achievementProgress.total}</span>}
        </div>
        {achievementProgress && achievementProgress.total > 0 && (
          <ProgressBar value={completionPct} variant={isFamily ? "accent" : "default"} className="mt-2" />
        )}
      </div>
    </Link>
  );
}
