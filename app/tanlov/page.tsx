import type { Metadata } from "next";
import ContestView from "@/components/contest/ContestView";

export const metadata: Metadata = {
  title: "Haftalik tanlov — tez yozish va ingliz tili",
  description: "Har hafta yangi tanlov: tez yozish o'yinlari va ingliz tili mashqlarida ochko to'plang, hafta g'oliblari jadvalida o'rningizni ko'ring.",
  alternates: { canonical: "/tanlov" },
};

export default function Page() {
  return (
    <div className="wrap">
      <ContestView />
    </div>
  );
}
