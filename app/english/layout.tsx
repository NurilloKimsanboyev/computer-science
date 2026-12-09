import type { ReactNode } from "react";
import "../english.css";
import { Toasts } from "@/components/english/Fx";
export default function Layout({ children }: { children: ReactNode }) {
  return <div className="en">{children}<Toasts /></div>;
}
