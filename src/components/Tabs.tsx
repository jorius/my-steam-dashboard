interface Tab {
  id: string;
  label: string;
  count?: number;
}

interface TabsProps {
  tabs: Tab[];
  activeId: string;
  onSelect: (id: string) => void;
  accentActive?: boolean;
  className?: string;
}

export function Tabs({ tabs, activeId, onSelect, accentActive = false, className = "" }: TabsProps) {
  return (
    <div className={`flex gap-0 border-b border-nothing-border-muted ${className}`}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeId;
        return (
          <button
            key={tab.id}
            onClick={() => onSelect(tab.id)}
            className={`px-5 py-2.5 font-mono text-[11px] uppercase tracking-[1px] border-b-2 transition-colors ${
              isActive
                ? accentActive
                  ? "text-nothing-accent border-nothing-accent"
                  : "text-nothing-text-primary border-nothing-text-primary"
                : "text-nothing-text-muted border-transparent hover:text-nothing-text-secondary"
            }`}
          >
            {tab.label}
            {tab.count !== undefined && ` (${tab.count})`}
          </button>
        );
      })}
    </div>
  );
}
