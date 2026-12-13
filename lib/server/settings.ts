import { getStore } from "./store";
import { cleanSettings, DEFAULT_SETTINGS, Settings } from "@/lib/config/plans";

let cache: { v: Settings; at: number } | null = null;

export async function getSettings(fresh = false): Promise<Settings> {
  if (!fresh && cache && Date.now() - cache.at < 15_000) return cache.v;
  const row = await getStore().get("settings", { id: "main" });
  const v = cleanSettings(row?.data);
  cache = { v, at: Date.now() };
  return v;
}

export async function saveSettings(patch: unknown): Promise<Settings> {
  const cur = await getSettings(true);
  const v = cleanSettings({ ...cur, ...(patch && typeof patch === "object" ? patch : {}) }, cur);
  await getStore().upsert("settings", { id: "main", data: v }, ["id"]);
  cache = { v, at: Date.now() };
  return v;
}

export const _resetSettingsCache = () => { cache = null; };
export { DEFAULT_SETTINGS };
