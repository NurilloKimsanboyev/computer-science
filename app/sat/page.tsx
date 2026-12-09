import { getSettings } from "@/lib/server/settings";
import { satAccess, canOpenLesson } from "@/lib/server/sat";
import { UNITS, SECTION_NAME, isFreeLesson } from "@/lib/sat/plan";
import { MOCKS } from "@/lib/sat/bank";
import { LEVEL_NAME } from "@/lib/sat/types";
import SatHub, { type HubUnit } from "@/components/sat/SatHub";

export const metadata = {
  title: "SAT®ga tayyorlov: 0 dan yuqori darajagacha — o'zbek tilida",
  description: "SAT Math va Reading & Writing'ga noldan tayyorlanish: o'zbekcha tushuntirish va inglizcha atamalar, har mavzudan keyin test, diagnostika va real formatdagi sinov imtihoni (taymer, adaptiv modul, taxminiy ball).",
  alternates: { canonical: "/sat" },
};
export const dynamic = "force-dynamic";

export default async function SatPage() {
  const [a, st] = await Promise.all([satAccess(), getSettings().catch(() => null)]);
  const units: HubUnit[] = UNITS.map((u) => ({
    id: u.id,
    section: u.section,
    level: u.level,
    levelName: LEVEL_NAME[u.level].uz,
    levelScore: LEVEL_NAME[u.level].score,
    title: u.title,
    en: u.en,
    about: u.about,
    planned: u.planned ?? [],
    lessons: u.lessons.map((l) => ({ id: l.id, title: l.title, en: l.en, minutes: l.minutes, free: isFreeLesson(l.id), open: canOpenLesson(a, l.id) })),
  }));
  return (
    <SatHub
      units={units}
      sections={SECTION_NAME}
      mocks={MOCKS.map((m) => ({ id: m.id, title: m.title }))}
      access={{ who: a.who, full: a.full, until: a.until }}
      sale={st && st.sat_enabled && st.sat_price > 0 ? { price: st.sat_price } : null}
    />
  );
}
