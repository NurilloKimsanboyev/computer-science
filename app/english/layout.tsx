import type { ReactNode } from "react";
import "../english.css";
import "../english-hub.css";
import "../english-book.css";
import { Toasts } from "@/features/english/Fx";
export default function Layout({ children }: { children: ReactNode }) {
  return <div className="en">{children}<Toasts /></div>;
}
