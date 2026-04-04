import { GameCard } from "./GameCard";
import type { SteamGame } from "../../types/steam";

interface GameGridProps {
  games: (SteamGame & { ownership: "owned" | "family"; achievementProgress?: { unlocked: number; total: number } })[];
}

export function GameGrid({ games }: GameGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-px bg-nothing-border-muted p-px">
      {games.map((game) => (
        <GameCard key={game.appid} appId={game.appid} name={game.name} playtimeMinutes={game.playtime_forever} imgIconUrl={game.img_icon_url} achievementProgress={game.achievementProgress} ownership={game.ownership} />
      ))}
    </div>
  );
}
