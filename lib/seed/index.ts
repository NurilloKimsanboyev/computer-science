import type { SeedPack } from "./types";
import { pythonPack } from "./python";
import { cyberPack } from "./cyber";
import { excelPack } from "./excel";
import { cs0Pack } from "./cs0";

/** Tayyor kontent to'plamlari (1-to'lqin). Dashboard → Yo'nalishlar → "Tayyor to'plamlar"dan yuklanadi. */
export const seedPacks: SeedPack[] = [cs0Pack, pythonPack, cyberPack, excelPack];
export const SEED_AUTHOR = { id: "seed", name: "BilimHub tahririyati (AI yordamida)" };
