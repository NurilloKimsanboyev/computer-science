import type { Metadata } from "next";
import { getStaff, getStudent } from "@/lib/server/auth";
import CourseMap from "@/components/si/CourseMap";

export const metadata: Metadata = {
  title: "Sun'iy intellekt 0 dan — maktab o'quvchilari uchun kurs",
  description: "Moslashuvchan, gamifikatsiyalangan SI kursi: infografikalar, interaktiv tajribalar, testlar, reytinglar.",
};
export const dynamic = "force-dynamic";

export default async function SiPage() {
  const [s, staff] = await Promise.all([getStudent().catch(() => null), getStaff().catch(() => null)]);
  return <CourseMap guest={!s && !staff} />;
}
