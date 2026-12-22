import Link from "next/link";
import { getSettings } from "@/lib/server/settings";
import { fmtSum } from "@/lib/config/plans";

export const metadata = {
  title: "Speaking imtihoni: Multilevel (CEFR) va IELTS",
  description: "Multilevel (CEFR) Speaking imtihonini rasmiy formatda onlayn topshiring: AI ball, daraja, xatolar va yuqori ball oladigan namunaviy javoblar. Natija Telegram'ga ham keladi.",
  alternates: { canonical: "/speaking" },
};

export const dynamic = "force-dynamic";

export default async function SpeakingHub() {
  const st = await getSettings().catch(() => null);
  const plans = st?.speak_enabled ? st.speak_plans : [];
  return (
    <div className="wrap">
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / Speaking</div>
      <header className="top">
        <div className="brand">
          <h1>Speaking imtihoni</h1>
          <span>Haqiqiy imtihon formatida mashq qiling — AI javoblaringizni baholaydi va qanday gapirsangiz yuqori ball olishingizni ko‘rsatadi.</span>
        </div>
      </header>
      <div className="sp-grid">
        <Link href="/speaking/multilevel" className="card sp-card">
          <span className="sp-ic">🇺🇿</span>
          <b>Multilevel (CEFR) Speaking</b>
          <span className="note">O‘zbekiston milliy sertifikati formati: Part 1.1 → 1.2 → 2 → 3, rasmiy vaqtlar bilan. 75 ballik baho, B1 / B2 / C1.</span>
          <ul className="clean">
            <li>Savollar ovozli o‘qiladi, sekundomer bilan</li>
            <li>AI: ball, mezonlar, xatolar va namunaviy javob</li>
            <li>Natija va audio Telegram’ga keladi</li>
          </ul>
          <span className="btn primary">Imtihonni boshlash →</span>
        </Link>
        <Link href="/speaking/ielts" className="card sp-card soon">
          <span className="sp-ic">🇬🇧</span>
          <b>IELTS Speaking <span className="chip">tez orada</span></b>
          <span className="note">Part 1 (intervyu), Part 2 (cue card), Part 3 (muhokama). 4 mezon bo‘yicha 0–9 band.</span>
          <span className="btn">Batafsil</span>
        </Link>
      </div>
      {plans.length > 0 && (
        <section className="card stack sp-plans">
          <div>
            <h2>Speaking simulyatori obunasi</h2>
            <p className="note">Faqat Speaking uchun alohida oylik obuna. Har bir imtihon — AI baholash, mezonlar bo‘yicha asoslar, namunaviy javoblar va Telegram’ga hisobot.</p>
          </div>
          <div className="sp-plan-grid">
            {plans.map((p, i) => (
              <Link key={p.daily} href={`/subscribe?d=${p.daily}#speaking`} className={`sp-plan${i === 1 ? " pop" : ""}`}>
                <span className="sp-top">
                  <b>{p.daily}</b>
                  <em className="sp-month">jami <i>{p.daily * 30}</i> ta / oyiga</em>
                </span>
                <span>ta imtihon / kuniga</span>
                <strong>{fmtSum(p.price)}</strong>
                <small>30 kun</small>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
