import Link from "next/link";
import { BRAND } from "@/lib/brand";
import Reveal from "@/components/Reveal";
import { hardware } from "@/lib/hardware";
import { everyShortcut } from "@/lib/shortcuts";
import { officeApps } from "@/lib/office";
import { installGuides } from "@/lib/install";
import { internetLessons, securityLessons } from "@/lib/topics";
import { filesLessons, networkLessons } from "@/lib/topics2";
import { quizzes } from "@/lib/quiz";
import { typingLessons } from "@/lib/typing";
import ProgressCard from "@/components/ProgressCard";
import { progLessons } from "@/lib/programming";
import { aiLessons } from "@/lib/aiLessons";

const sections = [
  { href: "/hardware", emoji: "🖥️", title: "Kompyuter qismlari", text: "CPU, RAM, anakart, GPU, disk, PSU va boshqalar — har biri animatsiyali infografika bilan.", stat: `${hardware.length} ta qism` },
  { href: "/shortcuts", emoji: "⌨️", title: "Shortkeylar", text: "Windows, Ubuntu, macOS va Office dasturlari uchun to'liq izohli tezkor tugmalar.", stat: `${everyShortcut.length}+ shortkey` },
  { href: "/office", emoji: "📊", title: "Word · Excel · PowerPoint", text: "Interaktiv lenta (ribbon), bosqichma-bosqich yo'riqnomalar, formulalar.", stat: `${officeApps.length} ta dastur` },
  { href: "/install", emoji: "💿", title: "Windows va Ubuntu o'rnatish", text: "USB tayyorlashdan birinchi sozlashgacha — animatsiyali qadamlar.", stat: `${installGuides.length} ta qo'llanma` },
  { href: "/internet", emoji: "🌐", title: "Internet", text: "Internet qanday ishlaydi, brauzer, e-mail, Wi-Fi va bulutli xizmatlar.", stat: `${internetLessons.length} ta dars` },
  { href: "/security", emoji: "🔒", title: "Xavfsizlik", text: "Parollar, fishing, viruslar, HTTPS va zaxira nusxa.", stat: `${securityLessons.length} ta dars` },
  { href: "/files", emoji: "📁", title: "Fayllar va papkalar", text: "Fayl turlari, Explorer, arxivlash va tartibli saqlash.", stat: `${filesLessons.length} ta dars` },
  { href: "/networks", emoji: "🕸️", title: "Kompyuter tarmoqlari", text: "LAN/WAN, router, OSI, IP-manzil va ping.", stat: `${networkLessons.length} ta dars` },
  { href: "/typing", emoji: "🚀", title: "Typing — tez yozish", text: "Ko'r-ko'rona yozishni 0 dan Pro gacha o'rganing, tezlik testi va 3 ta o'yin.", stat: `${typingLessons.length} dars · 3 o'yin` },
  { href: "/programming", emoji: "👨‍💻", title: "Dasturlash asoslari", text: "Algoritm, JavaScript, HTML va CSS — har darsda shu yerning o'zida kod yozib sinash maydoni.", stat: `${progLessons.length} ta dars` },
  { href: "/ai", emoji: "🤖", title: "AI va prompt engineering", text: "Sun'iy intellektdan o'qish va ishda samarali foydalanish: to'g'ri prompt yozish, Prompt laboratoriyasi bilan.", stat: `${aiLessons.length} ta dars` },
  { href: "/builder", emoji: "🔧", title: "Kompyuter yig'ish (3D)", text: "PC va noutbukni 3D'da qismlarga ajrating va 0 dan o'zingiz yig'ing — sudrab joyiga qo'yish.", stat: "2 ta simulyator" },
  { href: "/quiz", emoji: "🎯", title: "Quiz va mashq", text: "Bilimni sinash va shortkeylarni haqiqiy klaviaturada mashq qilish.", stat: `${quizzes.length + 1} ta test` },
];

export default function Home() {
  return (
    <div>
      <section className="hero">
        <svg className="bgnet" viewBox="0 0 520 300" aria-hidden>
          {[[60, 60], [200, 30], [340, 80], [450, 40], [120, 170], [270, 150], [400, 200], [200, 260]].map(([x, y], i, arr) => (
            <g key={i}>
              {arr.slice(i + 1, i + 3).map(([x2, y2], j) => (
                <line key={j} x1={x} y1={y} x2={x2} y2={y2} className="sa flow" strokeWidth="1.5" />
              ))}
              <circle cx={x} cy={y} r={6} className="fa pulse" style={{ animationDelay: `${i * 0.3}s` }} />
            </g>
          ))}
        </svg>
        <span className="badge">{BRAND.name} · {BRAND.tagline}</span>
        <h1 style={{ marginTop: 14 }}>
          Kerakli yo'nalishni <span style={{ color: "var(--a)" }}>o'zbek tilida</span> o'rganing
        </h1>
        <p className="lead">
          Kompyuter savodxonligidan dasturlash va sun'iy intellektgacha: interaktiv darslar, amaliy mashqlar, testlar va AI ustoz — hammasi bir joyda.
        </p>
        <div className="row">
          <Link href="/yonalish" className="btn pri">🧭 Yo'nalishni tanlash →</Link>
          <Link href="/yonalish/tanlash" className="btn">🤔 Menga qaysi yo'nalish mos?</Link>
          <Link href="/courses" className="btn">📄 Kurslar va o'quv rejalar</Link>
        </div>
      </section>

      <div style={{ marginTop: 20 }}>
        <ProgressCard />
      </div>

      <h2>Kompyuter va IT bo'limlari</h2>
      <div className="grid">
        {sections.map((s, i) => (
          <Reveal key={s.href}>
            <Link href={s.href} className="card" style={{ transitionDelay: `${i * 40}ms` }}>
              <span className="emoji">{s.emoji}</span>
              <h3 style={{ marginTop: 10 }}>{s.title}</h3>
              <p>{s.text}</p>
              <p style={{ marginTop: 12 }}><span className="badge">{s.stat}</span></p>
            </Link>
          </Reveal>
        ))}
      </div>

      <h2>Tez orada</h2>
      <div className="grid">
        {["🧮 Dasturlash asoslari", "🖨️ Printer va qurilmalar", "🤖 Sun'iy intellekt asoslari"].map((t) => (
          <div className="card" key={t} style={{ opacity: 0.6, borderStyle: "dashed" }}>
            <h3 style={{ margin: 0 }}>{t}</h3>
            <p>Keyingi bosqichda qo'shiladi</p>
          </div>
        ))}
      </div>
    </div>
  );
}
