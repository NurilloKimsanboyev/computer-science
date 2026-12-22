"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Quiz from "./Quiz";
import { XpBar, useCombo } from "./Fx";
import { XP } from "@/lib/english/game";
import { useEn } from "@/lib/english/client";
import { dueWords, reviewWord, today } from "@/lib/english/progress";
import { enToUz, shuffle, uzToEn } from "@/lib/english/gen";
import type { GQ } from "@/lib/english/types";

const SESSION = 30;

export default function Review() {
  const { p, update, ready } = useEn();
  const { combo, hit } = useCombo(update);
  const [keys, setKeys] = useState<string[] | null>(null);
  const [qs, setQs] = useState<GQ[]>([]);
  const [res, setRes] = useState<{ ok: number; n: number } | null>(null);
  const due = dueWords(p);

  useEffect(() => {
    if (!ready || keys) return;
    const k = shuffle(dueWords(p)).slice(0, SESSION);
    setKeys(k);
    // kam takrorlangan so'zlar — tanib olish, yaxshi biladiganlari — yozib berish
    setQs(k.map((x) => ((p.words[x]?.b ?? 0) >= 2 ? uzToEn(x) : enToUz(x))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const answer = (i: number, ok: boolean) => {
    const k = keys![i];
    update((x) => {
      x.words[k] = reviewWord(x.words[k], ok);
      const d = today();
      const log = x.days[d] ?? { words: 0, reviews: 0, grammar: 0 };
      x.days[d] = { ...log, reviews: log.reviews + 1 };
      return x;
    });
    hit(ok, XP.review);
  };

  return (
    <div className="el">
      <div className="crumbs"><Link href="/english">Ingliz tili</Link> / Takrorlash</div>
      <XpBar p={p} compact />
      <h1>🔁 So&apos;zlarni takrorlash</h1>
      <p className="small">Har bir so&apos;z o&apos;z vaqtida qaytadi: to&apos;g&apos;ri javob berganingiz sari oraliq uzayadi (1 → 2 → 4 → 7 → 15 → 30 kun), xato qilsangiz — so&apos;z boshidan takrorlanadi. Bir sessiyada ko&apos;pi bilan {SESSION} ta so&apos;z.</p>
      {!ready || !keys ? (
        <p className="muted">Yuklanmoqda…</p>
      ) : res ? (
        <div className={`el-res ${res.ok / res.n >= 0.8 ? "ok" : "no"}`}>
          <div className="el-res-n">{res.ok}/{res.n}</div>
          <h2>Takrorlash tugadi</h2>
          <p>{due.length ? `Yana ${due.length} ta so'z takrorlashni kutmoqda.` : "Bugungi takrorlash to'liq bajarildi. Ajoyib!"}</p>
          <div className="el-act">
            <Link className="btn pri" href="/english">Asosiy sahifaga</Link>
            {due.length > 0 && <button className="btn" onClick={() => location.reload()}>Davom etish</button>}
          </div>
        </div>
      ) : keys.length === 0 ? (
        <div className="el-res ok">
          <h2>Bugun takrorlash uchun so&apos;z yo&apos;q 🎉</h2>
          <p>Yangi so&apos;zlar o&apos;rganing yoki o&apos;rgangan so&apos;zlaringiz bo&apos;yicha test topshiring.</p>
          <div className="el-act"><Link className="btn pri" href="/english#lugat">Lug&apos;at</Link><Link className="btn" href="/english/test/vocab">Lug&apos;at testi</Link></div>
        </div>
      ) : (
        <Quiz qs={qs} title="Takrorlash" onAnswer={answer} combo={combo} onDone={(c, n) => setRes({ ok: c, n })} />
      )}
    </div>
  );
}
