import { ReactNode } from "react";

// Har sahifaga o'tishda mazmun silliq paydo bo'ladi (reduced-motion'da o'chadi)
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
