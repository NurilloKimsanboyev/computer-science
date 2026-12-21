import { hardware } from "@/lib/content/hardware/hardware";
import { officeApps } from "./office";
import { installGuides } from "./install";
import { internetLessons, securityLessons } from "./topics";
import { filesLessons, networkLessons } from "./topics2";
import { typingLessons } from "./typing";
import { progLessons } from "./programming";
import { aiLessons, aiModuleOf } from "./aiLessons";
import { windowsLessons } from "./windows";

export type LessonRef = { href: string; title: string; module?: string };
export type LessonSection = { id: string; label: string; emoji: string; lessons: LessonRef[] };

export const lessonSections: LessonSection[] = [
  { id: "hardware", label: "Kompyuter qismlari", emoji: "🖥️", lessons: hardware.map((h) => ({ href: `/hardware/${h.slug}`, title: h.title })) },
  { id: "shortcuts", label: "Shortkeylar", emoji: "⌨️", lessons: [{ href: "/shortcuts", title: "Shortkeylar" }] },
  { id: "office", label: "Office", emoji: "📊", lessons: officeApps.map((a) => ({ href: `/office/${a.slug}`, title: a.title })) },
  { id: "install", label: "OS o'rnatish", emoji: "💿", lessons: installGuides.map((g) => ({ href: `/install/${g.slug}`, title: g.title })) },
  { id: "windows", label: "Windows bilan ishlash", emoji: "🪟", lessons: windowsLessons.map((l) => ({ href: `/windows/${l.slug}`, title: l.title })) },
  { id: "internet", label: "Internet", emoji: "🌐", lessons: internetLessons.map((l) => ({ href: `/internet/${l.slug}`, title: l.title })) },
  { id: "security", label: "Xavfsizlik", emoji: "🔒", lessons: securityLessons.map((l) => ({ href: `/security/${l.slug}`, title: l.title })) },
  { id: "files", label: "Fayllar", emoji: "📁", lessons: filesLessons.map((l) => ({ href: `/files/${l.slug}`, title: l.title })) },
  { id: "networks", label: "Tarmoqlar", emoji: "🕸️", lessons: networkLessons.map((l) => ({ href: `/networks/${l.slug}`, title: l.title })) },
  {
    id: "programming",
    label: "Dasturlash",
    emoji: "👨‍💻",
    lessons: [...progLessons.map((l) => ({ href: `/programming/${l.slug}`, title: l.title })), { href: "/programming/playground", title: "Erkin kod maydoni" }],
  },
  {
    id: "ai",
    label: "AI va prompt",
    emoji: "🤖",
    lessons: [...aiLessons.map((l) => ({ href: `/ai/${l.slug}`, title: l.title, module: aiModuleOf(l) })), { href: "/ai/lab", title: "Erkin prompt laboratoriyasi", module: "Amaliyot" }],
  },
  { id: "builder", label: "Yig'ish (3D)", emoji: "🔧", lessons: [{ href: "/builder", title: "Kompyuter yig'ish simulyatori" }] },
  {
    id: "typing",
    label: "Typing",
    emoji: "🚀",
    lessons: [
      { href: "/typing", title: "Typing: kirish" },
      { href: "/typing/learn", title: "Typing darslari" },
      ...typingLessons.map((l) => ({ href: `/typing/learn/${l.id}`, title: l.title })),
      { href: "/typing/test", title: "Tezlik testi" },
      { href: "/typing/games", title: "Typing o'yinlari" },
    ],
  },
];

export const allLessons: LessonRef[] = lessonSections.flatMap((s) => s.lessons);
export const lessonHrefs = new Set(allLessons.map((l) => l.href));
