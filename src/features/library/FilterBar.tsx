import { useTranslation } from "react-i18next";
import { SearchBar } from "../../components/SearchBar";
import { Select } from "../../components/Select";

interface FilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusChange: (value: string) => void;
  sortBy: string;
  onSortChange: (value: string) => void;
  viewMode: "grid" | "list";
  onViewModeChange: (mode: "grid" | "list") => void;
  resultCount: number;
}

export function FilterBar({ search, onSearchChange, statusFilter, onStatusChange, sortBy, onSortChange, viewMode, onViewModeChange, resultCount }: FilterBarProps) {
  const { t } = useTranslation();
  const statusOptions = [
    { value: "all", label: t("achievements.all") },
    { value: "completed", label: t("library.status.completed") },
    { value: "inProgress", label: t("library.status.inProgress") },
    { value: "notStarted", label: t("library.status.notStarted") },
    { value: "noAchievements", label: t("library.status.noAchievements") },
  ];
  const sortOptions = [
    { value: "name", label: t("library.sort.name") },
    { value: "playtime", label: t("library.sort.playtime") },
    { value: "completion", label: t("library.sort.completion") },
    { value: "recent", label: t("library.sort.recent") },
  ];

  return (
    <div className="flex items-center gap-3 px-5 py-3 border-b border-nothing-border-muted">
      <SearchBar placeholder={t("library.filters.search")} value={search} onChange={(e) => onSearchChange(e.target.value)} className="w-52" />
      <Select label={t("library.filters.status")} value={statusFilter} options={statusOptions} onChange={onStatusChange} />
      <Select label={t("library.filters.sort")} value={sortBy} options={sortOptions} onChange={onSortChange} />
      <div className="flex-1" />
      <span className="font-mono text-[11px] text-nothing-text-muted">{t("library.filters.results", { count: resultCount })}</span>
      <button onClick={() => onViewModeChange("list")} className={`font-mono text-sm ${viewMode === "list" ? "text-nothing-text-primary" : "text-nothing-text-muted"}`} aria-label="List view">☰</button>
      <button onClick={() => onViewModeChange("grid")} className={`font-mono text-sm ${viewMode === "grid" ? "text-nothing-text-primary" : "text-nothing-text-muted"}`} aria-label="Grid view">⊞</button>
    </div>
  );
}
