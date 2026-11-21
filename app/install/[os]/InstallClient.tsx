"use client";
import Stepper, { Step } from "@/components/Stepper";
import { InstallVisual } from "@/components/visuals/InstallVisuals";
import type { IStep } from "@/lib/install";

export default function InstallClient({ steps }: { steps: IStep[] }) {
  const mapped: Step[] = steps.map((s) => ({
    title: s.title,
    body: s.body,
    bullets: s.bullets,
    tip: s.tip,
    warn: s.warn,
    keys: s.keys,
    visual: <InstallVisual kind={s.kind} />,
  }));
  return <Stepper steps={mapped} autoMs={7000} />;
}
