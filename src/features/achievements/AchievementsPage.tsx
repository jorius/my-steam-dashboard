import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Loader } from "../../components/Loader";
import { EmptyState } from "../../components/EmptyState";
import { Tabs } from "../../components/Tabs";
import { GameHeader } from "./GameHeader";
import { AchievementRow } from "./AchievementRow";
import { GuideSection } from "./GuideSection";
import { usePlayerAchievements, useGameSchema, useGlobalAchievements, useOwnedGames } from "../../api/queries";
import { useUserStore } from "../../stores/user-store";

export function AchievementsPage() {
  const { t } = useTranslation();
  const { appId: appIdParam } = useParams<{ appId: string }>();
  const appId = Number(appIdParam);
  const { data: ownedData } = useOwnedGames();
  const { data: playerAch, isLoading: loadingAch } = usePlayerAchievements(appId);
  const { data: schema, isLoading: loadingSchema } = useGameSchema(appId);
  const { data: globalAch } = useGlobalAchievements(appId);
  const achievementNotes = useUserStore((s) => s.achievementNotes);
  const setAchievementNote = useUserStore((s) => s.setAchievementNote);
  const [activeTab, setActiveTab] = useState("locked");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const gameInfo = ownedData?.response?.games?.find((g) => g.appid === appId);
  const playtimeHours = gameInfo ? Math.round(gameInfo.playtime_forever / 60) : 0;

  const achievements = useMemo(() => {
    if (!playerAch?.playerstats?.achievements || !schema?.game?.availableGameStats?.achievements) return [];
    const schemaMap = new Map(schema.game.availableGameStats.achievements.map((a) => [a.name, a]));
    const globalMap = new Map(globalAch?.achievementpercentages?.achievements?.map((a) => [a.name, a.percent]) ?? []);
    return playerAch.playerstats.achievements.map((pa) => {
      const s = schemaMap.get(pa.apiname);
      return {
        apiname: pa.apiname,
        achieved: pa.achieved === 1,
        displayName: s?.displayName ?? pa.apiname,
        description: s?.description ?? "",
        icon: s?.icon ?? "",
        iconGray: s?.icongray ?? "",
        globalPercent: globalMap.get(pa.apiname) ?? 0,
      };
    });
  }, [playerAch, schema, globalAch]);

  const lockedCount = achievements.filter((a) => !a.achieved).length;
  const unlockedCount = achievements.filter((a) => a.achieved).length;

  const tabs = [
    { id: "locked", label: t("achievements.locked"), count: lockedCount },
    { id: "unlocked", label: t("achievements.unlocked"), count: unlockedCount },
    { id: "all", label: t("achievements.all"), count: achievements.length },
  ];

  const filtered = achievements.filter((a) => {
    if (activeTab === "locked") return !a.achieved;
    if (activeTab === "unlocked") return a.achieved;
    return true;
  });

  if (loadingAch || loadingSchema) return <Loader />;
  if (!playerAch?.playerstats?.success) return <EmptyState message={t("common.noData")} />;

  return (
    <div>
      <GameHeader appId={appId} name={playerAch.playerstats.gameName} playtimeHours={playtimeHours} unlocked={unlockedCount} total={achievements.length} />
      <Tabs tabs={tabs} activeId={activeTab} onSelect={setActiveTab} accentActive />
      {filtered.length === 0 ? <EmptyState message={t("common.noData")} /> : filtered.map((ach) => (
        <AchievementRow key={ach.apiname} name={ach.displayName} description={ach.description} icon={ach.icon} iconGray={ach.iconGray} achieved={ach.achieved} globalPercent={ach.globalPercent} expanded={expandedId === ach.apiname} onToggleExpand={() => setExpandedId(expandedId === ach.apiname ? null : ach.apiname)}>
          <GuideSection communityGuide={null} userNote={achievementNotes[String(appId)]?.[ach.apiname] ?? ""} onSaveNote={(note) => setAchievementNote(String(appId), ach.apiname, note)} />
        </AchievementRow>
      ))}
    </div>
  );
}
