import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** shadcn/ui: Tailwind klasslarini birlashtirish (to'qnashganlarini olib tashlaydi). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
