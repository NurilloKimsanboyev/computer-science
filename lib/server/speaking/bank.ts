// Speaking savollar banki: bazada (settings jadvali, id = "speaking_bank") saqlanadi.
// Hali tahrirlanmagan bo'lsa — kod ichidagi standart bank (lib/speaking/multilevel.json).
import { getStore } from "../store";
import { cleanBank, DEFAULT_BANK } from "@/lib/speaking/bank";
import type { Bank } from "@/lib/speaking/types";

const ID = "speaking_bank";
let cache: { v: Bank; custom: boolean; at: number; updatedAt: string | null; by: string | null } | null = null;

export async function getBankInfo(fresh = false) {
  if (!fresh && cache && Date.now() - cache.at < 15_000) return cache;
  const row = await getStore().get("settings", { id: ID });
  const custom = !!row?.data?.bank;
  cache = { v: custom ? cleanBank(row!.data.bank) : DEFAULT_BANK, custom, at: Date.now(), updatedAt: row?.data?.updatedAt ?? null, by: row?.data?.by ?? null };
  return cache;
}

export const getBank = async () => (await getBankInfo()).v;

/** Butun bankni saqlaydi (xato bo'lsa — Error, hech narsa o'zgarmaydi) */
export async function saveBank(raw: unknown, by: string): Promise<Bank> {
  const bank = cleanBank(raw, true);
  const updatedAt = new Date().toISOString();
  await getStore().upsert("settings", { id: ID, data: { bank, updatedAt, by } }, ["id"]);
  cache = { v: bank, custom: true, at: Date.now(), updatedAt, by };
  return bank;
}
