"use client";
// Foydalanuvchi kodini izolyatsiyalangan /run sahifasida ishga tushiradi (asosiy sayt CSP'si qat'iy qoladi).
import { forwardRef, useEffect, useImperativeHandle, useRef, type CSSProperties } from "react";

type Props = { doc: string; title: string; className?: string; style?: CSSProperties };

const Sandbox = forwardRef<HTMLIFrameElement | null, Props>(function Sandbox({ doc, title, className, style }, ref) {
  const frame = useRef<HTMLIFrameElement>(null);
  useImperativeHandle(ref, () => frame.current as HTMLIFrameElement);
  useEffect(() => {
    const h = (e: MessageEvent) => {
      const w = frame.current?.contentWindow;
      if (!w || e.source !== w || !e.data || e.data.__runReady !== 1) return;
      // noyob (opaque) origin — manzil "*" bo'lishi shart; yuborilayotgani o'quvchining o'z kodi
      w.postMessage({ __run: 1, doc }, "*");
    };
    window.addEventListener("message", h);
    return () => window.removeEventListener("message", h);
  }, [doc]);
  // zaxira: "tayyor" xabari effektdan oldin kelib qolsa ham, yuklangach kod yuboriladi (sandbox takrorini e'tiborsiz qoldiradi)
  const onLoad = () => frame.current?.contentWindow?.postMessage({ __run: 1, doc }, "*");
  return <iframe ref={frame} className={className} title={title} sandbox="allow-scripts" src="/run" style={style} onLoad={onLoad} />;
});
export default Sandbox;
