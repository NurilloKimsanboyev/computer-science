"use client";
// Mikrofon o'chiq yoki rad etilgan bo'lsa: bitta tugma bilan qayta ruxsat so'rash.
// Chrome 151+ — brauzerning <usermedia> elementi: avval rad etilgan bo'lsa ham sahifaning o'zida qayta yoqadi.
// Boshqa brauzerlarda — oddiy so'rov, ishlamasa aniq, rasmli qisqa ko'rsatma; ruxsat berilishi bilan o'zi davom etadi.
import { isMiniApp, openExternal } from "@/lib/telegram/miniapp";
import { useEffect, useRef, useState } from "react";
import { MIC_CONSTRAINTS, micPermission } from "@/lib/speaking/client/audio";

type Props = { reason?: string; onStream: (s: MediaStream) => void; onClose: () => void };

const ua = () => (typeof navigator === "undefined" ? "" : navigator.userAgent);
const isIOS = () => /iPhone|iPad|iPod/i.test(ua()) || (/Macintosh/.test(ua()) && typeof navigator !== "undefined" && navigator.maxTouchPoints > 1);
const isSafari = () => /Safari/i.test(ua()) && !/Chrome|CriOS|Edg|OPR|YaBrowser/i.test(ua());
const isAndroid = () => /Android/i.test(ua());

