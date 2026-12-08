"use client";
// Mikrofon o'chiq yoki rad etilgan bo'lsa: bitta tugma bilan qayta ruxsat so'rash.
// Chrome 151+ — brauzerning <usermedia> elementi: avval rad etilgan bo'lsa ham sahifaning o'zida qayta yoqadi.
// Boshqa brauzerlarda — oddiy so'rov, ishlamasa aniq, rasmli qisqa ko'rsatma; ruxsat berilishi bilan o'zi davom etadi.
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
      setErr(n === "NotReadableError" || n === "NotFoundError" ? "os" : "denied");
    } finally {
      setBusy(false);
    }
  }

  const steps = isIOS()
    ? ["Manzil satridagi «aA» belgisini bosing", "«Veb-sayt sozlamalari» → «Mikrofon» → «Ruxsat berish»", "Sahifaga qayting — imtihon o‘zi davom etadi"]
    : isSafari()
      ? ["Yuqoridagi menyuda «Safari» → «Settings for unibilim.uz…» ni bosing", "«Microphone» qatorida «Allow» ni tanlang", "Sahifaga qayting — imtihon o‘zi davom etadi"]
      : isAndroid()
        ? ["Manzil satri chap tomonidagi belgini (⚙ yoki 🔒) bosing", "«Ruxsatlar» → «Mikrofon» → «Ruxsat berish»", "Sahifaga qayting — imtihon o‘zi davom etadi"]
        : ["Manzil satri chap tomonidagi belgini (🔒 yoki ⚙) bosing", "«Mikrofon» yonidagi tugmani yoqing", "Sahifa yangilanishini taklif qilsa — rozilik bering"];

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

        {err === "os" ? (
          <div className="mg-help">
            <b>Mikrofon kompyuter yoki telefon sozlamalarida o‘chirilgan</b>
            <p className="note">Mikrofon ulanganini tekshiring. Kompyuterda: Sozlamalar → Maxfiylik → Mikrofon → brauzeringizga ruxsat bering, keyin qayta bosing.</p>
          </div>
        ) : err ? (
          <div className="mg-help">
            <b>{native ? "Ruxsat berilmadi" : "Brauzer so‘rovni ko‘rsatmadi — avval rad etilgan"}</b>
            <ol>
              {steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            {!native && (
              <button onClick={() => void ask()} disabled={busy}>
                Qayta tekshirish
              </button>
            )}
          </div>
        ) : null}

        <button className="mg-close" onClick={onClose}>
          Bekor qilish
        </button>
      </div>
    </div>
  );
}

/** Imtihondan oldin: ruxsat avvaldan rad etilganmi (so'rov chiqmaydi) */
export const micBlocked = async () => (await micPermission()) === "denied";
