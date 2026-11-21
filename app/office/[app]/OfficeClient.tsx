"use client";
import { useState } from "react";
import Ribbon from "@/components/Ribbon";
import Stepper, { Step } from "@/components/Stepper";
import ShortcutList from "@/components/ShortcutList";
import FormulaDemo from "@/components/FormulaDemo";
import type { OfficeApp } from "@/lib/office";
import type { Sc } from "@/lib/shortcuts";

export default function OfficeClient({ app, shortcuts }: { app: OfficeApp; shortcuts: Sc[] }) {
  const [g, setG] = useState(0);
  const guide = app.guides[g];

  const steps: Step[] = guide.steps.map((s) => ({
    title: s.title,
    body: s.body,
    keys: s.keys,
    tip: s.tip,
    visual: s.hl ? <Ribbon app={app} tab={s.hl[0]} tool={s.hl[1]} /> : undefined,
  }));

  return (
    <div>
      <h2>1. Interfeys — lenta (Ribbon)</h2>
      <p style={{ color: "var(--muted)" }}>Tablarni almashtiring va tugmalarni bosib, nima qilishini o'qing.</p>
      <Ribbon app={app} />

      <h2>2. Bosqichma-bosqich yo'riqnomalar</h2>
      <div className="chips">
        {app.guides.map((x, i) => (
          <button key={x.title} className={`chip${i === g ? " on" : ""}`} onClick={() => setG(i)}>
            {x.title} · {x.level}
          </button>
        ))}
      </div>
      <p>{guide.intro}</p>
      <Stepper key={g} steps={steps} autoMs={7000} />

      {app.formulas && (
        <>
          <h2>3. Asosiy formulalar (animatsiya bilan)</h2>
          <FormulaDemo formulas={app.formulas} />
        </>
      )}

      <h2>{app.formulas ? "4" : "3"}. Shortkeylar</h2>
      <ShortcutList items={shortcuts} />
    </div>
  );
}
