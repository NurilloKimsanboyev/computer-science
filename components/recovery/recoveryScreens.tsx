"use client";
import type { ReactNode } from "react";
import { Bar, Btn, Chk, WinWin, type Scr } from "@/components/install/OsSim";

/** Terminal oynasi: qatorlar fazaga qarab birin-ketin chiqadi (oxirgi buyruq "yoziladi") */
function Term({ title, theme = "win", rows, upto }: { title: string; theme?: "win" | "ubuntu" | "mac"; rows: { t: string; c?: "cmd" | "ok" | "warn" | "dim" }[]; upto: number }) {
  return (
    <div className={`rc-term t-${theme}`}>
      <div className="os-wt"><span>{title}</span><span className="os-wc">✕</span></div>
      <div className="mono">
        {rows.slice(0, upto).map((r, i) => (
          <div key={i} className={`${r.c ?? ""}${i === upto - 1 ? " last" : ""}`}>
            {r.c === "cmd" ? <span className={i === upto - 1 ? "typing" : ""}>{r.t}</span> : r.t}
          </div>
        ))}
        <span className="blink">▌</span>
      </div>
    </div>
  );
}
const FileRow = ({ name, sub, cls = "" }: { name: string; sub?: string; cls?: string }) => (
  <div className={`rc-row ${cls}`}><span>{name}</span>{sub && <small>{sub}</small>}</div>
);
const Menu = ({ items, on }: { items: string[]; on: number }) => (
  <div className="rc-menu pop">{items.map((x, i) => <span key={x} className={i === on ? "on" : ""}>{x}</span>)}</div>
);
const Explorer = ({ title = "Hujjatlar", children, side = "📄 Hujjatlar" }: { title?: string; children: ReactNode; side?: string }) => (
  <WinWin title={`Fayl boshqaruvchisi — ${title}`} w={72}>
    <div className="os-fe">
      <div className="os-fe-side">{["🏠 Bosh sahifa", "🖥️ Ish stoli", "📄 Hujjatlar", "🖼️ Rasmlar", "🗑️ Savat", "☁️ OneDrive"].map((x) => <span key={x} className={x === side ? "on" : ""}>{x}</span>)}</div>
      <div className="rc-list">{children}</div>
    </div>
  </WinWin>
);

