import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/utils/seo";
import { allLessons } from "@/lib/content/lessons/lessons";
import { catalog } from "@/lib/server/tracks";
import { allLessons as satLessons, isFreeLesson } from "@/lib/sat/plan";
import { allGrammar } from "@/lib/english/plan";
import { VUNITS } from "@/lib/english/vocab";

export const revalidate = 3600;

const MAIN = ["", "/yonalish", "/hardware", "/builder", "/typing", "/typing/learn", "/typing/test", "/typing/games", "/shortcuts", "/files", "/office", "/windows", "/internet", "/security", "/install", "/networks", "/programming", "/programming/playground", "/ai", "/ai/lab", "/lugat", "/quiz", "/courses", "/yonalish/tanlash", "/sat", "/sat/diagnostic", "/english", "/tanlov", "/speaking", "/si", "/subscribe"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const seen = new Set<string>();
  const out: MetadataRoute.Sitemap = [];
  const add = (path: string, priority: number, freq: "daily" | "weekly" | "monthly") => {
    if (seen.has(path)) return;
    seen.add(path);
    out.push({ url: `${SITE_URL}${path}`, lastModified: now, changeFrequency: freq, priority });
  };
  MAIN.forEach((p, i) => add(p, i === 0 ? 1 : 0.8, i === 0 ? "daily" : "weekly"));
  allLessons.forEach((l) => add(l.href, 0.6, "monthly"));
  // Ingliz tili: grammatika va lug'at sahifalari (ochiq)
  allGrammar().forEach((u) => add(`/english/grammar/${u.id}`, 0.6, "monthly"));
  VUNITS.forEach((u) => add(`/english/words/${u.id}`, 0.5, "monthly"));
  // SAT: faqat bepul darslar (qolganlari obunachilarga)
  satLessons().filter((x) => isFreeLesson(x.lesson.id)).forEach((x) => add(`/sat/lesson/${x.lesson.id}`, 0.6, "monthly"));
  try {
    for (const t of await catalog()) {
      if (t.kind !== "custom") continue;
      add(`/yonalish/${t.slug}`, 0.8, "weekly");
      t.lessons.forEach((l) => add(l.href, 0.6, "monthly"));
    }
  } catch {
    /* ma'lumotlar bazasi javob bermasa ham asosiy sahifalar chiqadi */
  }
  return out;
}
