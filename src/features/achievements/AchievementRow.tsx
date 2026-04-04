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

export function AchievementRow({ name, description, icon, iconGray, achieved, globalPercent, onToggleExpand, expanded, children }: AchievementRowProps) {
  const { t } = useTranslation();
  return (
    <div className="border-b border-nothing-border-muted">
      <button onClick={onToggleExpand} className="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-nothing-elevated transition-colors">
        <div className="w-12 h-12 bg-nothing-elevated border border-nothing-border-default flex-shrink-0 overflow-hidden">
          <img src={achieved ? icon : iconGray} alt={name} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 min-w-0">
          <div className={`font-heading text-sm font-semibold ${achieved ? "text-nothing-text-muted" : "text-nothing-text-primary"}`}>{name}</div>
          <div className={`font-body text-xs mt-0.5 ${achieved ? "text-nothing-text-dim" : "text-nothing-text-muted"}`}>{description}</div>
          <div className="font-mono text-[10px] text-nothing-text-dim mt-1">{t("achievements.globalUnlock", { percent: globalPercent.toFixed(1) })}</div>
        </div>
        <Badge variant={achieved ? "muted" : "accent"}>{achieved ? t("achievements.status.unlocked") : t("achievements.status.locked")}</Badge>
        <span className="text-nothing-text-muted text-sm">{expanded ? "▴" : "▾"}</span>
      </button>
      {expanded && children}
    </div>
  );
}
