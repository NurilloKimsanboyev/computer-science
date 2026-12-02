import Link from "next/link";
import Keyboard from "@/components/typing/Keyboard";
import Summary from "@/components/typing/Summary";
import { ranks, typingLessons } from "@/lib/typing";
import { gate } from "@/lib/server/gate";

// Dars guruhga ochilganini har safar serverda tekshiradi
export const dynamic = "force-dynamic";

export const metadata = { title: "Tez yozish (typing) — klaviatura trenajyori", description: "10 barmoq bilan tez yozishni o'rganing: darslar, tezlik testi (WPM) va o'yinlar. O'zbek va ingliz tillarida, bepul.", alternates: { canonical: "/typing" } };

const posture = [
  ["🪑", "O'tirish", "Orqa tik, yelkalar bo'sh, oyoqlar polda."],
  ["👀", "Ekran", "Ko'z bilan bir tekis yoki biroz pastroq, 50–70 sm masofada."],
  ["💪", "Tirsak", "Tirsaklar taxminan 90° burchakda, bilaklar havoda — stolga tayanmaydi."],
  ["🖐️", "Barmoqlar", "Barmoqlar bosh qatorda (ASDF — JKL;) turadi, bosgach qaytadi."],
  ["🙈", "Klaviaturaga qaramang", "Ko'r-ko'rona yozish — asosiy maqsad. Xato qilsangiz ham qaramang."],
  ["⏱️", "Tanaffus", "Har 25–30 daqiqada 2–3 daqiqa dam oling, qo'llarni cho'zing."],
];

export default async function TypingHome() {
  await gate("/typing");
  return (
    <div>
      <div className="crumbs"><Link href="/">Bosh sahifa</Link> / Typing</div>
      <h1>🚀 Typing — 0 dan Pro gacha</h1>
      <p style={{ color: "var(--muted)", maxWidth: 760 }}>
        O'n barmoqli ko'r-ko'rona yozish usulini bosqichma-bosqich o'rganing: bosh qatordan boshlab raqamlar, belgilar va jumlalargacha. Oxirida tezlikni sinab ko'ring va 5 xil o'yinda mahoratni oshiring.
      </p>
      <div className="row" style={{ margin: "14px 0" }}>
        <Link className="btn pri" href="/typing/learn">📚 Darslarni boshlash</Link>
        <Link className="btn" href="/typing/test">⏱️ Tezlik testi</Link>
        <Link className="btn" href="/typing/games">🎮 O'yinlar</Link>
      </div>
      <Link href="/typing/games" className="promo-games">
        <span className="pg-art" aria-hidden><i>A</i><i>J</i><i>F</i></span>
        <span className="pg-txt"><b>Yangi o&apos;yinlar: Yulduz otish va Kamonchi</b><small>Harfli yulduzlarni lazer bilan uring, sharlarni o&apos;q bilan yoring. Bosh qatordan boshlanadi, har darajada yangi harflar qo&apos;shiladi.</small></span>
        <span className="pg-go">O&apos;ynash →</span>
      </Link>
      <Summary />

      <h2>Barmoqlar xaritasi</h2>
      <p style={{ color: "var(--muted)" }}>Har bir barmoq o'z ustuniga javob beradi. Ranglar — qaysi barmoq qaysi tugmani bosishini ko'rsatadi. F va J dagi chiziqcha — barmoqlar uchun mo'ljal.</p>
      <Keyboard highlight="asdfjkl;" legend />

      <h2>To'g'ri o'tirish va ergonomika</h2>
      <div className="grid">
        {posture.map(([e, t, d]) => (
          <div className="card" key={t}>
            <span className="emoji">{e}</span>
            <h3 style={{ marginTop: 8 }}>{t}</h3>
            <p>{d}</p>
          </div>
        ))}
      </div>

      <h2>Yo'l xaritasi</h2>
      <div className="specs">
        {["Boshlang'ich", "O'rta", "Ilg'or", "Pro"].map((lv) => (
          <div className="spec" key={lv}>
            <small>{typingLessons.filter((l) => l.level === lv).length} ta dars</small>
            <b>{lv}</b>
          </div>
        ))}
      </div>

      <h2>Darajalar</h2>
      <div className="specs">
        {ranks.map((r) => (
          <div className="spec" key={r.name}>
            <small>{r.emoji} {r.min}+ WPM</small>
            <b>{r.name}</b>
            <small>{r.note}</small>
          </div>
        ))}
      </div>
      <div className="note" style={{ marginTop: 16 }}>
        <b>WPM nima?</b> Words Per Minute — daqiqada yozilgan so'zlar soni (5 belgi = 1 so'z). Oddiy foydalanuvchi 35–40 WPM, professional 60–80 WPM yozadi. Avval aniqlik, keyin tezlik!
      </div>
    </div>
  );
}
