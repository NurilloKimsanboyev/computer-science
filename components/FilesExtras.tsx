const wrap = (title: string, head: string[], rows: string[][]) => (
  <div className="panel" style={{ marginTop: 16 }}>
    <h3>{title}</h3>
    <div className="tbl-wrap">
      <table className="sheet">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} style={{ width: "auto" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>
              {r.map((c, i) => (
                <td key={i} style={i === 0 ? { fontWeight: 700 } : undefined}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export function FsTable() {
  return wrap(
    "Fayl tizimlari taqqoslash",
    ["Fayl tizimi", "Qayerda", "Maks. fayl", "Jurnal", "Izoh"],
    [
      ["NTFS", "Windows", "≈ 16 TB (amalda)", "Ha", "Huquqlar, shifrlash, siqish, soya nusxalar"],
      ["FAT32", "Hamma qurilma", "4 GB", "Yo'q", "Eski flesh, kamera, televizor; moslik yuqori"],
      ["exFAT", "Windows / macOS / Linux", "16 EB (nazariy)", "Yo'q", "Katta flesh va SD kartalar"],
      ["ext4", "Linux (Ubuntu)", "16 TB", "Ha", "Linux'da standart"],
      ["APFS", "macOS / iOS", "8 EB", "Copy-on-write", "Snapshot, shifrlash, SSD uchun optimal"],
      ["HFS+", "Eski macOS", "8 EB", "Ha", "APFS'dan oldingi format"],
    ],
  );
}

export function RootsTable() {
  return wrap(
    "Uchala tizimda manzillar: bir-biri bilan solishtirish",
    ["Tushuncha", "Windows", "Linux (Ubuntu)", "macOS"],
    [
      ["Ildiz", "C:\\ (har diskka alohida harf)", "/", "/"],
      ["Yo'l ajratgichi", "\\ (teskari slesh)", "/", "/"],
      ["Foydalanuvchi uyi", "C:\\Users\\Ali", "/home/ali  (~)", "/Users/ali  (~)"],
      ["Ish stoli", "C:\\Users\\Ali\\Desktop", "~/Desktop", "~/Desktop"],
      ["Dasturlar", "C:\\Program Files", "/usr/bin, /opt", "/Applications"],
      ["Tizim fayllari", "C:\\Windows", "/bin, /etc, /boot", "/System, /Library"],
      ["Sozlamalar", "AppData, Registr", "~/.config, /etc", "~/Library"],
      ["Vaqtinchalik", "…\\AppData\\Local\\Temp", "/tmp", "/private/tmp"],
      ["Tashqi disk (USB)", "E:\\ (yangi harf)", "/media/ali/USB, /mnt", "/Volumes/USB"],
      ["Savat", "C:\\$Recycle.Bin", "~/.local/share/Trash", "~/.Trash"],
      ["Katta-kichik harf", "Farqlanmaydi", "Farqlanadi", "Odatda farqlanmaydi"],
      ["Joriy joyni ko'rish", "cd", "pwd", "pwd"],
      ["Ro'yxatni ko'rish", "dir", "ls -l", "ls -l"],
    ],
  );
}

export function RecoveryOdds() {
  return wrap(
    "Qurilma turiga qarab tiklash ehtimoli",
    ["Qurilma", "Ehtimol", "Sabab"],
    [
      ["HDD", "Yuqori", "O'chirilgan ma'lumot ustiga yozilmaguncha joyida qoladi"],
      ["SSD (TRIM yoqiq)", "Past", "TRIM yacheykalarni tozalaydi"],
      ["USB flesh / SD karta", "O'rtacha–yaxshi", "TRIM yo'q, yozilmasa ma'lumot saqlanadi"],
      ["Telefon (Android/iPhone)", "Juda past", "Odatda shifrlangan, TRIM bor; bulut zaxirasidan tiklang"],
      ["Shifrlangan disk", "Kalitsiz imkonsiz", "BitLocker, FileVault, LUKS"],
      ["Jismonan shikastlangan", "Faqat laboratoriya", "Mutaxassis kerak"],
    ],
  );
}
