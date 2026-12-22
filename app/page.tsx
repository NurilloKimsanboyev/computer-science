import Link from "next/link";
import { BRAND } from "@/lib/utils/brand";
import { Logo } from "@/components/layout/Logo";
import { type CarItem } from "@/features/home/StageCarousel";
import CityOrList from "@/features/city/CityOrList";
import type { CityItem } from "@/features/city/cityData";
import HeroShowcase, { type Special } from "@/features/home/HeroShowcase";
import { TgMark } from "@/components/shared/TelegramCard";
import { catalog, type CatalogTrack } from "@/lib/server/tracks";
import { trackText } from "@/lib/content/catalog/trackDesc";
import { goalCards, goalPaths } from "@/lib/server/goals";
import LearnMap from "@/features/home/LearnMap";
import DailyFact from "@/features/home/DailyFact";
import WeeklyTeaser from "@/features/home/WeeklyTeaser";
import { factIndexFor } from "@/lib/content/lessons/facts";
import { GOALS } from "@/lib/content/catalog/goals";
import GoalPicker from "@/features/home/GoalPicker";
import Faq from "@/features/home/Faq";
import Welcome from "@/features/home/Welcome";
import SpecialCourses from "@/features/home/SpecialCourses";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

/** Chiziqli ikonkalar (emoji o'rniga — toza va bir xil uslubda) */
const I = {
  code: <path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />,
  cube: <><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" /></>,
  key: <><rect x="3" y="6" width="18" height="12" rx="2.5" /><path d="M7 10h.01M11 10h.01M15 10h.01M8 14h8" /></>,
  spark: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  play: <path d="M9 7.5v9l7.5-4.5z" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  q: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.5v.6M12 17h.01" /></>,
};
const Ico = ({ d, size = 22 }: { d: React.ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{d}</svg>
);

/** Hero ostida aylanib o'tuvchi yorliqlar */
const perks = [
  "Har dars oxirida test va AI savol-javob",
  "O'zlashtirish foizi — nimani bilganingiz aniq ko'rinadi",
  "O'qituvchi ko'magida jonli darslar",
  "Ingliz tili 0 dan va SAT tayyorgarligi",
  "🤖 Sun'iy intellekt kursi — 0 dan",
  "Tushunmasangiz, AI ustoz yordam beradi",
  "3D simulyator va interaktiv mashqlar",
  "Telefonda ham, kompyuterda ham",
];

const tryIt = [
  { href: "/programming/playground", ic: I.code, c: "#2563EB", t: "Kod maydoni", d: "Python'da bir-ikki qator yozing va natijani shu zahoti ko'ring." },
  { href: "/builder", ic: I.cube, c: "#10B981", t: "3D kompyuter yig'ish", d: "Kompyuterni qismlarga ajratib, o'zingiz qaytadan yig'asiz. Buzib qo'yishdan qo'rqmang." },
  { href: "/typing/test", ic: I.key, c: "#F59E0B", t: "Tez yozish testi", d: "Bir daqiqada nechta so'z yozasiz? Bilib oling va har kuni ozgina oshiring." },
  { href: "/ai/lab", ic: I.spark, c: "#8B5CF6", t: "Prompt laboratoriyasi", d: "AI'ga qanday so'rasangiz, shunday javob olasiz. Shuni mashq qilamiz." },
];

/** "Qanday o'qiysiz?" — har qanday yo'nalishda bir xil o'qish tartibi */
const steps = [
  { t: "Maqsad tanlaysiz", d: "Nimani o'rganmoqchi ekaningizni tanlaysiz — qaysi kursdan boshlashni ko'rsatamiz." },
  { t: "Qisqa darsni o'qiysiz", d: "Har dars 10–15 daqiqa: oddiy tushuntirish, infografika va misollar o'z tilingizda." },
  { t: "Mashq va test qilasiz", d: "Bilimni shu yerning o'zida sinaysiz. Tushunmasangiz, AI ustoz tushuntirib beradi." },
  { t: "Bilimingiz tekshiriladi", d: "Dars oxirida test va AI bilan savol-javob: qanchalik o'zlashtirganingiz foizda ko'rinadi, tushunmagan joyingiz qayta tushuntiriladi. Natijangiz saqlanadi — telefonda boshlab, kompyuterda davom etasiz." },
];

const faq = [
  { q: "Darslar qaysi tilda?", a: "O'zbek tilida, yangi lotin alifbosida (Ö, Ğ, Ş, Ç). Kirill yozuvi qulayroq bo'lsa, yuqoridagi UZ tugmasidan almashtiring." },
  { q: "Kompyuterni umuman bilmasam ham bo'ladimi?", a: "Bo'ladi. Yo'nalishlar oddiydan murakkabga tartiblangan: birinchisi kompyuterni noldan o'rganishdan boshlanadi. Qayerdan boshlashni bilmasangiz, «Bilmayman — maslahat kerak» tugmasi 4 ta savol bilan mos yo'lni tavsiya qiladi." },
  { q: "Darsni tushunmasam nima qilaman?", a: "Har bir darsda AI ustozga savol berishingiz mumkin — u o'zbek tilida, oddiy misollar bilan tushuntiradi. Dars oxiridagi tekshiruvda xato qilgan mavzularingiz qayta tushuntiriladi." },
  { q: "O'rganganimni qanday bilaman?", a: "Dars oxirida test va AI bilan savol-javob bo'ladi, keyin o'rganganingizni qisqacha yozasiz. Shularga qarab o'zlashtirish foizi chiqadi — darsni shunchaki ochish foiz bermaydi." },
  { q: "Telefondan foydalansa bo'ladimi?", a: "Bo'ladi. Darslar, testlar va kod maydoni telefonda ham ishlaydi. Faqat 3D yig'ish va uzun kod yozish uchun kompyuter qulayroq." },
];

const short = (s: string, n = 78) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s);

