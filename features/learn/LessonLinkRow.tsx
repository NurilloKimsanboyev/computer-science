"use client";
import Link, { useLinkStatus } from "next/link";
import { ArrowRight, Lock } from "lucide-react";

/** Bo'lim sahifasidagi dars qatori: aniq havola ko'rinishi + bosilganda darhol yuklanish belgisi. */
function Tail({ locked }: { locked: boolean }) {
  const { pending } = useLinkStatus();
  return (
    <span className="trk-tail" aria-hidden>
      {pending ? <span className="trk-spin" /> : locked ? <Lock size={16} strokeWidth={2.2} /> : <ArrowRight size={18} strokeWidth={2.2} />}
    </span>
  );
}

export default function LessonLinkRow({ href, n, title, locked = false }: { href: string; n: number; title: string; locked?: boolean }) {
  return (
    <Link href={href} className={`trk-l${locked ? " locked" : ""}`} title={locked ? "Obuna bilan ochiladi" : undefined}>
      <span className="trk-n">{n}</span>
      <span className="trk-t">{title}</span>
      {locked && <span className="trk-badge">⭐ Obuna</span>}
      <Tail locked={locked} />
    </Link>
  );
}
