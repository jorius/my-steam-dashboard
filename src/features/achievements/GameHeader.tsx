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
        <button onClick={() => toggleFavorite(String(appId))} className={`text-base ${isFavorite ? "text-nothing-text-primary" : "text-nothing-text-dim"}`} aria-label="Toggle favorite">
          {isFavorite ? "★" : "☆"}
        </button>
        <button onClick={() => toggleTracked(String(appId))} aria-label="Toggle track">
          <Badge variant={isTracked ? "accent" : "default"}>{isTracked ? t("achievements.untrack") : t("achievements.track")}</Badge>
        </button>
      </div>
    </div>
  );
}
