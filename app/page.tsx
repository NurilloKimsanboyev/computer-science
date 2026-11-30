import Link from "next/link";
import { trackText } from "@/lib/trackDesc";
import { BRAND } from "@/lib/brand";
import ProgressCard from "@/components/ProgressCard";
import Playground from "@/components/code/Playground";
import Hero3D from "@/components/Hero3D";
import SectionCard from "@/components/SectionCard";
import { iconFor } from "@/lib/trackIcons";
import { catalog, type CatalogTrack } from "@/lib/server/tracks";
import { hardware } from "@/lib/hardware";
import { everyShortcut } from "@/lib/shortcuts";
import { officeApps } from "@/lib/office";
import { installGuides } from "@/lib/install";
import { internetLessons, securityLessons } from "@/lib/topics";
import { filesLessons, networkLessons } from "@/lib/topics2";
import { typingLessons } from "@/lib/typing";
import { progLessons } from "@/lib/programming";
import { aiLessons } from "@/lib/aiLessons";

export const dynamic = "force-dynamic";

const sections = [
  { href: "/hardware", title: "Kompyuter qismlari", text: "CPU, RAM, asosiy plata va disk — har biri infografika bilan.", stat: `${hardware.length} ta qism` },
  { href: "/shortcuts", title: "Shortkeylar", text: "Windows, macOS, Ubuntu va Office tezkor tugmalari.", stat: `${everyShortcut.length}+ shortkey` },
  { href: "/office", title: "Word · Excel · PowerPoint", text: "Interaktiv lenta va bosqichma-bosqich yo'riqnomalar.", stat: `${officeApps.length} ta dastur` },
  { href: "/install", title: "Windows va Ubuntu o'rnatish", text: "USB tayyorlashdan birinchi sozlashgacha.", stat: `${installGuides.length} ta qo'llanma` },
  { href: "/internet", title: "Internet", text: "Brauzer, elektron pochta, Wi-Fi va bulut.", stat: `${internetLessons.length} ta dars` },
  { href: "/security", title: "Xavfsizlik", text: "Parollar, fishing, viruslar va zaxira nusxa.", stat: `${securityLessons.length} ta dars` },
  { href: "/files", title: "Fayllar va jildlar", text: "Fayl turlari, Explorer, arxivlash.", stat: `${filesLessons.length} ta dars` },
  { href: "/networks", title: "Kompyuter tarmoqlari", text: "LAN, router, OSI, IP manzili va ping.", stat: `${networkLessons.length} ta dars` },
  { href: "/typing", title: "Tez yozish", text: "Ko'r-ko'rona yozish, tezlik testi va o'yinlar.", stat: `${typingLessons.length} dars · 3 o'yin` },
  { href: "/programming", title: "Dasturlash asoslari", text: "Algoritm, JavaScript, HTML va CSS — kod maydoni bilan.", stat: `${progLessons.length} ta dars` },
  { href: "/ai", title: "AI va prompt engineering", text: "Sun'iy intellektdan to'g'ri va xavfsiz foydalanish.", stat: `${aiLessons.length} ta dars` },
  { href: "/builder", title: "Kompyuter yig'ish (3D)", text: "PC va noutbukni 3D'da 0 dan yig'ing.", stat: "2 ta simulyator" },
  { href: "/quiz", title: "Quiz va mashq", text: "Bilimni testlar bilan sinang.", stat: "testlar" },
];

const tryIt = [
  { href: "/builder", emoji: "🔧", title: "Kompyuterni 3D'da yig'ing", text: "Qismlarni sudrab joyiga qo'ying — xato qilsangiz, kompyuter nima uchun yonmasligini ko'rsatadi." },
  { href: "/typing/test", emoji: "⚡", title: "Yozish tezligingizni o'lchang", text: "1 daqiqalik test: so'z/daqiqa va aniqlik darhol chiqadi." },
  { href: "/ai/lab", emoji: "🧪", title: "Prompt laboratoriyasi", text: "Prompt yozing, AI javobini ko'ring va bahosini oling." },
];

