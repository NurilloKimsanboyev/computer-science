"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * OS o'rnatish simulyatori: har qadamda haqiqiy tizimga o'xshash ekran.
 * Ekran fazalardan iborat: har fazada kursor kerakli joyga borib bosadi, ekran o'zgaradi va pastda izoh chiqadi.
 * Mahsulot logotiplari chizilmagan — faqat umumiy interfeys ko'rinishi.
 */
export type Ph = { ms: number; cap: string; cur?: [number, number]; click?: boolean };
export type Scr = { kind: "win" | "setup" | "bios" | "black" | "ubuntu" | "grub" | "desk-w" | "desk-u" | "desk-m"; phases: Ph[]; view: (p: number) => ReactNode };

const pct = (n: number) => `${n}%`;
export const Bar = ({ v, cls = "" }: { v: number; cls?: string }) => (
  <div className={`os-bar ${cls}`}><i style={{ width: pct(v) }} /></div>
);
export const Chk = ({ on, children }: { on?: boolean; children: ReactNode }) => (
  <div className={`os-chk${on ? " on" : ""}`}><b>{on ? "✓" : ""}</b>{children}</div>
);
export const Rad = ({ on, children, hint }: { on?: boolean; children: ReactNode; hint?: string }) => (
  <div className={`os-rad${on ? " on" : ""}`}><b />{children}{hint && <small>{hint}</small>}</div>
);
export const WinWin = ({ title, children, w = 78 }: { title: string; children: ReactNode; w?: number }) => (
  <div className="os-win" style={{ width: pct(w) }}>
    <div className="os-wt"><span>{title}</span><span className="os-wc">—  ▢  ✕</span></div>
    <div className="os-wb">{children}</div>
  </div>
);
export const Btn = ({ children, pri, on }: { children: ReactNode; pri?: boolean; on?: boolean }) => (
  <span className={`os-btn${pri ? " pri" : ""}${on ? " on" : ""}`}>{children}</span>
);
/** Windows o'rnatuvchisi oynasi (binafsha fon ustida) */
const Setup = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="os-setup">
    <div className="os-st"><span className="os-sq" /> {title}</div>
    <div className="os-sb">{children}</div>
  </div>
);
/** Ubuntu o'rnatuvchisi oynasi */
const UInst = ({ title, step, children }: { title: string; step?: string; children: ReactNode }) => (
  <div className="os-ui">
    <div className="os-uit"><span>Ubuntu&apos;ni o&apos;rnatish</span><span className="os-wc">✕</span></div>
    <div className="os-uib">
      <h4>{title}</h4>
      {children}
    </div>
    <div className="os-uif"><span>{step}</span><span><Btn>Orqaga</Btn> <Btn pri>Keyingi</Btn></span></div>
  </div>
);

