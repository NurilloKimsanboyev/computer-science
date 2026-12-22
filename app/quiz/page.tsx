import Link from "next/link";
import QuizIndex from "@/features/learn/QuizIndex";

export const metadata = { title: "Quiz va mashqlar — bilimingizni sinang", description: "Kompyuter, internet, xavfsizlik va dasturlash bo'yicha testlar va interaktiv mashqlar.", alternates: { canonical: "/quiz" } };

export default function QuizPage() {
  return (
    <div>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / Quiz va mashq</div>
      <h1>Quiz va mashq</h1>
      <p style={{ color: "var(--muted)", maxWidth: 720 }}>
        Har bir bo'lim bo'yicha test savollari va shortkeylarni amalda mashq qilish. Eng yaxshi natijangiz saqlanadi.
      </p>
      <QuizIndex />
    </div>
  );
}
