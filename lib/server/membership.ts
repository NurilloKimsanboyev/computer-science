import { getStore } from "./store";

/** O'quvchi qaysi guruhlarda: ustoz qo'shgan barcha guruhlar (roster) + asosiy guruh. */
export async function groupIdsOf(s: { id: string; group_id?: string | null }): Promise<string[]> {
  const rows = await getStore().list("roster", { eq: { student_id: s.id } });
  const ids = new Set(rows.map((r) => r.group_id as string));
  if (s.group_id) ids.add(s.group_id);
  return [...ids];
}
