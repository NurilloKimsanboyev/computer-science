import type { ReactNode } from "react";
import "../sat.css";

export default function SatLayout({ children }: { children: ReactNode }) {
  return (
    <div className="sat">
      {children}
      <p className="sat-tm">
        SAT® — College Board&apos;ning ro&apos;yxatdan o&apos;tgan savdo belgisi. College Board bu mahsulot bilan bog&apos;liq emas va uni qo&apos;llab-quvvatlamaydi.
        Barcha darslar, savollar va sinov imtihonlari UniBilim tomonidan mustaqil tuzilgan.
      </p>
    </div>
  );
}
