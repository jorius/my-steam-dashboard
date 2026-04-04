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
