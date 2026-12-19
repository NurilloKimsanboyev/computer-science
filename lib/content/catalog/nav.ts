import { hardware } from "@/lib/content/hardware/hardware";
import { officeApps } from "@/lib/content/lessons/office";
import { installGuides } from "@/lib/content/lessons/install";
import { everyShortcut } from "@/lib/content/lessons/shortcuts";
import { internetLessons, securityLessons } from "@/lib/content/lessons/topics";
import { filesLessons, networkLessons } from "@/lib/content/lessons/topics2";
import { quizzes } from "@/lib/content/lessons/quiz";
import { typingLessons } from "@/lib/content/lessons/typing";
import { progLessons } from "@/lib/content/lessons/programming";
import { aiLessons } from "@/lib/content/lessons/aiLessons";
import { windowsLessons } from "@/lib/content/lessons/windows";

export type NavSection = {
  href: string;
  label: string;
  emoji: string;
  children: { href: string; label: string; emoji?: string }[];
};

export const nav: NavSection[] = [
  {
    href: "/hardware",
    label: "Kompyuter qismlari",
    emoji: "🖥️",
    children: hardware.map((h) => ({ href: `/hardware/${h.slug}`, label: h.title, emoji: h.emoji })),
  },
  { href: "/shortcuts", label: "Shortkeylar", emoji: "⌨️", children: [] },
  {
    href: "/office",
    label: "Word · Excel · PowerPoint",
    emoji: "📊",
    children: officeApps.map((a) => ({ href: `/office/${a.slug}`, label: a.title, emoji: a.emoji })),
  },
  {
    href: "/install",
    label: "OS o'rnatish",
    emoji: "💿",
    children: installGuides.map((g) => ({ href: `/install/${g.slug}`, label: g.title, emoji: g.emoji })),
  },
  {
    href: "/windows",
    label: "Windows bilan ishlash",
    emoji: "🪟",
    children: windowsLessons.map((l) => ({ href: `/windows/${l.slug}`, label: l.title, emoji: l.emoji })),
  },
  {
    href: "/internet",
    label: "Internet",
    emoji: "🌐",
    children: internetLessons.map((l) => ({ href: `/internet/${l.slug}`, label: l.title, emoji: l.emoji })),
  },
  {
    href: "/security",
    label: "Xavfsizlik",
    emoji: "🔒",
    children: securityLessons.map((l) => ({ href: `/security/${l.slug}`, label: l.title, emoji: l.emoji })),
  },
  {
    href: "/files",
    label: "Fayllar va jildlar",
    emoji: "📁",
    children: filesLessons.map((l) => ({ href: `/files/${l.slug}`, label: l.title, emoji: l.emoji })),
  },
  {
    href: "/networks",
    label: "Kompyuter tarmoqlari",
    emoji: "🕸️",
    children: networkLessons.map((l) => ({ href: `/networks/${l.slug}`, label: l.title, emoji: l.emoji })),
  },
  {
    href: "/typing",
    label: "Typing (tez yozish)",
    emoji: "🚀",
    children: [
      { href: "/typing/learn", label: "Darslar (0 dan Pro gacha)", emoji: "📚" },
      { href: "/typing/test", label: "Tezlik testi", emoji: "⏱️" },
      { href: "/typing/games/stars", label: "O'yin: Yulduz otish", emoji: "🚀" },
      { href: "/typing/games/archer", label: "O'yin: Kamonchi", emoji: "🏹" },
      { href: "/typing/games/rain", label: "O'yin: So'z yomg'iri", emoji: "🌧️" },
      { href: "/typing/games/race", label: "O'yin: Poyga", emoji: "🏁" },
      { href: "/typing/games/blitz", label: "O'yin: Harf blitsi", emoji: "⚡" },
    ],
  },
  {
    href: "/programming",
    label: "Dasturlash asoslari",
    emoji: "👨‍💻",
    children: [
      ...progLessons.map((l) => ({ href: `/programming/${l.slug}`, label: l.title, emoji: l.emoji })),
      { href: "/programming/playground", label: "Erkin kod maydoni", emoji: "🧪" },
    ],
  },
  {
    href: "/ai",
    label: "AI va prompt engineering",
    emoji: "🤖",
    children: [
      ...aiLessons.map((l) => ({ href: `/ai/${l.slug}`, label: l.title, emoji: l.emoji })),
      { href: "/ai/lab", label: "Prompt laboratoriyasi", emoji: "🧪" },
    ],
  },
  {
    href: "/builder",
    label: "Kompyuter yig'ish (3D)",
    emoji: "🔧",
    children: [],
  },
  {
    href: "/quiz",
    label: "Quiz va mashq",
    emoji: "🎯",
    children: [
      { href: "/quiz/drill", label: "Shortkey mashqi", emoji: "⚡" },
      ...quizzes.map((q) => ({ href: `/quiz/${q.id}`, label: q.title, emoji: q.emoji })),
    ],
  },
];