export const REC: Record<string, Scr> = {
  /* ═════════════ WINDOWS ═════════════ */
  "rw-undo": {
    kind: "desk-w",
    phases: [
      { ms: 1800, cap: "Referat.docx belgilandi va Delete bosildi", cur: [44, 40], click: true },
      { ms: 1800, cap: "Fayl ro'yxatdan yo'qoldi — u Savatga ko'chdi" },
      { ms: 2400, cap: "Darhol Ctrl + Z — oxirgi amal bekor qilinadi, fayl joyiga qaytadi" },
    ],
    view: (p) => (
      <>
        <Explorer>
          {["Diplom loyiha", "Hisobot.xlsx"].map((n) => <FileRow key={n} name={`📄 ${n}`} />)}
          <FileRow name="📄 Referat.docx" sub="24 KB" cls={p === 0 ? "sel" : p === 1 ? "gone" : "back"} />
        </Explorer>
        {p === 2 && <div className="rc-key pop">Ctrl + Z</div>}
      </>
    ),
  },
  "rw-bin": {
    kind: "desk-w",
    phases: [
      { ms: 1800, cap: "Ish stolidagi «Savat» (Recycle Bin) ochildi", cur: [5, 9], click: true },
      { ms: 1800, cap: "«O'chirilgan sana» bo'yicha saralab, kerakli fayl topildi", cur: [46, 44], click: true },
      { ms: 1800, cap: "O'ng tugma → «Tiklash» (Restore)", cur: [58, 58], click: true },
      { ms: 2400, cap: "✅ Fayl asl joyiga — Hujjatlar jildiga qaytdi" },
    ],
    view: (p) => (
      <>
        <div className="os-icons"><span>🗑️<small>Savat</small></span></div>
        {p < 3 ? (
          <WinWin title="Savat" w={70}>
            <div className="rc-tbl">
              <div className="hd"><span>Nomi</span><span>Asl joyi</span><span>O&apos;chirilgan sana</span></div>
              {[["📄 Referat.docx", "C:\\Users\\Ali\\Documents", "28.11.2026 12:58"], ["🖼️ IMG_2031.jpg", "C:\\Users\\Ali\\Pictures", "27.11.2026 09:14"], ["📄 eski_reja.txt", "C:\\Users\\Ali\\Desktop", "20.11.2026 17:40"]].map((r, i) => (
                <div key={r[0]} className={p >= 1 && i === 0 ? "sel" : ""}>{r.map((c) => <span key={c}>{c}</span>)}</div>
              ))}
            </div>
            {p === 2 && <Menu items={["Tiklash", "Kesish", "O'chirish", "Xususiyatlar"]} on={0} />}
          </WinWin>
        ) : (
          <Explorer>
            <FileRow name="📄 Diplom loyiha" />
            <FileRow name="📄 Referat.docx" sub="tiklandi ✓" cls="back" />
          </Explorer>
        )}
      </>
    ),
  },
  "rw-shift": {
    kind: "desk-w",
    phases: [
      { ms: 2200, cap: "Shift + Delete — Savatni chetlab, «butunlay» o'chiradi" },
      { ms: 2400, cap: "Lekin ma'lumot diskda hali bor: faqat fayl jadvalidagi yozuv o'chdi" },
      { ms: 2400, cap: "Shu daqiqadan diskka nima yozilsa, o'sha joy ustidan yozilishi mumkin" },
    ],
    view: (p) => (
      <>
        {p === 0 && (
          <div className="os-dlg pop warn">
            <b>Faylni o&apos;chirish</b>
            <small>Haqiqatan ham «Referat.docx» ni butunlay o&apos;chirmoqchimisiz?</small>
            <div className="row2 end"><Btn pri on>Ha</Btn><Btn>Yo&apos;q</Btn></div>
          </div>
        )}
        {p >= 1 && (
          <WinWin title="Diskda nima bo'ldi?" w={66}>
            <div className="rc-mft">
              <div className="col"><b>Fayl jadvali (MFT)</b>{["Diplom.docx → 120–180", "Referat.docx → 300–312", "Hisobot.xlsx → 400–410"].map((x, i) => <span key={x} className={i === 1 ? "del" : ""}>{x}</span>)}</div>
              <div className="col"><b>Disk klasterlari</b><div className="rc-blocks">{Array.from({ length: 40 }, (_, i) => <i key={i} className={i >= 14 && i < 20 ? (p >= 2 && i < 16 ? "over" : "free") : i % 7 === 0 ? "" : "used"} />)}</div></div>
            </div>
          </WinWin>
        )}
      </>
    ),
  },
  "rw-prev": {
    kind: "desk-w",
    phases: [
      { ms: 1800, cap: "Hujjatlar jildi ustida o'ng tugma → «Xususiyatlar»", cur: [30, 40], click: true },
      { ms: 1800, cap: "«Oldingi versiyalar» yorlig'i: sanalar ro'yxati", cur: [62, 28], click: true },
      { ms: 1800, cap: "Fayl o'chirilishidan oldingi sana tanlandi", cur: [50, 50], click: true },
      { ms: 2400, cap: "«Tiklash ▾ › Boshqa joyga tiklash» — eski nusxani boshqa jildga saqlang", cur: [66, 84], click: true },
    ],
    view: (p) => (
      <WinWin title="Hujjatlar — Xususiyatlar" w={52}>
        <div className="rc-tabs">{["Umumiy", "Ulashish", "Xavfsizlik", "Oldingi versiyalar"].map((t, i) => <span key={t} className={(p >= 1 ? i === 3 : i === 0) ? "on" : ""}>{t}</span>)}</div>
        {p === 0 ? (
          <div className="os-kv"><div><span>Turi</span><b>Fayl jildi</b></div><div><span>Joyi</span><b>C:\Users\Ali</b></div><div><span>Hajmi</span><b>2,4 GB</b></div></div>
        ) : (
          <>
            <small>Oldingi versiyalar Fayl tarixi yoki tiklash nuqtalaridan olinadi.</small>
            <div className="rc-tbl">
              <div className="hd"><span>Nomi</span><span>Sana</span></div>
              {["Bugun, 09:00", "Kecha, 18:00", "26.11.2026, 18:00"].map((d, i) => <div key={d} className={p >= 2 && i === 0 ? "sel" : ""}><span>📁 Hujjatlar</span><span>{d}</span></div>)}
            </div>
            <div className="row2 end"><Btn>Ochish</Btn><Btn pri on={p === 3}>Tiklash ▾</Btn></div>
          </>
        )}
      </WinWin>
    ),
  },
  "rw-history": {
    kind: "desk-w",
    phases: [
      { ms: 2000, cap: "Boshqaruv paneli › Fayl tarixi › «Shaxsiy fayllarni tiklash»" },
      { ms: 2000, cap: "◀ ▶ tugmalari bilan zaxira sanalari bo'ylab yuriladi", cur: [40, 86], click: true },
      { ms: 2400, cap: "Fayl tanlanib yashil «Tiklash» tugmasi bosiladi", cur: [50, 86], click: true },
    ],
    view: (p) => (
      <WinWin title="Fayl tarixi — Bosh sahifa" w={70}>
        <div className="rc-fh">
          <b>{["Shanba, 28-noyabr 2026, 09:00", "Juma, 27-noyabr 2026, 18:00", "Juma, 27-noyabr 2026, 18:00"][p]} · {[3, 2, 2][p]} / 14</b>
          <div className="rc-grid">{["📁 Hujjatlar", "🖼️ Rasmlar", "🖥️ Ish stoli", "📄 Referat.docx"].map((x, i) => <span key={x} className={p >= 1 && i === 3 ? "sel" : ""}>{x}</span>)}</div>
          <div className="rc-fhbar"><span>⏮</span><span className={p === 1 ? "on" : ""}>◀</span><span className={`go${p === 2 ? " on" : ""}`}>⟲</span><span>▶</span></div>
        </div>
      </WinWin>
    ),
  },
  "rw-cloud": {
    kind: "desk-w",
    phases: [
      { ms: 2000, cap: "onedrive.com › «Savat» (Recycle bin): o'chirilganlar 30 kun saqlanadi" },
      { ms: 1800, cap: "Fayl belgilandi", cur: [24, 46], click: true },
      { ms: 2400, cap: "«Tiklash» — fayl OneDrive va kompyuterdagi jildga qaytadi", cur: [36, 26], click: true },
    ],
    view: (p) => (
      <div className="os-browser">
        <div className="os-url">🔒 onedrive.live.com/?id=recyclebin</div>
        <div className="os-page">
          <div className="row2"><Btn pri on={p === 2}>⟲ Tiklash</Btn><Btn>Savatni bo&apos;shatish</Btn></div>
          <div className="rc-tbl wide">
            <div className="hd"><span>Nomi</span><span>O&apos;chirilgan sana</span><span>Asl joyi</span></div>
            {[["📄 Kurs ishi.docx", "28-noyabr", "Hujjatlar"], ["🖼️ Rasm_001.jpg", "15-noyabr", "Rasmlar"]].map((r, i) => <div key={r[0]} className={p >= 1 && i === 0 ? "sel" : ""}>{r.map((c) => <span key={c}>{c}</span>)}</div>)}
          </div>
          <small>Google Drive: «Savat» — 30 kun · Telegram/Yandex Disk: o&apos;z savati bor</small>
        </div>
      </div>
    ),
  },
  "rw-winfr": {
    kind: "desk-w",
    phases: [
      { ms: 2200, cap: "Administrator sifatida terminal; manba C:, natija D: — DOIM boshqa disk" },
      { ms: 2400, cap: "Pass 1: fayl jadvali (MFT) skanerlanmoqda" },
      { ms: 2400, cap: "Pass 2–3: mos fayllar topilib D:\\Tiklangan ga yozilmoqda" },
      { ms: 2400, cap: "✅ Natija: Recovery_20261128 jildida 3 ta fayl" },
    ],
    view: (p) => (
      <Term
        title="Administrator: Terminal"
        upto={[1, 3, 5, 7][p]}
        rows={[
          { t: "PS C:\\> winfr C: D:\\Tiklangan /regular /n \\Users\\Ali\\Documents\\*.docx", c: "cmd" },
          { t: "Windows File Recovery · Source: C: (NTFS) · Destination: D:\\Tiklangan", c: "dim" },
          { t: "Pass 1: Scanning and processing disk  ███████████░░░░ 72%" },
          { t: "Pass 2: Scanning file system ... done", c: "dim" },
          { t: "Pass 3: Recovering files  ██████████████░ 93%" },
          { t: "Files recovered: 3   Failed: 0", c: "ok" },
          { t: "View recovered files? (y/n) y", c: "ok" },
        ]}
      />
    ),
  },
  "rw-recuva": {
    kind: "desk-w",
    phases: [
      { ms: 1800, cap: "Recuva: fayl turi — «Hujjatlar»", cur: [40, 44], click: true },
      { ms: 1800, cap: "Joyi — «Hujjatlar jildida», «Chuqur skanerlash» yoqildi", cur: [34, 68], click: true },
      { ms: 2600, cap: "Skanerlash… disk sektorlari o'qilmoqda" },
      { ms: 2600, cap: "🟢 a'lo · 🟡 qisman · 🔴 qayta yozilgan. Yashillarni belgilab «Tiklash» → D: diskka", cur: [80, 86], click: true },
    ],
    view: (p) => (
      <WinWin title="Recuva" w={70}>
        {p < 2 && (
          <div className="os-form">
            <b>{p === 0 ? "Qanday fayllarni tiklamoqchisiz?" : "Fayllar qayerda edi?"}</b>
            {(p === 0 ? ["Barcha fayllar", "Rasmlar", "Hujjatlar", "Video"] : ["Aniq bilmayman", "Xotira kartasida", "Hujjatlar jildida", "Savatda"]).map((x, i) => (
              <div key={x} className={`os-rad${(p === 0 && i === 2) || (p === 1 && i === 2) ? " on" : ""}`}><b />{x}</div>
            ))}
            {p === 1 && <Chk on>Chuqur skanerlashni yoqish (sekinroq, lekin ko&apos;proq topadi)</Chk>}
          </div>
        )}
        {p === 2 && <div className="os-form"><b>Skanerlanmoqda: C:</b><Bar v={67} cls="anim" /><small>Klaster 1 284 330 / 1 920 000 · topildi: 214 ta</small></div>}
        {p === 3 && (
          <>
            <div className="rc-tbl">
              <div className="hd"><span>Fayl nomi</span><span>Holat</span><span>Hajm</span></div>
              {[["Referat.docx", "a'lo", "g"], ["Kurs_ishi_v2.docx", "a'lo", "g"], ["reja.docx", "qisman", "y"], ["eski.docx", "yo'qolgan", "r"]].map(([n, s, c]) => (
                <div key={n}><span><i className={`dot ${c}`} /> {n}</span><span>{s}</span><span>24 KB</span></div>
              ))}
            </div>
            <div className="row2 end"><Btn pri on>Tiklash…</Btn></div>
          </>
        )}
      </WinWin>
    ),
  },
  "rw-photorec": {
    kind: "desk-w",
    phases: [
      { ms: 2200, cap: "QPhotoRec: disk va bo'lim tanlanadi, «Bo'sh joy» rejimi" },
      { ms: 2600, cap: "Fayllar imzosi (sarlavha baytlari) bo'yicha qidirilmoqda" },
      { ms: 2400, cap: "Natija: recup_dir.1 — fayl nomlari yo'q (f1234567.jpg), lekin mazmuni tiklangan" },
    ],
    view: (p) => (
      <WinWin title="QPhotoRec 7.2" w={70}>
        {p === 0 && <div className="os-form"><label>Disk</label><div className="os-sel on">Disk /dev/sda - 256 GB / 238 GiB (RO)</div><label>Bo&apos;lim</label><div className="os-sel">3 P MS Data 237 GiB [Windows] NTFS</div><div className="row2"><Chk on>Faqat bo&apos;sh joy</Chk><Chk>Butun bo&apos;lim</Chk></div><label>Saqlash jildi</label><div className="os-sel">D:\Tiklangan</div></div>}
        {p === 1 && <div className="os-form"><b>Pass 1 — sektor 98 211 840 / 497 000 000</b><Bar v={42} cls="anim green" /><div className="rc-sig">{["jpg 412", "docx 31", "pdf 18", "png 96", "xlsx 7"].map((x, i) => <span key={x} className="pop" style={{ animationDelay: `${i * 0.25}s` }}>{x}</span>)}</div></div>}
        {p === 2 && <div className="rc-grid files">{["f0498112.jpg", "f0498330.docx", "f0512004.pdf", "f0530712.jpg", "f0533098.png", "f0540001.xlsx"].map((x) => <span key={x}>{x.endsWith("jpg") || x.endsWith("png") ? "🖼️" : "📄"}<small>{x}</small></span>)}</div>}
      </WinWin>
    ),
  },
  "rw-pro": {
    kind: "desk-w",
    phases: [
      { ms: 2200, cap: "Disk holatini tekshirish dasturi: «Ogohlantirish» — qayta tayinlangan sektorlar" },
      { ms: 2400, cap: "Diskni boshqarish: disk «Noma'lum, ishga tushirilmagan» — formatlamang!" },
      { ms: 2400, cap: "Qaror: kompyuterni o'chiring va diskni laboratoriyaga olib boring" },
    ],
    view: (p) => (
      <WinWin title={p === 0 ? "Disk salomatligi" : p === 1 ? "Diskni boshqarish" : "Nima qilish kerak"} w={64}>
        {p === 0 && <div className="os-kv"><div><span>Holat</span><b className="warnc">⚠ Ogohlantirish (62%)</b></div><div><span>Qayta tayinlangan sektorlar</span><b className="warnc">184</b></div><div><span>Kutilayotgan sektorlar</span><b className="warnc">37</b></div><div><span>Harorat</span><b>41 °C</b></div></div>}
        {p === 1 && <div className="os-dm"><span className="lbl">Disk 1<small>Noma&apos;lum</small></span><div className="bar"><i className="un" style={{ flex: 1 }}>Ishga tushirilmagan<small>931 GB</small></i></div></div>}
        {p === 2 && <div className="rc-do">{[["⛔", "Qayta-qayta yoqmang, formatlamang"], ["⛔", "Diskni ochmang, chayqatmang"], ["✅", "Ma'lumot tiklash laboratoriyasiga murojaat qiling"], ["✅", "BitLocker bo'lsa — tiklash kalitini oldindan toping"]].map(([i, t]) => <div key={t} className="pop"><b>{i}</b>{t}</div>)}</div>}
      </WinWin>
    ),
  },

  /* ═════════════ LINUX (UBUNTU) ═════════════ */
  "rl-protect": {
    kind: "desk-u",
    phases: [
      { ms: 2200, cap: "lsblk -f — fayl qaysi bo'limda ekanini aniqlaymiz" },
      { ms: 2400, cap: "Bo'lim uziladi (umount) — endi unga hech narsa yozilmaydi" },
      { ms: 2200, cap: "Yoki faqat o'qish rejimida qayta ulanadi (ro)" },
    ],
    view: (p) => (
      <Term
        theme="ubuntu"
        title="ali@ali-laptop: ~"
        upto={[3, 5, 6][p]}
        rows={[
          { t: "$ lsblk -f", c: "cmd" },
          { t: "sda1  ext4   UBUNTU   /          sdb1  exfat  FLESH  /media/ali/FLESH", c: "dim" },
          { t: "→ o'chirilgan fayl FLESH (sdb1) da edi", c: "warn" },
          { t: "$ sudo umount /dev/sdb1", c: "cmd" },
          { t: "✓ bo'lim uzildi", c: "ok" },
          { t: "$ sudo mount -o remount,ro /dev/sdb1   # muqobil", c: "cmd" },
        ]}
      />
    ),
  },
  "rl-trash": {
    kind: "desk-u",
    phases: [
      { ms: 1800, cap: "Fayllar ilovasi › chap paneldagi «Savat»", cur: [16, 56], click: true },
      { ms: 1800, cap: "Fayl tanlanib yuqoridagi «Tiklash» tugmasi bosiladi", cur: [74, 22], click: true },
      { ms: 2400, cap: "✅ Fayl asl joyiga qaytdi (~/Documents)" },
    ],
    view: (p) => (
      <div className="os-ui files">
        <div className="os-uit"><span>{p < 2 ? "Savat" : "Hujjatlar"}</span><span>{p >= 1 && p < 2 && <Btn pri on>Tiklash</Btn>} <Btn>Bo&apos;shatish</Btn></span></div>
        <div className="os-fe">
          <div className="os-fe-side">{["🏠 Uy", "📄 Hujjatlar", "⬇️ Yuklamalar", "🖼️ Rasmlar", "🗑️ Savat"].map((x) => <span key={x} className={(p < 2 ? x.includes("Savat") : x.includes("Hujjat")) ? "on" : ""}>{x}</span>)}</div>
          <div className="rc-list">
            {p < 2 ? (
              <>
                <FileRow name="📄 referat.odt" sub="Asl joyi: ~/Documents · Bugun 12:58" cls={p >= 1 ? "sel" : ""} />
                <FileRow name="🖼️ ekran.png" sub="Asl joyi: ~/Pictures · Kecha" />
              </>
            ) : (
              <><FileRow name="📄 diplom.odt" /><FileRow name="📄 referat.odt" sub="tiklandi ✓" cls="back" /></>
            )}
          </div>
        </div>
      </div>
    ),
  },
  "rl-trashcli": {
    kind: "desk-u",
    phases: [
      { ms: 2200, cap: "Savat aslida jild: ~/.local/share/Trash/files va info" },
      { ms: 2400, cap: "trash-list — o'chirilgan fayllar sanasi va asl yo'li bilan" },
      { ms: 2400, cap: "trash-restore — raqamni tanlab tiklanadi. rm bilan o'chirilgan fayl bu yerga tushmaydi!" },
    ],
    view: (p) => (
      <Term
        theme="ubuntu"
        title="ali@ali-laptop: ~"
        upto={[2, 4, 7][p]}
        rows={[
          { t: "$ ls ~/.local/share/Trash/files", c: "cmd" },
          { t: "referat.odt  ekran.png", c: "dim" },
          { t: "$ trash-list", c: "cmd" },
          { t: "2026-11-28 12:58:11 /home/ali/Documents/referat.odt\n2026-11-27 09:14:02 /home/ali/Pictures/ekran.png", c: "dim" },
          { t: "$ trash-restore", c: "cmd" },
          { t: "  0 2026-11-28 12:58:11 /home/ali/Documents/referat.odt\nWhat file to restore [0..1]: 0", c: "dim" },
          { t: "✓ /home/ali/Documents/referat.odt tiklandi", c: "ok" },
        ]}
      />
    ),
  },
  "rl-timeshift": {
    kind: "desk-u",
    phases: [
      { ms: 2000, cap: "Timeshift — tizim snapshotlari ro'yxati" },
      { ms: 1800, cap: "O'chirishdan oldingi snapshot tanlandi → «Ko'rish» (Browse)", cur: [46, 44], click: true },
      { ms: 2400, cap: "Snapshot ichidan kerakli faylni nusxalab, uy jildiga qo'yamiz" },
    ],
    view: (p) => (
      <div className="os-ui files">
        <div className="os-uit"><span>Timeshift</span><span><Btn>Yaratish</Btn> <Btn>Tiklash</Btn> <Btn pri on={p === 1}>Ko&apos;rish</Btn></span></div>
        <div className="rc-tbl">
          <div className="hd"><span>Snapshot</span><span>Tizim</span><span>Teg</span></div>
          {[["2026-11-28 09:00", "Ubuntu 24.04", "K"], ["2026-11-27 09:00", "Ubuntu 24.04", "K"], ["2026-11-21 09:00", "Ubuntu 24.04", "H"]].map((r, i) => <div key={r[0]} className={p >= 1 && i === 0 ? "sel" : ""}>{r.map((c) => <span key={c}>{c}</span>)}</div>)}
        </div>
        {p === 2 && <div className="rc-path pop">📁 /timeshift/snapshots/2026-11-28_09-00/localhost/home/ali/Documents/<b>referat.odt</b> → ~/Documents</div>}
      </div>
    ),
  },
  "rl-dejadup": {
    kind: "desk-u",
    phases: [
      { ms: 2000, cap: "«Zaxiralar» (Déjà Dup) › «Tiklash» yorlig'i" },
      { ms: 1800, cap: "Sana tanlanadi — o'sha kundagi jildlar ko'rinadi", cur: [70, 30], click: true },
      { ms: 2400, cap: "Fayl belgilanib «Tiklash…» — asl joyga yoki boshqa jildga", cur: [80, 86], click: true },
    ],
    view: (p) => (
      <div className="os-ui files">
        <div className="os-uit"><span>Zaxiralar</span><span><span className="rc-seg"><i>Umumiy</i><i className="on">Tiklash</i></span></span></div>
        <div className="os-uib">
          <div className="row2 between"><b>📁 Hujjatlar</b><div className={`os-sel${p === 1 ? " on" : ""}`}>{p >= 1 ? "27-noyabr, 22:00" : "Eng so'nggi"} ▾</div></div>
          <div className="rc-list">{["📄 diplom.odt", "📄 referat.odt", "📄 reja.txt"].map((x, i) => <FileRow key={x} name={x} cls={p >= 1 && i === 1 ? "sel" : ""} />)}</div>
          <div className="row2 end"><Btn pri on={p === 2}>Tiklash…</Btn></div>
        </div>
      </div>
    ),
  },
  "rl-ddrescue": {
    kind: "desk-u",
    phases: [
      { ms: 2200, cap: "Avval diskning to'liq nusxasi (image) olinadi — asl disk bilan tajriba qilinmaydi" },
      { ms: 2600, cap: "ddrescue sog' sektorlarni avval, shikastlanganlarini keyin o'qiydi" },
      { ms: 2200, cap: "Endi tiklash dasturlari disk.img ustida ishlatiladi" },
    ],
    view: (p) => (
      <Term
        theme="ubuntu"
        title="root@ubuntu: ~"
        upto={[1, 5, 6][p]}
        rows={[
          { t: "# ddrescue -d /dev/sdb1 /mnt/boshqa/disk.img /mnt/boshqa/disk.map", c: "cmd" },
          { t: "GNU ddrescue 1.27 · Press Ctrl-C to interrupt", c: "dim" },
          { t: "     ipos:  12884 MB, non-trimmed:        0 B,  current rate:  89 MB/s" },
          { t: "  rescued:  12884 MB, bad areas: 2, bad-sector: 4096 B, run time: 2m 31s" },
          { t: "pct rescued:   99.98%   Finished", c: "ok" },
          { t: "# photorec /d ~/Tiklangan/ /mnt/boshqa/disk.img", c: "cmd" },
        ]}
      />
    ),
  },
  "rl-photorec": {
    kind: "black",
    phases: [
      { ms: 2200, cap: "PhotoRec matnli interfeysi: disk tanlanadi (↑↓, Enter)" },
      { ms: 2200, cap: "Fayl tizimi: [ ext2/ext3/ext4 ] · rejim: [ Free ] — faqat bo'sh joy" },
      { ms: 2800, cap: "Skanerlash: topilgan fayllar turlari bo'yicha sanalmoqda" },
    ],
    view: (p) => (
      <div className="rc-tui">
        <b>PhotoRec 7.2, Data Recovery Utility</b>
        {p === 0 && (<><small>Select a media (use Arrow keys, then press Enter):</small>{["Disk /dev/sda - 256 GB / 238 GiB (RO)", "Disk /dev/sdb - 32 GB / 29 GiB (RO) - SanDisk", "Disk /mnt/boshqa/disk.img - 32 GB"].map((x, i) => <div key={x} className={i === 1 ? "sel" : ""}>{x}</div>)}<span className="btns">[Proceed]  [ Quit ]</span></>)}
        {p === 1 && (<><small>To recover lost files, PhotoRec needs to know the filesystem type:</small><div className="sel">[ ext2/ext3 ] ext2/ext3/ext4 filesystem</div><div>[ Other ] FAT/NTFS/HFS+/ReiserFS/...</div><small>Please choose if all space needs to be analysed:</small><div className="sel">[ Free ] Scan for file from ext2/ext3 unallocated space only</div><div>[ Whole ] Extract files from whole partition</div></>)}
        {p === 2 && (<><div>Disk /dev/sdb - 32 GB · Pass 1 - Reading sector 18 744 320/61 865 984, 214 files found</div><div className="ok">Elapsed time 0h03m41s - Estimated time to completion 0h08m12</div><div>jpg: 168 recovered · pdf: 21 · odt: 14 · txt: 11</div><Bar v={30} cls="anim green" /><span className="btns">[ Stop ]</span></>)}
      </div>
    ),
  },
  "rl-extundelete": {
    kind: "desk-u",
    phases: [
      { ms: 2200, cap: "ext4 uchun: bo'lim uzilgan holda extundelete ishlatiladi" },
      { ms: 2600, cap: "Jurnaldan inode ma'lumoti izlanmoqda" },
      { ms: 2400, cap: "Natija RECOVERED_FILES jildida — kafolat yo'q, ext4 ko'pincha bloklarni tozalaydi" },
    ],
    view: (p) => (
      <Term
        theme="ubuntu"
        title="ali@ali-laptop: ~"
        upto={[2, 5, 7][p]}
        rows={[
          { t: "$ sudo umount /dev/sdb1", c: "cmd" },
          { t: "$ sudo extundelete /dev/sdb1 --restore-file Documents/referat.odt", c: "cmd" },
          { t: "Loading filesystem metadata ... 238 groups loaded.", c: "dim" },
          { t: "Loading journal descriptors ... 31514 descriptors loaded.", c: "dim" },
          { t: "Searching for recoverable inodes in directory Documents ...", c: "dim" },
          { t: "Successfully restored file Documents/referat.odt", c: "ok" },
          { t: "$ ls RECOVERED_FILES/Documents → referat.odt", c: "ok" },
        ]}
      />
    ),
  },
  "rl-trim": {
    kind: "desk-u",
    phases: [
      { ms: 2200, cap: "fstrim.timer — SSD har hafta bo'sh bloklarni nolga tozalaydi" },
      { ms: 2400, cap: "Tiklash kerak bo'lsa, avval TRIM to'xtatiladi" },
      { ms: 2400, cap: "SSD da TRIM o'tib ketgan bo'lsa — ma'lumot qaytmaydi. Zaxira yagona himoya" },
    ],
    view: (p) => (
      <Term
        theme="ubuntu"
        title="ali@ali-laptop: ~"
        upto={[3, 5, 6][p]}
        rows={[
          { t: "$ systemctl status fstrim.timer", c: "cmd" },
          { t: "● fstrim.timer - Discard unused blocks once a week", c: "dim" },
          { t: "   Active: active (waiting) · Trigger: Mon 2026-11-30 00:00", c: "warn" },
          { t: "$ sudo systemctl stop fstrim.timer", c: "cmd" },
          { t: "✓ TRIM vaqtincha to'xtatildi", c: "ok" },
          { t: "⚠ Allaqachon TRIM qilingan bloklar o'qilganda faqat nollar qaytadi", c: "warn" },
        ]}
      />
    ),
  },

  /* ═════════════ macOS ═════════════ */
  "rm-undo": {
    kind: "desk-m",
    phases: [
      { ms: 1800, cap: "Finder'da fayl belgilanib ⌘ + ⌫ — Trash'ga ko'chdi", cur: [46, 44], click: true },
      { ms: 1800, cap: "Fayl ro'yxatdan yo'qoldi" },
      { ms: 2400, cap: "Darhol ⌘ + Z — «Undo Move» — fayl qaytdi" },
    ],
    view: (p) => (
      <>
        <WinWin title="Hujjatlar" w={66}>
          <div className="os-fe">
            <div className="os-fe-side">{["⏱ So'nggilar", "🖥️ Ish stoli", "📄 Hujjatlar", "⬇️ Yuklamalar", "☁️ iCloud Drive"].map((x) => <span key={x} className={x.includes("Hujjat") ? "on" : ""}>{x}</span>)}</div>
            <div className="rc-list"><FileRow name="📄 Diplom.pages" /><FileRow name="📄 Referat.pages" sub="1,2 MB" cls={p === 0 ? "sel" : p === 1 ? "gone" : "back"} /></div>
          </div>
        </WinWin>
        {p === 2 && <div className="rc-key pop">⌘ + Z</div>}
      </>
    ),
  },
  "rm-trash": {
    kind: "desk-m",
    phases: [
      { ms: 1800, cap: "Dock'dagi Trash ochildi", cur: [64, 95], click: true },
      { ms: 1800, cap: "Fayl ustida o'ng tugma → «Put Back» (Joyiga qaytarish)", cur: [44, 40], click: true },
      { ms: 2400, cap: "✅ Fayl asl jildiga qaytdi" },
    ],
    view: (p) => (
      <WinWin title={p < 2 ? "Trash" : "Hujjatlar"} w={62}>
        <div className="rc-grid">
          {p < 2 ? ["📄 Referat.pages", "🖼️ IMG_0412.HEIC", "📄 eski.txt"].map((x, i) => <span key={x} className={p >= 1 && i === 0 ? "sel" : ""}>{x}</span>) : ["📄 Diplom.pages", "📄 Referat.pages ✓"].map((x) => <span key={x} className={x.includes("✓") ? "sel" : ""}>{x}</span>)}
        </div>
        {p === 1 && <Menu items={["Put Back", "Delete Immediately…", "Get Info", "Quick Look"]} on={0} />}
      </WinWin>
    ),
  },
  "rm-tm": {
    kind: "desk-m",
    phases: [
      { ms: 2000, cap: "Menyu qatori › Time Machine › «Browse Time Machine Backups»" },
      { ms: 2400, cap: "O'ngdagi vaqt chizig'idan o'chirishdan oldingi sana tanlanadi", cur: [92, 40], click: true },
      { ms: 2400, cap: "Fayl belgilanib «Restore» — joriy Hujjatlar jildiga qaytadi", cur: [56, 88], click: true },
    ],
    view: (p) => (
      <div className="rc-tm">
        <div className="stack">{[4, 3, 2, 1].map((k) => <div key={k} className="ghost" style={{ ["--k" as string]: k }} />)}<div className="front"><b>Hujjatlar — {p >= 1 ? "Kecha, 18:00" : "Bugun (hozir)"}</b><div className="rc-grid">{(p >= 1 ? ["📄 Diplom.pages", "📄 Referat.pages"] : ["📄 Diplom.pages"]).map((x, i) => <span key={x} className={p === 2 && i === 1 ? "sel" : ""}>{x}</span>)}</div></div></div>
        <div className="tl">{["Bugun", "Kecha 18:00", "27-noy", "21-noy", "Oktyabr"].map((x, i) => <span key={x} className={(p >= 1 ? i === 1 : i === 0) ? "on" : ""}>{x}</span>)}</div>
        <div className="row2 bar"><Btn>Bekor qilish</Btn><Btn pri on={p === 2}>Restore</Btn></div>
      </div>
    ),
  },
  "rm-icloud": {
    kind: "desk-m",
    phases: [
      { ms: 2000, cap: "icloud.com › Drive › «Recently Deleted» — 30 kun saqlanadi" },
      { ms: 2400, cap: "Fayl tanlanib «Recover» — iCloud Drive va barcha qurilmalarga qaytadi", cur: [70, 30], click: true },
      { ms: 2200, cap: "Rasmlar uchun: Photos › «Recently Deleted» albomi" },
    ],
    view: (p) => (
      <div className="os-browser">
        <div className="os-url">🔒 icloud.com/iclouddrive/recently-deleted</div>
        <div className="os-page">
          <div className="row2 between" style={{ width: "100%" }}><b>{p < 2 ? "Recently Deleted" : "Photos › Recently Deleted"}</b><Btn pri on={p === 1}>Recover</Btn></div>
          <div className="rc-grid">{(p < 2 ? ["📄 Referat.pages · 29 kun qoldi", "📊 Byudjet.numbers · 12 kun"] : ["🖼️ IMG_0412 · 30 kun", "🖼️ IMG_0413 · 30 kun", "🎬 VID_0090 · 18 kun"]).map((x, i) => <span key={x} className={p === 1 && i === 0 ? "sel" : ""}>{x}</span>)}</div>
        </div>
      </div>
    ),
  },
  "rm-versions": {
    kind: "desk-m",
    phases: [
      { ms: 2000, cap: "Pages/Numbers/TextEdit: File › Revert To › Browse All Versions" },
      { ms: 2400, cap: "Chapda — joriy, o'ngda — eski versiyalar to'plami; vaqt chizig'i bilan yuriladi", cur: [92, 46], click: true },
      { ms: 2400, cap: "Kerakli versiya ostidagi «Restore» bosiladi", cur: [70, 86], click: true },
    ],
    view: (p) => (
      <div className="rc-ver">
        <div className="doc cur"><b>Joriy</b><i /><i /><i className="short" /></div>
        <div className="old">{[2, 1].map((k) => <div key={k} className="doc ghost" style={{ ["--k" as string]: k }} />)}<div className="doc"><b>{p >= 1 ? "26-noyabr, 14:02" : "Bugun, 11:30"}</b><i /><i /><i /><i className="short" /></div></div>
        <div className="row2 bar"><Btn>Done</Btn><Btn pri on={p === 2}>Restore</Btn></div>
      </div>
    ),
  },
  "rm-snap": {
    kind: "desk-m",
    phases: [
      { ms: 2200, cap: "Terminal: tmutil — zaxiralar va mahalliy snapshotlar" },
      { ms: 2400, cap: "Time Machine disk ulanmagan bo'lsa ham mahalliy snapshot bo'lishi mumkin" },
    ],
    view: (p) => (
      <Term
        theme="mac"
        title="ali — zsh"
        upto={[3, 6][p]}
        rows={[
          { t: "ali@MacBook ~ % tmutil listbackups", c: "cmd" },
          { t: "/Volumes/TM/2026-11-27-180012.backup", c: "dim" },
          { t: "/Volumes/TM/2026-11-28-090033.backup", c: "dim" },
          { t: "ali@MacBook ~ % tmutil listlocalsnapshots /", c: "cmd" },
          { t: "com.apple.TimeMachine.2026-11-28-120105.local", c: "ok" },
          { t: "→ Time Machine oynasida shu sana ham ko'rinadi", c: "ok" },
        ]}
      />
    ),
  },
  "rm-tools": {
    kind: "desk-m",
    phases: [
      { ms: 2200, cap: "Tiklash dasturi boshqa diskdan: tashqi disk skanerlanadi" },
      { ms: 2600, cap: "Ichki SSD (Apple Silicon / T2): shifrlangan + TRIM — o'chirilgan fayl topilmaydi" },
    ],
    view: (p) => (
      <WinWin title="Tiklash dasturi" w={64}>
        <div className="rc-tbl">
          <div className="hd"><span>Qurilma</span><span>Holat</span></div>
          <div className={p === 0 ? "sel" : ""}><span>💾 SanDisk 64 GB (exFAT)</span><span>{p === 0 ? "Skanerlanmoqda… 214 ta topildi" : "214 ta fayl"}</span></div>
          <div className={p === 1 ? "sel warnrow" : ""}><span>💻 Apple SSD (APFS, shifrlangan)</span><span>{p === 1 ? "⚠ 0 ta — TRIM tozalagan" : "—"}</span></div>
        </div>
        {p === 0 && <Bar v={48} cls="anim" />}
      </WinWin>
    ),
  },
  "rm-firstaid": {
    kind: "desk-m",
    phases: [
      { ms: 2000, cap: "Disk Utility › disk tanlanadi › «First Aid»", cur: [52, 22], click: true },
      { ms: 2600, cap: "Fayl tizimi tekshirilmoqda va tuzatilmoqda" },
      { ms: 2200, cap: "Disk ko'rinmasa yoki xato qaytarsa — Apple Support yoki laboratoriya" },
    ],
    view: (p) => (
      <WinWin title="Disk Utility" w={66}>
        <div className="row2"><Btn pri on={p === 0}>🩺 First Aid</Btn><Btn>Partition</Btn><Btn>Erase</Btn></div>
        {p >= 1 && <div className="os-form pop"><b>«Macintosh HD» tekshirilmoqda</b><Bar v={p === 1 ? 64 : 100} cls={p === 1 ? "anim" : "green"} /><small className="mono">{p === 1 ? "Checking the APFS container superblock…" : "✓ Operation successful."}</small></div>}
      </WinWin>
    ),
  },
};