const SCREENS: Record<string, Scr> = {
  /* ═════════════ WINDOWS ═════════════ */
  "w-backup": {
    kind: "desk-w",
    phases: [
      { ms: 1800, cap: "Hujjatlar jildi belgilandi — Ctrl + C bilan nusxa olinadi", cur: [30, 38], click: true },
      { ms: 1800, cap: "Tashqi disk (E:) ochildi — Ctrl + V bilan qo'yiladi", cur: [62, 46], click: true },
      { ms: 3200, cap: "Fayllar nusxalanmoqda… tugaguncha diskni uzmang" },
      { ms: 2000, cap: "✅ Zaxira tayyor: 1 240 ta fayl tashqi diskda" },
    ],
    view: (p) => (
      <>
        <WinWin title="Fayl boshqaruvchisi" w={70}>
          <div className="os-fe">
            <div className="os-fe-side"><span>🏠 Bosh sahifa</span><span className="on">📄 Hujjatlar</span><span>🖼️ Rasmlar</span><span>⬇️ Yuklamalar</span><span>💻 Bu kompyuter</span><span className={p >= 1 ? "on" : ""}>💾 USB (E:)</span></div>
            <div className="os-fe-main">
              {["Referat.docx", "Diplom loyiha", "Rasmlar 2026", "Hisobot.xlsx", "Pasport.pdf"].map((f, i) => (
                <span key={f} className={`os-file${p === 0 && i < 4 ? " sel" : ""}`}>{i % 2 ? "📁" : "📄"} {f}</span>
              ))}
            </div>
          </div>
        </WinWin>
        {p >= 2 && (
          <div className="os-dlg pop">
            <b>{p >= 3 ? "Nusxalash tugadi" : "1 240 ta element nusxalanmoqda"}</b>
            <small>Hujjatlar → USB (E:)</small>
            <Bar v={p >= 3 ? 100 : 72} cls={p >= 3 ? "" : "anim"} />
            <small>{p >= 3 ? "✓ 4,6 GB" : "Qoldi: 1 daqiqa · 38 MB/s"}</small>
          </div>
        )}
      </>
    ),
  },
  "w-check": {
    kind: "desk-w",
    phases: [
      { ms: 2200, cap: "Sozlamalar › Tizim › Haqida: protsessor, RAM va tizim turini tekshiramiz" },
      { ms: 2200, cap: "Win + R → tpm.msc: TPM 2.0 bormi?", cur: [50, 66], click: true },
      { ms: 2600, cap: "✅ Talablar bajarildi: 64-bit, 8 GB RAM, TPM 2.0, UEFI + Secure Boot" },
    ],
    view: (p) => (
      <WinWin title={p >= 1 ? "TPM boshqaruvi (tpm.msc)" : "Sozlamalar — Haqida"} w={70}>
        {p === 0 ? (
          <div className="os-kv">
            {[["Protsessor", "Intel Core i5-1135G7 @ 2.40GHz"], ["O'rnatilgan RAM", "8,00 GB"], ["Tizim turi", "64-bitli OT, x64 protsessor"], ["Disk", "SSD 256 GB"]].map(([k, v]) => (
              <div key={k}><span>{k}</span><b>{v}</b></div>
            ))}
          </div>
        ) : (
          <div className="os-kv">
            <div><span>Holat</span><b className="ok">TPM foydalanishga tayyor</b></div>
            <div><span>Spetsifikatsiya versiyasi</span><b className={p >= 2 ? "ok hl" : ""}>2.0</b></div>
            <div><span>Secure Boot</span><b className={p >= 2 ? "ok hl" : ""}>Yoqilgan</b></div>
          </div>
        )}
      </WinWin>
    ),
  },
  "w-download": {
    kind: "desk-w",
    phases: [
      { ms: 1800, cap: "Rasmiy sahifa: microsoft.com/software-download/windows11" },
      { ms: 1800, cap: "«Disk Image (ISO)» bo'limida versiyani tanlab «Download» bosiladi", cur: [62, 52], click: true },
      { ms: 1800, cap: "Mahsulot tili tanlanadi va tasdiqlanadi", cur: [62, 70], click: true },
      { ms: 3000, cap: "ISO yuklanmoqda — hajmi ≈ 6 GB, internet tezligiga qarab 10–60 daqiqa" },
    ],
    view: (p) => (
      <div className="os-browser">
        <div className="os-url">🔒 microsoft.com/software-download/windows11</div>
        <div className="os-page">
          <h5>Windows 11 disk tasvirini (ISO) yuklab olish</h5>
          <div className="os-sel">{p >= 1 ? "Windows 11 (multi-edition ISO for x64 devices)" : "Yuklab olishni tanlang ▾"}</div>
          <Btn pri on={p === 1}>Download</Btn>
          {p >= 2 && <div className="os-sel pop">{p >= 2 ? "Mahsulot tili: English International ▾" : ""}</div>}
          {p >= 2 && <Btn pri on={p === 2}>Tasdiqlash</Btn>}
          {p >= 3 && (
            <div className="os-dl pop">
              <span>💿 Win11_24H2_EnglishInternational_x64.iso</span>
              <Bar v={64} cls="anim" />
              <small>3,9 GB / 6,1 GB · 12 MB/s</small>
            </div>
          )}
        </div>
      </div>
    ),
  },
  "w-rufus": {
    kind: "desk-w",
    phases: [
      { ms: 1800, cap: "Qurilma: flesh-disk tanlanadi (8 GB+)", cur: [50, 26], click: true },
      { ms: 1800, cap: "«SELECT» — yuklab olingan ISO fayl ko'rsatiladi", cur: [78, 36], click: true },
      { ms: 1800, cap: "Bo'lim sxemasi: GPT · Maqsad tizim: UEFI (CSM emas)" },
      { ms: 1800, cap: "START → «Flesh-diskdagi hamma ma'lumot o'chadi» — OK", cur: [58, 88], click: true },
      { ms: 3200, cap: "Yozilmoqda… holat chizig'i yashil «READY» bo'lguncha kuting" },
    ],
    view: (p) => (
      <>
        <WinWin title="Rufus 4.5" w={58}>
          <div className="os-form">
            <label>Qurilma</label><div className={`os-sel${p === 0 ? " on" : ""}`}>{p >= 0 ? "USB (E:) [16 GB]" : ""} ▾</div>
            <label>Yuklash tanlovi</label><div className="row2"><div className={`os-sel${p === 1 ? " on" : ""}`}>{p >= 1 ? "Win11_24H2_x64.iso" : "Disk yoki ISO tasvir"} ▾</div><Btn on={p === 1}>SELECT</Btn></div>
            <label>Bo&apos;lim sxemasi · Maqsad tizim</label><div className="row2"><div className={`os-sel${p === 2 ? " on" : ""}`}>GPT ▾</div><div className={`os-sel${p === 2 ? " on" : ""}`}>UEFI (non CSM) ▾</div></div>
            <label>Fayl tizimi</label><div className="os-sel">NTFS ▾</div>
            <label>Holat</label>
            <div className="os-status"><Bar v={p >= 4 ? 100 : 0} cls={p === 4 ? "anim green" : "green"} /><span>{p >= 4 ? "READY" : "Tayyor"}</span></div>
            <div className="row2 end"><Btn pri on={p === 3}>START</Btn><Btn>CLOSE</Btn></div>
          </div>
        </WinWin>
        {p === 3 && <div className="os-dlg pop warn"><b>⚠️ OGOHLANTIRISH</b><small>USB (E:) dagi BARCHA MA&apos;LUMOTLAR O&apos;CHIRILADI. Davom etish uchun OK bosing.</small><div className="row2 end"><Btn pri on>OK</Btn><Btn>Bekor</Btn></div></div>}
      </>
    ),
  },
  "w-bios": {
    kind: "bios",
    phases: [
      { ms: 2200, cap: "Kompyuter yoqilayotganda F2 / Del bosildi — BIOS (UEFI) ochildi" },
      { ms: 2200, cap: "Security bo'limi: Secure Boot — Enabled, TPM — Enabled (Windows 11 uchun shart)" },
      { ms: 2400, cap: "Boot Mode — UEFI. Eski «Legacy/CSM» rejim tanlanmagan bo'lishi kerak" },
    ],
    view: (p) => (
      <div className="os-bios">
        <div className="os-bios-h">UEFI BIOS Utility — Advanced Mode</div>
        <div className="os-bios-tabs">{["Main", "Advanced", "Boot", "Security", "Exit"].map((t, i) => <span key={t} className={(p === 1 && i === 3) || (p !== 1 && i === (p === 2 ? 2 : 0)) ? "on" : ""}>{t}</span>)}</div>
        <div className="os-bios-b">
          {p === 0 && [["BIOS Version", "310"], ["Processor", "Intel Core i5-1135G7"], ["Total Memory", "8192 MB"], ["System Date", "[11/28/2026]"]].map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}
          {p === 1 && [["Secure Boot", "[Enabled]"], ["TPM Device", "[Enabled]"], ["Supervisor Password", "Not Installed"]].map(([k, v], i) => <div key={k} className={i < 2 ? "sel" : ""}><span>{k}</span><b>{v}</b></div>)}
          {p === 2 && [["Boot Mode", "[UEFI]"], ["Fast Boot", "[Disabled]"], ["CSM Support", "[Disabled]"]].map(([k, v], i) => <div key={k} className={i === 0 ? "sel" : ""}><span>{k}</span><b>{v}</b></div>)}
        </div>
        <div className="os-bios-f">→← Bo&apos;lim · ↑↓ Tanlash · Enter O&apos;zgartirish · F10 Saqlash va chiqish · Esc Chiqish</div>
      </div>
    ),
  },
  "w-bootorder": {
    kind: "bios",
    phases: [
      { ms: 2000, cap: "Boot bo'limi: hozir 1-o'rinda Windows Boot Manager (SSD)" },
      { ms: 2200, cap: "USB qurilma «+» / F6 bilan 1-o'ringa ko'tarildi" },
      { ms: 2400, cap: "F10 → «Save configuration and exit? — Yes». Kompyuter qayta yoqiladi" },
    ],
    view: (p) => (
      <div className="os-bios">
        <div className="os-bios-h">UEFI BIOS Utility — Boot</div>
        <div className="os-bios-tabs">{["Main", "Advanced", "Boot", "Security", "Exit"].map((t) => <span key={t} className={t === "Boot" ? "on" : ""}>{t}</span>)}</div>
        <div className="os-bios-b order">
          {(p >= 1 ? ["UEFI: SanDisk Cruzer 16GB", "Windows Boot Manager (SSD)", "Network Boot (IPv4)"] : ["Windows Boot Manager (SSD)", "UEFI: SanDisk Cruzer 16GB", "Network Boot (IPv4)"]).map((x, i) => (
            <div key={x} className={`mv${x.startsWith("UEFI: San") ? " sel" : ""}`}><span>Boot Option #{i + 1}</span><b>[{x}]</b></div>
          ))}
        </div>
        {p >= 2 && <div className="os-bios-dlg pop">Save configuration and exit?<div><b className="on">[Yes]</b> [No]</div></div>}
        <div className="os-bios-f">F5/F6 Tartibni o&apos;zgartirish · F10 Saqlash va chiqish</div>
      </div>
    ),
  },
  "w-bootmenu": {
    kind: "black",
    phases: [
      { ms: 2000, cap: "Yoqilish paytida F12 (yoki F8/Esc) — bir martalik Boot menyu" },
      { ms: 2200, cap: "↓ bilan «UEFI: SanDisk…» tanlanadi va Enter bosiladi" },
      { ms: 2400, cap: "«Press any key to boot from CD or DVD…» — darhol istalgan tugmani bosing!" },
    ],
    view: (p) =>
      p < 2 ? (
        <div className="os-bmenu">
          <b>Please select boot device:</b>
          {["Windows Boot Manager (SSD 256GB)", "UEFI: SanDisk Cruzer 16GB, Partition 1", "Enter Setup"].map((x, i) => (
            <div key={x} className={(p === 0 ? i === 0 : i === 1) ? "sel" : ""}>{x}</div>
          ))}
          <small>↑ and ↓ to move selection · ENTER to select boot device · ESC to boot using defaults</small>
        </div>
      ) : (
        <div className="os-term mono blinkline">Press any key to boot from CD or DVD.._</div>
      ),
  },
  "w-lang": {
    kind: "setup",
    phases: [
      { ms: 2200, cap: "Windows Setup: til va mintaqa sozlamalari" },
      { ms: 1800, cap: "Vaqt formati: O'zbek (Lotin) · Klaviatura: US + O'zbek", cur: [56, 52], click: true },
      { ms: 2200, cap: "«Keyingi» → «Hozir o'rnatish»", cur: [74, 78], click: true },
    ],
    view: (p) => (
      <Setup title="Windows Setup">
        <h5>Til va mintaqa sozlamalarini tanlang</h5>
        <div className="os-form two">
          <label>O&apos;rnatiladigan til</label><div className="os-sel">English (International) ▾</div>
          <label>Vaqt va valyuta formati</label><div className={`os-sel${p === 1 ? " on" : ""}`}>{p >= 1 ? "O'zbek (Lotin, O'zbekiston)" : "English (World)"} ▾</div>
          <label>Klaviatura</label><div className="os-sel">US ▾</div>
        </div>
        <div className="row2 end"><Btn pri on={p === 2}>Keyingi</Btn></div>
      </Setup>
    ),
  },
  "w-key": {
    kind: "setup",
    phases: [
      { ms: 2200, cap: "Mahsulot kaliti so'raladi (25 belgi)" },
      { ms: 2600, cap: "Kalit yo'q bo'lsa — «Mahsulot kalitim yo'q». Keyin Sozlamalardan faollashtiriladi", cur: [40, 74], click: true },
    ],
    view: (p) => (
      <Setup title="Windows Setup">
        <h5>Windows&apos;ni faollashtirish</h5>
        <small>Mahsulot kaliti qutida yoki elektron xatda bo&apos;ladi: XXXXX-XXXXX-XXXXX-XXXXX-XXXXX</small>
        <div className="os-sel wide">_____-_____-_____-_____-_____</div>
        <div className="row2 between"><span className={`os-link${p === 1 ? " on" : ""}`}>Mahsulot kalitim yo&apos;q</span><Btn pri>Keyingi</Btn></div>
      </Setup>
    ),
  },
  "w-edition": {
    kind: "setup",
    phases: [
      { ms: 2000, cap: "O'rnatiladigan versiya tanlanadi — litsenziyangizga mos bo'lsin" },
      { ms: 2000, cap: "Windows 11 Pro (yoki Home) belgilandi", cur: [40, 46], click: true },
      { ms: 2400, cap: "Litsenziya shartlariga rozilik belgisi → «Keyingi»", cur: [28, 80], click: true },
    ],
    view: (p) => (
      <Setup title="Windows Setup">
        <h5>Operatsion tizimni tanlang</h5>
        <div className="os-list">
          {["Windows 11 Home", "Windows 11 Pro", "Windows 11 Education", "Windows 11 Pro for Workstations"].map((x, i) => <div key={x} className={p >= 1 && i === 1 ? "sel" : ""}>{x}<small>x64</small></div>)}
        </div>
        {p >= 2 && <Chk on>Microsoft dasturiy ta&apos;minot litsenziya shartlarini qabul qilaman</Chk>}
      </Setup>
    ),
  },
  "w-type": {
    kind: "setup",
    phases: [
      { ms: 2200, cap: "Ikki tur: «Yangilash» — fayllar saqlanadi; «Maxsus» — toza o'rnatish" },
      { ms: 2400, cap: "Toza o'rnatish uchun «Maxsus: faqat Windows'ni o'rnatish» tanlandi", cur: [50, 64], click: true },
    ],
    view: (p) => (
      <Setup title="Windows Setup">
        <h5>Qaysi turdagi o&apos;rnatish kerak?</h5>
        <div className={`os-opt${p >= 1 ? " dim" : ""}`}><b>Yangilash: fayllar, sozlamalar va ilovalarni saqlash</b><small>Faqat Windows ishlab turganda ishlaydi.</small></div>
        <div className={`os-opt${p >= 1 ? " sel" : ""}`}><b>Maxsus: faqat Windows&apos;ni o&apos;rnatish (kengaytirilgan)</b><small>Fayllar ko&apos;chirilmaydi. Disk bo&apos;limlarini o&apos;zingiz boshqarasiz.</small></div>
      </Setup>
    ),
  },
  "w-disk": {
    kind: "setup",
    phases: [
      { ms: 2200, cap: "Disk 0 dagi eski bo'limlar ko'rinmoqda (Windows, Recovery, EFI)" },
      { ms: 1800, cap: "Har bir bo'lim tanlanib «O'chirish» bosiladi (faqat Disk 0!)", cur: [32, 82], click: true },
      { ms: 1800, cap: "Natijada bitta «Ajratilmagan joy» qoladi", cur: [40, 36], click: true },
      { ms: 2400, cap: "«Keyingi» — Windows kerakli bo'limlarni (EFI, MSR, C:) o'zi yaratadi", cur: [80, 82], click: true },
    ],
    view: (p) => (
      <Setup title="Windows Setup">
        <h5>Windows&apos;ni qayerga o&apos;rnatmoqchisiz?</h5>
        <div className="os-tbl">
          <div className="hd"><span>Nomi</span><span>Jami hajm</span><span>Bo&apos;sh</span><span>Turi</span></div>
          {p < 2
            ? [["Drive 0 Partition 1: System", "100 MB", "70 MB", "System"], ["Drive 0 Partition 2", "16 MB", "16 MB", "MSR"], ["Drive 0 Partition 3: Windows", "237 GB", "120 GB", "Primary"], ["Drive 0 Partition 4", "750 MB", "100 MB", "Recovery"]].map((r, i) => (
                <div key={r[0]} className={`${p === 1 && i === 2 ? "sel del" : ""}`}>{r.map((c) => <span key={c}>💽 {c}</span>)}</div>
              ))
            : <div className={p >= 2 ? "sel pop" : ""}><span>💽 Drive 0 Unallocated Space</span><span>238,5 GB</span><span>238,5 GB</span><span></span></div>}
        </div>
        <div className="row2 between"><span className="os-tools"><i>🔄 Yangilash</i><i className={p === 1 ? "on" : ""}>✕ O&apos;chirish</i><i>✱ Formatlash</i><i>＋ Yangi</i></span><Btn pri on={p === 3}>Keyingi</Btn></div>
      </Setup>
    ),
  },
  "w-installing": {
    kind: "setup",
    phases: [
      { ms: 2000, cap: "Windows fayllari nusxalanmoqda" },
      { ms: 2200, cap: "Fayllar o'rnatishga tayyorlanmoqda — eng uzun bosqich" },
      { ms: 2200, cap: "Xususiyatlar va yangilanishlar o'rnatilmoqda" },
      { ms: 2400, cap: "Yakunlanmoqda… 10 soniyadan keyin kompyuter o'zi qayta yoqiladi" },
    ],
    view: (p) => (
      <Setup title="Windows Setup">
        <h5>Windows o&apos;rnatilmoqda</h5>
        <small>Holat</small>
        <div className="os-steps">
          {["Windows fayllarini nusxalash", "O'rnatish uchun fayllarni tayyorlash", "Xususiyatlarni o'rnatish", "Yangilanishlarni o'rnatish", "Yakunlash"].map((x, i) => {
            const st = i < p + (p >= 2 ? 1 : 0) ? "ok" : i === p + (p >= 2 ? 1 : 0) ? "cur" : "";
            return <div key={x} className={st}><b>{st === "ok" ? "✓" : st === "cur" ? "…" : ""}</b>{x}{st === "cur" && <em>{[24, 47, 71, 93][p]}%</em>}</div>;
          })}
        </div>
        <Bar v={[22, 48, 74, 96][p]} cls="anim" />
      </Setup>
    ),
  },
  "w-restart": {
    kind: "black",
    phases: [
      { ms: 2000, cap: "Kompyuter qayta yoqilmoqda — AYNAN SHU PAYT flesh-diskni chiqaring" },
      { ms: 2400, cap: "Windows endi SSD dan yuklanadi: «Getting ready» / «Qurilmalar tayyorlanmoqda»" },
      { ms: 2200, cap: "Bir necha marta qayta yoqilishi normal holat — tugmalarni bosmang" },
    ],
    view: (p) => (
      <div className="os-boot">
        <div className="os-spin" />
        <span>{["Qayta ishga tushirilmoqda", "Tayyorlanmoqda… 34%", "Qurilmalar tayyorlanmoqda 89%"][p]}</span>
        {p === 0 && <div className="os-usb pop">💾 ⇠ USB ni chiqaring</div>}
      </div>
    ),
  },
  "w-region": {
    kind: "setup",
    phases: [
      { ms: 2000, cap: "OOBE — dastlabki sozlash: «Bu to'g'ri mamlakat/mintaqami?»" },
      { ms: 1800, cap: "Uzbekistan tanlanadi → «Ha»", cur: [44, 56], click: true },
      { ms: 2400, cap: "Klaviatura: US, ikkinchi tartib sifatida O'zbek (Lotin) qo'shiladi", cur: [44, 46], click: true },
    ],
    view: (p) => (
      <Setup title="Sozlash">
        <h5>{p < 2 ? "Bu to'g'ri mamlakat yoki mintaqami?" : "Bu to'g'ri klaviatura tartibimi?"}</h5>
        <div className="os-list scroll">
          {(p < 2 ? ["United States", "Ukraine", "Uzbekistan", "Vanuatu"] : ["US", "Uzbek Latin", "Russian", "Turkish Q"]).map((x, i) => (
            <div key={x} className={(p >= 1 && p < 2 && i === 2) || (p >= 2 && i <= 1) ? "sel" : ""}>{x}</div>
          ))}
        </div>
        <div className="row2 end"><Btn pri on={p === 1}>Ha</Btn></div>
      </Setup>
    ),
  },
  "w-account": {
    kind: "setup",
    phases: [
      { ms: 2000, cap: "Kompyuterga nom beriladi: masalan, ALI-PC (bo'sh joysiz, 15 belgigacha)" },
      { ms: 2400, cap: "Internetsiz lokal hisob: Shift + F10 → OOBE\\BYPASSNRO → kompyuter qayta yoqiladi" },
      { ms: 2000, cap: "«Menda internet yo'q» → foydalanuvchi nomi va parol yaratiladi" },
      { ms: 2200, cap: "PIN-kod o'rnatiladi va maxfiylik sozlamalari (joylashuv, diagnostika) tanlanadi" },
    ],
    view: (p) =>
      p === 1 ? (
        <div className="os-cmd pop">
          <div className="os-wt"><span>Administrator: C:\Windows\system32\cmd.exe</span></div>
          <div className="mono">C:\Windows\system32&gt; <span className="typing">OOBE\BYPASSNRO</span></div>
        </div>
      ) : (
        <Setup title="Sozlash">
          <h5>{["Qurilmangizga nom bering", "", "Bu qurilmadan kim foydalanadi?", "PIN yarating"][p]}</h5>
          <div className="os-sel wide on"><span className="typing">{["ALI-PC", "", "Ali", "••••"][p]}</span></div>
          <small>{["Nom qurilmani tarmoqda tanib olish uchun kerak.", "", "Lokal hisob — internetsiz ishlaydigan hisob.", "PIN faqat shu kompyuterda ishlaydi — paroldan qulayroq."][p]}</small>
          <div className="row2 end"><Btn pri on>Keyingi</Btn></div>
        </Setup>
      ),
  },
  "w-desktop": {
    kind: "desk-w",
    phases: [
      { ms: 2400, cap: "🎉 Windows 11 ish stoli — o'rnatish yakunlandi!" },
      { ms: 2200, cap: "Start menyusi: ilovalar, sozlamalar, qidiruv", cur: [42, 93], click: true },
      { ms: 2600, cap: "Sozlamalar › Windows Update: «Yangilanishlarni tekshirish» — barchasini o'rnating", cur: [66, 40], click: true },
    ],
    view: (p) => (
      <>
        <div className="os-icons"><span>🗑️<small>Savat</small></span><span>💻<small>Bu kompyuter</small></span></div>
        {p === 1 && (
          <div className="os-start pop">
            <div className="os-search">🔍 Qidirish uchun yozing</div>
            <b>Mahkamlanganlar</b>
            <div className="os-apps">{["🌐 Edge", "📁 Fayllar", "⚙️ Sozlamalar", "🏪 Do'kon", "📝 Bloknot", "🧮 Kalkulyator", "🖼️ Rasmlar", "📷 Kamera"].map((a) => <span key={a}>{a.split(" ")[0]}<small>{a.split(" ").slice(1).join(" ")}</small></span>)}</div>
          </div>
        )}
        {p === 2 && (
          <WinWin title="Sozlamalar — Windows Update" w={62}>
            <div className="os-upd"><span className="spin">🔄</span><div><b>Yangilanishlar yuklanmoqda</b><Bar v={58} cls="anim" /><small>2026-11 Cumulative Update · Drayverlar (Intel, Realtek)</small></div></div>
          </WinWin>
        )}
      </>
    ),
  },
  "w-drivers": {
    kind: "desk-w",
    phases: [
      { ms: 2200, cap: "Win + X → Qurilmalar dispetcheri: sariq ⚠ belgi — drayver yo'q" },
      { ms: 2200, cap: "Ishlab chiqaruvchi saytidan drayver o'rnatildi — sariq belgilar yo'qoldi" },
      { ms: 2400, cap: "Kerakli dasturlar: brauzer, 7-Zip, Office, PDF o'quvchi. Defender yoqilgan bo'lsin" },
    ],
    view: (p) => (
      <WinWin title={p < 2 ? "Qurilmalar dispetcheri" : "Dasturlar o'rnatilmoqda"} w={64}>
        {p < 2 ? (
          <div className="os-tree">
            {[["🔊", "Audio qurilmalar"], ["🖥️", "Videoadapterlar"], ["🌐", "Tarmoq adapterlari"], ["❓", "Boshqa qurilmalar"]].map(([i, n], k) => (
              <div key={n} className={k >= 1 && p === 0 ? "warn" : "ok"}>{i} {n} {k >= 1 && p === 0 ? <em>⚠ Drayver topilmadi</em> : k >= 1 ? <em className="g">✓ Ishlayapti</em> : null}</div>
            ))}
          </div>
        ) : (
          <div className="os-tree">
            {["🌐 Brauzer", "🗜️ 7-Zip", "📘 Office", "📕 PDF o'quvchi", "🛡️ Windows Defender — yoqilgan"].map((x, i) => <div key={x} className="ok pop" style={{ animationDelay: `${i * 0.25}s` }}>{x} <em className="g">✓</em></div>)}
          </div>
        )}
      </WinWin>
    ),
  },

  /* ═════════════ UBUNTU ═════════════ */
  "u-shrink": {
    kind: "desk-w",
    phases: [
      { ms: 2000, cap: "Windows'da: Win + X → Diskni boshqarish (Disk Management)" },
      { ms: 2000, cap: "C: ustida o'ng tugma → «Hajmni qisqartirish»", cur: [40, 42], click: true },
      { ms: 2000, cap: "Qisqartirish hajmi: 51 200 MB (≈ 50 GB) → «Qisqartirish»", cur: [60, 70], click: true },
      { ms: 2400, cap: "✅ 50 GB «Ajratilmagan» joy paydo bo'ldi — Ubuntu shu yerga o'rnatiladi" },
    ],
    view: (p) => (
      <>
        <WinWin title="Diskni boshqarish" w={78}>
          <div className="os-dm">
            <span className="lbl">Disk 0<small>238 GB</small></span>
            <div className="bar">
              <i className="efi">EFI</i>
              <i className={`c${p === 1 ? " sel" : ""}`} style={{ flex: p >= 3 ? 3.7 : 4.5 }}>(C:) NTFS<small>{p >= 3 ? "187 GB" : "237 GB"}</small></i>
              {p >= 3 && <i className="un pop">Ajratilmagan<small>50 GB</small></i>}
              <i className="rec">Rec</i>
            </div>
          </div>
        </WinWin>
        {p === 2 && <div className="os-dlg pop"><b>C: hajmini qisqartirish</b><small>Qisqartirish mumkin bo&apos;lgan joy: 118 340 MB</small><div className="os-sel on">51200</div><div className="row2 end"><Btn pri on>Qisqartirish</Btn></div></div>}
      </>
    ),
  },
  "u-faststart": {
    kind: "desk-w",
    phases: [
      { ms: 2000, cap: "Boshqaruv paneli › Quvvat › «Quvvat tugmalari nima qiladi»" },
      { ms: 2200, cap: "«Tezkor ishga tushirishni yoqish» belgisi olib tashlanadi — aks holda Ubuntu Windows diskini faqat o'qiy oladi", cur: [32, 62], click: true },
      { ms: 2400, cap: "BitLocker yoqilgan bo'lsa: tiklash kalitini saqlab, shifrlashni o'chiring" },
    ],
    view: (p) => (
      <WinWin title={p < 2 ? "Tizim sozlamalari — Quvvat" : "BitLocker diskni shifrlash"} w={70}>
        {p < 2 ? (
          <div className="os-form">
            <b>O&apos;chirish sozlamalari</b>
            <Chk on={p === 0}>Tezkor ishga tushirishni yoqish (tavsiya etiladi)</Chk>
            <Chk on>Uyqu rejimi</Chk>
            <Chk>Kutish rejimi (Hibernate)</Chk>
            <div className="row2 end"><Btn pri on={p === 1}>O&apos;zgarishlarni saqlash</Btn></div>
          </div>
        ) : (
          <div className="os-kv">
            <div><span>C: (Windows)</span><b className="hl">BitLocker o&apos;chirilmoqda… 64%</b></div>
            <div><span>Tiklash kaliti</span><b className="ok">Hisobga saqlandi ✓</b></div>
          </div>
        )}
      </WinWin>
    ),
  },
  "u-download": {
    kind: "desk-w",
    phases: [
      { ms: 2000, cap: "ubuntu.com/download/desktop — LTS versiya (5 yil yangilanadi)" },
      { ms: 2000, cap: "«Download» bosildi", cur: [40, 60], click: true },
      { ms: 3000, cap: "ISO yuklanmoqda — ≈ 6 GB" },
    ],
    view: (p) => (
      <div className="os-browser">
        <div className="os-url">🔒 ubuntu.com/download/desktop</div>
        <div className="os-page orange">
          <h5>Ubuntu Desktop 24.04 LTS</h5>
          <small>Uzoq muddatli qo&apos;llab-quvvatlash: 5 yil bepul xavfsizlik yangilanishlari</small>
          <Btn pri on={p === 1}>Download 24.04 LTS · 5.8 GB</Btn>
          {p >= 2 && <div className="os-dl pop"><span>💿 ubuntu-24.04-desktop-amd64.iso</span><Bar v={57} cls="anim" /><small>3,3 GB / 5,8 GB</small></div>}
        </div>
      </div>
    ),
  },
  "u-etcher": {
    kind: "desk-w",
    phases: [
      { ms: 1800, cap: "balenaEtcher: 1) «Flash from file» → ISO tanlanadi", cur: [27, 62], click: true },
      { ms: 1800, cap: "2) «Select target» → flesh-disk tanlanadi", cur: [50, 62], click: true },
      { ms: 1800, cap: "3) «Flash!» — ruxsat so'ralsa parol/Ha", cur: [73, 62], click: true },
      { ms: 3000, cap: "Yozish va tekshirish (Validating)… tugaguncha flesh-diskni chiqarmang" },
    ],
    view: (p) => (
      <WinWin title="balenaEtcher" w={70}>
        <div className="os-etch">
          {[["💿", p >= 0 ? "ubuntu-24.04.iso" : "Flash from file"], ["💾", p >= 1 ? "SanDisk 16 GB" : "Select target"], ["⚡", p >= 3 ? "Flashing… 63%" : "Flash!"]].map(([i, t], k) => (
            <div key={k} className={`${k <= p ? "done" : ""}${k === p ? " cur" : ""}`}><span>{i}</span><b>{t}</b></div>
          ))}
        </div>
        {p >= 3 && <Bar v={63} cls="anim green" />}
      </WinWin>
    ),
  },
  "u-bios": {
    kind: "bios",
    phases: [
      { ms: 2200, cap: "BIOS: Boot Mode — UEFI. Ubuntu Secure Boot bilan ham ishlaydi" },
      { ms: 2400, cap: "SATA rejimi — AHCI (RAID/Intel RST bo'lsa, Ubuntu diskni ko'rmasligi mumkin)" },
    ],
    view: (p) => (
      <div className="os-bios">
        <div className="os-bios-h">UEFI BIOS Utility — Advanced</div>
        <div className="os-bios-tabs">{["Main", "Advanced", "Boot", "Security", "Exit"].map((t, i) => <span key={t} className={i === (p === 0 ? 2 : 1) ? "on" : ""}>{t}</span>)}</div>
        <div className="os-bios-b">
          {(p === 0 ? [["Boot Mode", "[UEFI]"], ["Secure Boot", "[Enabled]"], ["Fast Boot", "[Disabled]"]] : [["SATA Mode", "[AHCI]"], ["Intel VT-x", "[Enabled]"], ["USB Legacy", "[Enabled]"]]).map(([k, v], i) => <div key={k} className={i === 0 ? "sel" : ""}><span>{k}</span><b>{v}</b></div>)}
        </div>
        <div className="os-bios-f">F10 Saqlash va chiqish · Esc Chiqish</div>
      </div>
    ),
  },
  "u-grub": {
    kind: "grub",
    phases: [
      { ms: 2200, cap: "GRUB menyusi: USB dan yuklandi" },
      { ms: 2400, cap: "«Try or Install Ubuntu» tanlangan — Enter. Muammo bo'lsa «safe graphics»" },
      { ms: 2400, cap: "Tizim USB dan ishga tushmoqda (30–90 soniya)" },
    ],
    view: (p) =>
      p < 2 ? (
        <div className="os-grub">
          <b>GNU GRUB version 2.12</b>
          <div className="box">
            {["Try or Install Ubuntu", "Ubuntu (safe graphics)", "Test memory", "UEFI Firmware Settings"].map((x, i) => <div key={x} className={i === 0 ? "sel" : ""}>{x}</div>)}
          </div>
          <small>↑ va ↓ — tanlash · Enter — yuklash · «e» — buyruqni tahrirlash</small>
        </div>
      ) : (
        <div className="os-boot u"><div className="os-ulogo">ubuntu</div><div className="os-dots"><i /><i /><i /><i /><i /></div></div>
      ),
  },
  "u-lang": {
    kind: "ubuntu",
    phases: [
      { ms: 2000, cap: "Ubuntu o'rnatuvchisi ochildi: tilni tanlang" },
      { ms: 2200, cap: "Tilni tanlab «Keyingi» — interfeys shu tilda bo'ladi", cur: [50, 46], click: true },
      { ms: 2200, cap: "Maxsus imkoniyatlar (katta matn, ekran o'quvchi) — kerak bo'lsa yoqiladi" },
    ],
    view: (p) => (
      <UInst title={p < 2 ? "Ubuntu'ga xush kelibsiz" : "Maxsus imkoniyatlar"} step="1 / 10">
        {p < 2 ? (
          <div className="os-list scroll">{["English", "Русский", "O'zbek", "Türkçe"].map((x, i) => <div key={x} className={(p >= 1 ? i === 2 : i === 0) ? "sel" : ""}>{x}</div>)}</div>
        ) : (
          <div className="os-list">{["👁️ Ko'rish", "👂 Eshitish", "⌨️ Yozish", "🖱️ Ko'rsatish va bosish"].map((x) => <div key={x}>{x} ›</div>)}</div>
        )}
      </UInst>
    ),
  },
  "u-keyboard": {
    kind: "ubuntu",
    phases: [
      { ms: 2200, cap: "Klaviatura tartibi: English (US) — sinov maydonida yozib tekshiring" },
      { ms: 2400, cap: "Wi-Fi tarmog'iga ulanish — o'rnatish paytida yangilanishlar yuklanadi", cur: [50, 46], click: true },
    ],
    view: (p) => (
      <UInst title={p === 0 ? "Klaviatura tartibi" : "Internetga ulanish"} step={p === 0 ? "2 / 10" : "3 / 10"}>
        {p === 0 ? (
          <>
            <div className="os-list">{["English (US)", "English (UK)", "Uzbek"].map((x, i) => <div key={x} className={i === 0 ? "sel" : ""}>{x}</div>)}</div>
            <div className="os-sel wide"><span className="typing">Salom dunyo 123</span></div>
          </>
        ) : (
          <>
            <Rad on>Wi-Fi tarmog&apos;iga ulanish</Rad>
            <div className="os-list">{["📶 TATU_Student", "📶 Home_5G 🔒", "📶 Cafe"].map((x, i) => <div key={x} className={i === 1 ? "sel" : ""}>{x}</div>)}</div>
            <Rad>Hozircha internetga ulanmaslik</Rad>
          </>
        )}
      </UInst>
    ),
  },
  "u-type": {
    kind: "ubuntu",
    phases: [
      { ms: 2000, cap: "«Ubuntu'ni o'rnatish» tanlandi («Sinab ko'rish» — o'rnatmasdan ishlatish)", cur: [40, 44], click: true },
      { ms: 2000, cap: "Interaktiv o'rnatish — har bir qadamni o'zingiz tanlaysiz" },
      { ms: 2200, cap: "Ilovalar: Standart (brauzer va asosiy vositalar) yoki Kengaytirilgan (Office ham)" },
      { ms: 2400, cap: "☑ Uchinchi tomon dasturlari (Wi-Fi, videokarta drayverlari, media kodeklar)", cur: [30, 70], click: true },
    ],
    view: (p) => (
      <UInst title={["Ubuntu'ni nima qilmoqchisiz?", "O'rnatish turi", "Ilovalar", "Kompyuterni optimallashtirish"][p]} step={`${4 + Math.min(p, 2)} / 10`}>
        {p === 0 && <><Rad on>Ubuntu&apos;ni o&apos;rnatish</Rad><Rad>Ubuntu&apos;ni sinab ko&apos;rish</Rad></>}
        {p === 1 && <><Rad on hint="Har bir qadamni o'zingiz tanlaysiz">Interaktiv o&apos;rnatish</Rad><Rad hint="Tayyor sozlama fayli bilan">Avtomatlashtirilgan</Rad></>}
        {p === 2 && <><Rad on hint="Brauzer va asosiy vositalar">Standart tanlov</Rad><Rad hint="Office, o'yinlar va boshqalar">Kengaytirilgan tanlov</Rad></>}
        {p === 3 && <><Chk on>Grafika va Wi-Fi uchun uchinchi tomon dasturlarini o&apos;rnatish</Chk><Chk on>Qo&apos;shimcha media formatlarini yuklab olish</Chk></>}
      </UInst>
    ),
  },
  "u-disk": {
    kind: "ubuntu",
    phases: [
      { ms: 2200, cap: "Disk sozlamasi: uchta yo'l bor" },
      { ms: 2200, cap: "«Windows Boot Manager bilan yonma-yon o'rnatish» — ikkala tizim qoladi", cur: [40, 38], click: true },
      { ms: 2600, cap: "Chiziqni sudrab Ubuntu'ga joy ajratiladi (kamida 25 GB, tavsiya 50 GB+)", cur: [58, 76] },
    ],
    view: (p) => (
      <UInst title="Disk sozlamasi" step="7 / 10">
        <Rad on={p >= 1}>Windows Boot Manager bilan yonma-yon o&apos;rnatish</Rad>
        <Rad on={p === 0} hint="⚠ Diskdagi barcha ma'lumot va Windows o'chadi">Diskni tozalash va Ubuntu&apos;ni o&apos;rnatish</Rad>
        <Rad hint="Bo'limlarni o'zingiz yaratasiz">Qo&apos;lda bo&apos;laklash</Rad>
        {p >= 2 && (
          <div className="os-split pop">
            <i className="w">Windows (C:)<small>187 GB</small></i>
            <span className="h" />
            <i className="u">Ubuntu<small>50 GB</small></i>
          </div>
        )}
      </UInst>
    ),
  },
  "u-manual": {
    kind: "ubuntu",
    phases: [
      { ms: 2200, cap: "Qo'lda bo'laklash: ajratilmagan joydan bo'limlar yaratiladi" },
      { ms: 2200, cap: "EFI (512 MB, FAT32) — Windows bilan bitta EFI bo'lsa yangisi shart emas" },
      { ms: 2200, cap: "/ (root) — ext4, qolgan joyning hammasi" },
      { ms: 2400, cap: "swap — ixtiyoriy: Ubuntu 24.04 swap faylni o'zi yaratadi" },
    ],
    view: (p) => (
      <UInst title="Qo'lda bo'laklash" step="7 / 10">
        <div className="os-tbl">
          <div className="hd"><span>Qurilma</span><span>Turi</span><span>Ulanish</span><span>Hajm</span></div>
          <div><span>/dev/nvme0n1p1</span><span>fat32</span><span>/boot/efi</span><span>100 MB</span></div>
          <div><span>/dev/nvme0n1p3</span><span>ntfs</span><span>Windows</span><span>187 GB</span></div>
          {p >= 1 && <div className="pop sel"><span>/dev/nvme0n1p5</span><span>fat32</span><span>/boot/efi</span><span>512 MB</span></div>}
          {p >= 2 && <div className="pop sel"><span>/dev/nvme0n1p6</span><span>ext4</span><span>/</span><span>45 GB</span></div>}
          {p >= 3 && <div className="pop"><span>/dev/nvme0n1p7</span><span>swap</span><span>—</span><span>4 GB</span></div>}
        </div>
      </UInst>
    ),
  },
  "u-user": {
    kind: "ubuntu",
    phases: [
      { ms: 2200, cap: "Ismingiz va kompyuter nomi" },
      { ms: 2200, cap: "Foydalanuvchi nomi (kichik harflar) va kuchli parol — sudo uchun kerak" },
      { ms: 2400, cap: "Vaqt mintaqasi: xaritadan Toshkent tanlanadi", cur: [70, 46], click: true },
    ],
    view: (p) => (
      <UInst title={p < 2 ? "Hisobingizni yarating" : "Vaqt mintaqasini tanlang"} step={p < 2 ? "8 / 10" : "9 / 10"}>
        {p < 2 ? (
          <div className="os-form two">
            <label>Ismingiz</label><div className={`os-sel${p === 0 ? " on" : ""}`}><span className="typing">Ali Valiyev</span></div>
            <label>Kompyuter nomi</label><div className="os-sel">ali-laptop</div>
            <label>Foydalanuvchi nomi</label><div className={`os-sel${p === 1 ? " on" : ""}`}>ali</div>
            <label>Parol</label><div className={`os-sel${p === 1 ? " on" : ""}`}>••••••••••  <em className="g">Kuchli parol</em></div>
            <label />
            <Chk on>Kirish uchun parol so&apos;ralsin</Chk>
          </div>
        ) : (
          <div className="os-map"><i className="pin pop" style={{ left: "68%", top: "38%" }}>📍<small>Tashkent</small></i><div className="os-sel">Joylashuv: Tashkent · Vaqt mintaqasi: Asia/Tashkent (UTC+5)</div></div>
        )}
      </UInst>
    ),
  },
  "u-installing": {
    kind: "ubuntu",
    phases: [
      { ms: 2000, cap: "Ko'rib chiqish: tanlovlar ro'yxati → «O'rnatish»", cur: [84, 92], click: true },
      { ms: 2400, cap: "Fayllar nusxalanmoqda… ekranda Ubuntu imkoniyatlari slaydlari" },
      { ms: 2400, cap: "Yuklovchi (GRUB) o'rnatilmoqda — Windows ham menyuga qo'shiladi" },
    ],
    view: (p) =>
      p === 0 ? (
        <UInst title="Ko'rib chiqing va o'rnating" step="10 / 10">
          <div className="os-kv">
            {[["Disk sozlamasi", "Windows bilan yonma-yon"], ["Ilovalar", "Standart"], ["Uchinchi tomon dasturlari", "Ha"], ["Mintaqa", "Asia/Tashkent"], ["Foydalanuvchi", "ali"]].map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}
          </div>
        </UInst>
      ) : (
        <div className="os-uslide">
          <b>{p === 1 ? "🧰 Ubuntu'da kerakli hamma narsa bor" : "🔒 Xavfsiz va bepul"}</b>
          <small>{p === 1 ? "Firefox, LibreOffice, rasm va musiqa ilovalari tayyor." : "Yangilanishlar 5 yil davomida bepul keladi."}</small>
          <div className="os-prog"><small>{p === 1 ? "Fayllar nusxalanmoqda…" : "Yuklovchi o'rnatilmoqda…"}</small><Bar v={p === 1 ? 46 : 88} cls="anim orange" /></div>
        </div>
      ),
  },
  "u-restart": {
    kind: "black",
    phases: [
      { ms: 2200, cap: "«O'rnatish tugadi» → «Hozir qayta yuklash»" },
      { ms: 2400, cap: "«Please remove the installation medium, then press ENTER» — USB ni chiqarib, Enter" },
      { ms: 2400, cap: "GRUB menyusi: Ubuntu yoki Windows Boot Manager — ↑↓ bilan tanlaysiz" },
    ],
    view: (p) =>
      p === 0 ? (
        <div className="os-boot u"><b>✅ O&apos;rnatish tugadi</b><Btn pri on>Hozir qayta yuklash</Btn></div>
      ) : p === 1 ? (
        <div className="os-term mono">Please remove the installation medium, then press ENTER: <span className="blink">_</span><div className="os-usb pop">💾 ⇠</div></div>
      ) : (
        <div className="os-grub">
          <b>GNU GRUB version 2.12</b>
          <div className="box">{["Ubuntu", "Advanced options for Ubuntu", "Windows Boot Manager (on /dev/nvme0n1p1)", "UEFI Firmware Settings"].map((x, i) => <div key={x} className={i === 0 ? "sel" : ""}>{x}</div>)}</div>
          <small>5 soniyadan keyin Ubuntu avtomatik yuklanadi</small>
        </div>
      ),
  },
  "u-desktop": {
    kind: "desk-u",
    phases: [
      { ms: 2200, cap: "Kirish ekrani: foydalanuvchi tanlanib parol kiritiladi", cur: [50, 52], click: true },
      { ms: 2400, cap: "🎉 Ubuntu ish stoli: chapda Dock, yuqorida panel, «Ilovalarni ko'rsatish» pastda" },
      { ms: 3000, cap: "Ctrl + Alt + T → terminal: sudo apt update && sudo apt upgrade -y" },
      { ms: 2400, cap: "«Dasturlar va yangilanishlar › Qo'shimcha drayverlar» — videokarta drayveri" },
    ],
    view: (p) =>
      p === 0 ? (
        <div className="os-login"><div className="clock">11:56<small>Shanba, 28-noyabr</small></div><div className="av">A</div><b>Ali Valiyev</b><div className="os-sel on">••••••••</div></div>
      ) : (
        <>
          {p === 2 && (
            <div className="os-uterm pop">
              <div className="os-wt"><span>ali@ali-laptop: ~</span><span className="os-wc">✕</span></div>
              <div className="mono">
                <div>ali@ali-laptop:~$ <span className="typing">sudo apt update &amp;&amp; sudo apt upgrade -y</span></div>
                <div className="lag">[sudo] password for ali: </div>
                <div className="lag2">Hit:1 http://uz.archive.ubuntu.com noble InRelease</div>
                <div className="lag3">Reading package lists... Done</div>
                <div className="lag4 g">142 packages can be upgraded.</div>
              </div>
            </div>
          )}
          {p === 3 && (
            <div className="os-ui small pop">
              <div className="os-uit"><span>Dasturlar va yangilanishlar — Qo&apos;shimcha drayverlar</span></div>
              <div className="os-uib">
                <Rad on>NVIDIA driver metapackage — nvidia-driver-550 (tavsiya etilgan)</Rad>
                <Rad>X.Org X server — Nouveau (ochiq)</Rad>
                <div className="row2 end"><Btn pri on>O&apos;zgarishlarni qo&apos;llash</Btn></div>
              </div>
            </div>
          )}
        </>
      ),
  },
};
// Boot menyu Windows bilan bir xil
SCREENS["u-bootmenu"] = {
  ...SCREENS["w-bootmenu"],
  phases: [
    { ms: 2000, cap: "Yoqilishda F12 (F8/Esc) — Boot menyu" },
    { ms: 2400, cap: "«UEFI: SanDisk…» tanlanib Enter — Ubuntu USB dan yuklanadi" },
  ],
  view: (p) => SCREENS["w-bootmenu"].view(Math.min(p, 1)),
};
SCREENS["u-backup"] = SCREENS["w-backup"];

