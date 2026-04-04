import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Badge } from "../../components/Badge";
import { Button } from "../../components/Button";

interface GuideSectionProps {
  communityGuide: string | null;
  userNote: string;
  onSaveNote: (note: string) => void;
}

export function GuideSection({ communityGuide, userNote, onSaveNote }: GuideSectionProps) {
  const { t } = useTranslation();
  const [note, setNote] = useState(userNote);

  return (
    <div className="pl-20 pr-5 pb-4">
      <div className="border border-dotted border-nothing-border-default p-3 bg-nothing-surface">
        <Badge variant="default" className="mb-2">{t("achievements.guide.communityGuide")}</Badge>
        <div className="font-body text-xs text-nothing-text-muted leading-relaxed">{communityGuide ?? t("achievements.guide.noGuide")}</div>
        <div className="mt-3 pt-3 border-t border-dotted border-nothing-border-default">
          <Badge variant="active" className="mb-2">{t("achievements.guide.myNotes")}</Badge>
          <div className="flex gap-2 mt-1">
            <input type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder={t("achievements.guide.addNote")} className="flex-1 bg-nothing-bg border border-nothing-border-default text-nothing-text-secondary px-2 py-1.5 font-body text-xs outline-none" />
            <Button variant="secondary" onClick={() => onSaveNote(note)} className="!px-3 !py-1.5 !text-[10px]">{t("achievements.guide.saveNote")}</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
