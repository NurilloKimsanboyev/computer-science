import type { SeedPack } from "./types";
import { cs0BaseLessons } from "./cs0Base";
import { cs0LangLessons } from "./cs0Lang";

/** "Dasturlash: 0 dan" — sanoq sistemalaridan C, C++, C# gacha */
export const cs0Pack: SeedPack = {
  id: "cs0",
  track: {
    slug: "dasturlash-0-dan",
    title: "Dasturlash: 0 dan",
    emoji: "🧮",
    summary: "Sanoq sistemalari, Morze va kodlash, shifrlash, tillar evolyutsiyasi, so'ng C, C++ va C# — dasturlashning poydevori bosqichma-bosqich.",
    category: "IT va dasturlash",
    level: "boshlang'ich",
    access: "open",
  },
  lessons: [...cs0BaseLessons, ...cs0LangLessons],
};