export default function MicGate({ reason, onStream, onClose }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [native, setNative] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const done = useRef(false);
  const finish = (s: MediaStream) => {
    if (done.current) return;
    done.current = true;
    onStream(s);
  };

  // Chrome'ning <usermedia> elementi (rad etilgan ruxsatni ham sahifada tiklaydi)
  useEffect(() => {
    if (typeof window === "undefined" || !("HTMLUserMediaElement" in window) || !host.current) return;
    const el = document.createElement("usermedia") as HTMLElement & { setConstraints?: (c: unknown) => void; stream?: MediaStream; error?: DOMException };
    el.className = "mg-native";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "🎤 Mikrofonga ruxsat berish";
    el.appendChild(btn);
    try {
      el.setConstraints?.({ audio: MIC_CONSTRAINTS });
    } catch {
      /* eski versiya */
    }
    el.addEventListener("stream", () => el.stream && finish(el.stream));
    el.addEventListener("error", () => {
      const n = el.error?.name;
      if (n === "NotAllowedError") return setErr("denied");
      if (n === "NotReadableError" || n === "NotFoundError") return setErr("os");
      // brauzer elementi ishlamadi — oddiy so'rovga o'tamiz
      el.remove();
      setNative(false);
    });
    el.addEventListener("cancel", () => setErr("cancel"));
    host.current.appendChild(el);
    setNative(true);
    return () => el.remove();
  }, []);

  // Foydalanuvchi brauzer sozlamasidan ruxsat bersa — o'zi davom etadi
  useEffect(() => {
    let st: PermissionStatus | null = null;
    const on = () => {
      if (st?.state === "granted") void ask();
    };
    navigator.permissions
      ?.query({ name: "microphone" as PermissionName })
      .then((s) => {
        st = s;
        s.addEventListener("change", on);
      })
      .catch(() => undefined);
    return () => st?.removeEventListener("change", on);
  }, []);

  async function ask() {
    setBusy(true);
    setErr(null);
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: MIC_CONSTRAINTS });
      finish(s);
    } catch (e) {
      const n = (e as { name?: string })?.name;
      const m = String((e as { message?: string })?.message ?? "");
      // macOS/Windows mikrofonni brauzerga bermagan: Chrome "Permission denied by system" deydi
      setErr(n === "NotReadableError" || n === "NotFoundError" || /system/i.test(m) ? "os" : "denied");
    } finally {
      setBusy(false);
    }
  }

  const isMac = /Macintosh|Mac OS X/i.test(ua()) && !isIOS();
  const isWin = /Windows/i.test(ua());
  const origin = typeof location === "undefined" ? "https://unibilim.uz" : location.origin;
  // brauzerning shu sayt sozlamalari sahifasi (sahifadan ochib bo'lmaydi — nusxalab qo'yiladi)
  const settingsUrl = /Edg\//.test(ua())
    ? `edge://settings/content/siteDetails?site=${encodeURIComponent(origin)}`
    : /YaBrowser/.test(ua())
      ? `browser://settings/content/siteDetails?site=${encodeURIComponent(origin)}`
      : /OPR\//.test(ua())
        ? `opera://settings/content/siteDetails?site=${encodeURIComponent(origin)}`
        : /Chrome|CriOS/.test(ua()) && !isIOS() && !isAndroid()
          ? `chrome://settings/content/siteDetails?site=${encodeURIComponent(origin)}`
          : null;
  const [copied, setCopied] = useState(false);
  const mini = isMiniApp();
  const copy = () => settingsUrl && navigator.clipboard?.writeText(settingsUrl).then(() => setCopied(true)).catch(() => undefined);
  const kbd = isMac ? "⌘ + V" : "Ctrl + V";

  const tgHelp = (
    <ol>
      <li>{isIOS() ? <>iPhone <b>Sozlamalar</b> → <b>Telegram</b> ni oching.</> : <>Telefon <b>Sozlamalari</b> → <b>Ilovalar</b> → <b>Telegram</b> → <b>Ruxsatlar</b> ni oching.</>}</li>
      <li><b>Mikrofon</b> ni yoqing.</li>
      <li>Shu yerga qaytib, <b>«Qayta tekshirish»</b> ni bosing.</li>
    </ol>
  );
  const siteHelp = isIOS() ? (
    <ol>
      <li>Ekranning pastki yoki yuqori qismidagi manzil satrida <b>«aA»</b> belgisini bosing.</li>
      <li><b>«Veb-sayt sozlamalari»</b> (Website Settings) ni tanlang.</li>
      <li><b>«Mikrofon»</b> → <b>«Ruxsat berish»</b> (Allow).</li>
      <li>Shu yerga qaytib, <b>«Qayta tekshirish»</b> ni bosing.</li>
    </ol>
  ) : isSafari() ? (
    <ol>
      <li>Ekranning eng tepasidagi menyuda <b>Safari</b> → <b>«Settings for {location.host}…»</b> ni bosing.</li>
      <li><b>Microphone</b> qatorida <b>Allow</b> ni tanlang.</li>
      <li>Shu yerga qaytib, <b>«Qayta tekshirish»</b> ni bosing.</li>
    </ol>
  ) : isAndroid() ? (
    <ol>
      <li>Manzil satrining chap tomonidagi belgini bosing (⚙ yoki qulf).</li>
      <li><b>«Ruxsatlar»</b> → <b>«Mikrofon»</b> → <b>«Ruxsat berish»</b>.</li>
      <li>Shu yerga qaytib, <b>«Qayta tekshirish»</b> ni bosing.</li>
    </ol>
  ) : settingsUrl ? (
    <ol>
      <li>
        <button className="mg-copy" onClick={copy}>{copied ? "✓ Nusxalandi" : "📋 Sozlamalar manzilini nusxalash"}</button>
      </li>
      <li>Yangi tab oching (<b>{isMac ? "⌘ + T" : "Ctrl + T"}</b>), manzil satriga joylang (<b>{kbd}</b>) va <b>Enter</b> ni bosing.</li>
      <li>Ochilgan sahifada <b>«Mikrofon»</b> qatorini toping va <b>«Ruxsat berish»</b> (Allow) ni tanlang.</li>
      <li>Shu tabga qayting — imtihon o‘zi davom etadi.</li>
    </ol>
  ) : (
    <ol>
      <li>Manzil satrining chap tomonidagi qulf (🔒) belgisini bosing.</li>
      <li><b>«Mikrofon»</b> → <b>«Ruxsat berish»</b>.</li>
      <li>Shu yerga qaytib, <b>«Qayta tekshirish»</b> ni bosing.</li>
    </ol>
  );

  const osHelp = isMac ? (
    <ol>
      <li>
        <a className="mg-copy" href="x-apple.systempreferences:com.apple.preference.security?Privacy_Microphone">🔧 Mac sozlamalarini ochish</a>
      </li>
      <li>Ro‘yxatda brauzeringizni (<b>Google Chrome</b>, Safari…) toping va yonidagi tugmani <b>yoqing</b>.</li>
      <li>Mac brauzerni qayta ochishni so‘rasa — <b>«Quit &amp; Reopen»</b> ni bosing, keyin shu sahifaga qayting.</li>
    </ol>
  ) : isWin ? (
    <ol>
      <li>
        <a className="mg-copy" href="ms-settings:privacy-microphone">🔧 Windows sozlamalarini ochish</a>
      </li>
      <li><b>«Mikrofonga kirish»</b> va <b>«Ilovalarga mikrofondan foydalanishga ruxsat berish»</b> ni yoqing.</li>
      <li>Pastroqda <b>«Ish stoli ilovalariga ruxsat berish»</b> ham yoqilgan bo‘lsin, keyin <b>«Qayta tekshirish»</b> ni bosing.</li>
    </ol>
  ) : (
    <ol>
      <li>Mikrofon (yoki quloqchin) ulanganini tekshiring.</li>
      <li>Telefon sozlamalarida brauzerga mikrofon ruxsati berilganini tekshiring, keyin <b>«Qayta tekshirish»</b> ni bosing.</li>
    </ol>
  );

  return (
    <div className="mg-overlay" role="dialog" aria-modal="true" aria-labelledby="mg-t">
      <div className="mg">
        <div className="mg-ic" aria-hidden>
          <svg viewBox="0 0 24 24" width="30" height="30">
            <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
            <path d="M5 11a7 7 0 0 0 14 0M12 18v3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <h2 id="mg-t">Mikrofonni yoqing</h2>
        <p className="muted">{reason ?? "Imtihon javoblaringizni yozib olish uchun mikrofonga ruxsat kerak."}</p>

        {/* Chrome 151+: brauzerning o'z tugmasi shu yerga qo'yiladi */}
        <div ref={host} className="mg-host" />
        {native && <p className="note">Brauzer tugmasi umumiy matn bilan chiqadi — faqat mikrofon ishlatiladi, kamera yoqilmaydi.</p>}
        {!native && (
          <button className="primary mg-btn" disabled={busy} onClick={() => void ask()}>
            {busy ? "So‘ralmoqda…" : "🎤 Mikrofonga ruxsat berish"}
          </button>
        )}

        {err && (
          <div className="mg-help">
            <b>{mini ? "Telegram’ga mikrofon ruxsati berilmagan" : err === "os" ? (isMac ? "Mac mikrofonni brauzerga bermagan" : isWin ? "Windows mikrofonni brauzerga bermagan" : "Mikrofon qurilmada o‘chirilgan") : "Brauzer bu sayt uchun mikrofonni bloklagan"}</b>
            {mini ? tgHelp : err === "os" ? osHelp : siteHelp}
            <button onClick={() => void ask()} disabled={busy}>
              {busy ? "Tekshirilmoqda…" : "Qayta tekshirish"}
            </button>
            {mini && <button onClick={() => openExternal(location.origin + location.pathname)}>Brauzerda ochish</button>}
          </div>
        )}

        <button className="mg-close" onClick={onClose}>
          Bekor qilish
        </button>
      </div>
    </div>
  );
}

/** Imtihondan oldin: ruxsat avvaldan rad etilganmi (so'rov chiqmaydi) */
export const micBlocked = async () => (await micPermission()) === "denied";
