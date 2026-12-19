import type { Metadata } from "next";
import Studio from "@/features/studio/Studio";

export const metadata: Metadata = {
  title: "Fayl studiyasi",
  description: "Fayllaringizdan xohlagan tartibda tayyor DOCX va PDF hujjat yarating.",
  robots: { index: false },
};

export default function Page() {
  return <Studio />;
}
