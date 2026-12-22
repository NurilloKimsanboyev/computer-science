import Link from "next/link";
import { aiLessons, aiModuleOf } from "@/lib/content/lessons/aiLessons";
import QuizCta from "@/features/learn/QuizCta";

export const metadata = { title: "Sun'iy intellekt (AI) va prompt yozish", description: "ChatGPT, Claude kabi AI vositalaridan samarali foydalanish: to'g'ri prompt yozish, xatolardan saqlanish.", alternates: { canonical: "/ai" } };

export default function AiIndex() {
  // darslar modullar bo'yicha guruhlanadi (tartib saqlanadi)
  const mods: { name: string; items: { l: (typeof aiLessons)[number]; n: number }[] }[] = [];
  aiLessons.forEach((l, i) => {
    const name = aiModuleOf(l);
    const last = mods[mods.length - 1];
    if (last && last.name === name) last.items.push({ l, n: i + 1 });
    else mods.push({ name, items: [{ l, n: i + 1 }] });
  });
  return (
    <div>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / AI va prompt engineering</div>
      <h1>AI dan samarali foydalanish</h1>
      <p style={{ color: "var(--muted)", maxWidth: 760 }}>
        Sun'iy intellekt qanday ishlashi, to'g'ri prompt yozish, o'qish va ishda AI dan foydalanish, xavfsizlik. 2-modulda esa AI
        yordamida o'z dasturlaringizni yaratasiz: xarajat hisoblagich, Telegram bot, kassa tizimi va o'yinlar. Har darsda Prompt
        laboratoriyasi bor: promptingizni yozib, AI javobini ko'rasiz va promptingizni baholatasiz.
      </p>
      {mods.map((m) => (
        <section key={m.name} style={{ marginTop: 22 }}>
          <h2 style={{ fontSize: "1.15rem", margin: "0 0 10px" }}>{m.name}</h2>
          <div className="grid">
            {m.items.map(({ l, n }) => (
              <Link key={l.slug} href={`/ai/${l.slug}`} className="card">
                <span className="emoji">{l.emoji}</span>
                <h3 style={{ marginTop: 10 }}>{n}. {l.title}</h3>
                <p>{l.tagline}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
      <div className="grid" style={{ marginTop: 22 }}>
        <Link href="/ai/lab" className="card">
          <span className="emoji">🧪</span>
          <h3 style={{ marginTop: 10 }}>Erkin prompt laboratoriyasi</h3>
          <p>Istalgan promptni sinab ko'ring va baholating.</p>
        </Link>
      </div>
      <QuizCta id="ai" />
    </div>
  );
}
