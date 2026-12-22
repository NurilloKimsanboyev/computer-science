import { redirect } from "next/navigation";
import ExamApp from "@/features/speaking/ExamApp";
import { listExams, usedToday, viewer } from "@/lib/server/speaking/exams";
import { TIER_LABEL } from "@/lib/config/aiTiers";
import { getBank } from "@/lib/server/speaking/bank";
import { serverAsrEnabled } from "@/lib/server/speaking/asr";

export const dynamic = "force-dynamic";
export const metadata = { title: "Multilevel (CEFR) Speaking — onlayn imtihon", alternates: { canonical: "/speaking/multilevel" } };

export default async function Page({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  // faqat lokal: tizimga kirmasdan sozlash ekranini ko'rish
  if ((await searchParams).demo && process.env.NODE_ENV !== "production") return <ExamApp viewer={{ name: "Demo", admin: false }} today={{ used: 0, limit: 1, tierLabel: "Boshlash" }} pastExams={[]} />;
  const v = await viewer("student").catch(() => null);
  if (!v) redirect("/login?next=/speaking/multilevel&why=guest");
  const today = v.kind === "student" ? { used: await usedToday(v.id), limit: v.limit, tierLabel: v.speakPlan ? `Speaking · kuniga ${v.speakPlan}` : TIER_LABEL[v.tier] } : { used: 0, limit: 0, tierLabel: "Ustoz" };
  const [past, bank] = await Promise.all([listExams(v, 20), getBank()]);
  return <ExamApp viewer={{ name: v.name, admin: v.kind === "staff" }} today={today} pastExams={past} bank={bank} whisper={serverAsrEnabled()} />;
}