const steps = [
  { n: "1", t: "Bepul boshlang", d: "Darslar ro'yxatdan o'tmasdan ham ochiq. Yo'nalishni tanlang va birinchi darsni hoziroq oching." },
  { n: "2", t: "Hisob oching", d: "Telefon raqam va PIN bilan 1 daqiqada — progressingiz saqlanadi, AI ustoz ochiladi." },
  { n: "3", t: "Maxsus kurslar", d: "⭐ belgili chuqur kurslar oylik obuna yoki kursni alohida sotib olish bilan ochiladi." },
];

const faq = [
  { q: "Darslar qaysi tilda?", a: "Hammasi o'zbek tilida. Yuqoridagi \"Кир\" tugmasi bilan butun saytni kirill yozuvida o'qish mumkin. Atamalar AKT izohli lug'atiga moslangan." },
  { q: "Darslar pullikmi?", a: "Yo'q — asosiy darslar bepul va ro'yxatdan o'tmasdan ham ochiq. Faqat ⭐ belgili maxsus kurslar pullik." },
  { q: "Maxsus kursni qanday ochaman?", a: "Ikki yo'l bor: oylik obuna (barcha maxsus kurslar ochiladi) yoki kerakli kursni bir marta sotib olish (muddatsiz ochiq qoladi). To'lov kartaga o'tkaziladi va tekshirilgach kurs avtomatik ochiladi." },
  { q: "Telefondan foydalansa bo'ladimi?", a: "Ha. Darslar, testlar va kod maydoni telefon brauzerida ishlaydi. Kod yozish va 3D yig'ish uchun kompyuter qulayroq." },
  { q: "Obuna narxi qancha?", a: "Joriy narxlar \"Obuna va maxsus kurslar\" sahifasida ko'rsatilgan. Obuna tugasa ham bepul darslar ochiqligicha qoladi." },
];

const STARTER = `# Shu yerda Python kodini o'zgartirib, ▶ ni bosing
ism = "Dilnoza"
ballar = [85, 92, 78]
o_rtacha = sum(ballar) / len(ballar)
print(f"Salom, {ism}! O'rtacha ball: {o_rtacha:.1f}")
`;

