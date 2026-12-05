import type { ReactNode } from "react";
import "../speaking.css";

export default function SpeakingLayout({ children }: { children: ReactNode }) {
  return <div className="mls">{children}</div>;
}
