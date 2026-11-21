"use client";
import { useState } from "react";
import Stepper, { Step } from "./Stepper";

type OS = "win" | "linux" | "mac";

const guides: Record<OS, { label: string; emoji: string; steps: Step[] }> = {
  win: {
    label: "Windows",
    emoji: "🪟",
    steps: [
      { title: "Darhol to'xtang", body: "Fayl o'chirilganini payqagan zahoti diskka yozishni to'xtating: yuklash, o'rnatish, nusxalash. Windows'da Explorer'da darhol Ctrl + Z bosing — oxirgi o'chirishni bekor qiladi.", keys: "Ctrl + Z", warn: "Tiklash dasturini o'sha diskka o'rnatmang." },
      { title: "Savatni tekshiring", body: "Ish stolidagi Recycle Bin'ni oching, faylni toping (qidiruv yoki 'Sana bo'yicha' saralash), o'ng tugma > Restore. Fayl asl joyiga qaytadi.", bullets: ["Savat: C:\\$Recycle.Bin (yashirin)", "Shift + Delete yoki Savat bo'shatilgan bo'lsa, bu usul ishlamaydi"] },
      { title: "Oldingi versiyalar (File History / Shadow Copy)", body: "Fayl turgan papkani o'ng tugma > Properties > Previous Versions. Agar File History yoqilgan bo'lsa, kerakli sana tanlanib, Restore bosiladi.", bullets: ["Sozlash: Settings > System > Storage > Advanced storage settings > Backup options", "Yoqilmagan bo'lsa, bu yo'l bo'sh bo'ladi"], tip: "Kelgusida File History'ni tashqi diskka yoqib qo'ying." },
      { title: "OneDrive va bulut Savati", body: "Fayl OneDrive papkasida bo'lsa, onedrive.com > Recycle bin ni oching: o'chirilgan fayllar 30 kun (ish/maktab hisobida 93 kun) saqlanadi. Google Drive'da: Trash (30 kun)." },
      { title: "Windows File Recovery (winfr) — rasmiy vosita", body: "Microsoft Store'dan 'Windows File Recovery' ni o'rnating. Administrator CMD'da ishga tushiring. Manba va maqsad disk BOSHQA-BOSHQA bo'lishi shart.", code: ["winfr C: D:\\Tiklangan /regular /n \\Users\\Ali\\Documents\\*.docx", "winfr C: D:\\Tiklangan /extensive /n *.jpg", "winfr E: D:\\Tiklangan /extensive /y:JPEG,PNG"], bullets: ["NTFS: /regular (yaqinda o'chirilgan), /extensive (chuqur skan)", "FAT/exFAT (flesh, SD): /extensive rejimi", "/n — qidiriladigan nom/papka/kengaytma"] },
      { title: "Uchinchi tomon dasturlari", body: "Recuva (oson, bepul), PhotoRec + TestDisk (bepul, kuchli, nomlarsiz), Disk Drill va EaseUS (pullik, qulay). Dasturni boshqa diskdan/USB'dan ishga tushiring. Natijani ham boshqa diskka saqlang.", bullets: ["Recuva: Wizard > fayl turi > joyi > Deep Scan", "PhotoRec: disk > bo'lim > fayl tizimi > Free/Whole > saqlash papkasi", "Natijada fayl nomlari yo'qolishi mumkin (f123456.docx)"] },
      { title: "Mutaxassis", body: "Disk shovqin chiqarsa, ko'rinmasa yoki fayl juda muhim bo'lsa — qayta-qayta urinmang. Ma'lumotlarni tiklash laboratoriyasiga olib boring.", warn: "BitLocker yoqilgan diskda tiklash kaliti (Microsoft hisobida) kerak bo'ladi." },
    ],
  },
  linux: {
    label: "Linux (Ubuntu)",
    emoji: "🐧",
    steps: [
      { title: "Darhol to'xtang va diskni himoyalang", body: "Fayl turgan bo'limni yozishdan himoya qiling: uni uzing yoki faqat o'qish rejimiga o'tkazing. Tizim diski bo'lsa, Live USB (Ubuntu 'Try Ubuntu') dan yuklab ishlang.", code: ["lsblk -f                      # disklar va fayl tizimlarini ko'rish", "sudo umount /dev/sdb1         # bo'limni uzish", "# yoki: sudo mount -o remount,ro /dev/sdb1"], warn: "Tiklash natijasini hech qachon o'sha bo'limga saqlamang." },
      { title: "Trash (Savat)", body: "Fayllar menejerida chap paneldan 'Trash' ni oching, faylni tanlab 'Restore' bosing. Terminalda ham ko'rish mumkin.", code: ["ls ~/.local/share/Trash/files        # o'chirilgan fayllar", "cat ~/.local/share/Trash/info/*.trashinfo   # asl joyi", "mv ~/.local/share/Trash/files/referat.docx ~/Documents/", "# trash-cli bo'lsa:", "trash-list && trash-restore"], bullets: ["O'chirilgan fayl rm bilan o'chirilsa, Trash'ga tushmaydi"] },
      { title: "Zaxira va snapshot", body: "Timeshift (tizim snapshotlari), Déjà Dup ('Backups' ilovasi), rsync zaxirasi, Btrfs/LVM snapshotlari bo'lsa, ulardan fayl nusxasini oling.", code: ["sudo timeshift --list", "ls /media/ali/ZAXIRA/Documents        # rsync zaxirasi", "sudo btrfs subvolume list /            # Btrfs snapshotlari"], tip: "Ubuntu'da 'Backups' (Déjà Dup) ni yoqib, tashqi diskka kunlik nusxa sozlang." },
      { title: "Avval diskdan image oling (ddrescue)", body: "Muhim ma'lumot bo'lsa, tiklashdan oldin diskning to'liq nusxasini boshqa diskka oling va tiklashni shu nusxada bajaring. Asl disk zararsiz qoladi.", code: ["sudo apt install gddrescue", "sudo ddrescue -d /dev/sdb1 /mnt/boshqa/disk.img /mnt/boshqa/disk.map"], bullets: ["Maqsad disk hajmi manbadan katta bo'lsin", "Keyin tiklash dasturini disk.img ustida ishlating"] },
      { title: "PhotoRec / TestDisk (har qanday fayl tizimi)", body: "Eng ko'p ishlatiladigan bepul vosita. Fayllarni imzosi bo'yicha topadi, shuning uchun ext4, NTFS, FAT hammasida ishlaydi (nomlar saqlanmaydi).", code: ["sudo apt install testdisk", "sudo photorec /d ~/Tiklangan/ /dev/sdb1"], bullets: ["1. Diskni/bo'limni tanlang", "2. Fayl tizimi turini tanlang: ext2/ext3/ext4 yoki 'Other'", "3. 'Free' (faqat bo'sh joy) — tezroq; 'Whole' — hamma joy", "4. Saqlash papkasini BOSHQA diskdan tanlang, C bosing", "5. Skan tugagach recup_dir.* papkalarini ko'ring"] },
      { title: "extundelete / ext4magic (ext3/ext4)", body: "ext3/ext4 uchun maxsus vositalar. Zamonaviy ext4 jurnali ko'pincha fayl ma'lumotini tozalagani uchun natija kafolatlanmagan.", code: ["sudo apt install extundelete", "sudo extundelete /dev/sdb1 --restore-file Documents/referat.docx", "sudo extundelete /dev/sdb1 --restore-all --after $(date -d '1 hour ago' +%s)"], warn: "Bo'lim uzilgan (unmount) bo'lishi shart. Natija — RECOVERED_FILES papkasida." },
      { title: "SSD, TRIM va mutaxassis", body: "SSD'da fstrim/discard yoqilgan bo'lsa, o'chirilgan ma'lumot odatda yo'qoladi. Jismoniy nosozlik yoki juda muhim ma'lumot uchun laboratoriyaga murojaat qiling.", code: ["systemctl status fstrim.timer         # TRIM yoqilganmi", "sudo systemctl stop fstrim.timer      # tiklashdan oldin to'xtatish"] },
    ],
  },
  mac: {
    label: "macOS",
    emoji: "🍎",
    steps: [
      { title: "Darhol to'xtang", body: "Finder'da o'chirishdan keyin darhol ⌘ + Z bosing — oxirgi o'chirishni qaytaradi. So'ng diskka yangi narsa yozishni to'xtating.", keys: "⌘ + Z" },
      { title: "Trash (Axlat qutisi)", body: "Dock'dagi Trash'ni oching. Faylni o'ng tugma > Put Back — fayl asl joyiga qaytadi. Yoki sudrab boshqa papkaga tashlang.", bullets: ["Papka: ~/.Trash", "Terminalda: ls ~/.Trash"], tip: "Trash'ni bo'shatgan bo'lsangiz, keyingi qadamlarga o'ting." },
      { title: "Time Machine", body: "Tashqi disk ulangan bo'lishi kerak. Menyu qatoridagi Time Machine > Enter Time Machine. Fayl turgan papkani oching, vaqt chizig'ida o'chirishdan oldingi sanani tanlang, faylni belgilang va Restore bosing.", code: ["tmutil listbackups                 # zaxiralar ro'yxati", "tmutil listlocalsnapshots /        # mahalliy snapshotlar"], bullets: ["Disk ulanmagan bo'lsa ham macOS ba'zan mahalliy snapshot saqlaydi", "Sozlash: System Settings > General > Time Machine"] },
      { title: "iCloud Drive va Photos", body: "Fayl iCloud Drive'da bo'lsa: icloud.com > Drive > Recently Deleted (30 kun) yoki Finder'da iCloud Drive > Recently Deleted. Rasmlar uchun: Photos > Recently Deleted albomi (30 kun).", bullets: ["Recover tugmasi bilan faylni qaytaring"] },
      { title: "Dastur versiyalari (Pages, Numbers, TextEdit)", body: "Apple dasturlari hujjat versiyalarini avtomatik saqlaydi. Hujjatni oching > File > Revert To > Browse All Versions — kerakli oldingi holatni tanlab Restore.", tip: "O'chirilgan emas, balki o'zgartirib yuborilgan hujjat uchun ham ishlaydi." },
      { title: "Tiklash dasturlari (Disk Drill, PhotoRec)", body: "Dasturni boshqa diskdan ishga tushiring, skanerlab natijani BOSHQA diskka saqlang. PhotoRec bepul: brew install testdisk, keyin sudo photorec.", code: ["brew install testdisk", "sudo photorec"], warn: "Apple Silicon va T2 Mac'larda ichki SSD doim shifrlangan va TRIM yoqiq, shuning uchun o'chirilgan fayllarni dasturlar bilan tiklash deyarli mumkin emas. Zaxira — yagona ishonchli yo'l." },
      { title: "Apple Support / mutaxassis", body: "Disk ko'rinmasa, Disk Utility > First Aid ni ishga tushiring. Hal bo'lmasa, Apple Support yoki ma'lumot tiklash laboratoriyasiga murojaat qiling." },
    ],
  },
};

export default function RecoveryGuide() {
  const [os, setOs] = useState<OS>("win");
  const g = guides[os];
  return (
    <div style={{ marginTop: 24 }}>
      <h2>Tizim bo'yicha bosqichma-bosqich tiklash</h2>
      <div className="tabs">
        {(Object.keys(guides) as OS[]).map((k) => (
          <button key={k} className={`tab${os === k ? " on" : ""}`} onClick={() => setOs(k)}>
            {guides[k].emoji} {guides[k].label}
          </button>
        ))}
      </div>
      <Stepper key={os} steps={g.steps} autoMs={9000} />
    </div>
  );
}
