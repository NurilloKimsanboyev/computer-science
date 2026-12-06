import type { ReactNode } from "react";
import "../si.css";

export default function SiLayout({ children }: { children: ReactNode }) {
  return <div className="si">{children}</div>;
}
