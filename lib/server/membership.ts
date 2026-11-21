import { getStore } from "./store";

/** Talaba qaysi guruhlarda: ustoz ro'yxatidagi (roster) barcha guruhlar + eski usuldagi asosiy guruh. */
export async function groupIdsOf(s: { phone: string; group_id?: string | null }): Promise<string[]> {
  const rows = await getStore().list("roster", { eq: { phone: s.phone } });
  const ids = new Set(rows.map((r) => r.group_id as string));
  if (s.group_id) ids.add(s.group_id);
  return [...ids];
}