export default async function Home() {
  let tracks: CatalogTrack[] = [];
  try {
    tracks = await catalog();
  } catch {
    tracks = []; // baza ishlamasa ham bosh sahifa ochiladi
  }
  const lessonsTotal = tracks.reduce((n, t) => n + t.lessons.length, 0);
  const featured = [...tracks.filter((t) => t.kind === "custom"), ...tracks.filter((t) => t.kind !== "custom")].slice(0, 6);

  return (
    <div className="home">
      <section className="hero hero2">
        <div>
          <span className="badge">{BRAND.logo} {BRAND.name} · {BRAND.tagline}</span>
          <h1>Ko&apos;rib tushuning, <span className="grad">sinab o&apos;rganing.</span></h1>
          <p className="lead">
            Kompyuter savodxonligi, dasturlash, tarmoqlar va sun&apos;iy intellekt — o&apos;zbek tilida, har darsda amaliy mashq bilan.
          </p>
          <div className="row">
            <Link href="/yonalish" className="btn pri big">Darslarni ko&apos;rish →</Link>
            <Link href="/yonalish/tanlash" className="btn big">🤔 Menga qaysi yo&apos;nalish mos?</Link>
          </div>
          <ul className="ticks">
            <li>Barcha darslar o&apos;zbek tilida, lotin va kirillda</li>
            <li>Har darsda mashq, test yoki kod maydoni</li>
            <li>Asosiy darslar bepul, ro&apos;yxatdan o&apos;tmasdan</li>
            <li>Savol tug&apos;ilsa — AI ustoz 24/7 yordam beradi</li>
          </ul>
        </div>
        <Hero3D />
      </section>
      <div className="hero-stats">
        <div><b>{tracks.length || sections.length}</b><span>yo&apos;nalish</span></div>
        <div><b>{lessonsTotal || "100+"}</b><span>dars</span></div>
        <div><b>{everyShortcut.length}+</b><span>shortkey</span></div>
        <div><b>3D</b><span>simulyator</span></div>
      </div>

      <div style={{ marginTop: 20 }}>
        <ProgressCard />
      </div>

      <section className="hsec">
        <div className="hsec-head">
          <span className="eyebrow"><i className="live" /> Jonli</span>
          <h2>Faqat o&apos;qimang — sinab ko&apos;ring</h2>
          <p>Darslarning o&apos;zida natijani darhol ko&apos;rasiz. Hech narsa o&apos;rnatish shart emas.</p>
        </div>
        <div className="try">
          <div className="try-code">
            <Playground mode="py" starter={STARTER} height={210} />
          </div>
          <div className="try-list">
            {tryIt.map((x) => (
              <Link key={x.href} href={x.href} className="card tcard">
                <span className="emoji">{x.emoji}</span>
                <div>
                  <h3>{x.title}</h3>
                  <p>{x.text}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="hsec">
          <div className="hsec-head row" style={{ justifyContent: "space-between", alignItems: "flex-end" }}>
            <div>
              <span className="eyebrow">Yo&apos;nalishlar</span>
              <h2>Nimadan boshlaysiz?</h2>
            </div>
            <Link href="/yonalish" className="btn">Barchasi ({tracks.length}) →</Link>
          </div>
          <div className="sc-grid">
            {featured.map((t) => (
              <SectionCard
                key={t.id}
                href={t.href}
                icon={iconFor({ slug: t.kind === "builtin" ? t.slug : undefined, href: t.href, title: t.title, category: t.category })}
                title={t.title}
                text={trackText(t) || t.category}
                meta={<span key="meta">📚 {t.lessons.length} dars{t.level ? ` · ${t.level}` : ""}</span>}
                badge={<span key="badge" className={`tag${t.access === "paid" ? " star" : ""}`}>{t.access === "paid" ? "⭐ Obuna bilan" : "Bepul"}</span>}
              />
            ))}
          </div>
        </section>
      )}

      <section className="hsec">
        <div className="hsec-head">
          <span className="eyebrow">Interaktiv bo&apos;limlar</span>
          <h2>Kompyuter va IT bo&apos;yicha qo&apos;llanmalar</h2>
        </div>
        <div className="sc-grid">
          {sections.map((x) => (
            <SectionCard key={x.href} href={x.href} icon={iconFor({ href: x.href })} title={x.title} text={x.text} meta={<span key="meta" className="tag">{x.stat}</span>} />
          ))}
        </div>
      </section>

      <section className="hsec">
        <div className="hsec-head">
          <span className="eyebrow">Qanday ishlaydi</span>
          <h2>Uch qadam</h2>
        </div>
        <div className="steps3">
          {steps.map((s) => (
            <div key={s.n} className="step3">
              <span className="num">{s.n}</span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="hsec">
        <div className="hsec-head">
          <span className="eyebrow">Savollar</span>
          <h2>Ko&apos;p beriladigan savollar</h2>
        </div>
        <div className="faq">
          {faq.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="cta-final">
        <h2>Birinchi darsni bugun oching</h2>
        <p>Yo&apos;nalishni tanlang yoki qaysi biri mos kelishini 1 daqiqada aniqlang.</p>
        <div className="row" style={{ justifyContent: "center" }}>
          <Link href="/yonalish" className="btn pri big">Darslarni ko&apos;rish →</Link>
          <Link href="/courses" className="btn big">📄 Kurslar va o&apos;quv rejalar</Link>
        </div>
      </section>

      <footer className="hfoot">
        <div>
          <b>{BRAND.logo} {BRAND.name}</b>
          <p>{BRAND.tagline}. Interaktiv o&apos;qitish kurslari.</p>
        </div>
        <div>
          <b>O&apos;rganish</b>
          <Link href="/yonalish">Barcha yo&apos;nalishlar</Link>
          <Link href="/yonalish/tanlash">Yo&apos;nalish tanlash</Link>
          <Link href="/subscribe">Obuna va maxsus kurslar</Link>
        </div>
        <div>
          <b>Amaliyot</b>
          <Link href="/programming/playground">Kod maydoni</Link>
          <Link href="/builder">3D yig&apos;ish</Link>
          <Link href="/quiz">Testlar</Link>
        </div>
        <div>
          <b>Ma&apos;lumot</b>
          <Link href="/lugat">AKT atamalari</Link>
          <Link href="/shortcuts">Shortkeylar</Link>
        </div>
        <p className="copy">© {new Date().getFullYear()} {BRAND.name}</p>
      </footer>
    </div>
  );
}
