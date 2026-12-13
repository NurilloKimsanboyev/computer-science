import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rejalar: Boshlash, Samarali va Maxsus",
  description: "UniBilim rejalari: Samarali — barcha darslar va ko'proq AI ustoz; Maxsus — kengaytirilgan imkoniyatlar va o'qituvchi bilan jonli darslar.",
  alternates: { canonical: "/subscribe" },
};

export default function SubscribeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