export default async function Home() {
  // Foydalanuvchi ro'yxat ko'rinishini tanlagan bo'lsa, server darhol ro'yxatni chizadi —
  // yangilashda shaharcha foni/yuklanish oynasi bir lahza ham ko'rinmaydi.
  const cityView = (await cookies()).get("ub-city-view")?.value === "list" ? "list" : undefined;
  let tracks: CatalogTrack[] = [];
  try {
    tracks = await catalog();
  } catch {
    tracks = []; // baza ishlamasa ham bosh sahifa ochiladi
  }
  const lessonsTotal = tracks.reduce((n, t) => n + t.lessons.length, 0);
  const paid = tracks.find((t) => t.access === "paid" && t.lessons.length > 0);
  const special: Special = paid ? { title: paid.title, count: paid.lessons.length, summary: short(trackText(paid) ?? "", 60), href: paid.href } : null;
  const goals = goalCards(tracks);
  const paths = goalPaths(tracks);
  const named = GOALS.filter((g) => goals.some((c) => c.id === g.id)).map((g) => g.short);
  const fields = named.length > 1 ? `${named.slice(0, -1).join(", ")} va ${named[named.length - 1]}` : named[0] ?? "kompyuter va IT";
  const car: CarItem[] = tracks.map((t) => ({ slug: t.slug, title: t.title, emoji: t.emoji, href: t.href, access: t.access, count: t.lessons.length, summary: short(trackText(t) ?? "") }));
  const city: CityItem[] = car.map((c, i) => ({ ...c, lessons: tracks[i].lessons.map((l) => l.href) }));

  return (
    <div className="uh">
      {/* ============ UNIBILIM SHAHARCHASI — 3D (yoki ro'yxat) ============ */}
      {car.length > 0 && <CityOrList items={city} car={car} initial={cityView} />}

      {/* ============ HERO ============ */}
      <section className="uh-hero">
        <div className="uh-hero-l">
          <h1>Ko&apos;rib tushuning,<br /><span>sinab o&apos;rganing.</span></h1>
          <p className="uh-lead">UniBilim — o&apos;zbek tilidagi onlayn o&apos;quv platformasi: {fields}. Noldan boshlab, qadamma-qadam — amaliyot va AI ustoz yordamida.</p>
          <div className="uh-cta">
            <Link href="#maqsad" className="btn pri big">O&apos;rganishni boshlash <Ico d={I.arrow} size={18} /></Link>
            <Link href="#amaliyot" className="btn big">Sinab ko&apos;rish</Link>
          </div>
          <div className="uh-marq" aria-label="Afzalliklar">
            <ul className="uh-marq-track">
              {[...perks, ...perks].map((t, i) => (
                <li key={i} aria-hidden={i >= perks.length || undefined}><Ico d={I.check} size={16} /> {t}</li>
              ))}
            </ul>
          </div>
        </div>

        <HeroShowcase special={special} />
      </section>

      {/* ============ RAQAMLAR ============ */}
      <section className="uh-stats">
        <div><b>{tracks.length || 15}</b><span>yo&apos;nalish</span></div>
        <div><b>{lessonsTotal || "100+"}</b><span>dars</span></div>
        <div><b>{goals.length}</b><span>soha</span></div>
        <div><b>24/7</b><span>AI ustoz</span></div>
      </section>

      {/* ============ BILASIZMI? — KUNLIK FAKT ============ */}
      <DailyFact index={factIndexFor()} />

      {/* ============ NIMANI O'RGANMOQCHISIZ — MAQSAD BO'YICHA YO'L ============ */}
      <GoalPicker goals={goals} typingLessons={tracks.find((t) => t.slug === "typing")?.lessons.length ?? 0} />

      {/* ============ O'RGANISH YO'LI XARITASI ============ */}
      {paths.length > 0 && <LearnMap goals={paths} />}

      {/* ============ AMALIYOT ============ */}
      <section className="uh-sec" id="amaliyot">
        <div className="uh-head">
          <div>
            <h2>Faqat o&apos;qimang — sinab ko&apos;ring</h2>
            <p>Hech narsa o&apos;rnatmaysiz, hammasi shu brauzerda ishlaydi</p>
          </div>
        </div>
        <div className="uh-try">
          {tryIt.map((x) => (
            <Link key={x.href} href={x.href} className="uh-tcard" style={{ ["--tc" as string]: x.c }}>
              <span className="uh-tic"><Ico d={x.ic} /></span>
              <b>{x.t}</b>
              <span className="uh-mut">{x.d}</span>
              <span className="uh-go">Sinab ko&apos;rish →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ============ ALOHIDA KURSLAR (ingliz tili, SAT, SI) ============ */}
      <div className="uh-sec uh-spc"><SpecialCourses /></div>

      {/* ============ HAFTALIK TANLOV ============ */}
      <WeeklyTeaser />

      {/* ============ QANDAY O'QIYSIZ ============ */}
      <section className="uh-sec uh-how">
        <div className="uh-head"><div><h2>Qanday o&apos;qiysiz?</h2><p>Qaysi yo&apos;nalishni tanlamang, o&apos;qish tartibi bir xil va oddiy</p></div></div>
      <section className="uh-steps">
        {steps.map((s, i) => (
          <div key={s.t} className="uh-step">
            <span className="uh-sn">{i + 1}</span>
            <b>{s.t}</b>
            <span className="uh-mut">{s.d}</span>
          </div>
        ))}
      </section>
      </section>

      {/* ============ SAVOLLAR ============ */}
      <section className="uh-sec uh-faq">
        <div className="uh-faq-l">
          <h2>Ko&apos;p beriladigan savollar</h2>
          <p>Savolingizga javob topmadingizmi? Bizga yozing.</p>
          <div className="uh-tg">
            <b>Telegram kanalimiz</b>
            <span>Yangi darslar, foydali maslahatlar va savollaringizga javoblar shu yerda.</span>
            <a href={BRAND.telegram} target="_blank" rel="noopener noreferrer" className="uh-tg-btn"><TgMark /> Kanalga qo&apos;shilish</a>
          </div>
        </div>
        <Faq items={faq} initial={1} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }).replace(/</g, "\\u003c") }} />
      </section>

      {/* ============ CTA ============ */}
      <section className="uh-final">
        <div>
          <h2>Birinchi darsni bugun oching</h2>
          <p>Kuniga 15 daqiqa ham yetarli. Yoshingiz qanday bo'lmasin — boshlash uchun hech qachon kech emas.</p>
        </div>
        <Link href="/yonalish" className="uh-final-btn">Birinchi darsni ochish →</Link>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="uh-foot">
        <div className="uh-foot-brand">
          <Logo size={44} sub={BRAND.motto} />
          <p>Kompyuter va IT&apos;ni o&apos;zbek tilida, oddiy misollar bilan o&apos;rgatamiz.</p>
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
          <Link href="/courses">Kurslar va o&apos;quv rejalar</Link>
        </div>
        <p className="uh-copy">© {new Date().getFullYear()} {BRAND.name}</p>
      </footer>
      <Welcome goals={goals} />
    </div>
  );
}