export type SearchItem = { title: string; sub: string; href: string; emoji: string };

export const searchIndex: SearchItem[] = [
  ...hardware.map((h) => ({ title: h.title, sub: h.tagline, href: `/hardware/${h.slug}`, emoji: h.emoji })),
  ...officeApps.map((a) => ({ title: a.title, sub: a.tagline, href: `/office/${a.slug}`, emoji: a.emoji })),
  ...installGuides.map((g) => ({ title: g.title, sub: g.tagline, href: `/install/${g.slug}`, emoji: g.emoji })),
  ...windowsLessons.map((l) => ({ title: l.title, sub: `Windows · ${l.tagline}`, href: `/windows/${l.slug}`, emoji: l.emoji })),
  ...internetLessons.map((l) => ({ title: l.title, sub: l.tagline, href: `/internet/${l.slug}`, emoji: l.emoji })),
  ...securityLessons.map((l) => ({ title: l.title, sub: l.tagline, href: `/security/${l.slug}`, emoji: l.emoji })),
  ...filesLessons.map((l) => ({ title: l.title, sub: l.tagline, href: `/files/${l.slug}`, emoji: l.emoji })),
  ...networkLessons.map((l) => ({ title: l.title, sub: l.tagline, href: `/networks/${l.slug}`, emoji: l.emoji })),
  ...progLessons.map((l) => ({ title: l.title, sub: `Dasturlash · ${l.tagline}`, href: `/programming/${l.slug}`, emoji: l.emoji })),
  ...aiLessons.map((l) => ({ title: l.title, sub: `AI · ${l.tagline}`, href: `/ai/${l.slug}`, emoji: l.emoji })),
  { title: "Prompt laboratoriyasi", sub: "Promptni sinash va baholash", href: "/ai/lab", emoji: "🧪" },
  { title: "Erkin kod maydoni", sub: "JavaScript / HTML / CSS yozib sinash", href: "/programming/playground", emoji: "🧪" },
  { title: "Typing — tez yozish", sub: "Ko'r-ko'rona yozishni 0 dan o'rganing", href: "/typing", emoji: "🚀" },
  ...typingLessons.map((l) => ({ title: `Typing: ${l.title}`, sub: `${l.level} · ${l.desc}`, href: `/typing/learn/${l.id}`, emoji: "⌨️" })),
  { title: "Typing tezlik testi", sub: "WPM ni o'lchang", href: "/typing/test", emoji: "⏱️" },
  { title: "O'yin: Yulduz otish", sub: "Harfli yulduzlarni lazer bilan uring", href: "/typing/games/stars", emoji: "🚀" },
  { title: "O'yin: Kamonchi", sub: "Harfli sharlarni o'q bilan yoring", href: "/typing/games/archer", emoji: "🏹" },
  { title: "O'yin: So'z yomg'iri", sub: "Typing o'yini", href: "/typing/games/rain", emoji: "🌧️" },
  { title: "O'yin: Typing poygasi", sub: "Botlar bilan poyga", href: "/typing/games/race", emoji: "🏁" },
  { title: "O'yin: Harf blitsi", sub: "60 soniyalik o'yin", href: "/typing/games/blitz", emoji: "⚡" },
  { title: "Kompyuter yig'ish simulyatori (3D)", sub: "PC va noutbukni qismlarga ajratib, qaytadan yig'ing", href: "/builder", emoji: "🔧" },
  { title: "Shortkey mashqi", sub: "Tugmalarni haqiqiy klaviaturada mashq qiling", href: "/quiz/drill", emoji: "⚡" },
  ...quizzes.map((q) => ({ title: `Quiz: ${q.title}`, sub: `${q.questions.length} ta savol`, href: `/quiz/${q.id}`, emoji: "🎯" })),
  ...everyShortcut.map((s) => ({
    title: `${s.keys} — ${s.title}`,
    sub: `Shortkey · ${s.cat}`,
    href: `/shortcuts?os=${s.os}&q=${encodeURIComponent(s.keys)}`,
    emoji: "⌨️",
  })),
];
