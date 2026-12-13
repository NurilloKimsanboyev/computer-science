"use client";
import { ReactNode } from "react";
import { FadeIn } from "./motion";

/** Ko'rinishga kirganda yumshoq paydo bo'ladi (Motion bilan). */
export default function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <FadeIn y={18} className={className}>
      {children}
    </FadeIn>
  );
}
