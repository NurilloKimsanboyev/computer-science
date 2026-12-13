"use client";
import Stepper, { Step } from "@/components/shared/Stepper";
import OsSim from "@/features/install/OsSim";
import type { IStep } from "@/lib/content/lessons/install";

export default function InstallClient({ steps }: { steps: IStep[] }) {
  const mapped: Step[] = steps.map((s) => ({
    title: s.title,
    body: s.body,
    bullets: s.bullets,
    tip: s.tip,
    warn: s.warn,
    keys: s.keys,
    visual: <OsSim screen={s.kind} />,
  }));
  return <Stepper steps={mapped} autoMs={11000} />;
}