/* ───────── dvigatel ───────── */
export default function OsSim({ screen, def }: { screen?: string; def?: Scr }) {
  const s = def ?? (screen ? SCREENS[screen] : undefined);
  const box = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  const [nonce, setNonce] = useState(0);
  const [cur, setCur] = useState<{ x: number; y: number; show: boolean; click: number }>({ x: 70, y: 80, show: false, click: 0 });

  useEffect(() => {
    if (!s) return;
    let alive = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setP(0);
    setCur({ x: 70, y: 80, show: false, click: 0 });
    const timers: ReturnType<typeof setTimeout>[] = [];
    let t = 0;
    s.phases.forEach((ph, i) => {
      timers.push(
        setTimeout(() => {
          if (!alive) return;
          setP(i);
          if (ph.cur && !reduce) {
            setCur((c) => ({ ...c, x: ph.cur![0], y: ph.cur![1], show: true }));
            if (ph.click) timers.push(setTimeout(() => alive && setCur((c) => ({ ...c, click: c.click + 1 })), 750));
          }
        }, reduce ? 0 : t),
      );
      t += ph.ms;
    });
    return () => {
      alive = false;
      timers.forEach(clearTimeout);
    };
  }, [s, nonce]);

  if (!s) return null;
  const last = s.phases.length - 1;
  return (
    <div className="os-sim" ref={box}>
      <div className={`os-monitor k-${s.kind}`}>
        <div className="os-screen">
          {s.kind === "desk-w" && <div className="os-wall" />}
          {s.kind === "desk-u" && <div className="os-uwall"><div className="os-topbar"><span>Faoliyatlar</span><b>Shan 28-noy 11:56</b><span>📶 🔊 🔋</span></div><div className="os-dock">{["🌐", "📁", "📝", "🏪", "⚙️", "▦"].map((x) => <span key={x}>{x}</span>)}</div></div>}
          {s.kind === "setup" && <div className="os-setupbg" />}
          {s.kind === "desk-m" && (
            <div className="os-mwall">
              <div className="os-mbar"><b></b><span>Finder</span><span>Fayl</span><span>Tahrir</span><span>Ko&apos;rinish</span><span>O&apos;tish</span><em>🔋 📶 Shan 13:09</em></div>
              <div className="os-mdock">{["😀", "🧭", "✉️", "📁", "🖼️", "⚙️", "🗑️"].map((x) => <span key={x}>{x}</span>)}</div>
            </div>
          )}
          {s.kind === "ubuntu" && <div className="os-uwall dimmed"><div className="os-topbar"><span>Faoliyatlar</span><b>Ubuntu o&apos;rnatuvchisi</b><span>📶 🔊</span></div></div>}
          <div className="os-content" key={`${nonce}-${p}`}>{s.view(p)}</div>
          {s.kind === "desk-w" && (
            <div className="os-taskbar">
              <span className="os-startbtn" />
              <span>🔍</span><span>📁</span><span>🌐</span><span>🏪</span>
              <em>📶 🔊 11:56</em>
            </div>
          )}
          {cur.show && (
            <div className="os-cursor" style={{ left: `${cur.x}%`, top: `${cur.y}%` }} aria-hidden>
              <svg width="18" height="22" viewBox="0 0 22 26"><path d="M2 2l17 11-7.5 1.6L15 23l-3.4 1.4-3.6-8.2L2 21z" fill="#0b1220" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
              {cur.click > 0 && <span key={cur.click} className="od-click" />}
            </div>
          )}
        </div>
        <div className="os-stand" />
      </div>
      <div className="os-caps">
        {s.phases.map((ph, i) => (
          <button key={i} type="button" className={`os-cap${i === p ? " on" : ""}${i < p ? " done" : ""}`} onClick={() => setP(i)}>
            <b>{i < p ? "✓" : i + 1}</b>
            <span>{ph.cap}</span>
          </button>
        ))}
        <button type="button" className="od-replay" onClick={() => setNonce((n) => n + 1)}>{p >= last ? "⟲ Qayta ko'rsatish" : "⟲ Boshidan"}</button>
      </div>
    </div>
  );
}
