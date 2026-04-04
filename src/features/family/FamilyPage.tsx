import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Heading } from "../../components/Heading";
import { EmptyState } from "../../components/EmptyState";
import { MemberTabs } from "./MemberTabs";
import { FamilyGameRow } from "./FamilyGameRow";

interface FamilyGameData {
  appId: number;
  name: string;
  ownerSteamId: string;
  ownerName: string;
  playtimeMinutes: number;
  imgIconUrl: string;
  achievementProgress?: { unlocked: number; total: number };
}

export function FamilyPage() {
  const { t } = useTranslation();
  const [activeMember, setActiveMember] = useState("all");
  const members: { steamid: string; name: string; gameCount: number }[] = [];
  const familyGames: FamilyGameData[] = [];

  const filteredGames = activeMember === "all" ? familyGames : familyGames.filter((g) => g.ownerSteamId === activeMember);

  return (
    <div>
      <div className="px-5 py-6"><Heading level="h2">{t("family.title")}</Heading></div>
      {members.length === 0 ? (
        <EmptyState message={t("common.noData")} />
      ) : (
        <>
          <MemberTabs members={members} totalGameCount={familyGames.length} activeId={activeMember} onSelect={setActiveMember} />
          {filteredGames.length === 0 ? <EmptyState message={t("common.noData")} /> : filteredGames.map((game) => (
            <FamilyGameRow key={game.appId} appId={game.appId} name={game.name} ownerName={game.ownerName} playtimeMinutes={game.playtimeMinutes} imgIconUrl={game.imgIconUrl} achievementProgress={game.achievementProgress} />
          ))}
        </>
      )}
    </div>
  );
}
