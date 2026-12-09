import { notFound } from "next/navigation";
import TestRunner from "@/components/english/TestRunner";

export const metadata = { title: "Ingliz tili testlari — daraja, grammatika, lug'at" };

export default async function Page({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (kind !== "placement" && kind !== "grammar" && kind !== "vocab") notFound();
  return <div className="wrap"><TestRunner kind={kind} /></div>;
}
