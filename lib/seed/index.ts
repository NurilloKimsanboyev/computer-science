import type { SeedPack } from "./types";
import { pythonPack } from "./python";
import { cyberPack } from "./cyber";
import { excelPack } from "./excel";

/** Tayyor kontent to'plamlari (1-to'lqin). Dashboard → Yo'nalishlar → "Tayyor to'plamlar"dan yuklanadi. */
export const seedPacks: SeedPack[] = [pythonPack, cyberPack, excelPack];
export const SEED_AUTHOR = { id: "seed", name: "BilimHub tahririyati (AI yordamida)" };
