import { catalog } from "@/lib/server/tracks";
import { trackText } from "@/lib/content/catalog/trackDesc";
import { BRAND } from "@/lib/utils/brand";
import { SITE_URL } from "@/lib/utils/seo";

/**
 * /llms.txt — AI yordamchilar (ChatGPT, Claude, Perplexity va boshq.) uchun sayt haqida qisqa,
 * aniq ma'lumot (llmstxt.org formati). Kurslar ro'yxati katalogdan avtomatik olinadi.
 */
export const revalidate = 3600;

const SPECIAL: { title: string; path: string; text: string }[] = [
  { title: "Ingliz tili 0 dan", path: "/english", text: "A1 dan boshlab grammatika va eng ko'p ishlatiladigan so'zlar: o'zbekcha tushuntirish, infografikalar, o'yinlar, takrorlash tizimi va testlar." },
  { title: "Speaking imtihoni (Multilevel CEFR)", path: "/speaking", text: "Rasmiy formatdagi Speaking imtihoni simulyatori: savollar ovozli o'qiladi, javoblar yozib olinadi, AI ball, daraja, xatolar va namunaviy javoblarni beradi." },
  { title: "SAT'ga tayyorlov", path: "/sat", text: "SAT Math va Reading & Writing'ga noldan tayyorlanish: o'zbekcha tushuntirish, diagnostika testi va Bluebook uslubidagi sinov imtihoni (kalkulyator, formulalar varag'i)." },
  { title: "Sun'iy intellekt kursi", path: "/si", text: "Maktab o'quvchilari uchun sun'iy intellekt asoslari: infografikalar, interaktiv tajribalar va testlar." },
  { title: "Typing o'yinlari", path: "/typing/games", text: "Tez yozishni o'yin orqali mashq qilish: Super Mario, Whack-A-Mole, Counter Strike uslubidagi va boshqa o'yinlar, reyting bilan." },
  { title: "Kompyuterni 3D yig'ish", path: "/builder", text: "Kompyuter va noutbukni 3D'da qismlarga ajratish va qadamma-qadam qayta yig'ish." },
  { title: "Kod maydoni", path: "/programming/playground", text: "Python va JavaScript kodini brauzerda yozish, ishga tushirish va qadamba-qadam kuzatish." },
  { title: "Haftalik tanlov", path: "/tanlov", text: "Tez yozish va ingliz tili bo'yicha haftalik reyting." },
];

export async function GET() {
  let tracks: Awaited<ReturnType<typeof catalog>> = [];
  try {
    tracks = await catalog();
  } catch {
    /* baza javob bermasa ham asosiy ma'lumot chiqadi */
  }
  const lines: string[] = [
    `# ${BRAND.name}`,
    "",
    `> ${BRAND.about}`,
    "",
    "- Til: o'zbek (yangi lotin alifbosi); interfeysni kirill, rus va ingliz tiliga almashtirish mumkin.",
    "- Kirish: Telegram orqali, bir bosishda.",
    "- Har bir darsda AI ustozga savol berish, dars oxirida test va o'zlashtirish foizi bor.",
    `- Rejalar: Boshlash, Samarali va Maxsus (${SITE_URL}/subscribe).`,
    "",
    "## Yo'nalishlar va kurslar",
    "",
    ...tracks.map((t) => {
      const d = trackText(t);
      return `- [${t.title}](${SITE_URL}${t.kind === "custom" ? `/yonalish/${t.slug}` : t.href}): ${d ? `${d} ` : ""}${t.lessons.length} ta dars, ${t.level}.`;
    }),
    ...(tracks.length ? [] : [`- [Barcha yo'nalishlar](${SITE_URL}/yonalish)`]),
    "",
    "## Maxsus bo'limlar",
    "",
    ...SPECIAL.map((s) => `- [${s.title}](${SITE_URL}${s.path}): ${s.text}`),
    "",
    "## Boshqa",
    "",
    `- [Yo'nalishlar katalogi](${SITE_URL}/yonalish): barcha kurslar, darajasi va darslar soni.`,
    `- [IT lug'ati](${SITE_URL}/lugat): atamalar o'zbekcha izohi bilan.`,
    `- [Telegram kanal](${BRAND.telegram})`,
    `- [Sitemap](${SITE_URL}/sitemap.xml)`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
