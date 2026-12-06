import { notFound, redirect } from "next/navigation";
import { getStaff, getStudent } from "@/lib/server/auth";
import { SI_MODULES } from "@/lib/si/course";
import BossFight from "@/components/si/BossFight";

type P = { params: Promise<{ module: string }> };
export const dynamic = "force-dynamic";
export const metadata = { title: "Boss jangi — SI kursi" };

export default async function SiBossPage({ params }: P) {
  const id = (await params).module;
  const i = SI_MODULES.findIndex((m) => m.id === id);
  if (i < 0) notFound();
  const [s, staff] = await Promise.all([getStudent().catch(() => null), getStaff().catch(() => null)]);
  if (!s && !staff) redirect(`/login?next=${encodeURIComponent(`/si/boss/${id}`)}&why=guest`);
  return <BossFight mod={SI_MODULES[i]} index={i} />;
}
