import Link from "next/link";
import DataFlow from "@/components/shared/DataFlow";
import Stepper from "@/components/shared/Stepper";
import Reveal from "@/components/shared/Reveal";
import { bootSteps, hardware } from "@/lib/content/hardware/hardware";
import InternalsExplorer from "@/features/hardware/photos/InternalsExplorer";
import QuizCta from "@/features/learn/QuizCta";
import Overview3D from "@/features/hardware/Overview3D";

export const metadata = { title: "Kompyuter qismlari: protsessor, RAM, SSD, videokarta — 3D", description: "Kompyuter qanday tuzilgan: protsessor, operativ xotira, SSD/HDD, videokarta va asosiy plata 3D modellarda, o'zbek tilida.", alternates: { canonical: "/hardware" } };

export default function HardwareIndex() {
  return (
    <div>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / Kompyuter qismlari</div>
      <h1>Kompyuter qanday tuzilgan?</h1>
      <p style={{ color: "var(--muted)", maxWidth: 720 }}>
        Kompyuter bir-biri bilan ishlaydigan qismlardan iborat. Quyidagi sxemada ma'lumot qanday oqishini ko'ring, so'ng har bir qismni alohida o'rganing.
      </p>

      <Overview3D />

      <h2>Sxema: ma&apos;lumot va quvvat qanday oqadi</h2>
      <Reveal><DataFlow /></Reveal>

      <h2>Kompyuter ichida — real rasmlarda</h2>
      <p style={{ color: "var(--muted)", maxWidth: 720 }}>
        Haqiqiy kompyuter fotosuratida raqamli nuqtalar ustiga olib boring: qism nomi, vazifasi va asosiy xususiyatlari chiqadi. Boshqa yorliqlarda — qismlarga ajratilgan ko'rinish va orqa paneldagi portlar.
      </p>
      <InternalsExplorer />

      <h2>Qismlar</h2>
      <div className="grid">
        {hardware.map((h) => (
          <Link key={h.slug} href={`/hardware/${h.slug}`} className="card">
            <span className="emoji">{h.emoji}</span>
            <h3 style={{ marginTop: 10 }}>{h.title}</h3>
            <p>{h.tagline}</p>
          </Link>
        ))}
      </div>

      <h2>Kompyuter yoqilganda nima bo'ladi?</h2>
      <Stepper steps={bootSteps} autoMs={5000} />
      <QuizCta id="hardware" />
    </div>
  );
}
