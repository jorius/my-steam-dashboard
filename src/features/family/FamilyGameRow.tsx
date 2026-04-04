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
    <Link to={`/game/${appId}`} className={`flex items-center gap-3 px-5 py-3 border-b border-nothing-border-muted hover:bg-nothing-elevated transition-colors ${playtimeMinutes === 0 ? "opacity-50" : ""}`}>
      <div className="w-10 h-10 bg-nothing-elevated flex-shrink-0 overflow-hidden">
        {imgIconUrl && <img src={`https://media.steampowered.com/steamcommunity/public/images/apps/${appId}/${imgIconUrl}.jpg`} alt={name} className="w-full h-full object-cover" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-heading text-sm font-semibold text-nothing-text-primary truncate">{name}</div>
        <div className="font-mono text-[10px] text-nothing-text-muted">
          {t("family.ownedBy")} <span className="text-nothing-accent">{ownerName}</span>
        </div>
      </div>
      <span className="font-mono text-[11px] text-nothing-text-muted">{hours > 0 ? t("family.played", { hours }) : t("family.notPlayed")}</span>
      {hasProgress && <span className="font-mono text-[11px] text-nothing-accent">{achievementProgress.unlocked}/{achievementProgress.total}</span>}
    </Link>
  );
}
