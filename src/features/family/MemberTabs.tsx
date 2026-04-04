import { useTranslation } from "react-i18next";

interface Member { steamid: string; name: string; gameCount: number; }

interface MemberTabsProps {
  members: Member[];
  totalGameCount: number;
  activeId: string;
  onSelect: (id: string) => void;
}

export function MemberTabs({ members, totalGameCount, activeId, onSelect }: MemberTabsProps) {
  const { t } = useTranslation();
  return (
    <div className="flex gap-0 border-b border-nothing-border-muted">
      <button onClick={() => onSelect("all")} className={`px-5 py-4 border-b-2 transition-colors ${activeId === "all" ? "border-nothing-accent" : "border-transparent"}`}>
        <div className={`font-heading text-sm ${activeId === "all" ? "text-nothing-text-primary" : "text-nothing-text-muted"}`}>{t("family.all")}</div>
        <div className="font-mono text-[10px] text-nothing-text-muted mt-0.5">{t("family.games", { count: totalGameCount })}</div>
      </button>
      {members.map((member) => (
        <button key={member.steamid} onClick={() => onSelect(member.steamid)} className={`px-5 py-4 border-b-2 transition-colors ${activeId === member.steamid ? "border-nothing-accent" : "border-transparent"}`}>
          <div className={`font-heading text-sm ${activeId === member.steamid ? "text-nothing-text-primary" : "text-nothing-text-muted"}`}>{member.name}</div>
          <div className="font-mono text-[10px] text-nothing-text-muted mt-0.5">{t("family.games", { count: member.gameCount })}</div>
        </button>
      ))}
    </div>
  );
}
