import { useUserStore } from "../stores/user-store";
import type { UserData } from "../types/steam";

export function exportToFile() {
  const data = useUserStore.getState().exportData();
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `steam-dash-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importFromFile(file: File): Promise<void> {
  const text = await file.text();
  const data: UserData = JSON.parse(text);
  if (!data.steamApiKey || !data.steamId) {
    throw new Error("Invalid backup file: missing required fields");
  }
  useUserStore.getState().importData(data);
}
