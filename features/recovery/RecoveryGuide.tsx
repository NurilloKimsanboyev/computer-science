"use client";
import { useState } from "react";
import Stepper, { Step } from "@/components/shared/Stepper";
import OsSim from "@/features/install/OsSim";
import DeletionSim from "./DeletionSim";
import { REC } from "./recoveryScreens";

type OS = "win" | "linux" | "mac";
type S = Omit<Step, "visual"> & { scr: string };

const guides: Record<OS, { label: string; emoji: string; steps: S[] }> = {
  win: {
    label: "Windows",
    emoji: "🪟",
    steps: [
      { scr: "rw-undo", title: "Darhol to'xtang va Ctrl + Z", body: "O'chirilganini payqagan zahoti Explorer'da Ctrl + Z bosing — oxirgi o'chirish bekor qilinadi. Keyin diskka yozishni to'xtating: yuklab olish, dastur o'rnatish, nusxalash.", keys: "Ctrl + Z", warn: "Tiklash dasturini o'sha diskka o'rnatmang va natijani o'sha diskka saqlamang." },
      { scr: "rw-bin", title: "Savatdan tiklash", body: "Ish stolidagi «Savat» (Recycle Bin) ni oching, «O'chirilgan sana» ustuni bo'yicha saralang, faylni topib o'ng tugma › «Tiklash». Fayl asl jildiga qaytadi.", bullets: ["Savat har disk uchun alohida: C:\\$Recycle.Bin (yashirin)", "Savat hajmi to'lsa, eng eski fayllar o'zi o'chadi", "Flesh-disk va tarmoq jildidan o'chirilganlar Savatga tushmaydi"] },
      { scr: "rw-shift", title: "Savatga tushmagan bo'lsa: nima bo'ldi?", body: "Shift + Delete yoki Savat bo'shatilganda Windows faqat fayl jadvalidagi (MFT) yozuvni o'chiradi va bloklarni «bo'sh» deb belgilaydi. Ma'lumot ustidan yozilmaguncha diskda turadi — shuning uchun tezlik muhim.", tip: "Yuqoridagi simulyatorda buni o'zingiz sinab ko'ring." },
      { scr: "rw-prev", title: "Oldingi versiyalar", body: "Fayl turgan jild ustida o'ng tugma › «Xususiyatlar» › «Oldingi versiyalar». Ro'yxatdan o'chirishdan oldingi sanani tanlab «Tiklash ▾ › Boshqa joyga tiklash» bosing.", bullets: ["Faqat Fayl tarixi yoki tiklash nuqtalari yoqilgan bo'lsa ishlaydi", "Bo'sh ro'yxat — demak zaxira yoqilmagan"] },
      { scr: "rw-history", title: "Fayl tarixi (File History)", body: "Boshqaruv paneli › Fayl tarixi › «Shaxsiy fayllarni tiklash». ◀ ▶ bilan sanalar bo'ylab yuring, faylni tanlab yashil tugmani bosing.", tip: "Hozirdanoq yoqing: Boshqaruv paneli › Fayl tarixi › tashqi disk › «Yoqish». Har soatda nusxa oladi." },
      { scr: "rw-cloud", title: "OneDrive va bulut Savati", body: "Fayl OneDrive jildida bo'lsa, onedrive.com › «Savat» ni oching: o'chirilganlar 30 kun (ish/o'qish hisobida 93 kun) saqlanadi. Google Drive'da ham «Savat» — 30 kun." },
      { scr: "rw-winfr", title: "Windows File Recovery (winfr)", body: "Microsoft Store'dan bepul «Windows File Recovery» ni o'rnating va terminalni Administrator sifatida oching. Manba va natija disklari har doim boshqa-boshqa bo'lsin.", code: ["winfr C: D:\\Tiklangan /regular /n \\Users\\Ali\\Documents\\*.docx", "winfr C: D:\\Tiklangan /extensive /n *.jpg", "winfr E: D:\\Tiklangan /extensive /y:JPEG,PNG"], bullets: ["/regular — yaqinda o'chirilgan, NTFS, disk sog'", "/extensive — chuqur skan: formatlangan disk, FAT/exFAT flesh va SD karta", "/n — fayl nomi, jild yoki kengaytma bo'yicha filtr"] },
      { scr: "rw-recuva", title: "Recuva — oson grafik dastur", body: "Recuva ustasi: fayl turi → joyi → «Chuqur skanerlash». Natijada rangli belgilar: yashil — a'lo, sariq — qisman, qizil — ustidan yozilgan. Yashillarni belgilab boshqa diskka tiklang.", bullets: ["Dasturni flesh-diskdan (portable) ishga tushirgan ma'qul", "Natijani albatta boshqa diskka saqlang"] },
      { scr: "rw-photorec", title: "PhotoRec — imzo bo'yicha tiklash", body: "Bepul va kuchli: fayllarni fayl jadvalisiz, ichidagi «imzo» (masalan, JPEG boshidagi FF D8 baytlari) bo'yicha topadi. Formatlangan va buzilgan disklarda ham ishlaydi, lekin fayl nomlari saqlanmaydi.", bullets: ["Natija: recup_dir.1, recup_dir.2 … jildlari", "Fayllarni turiga qarab saralab, qidiruvdan foydalaning"] },
      { scr: "rw-pro", title: "Qachon to'xtash kerak", body: "Disk g'ichirlasa, taqillasa, ko'rinmasa yoki salomatlik dasturi «Ogohlantirish» ko'rsatsa — o'zingiz urinmang. Har yoqilish zararni oshiradi. Ma'lumot tiklash laboratoriyasiga murojaat qiling.", warn: "BitLocker yoqilgan diskni tiklash uchun tiklash kaliti kerak (account.microsoft.com/devices/recoverykey)." },
    ],
  },
  linux: {
    label: "Linux (Ubuntu)",
    emoji: "🐧",
    steps: [
      { scr: "rl-protect", title: "Bo'limni himoyalang", body: "Fayl qaysi bo'limda bo'lganini lsblk bilan aniqlang va uni uzing yoki faqat o'qish rejimiga o'tkazing. Tizim bo'limi bo'lsa — Live USB (Try Ubuntu) dan yuklab ishlang.", code: ["lsblk -f", "sudo umount /dev/sdb1", "sudo mount -o remount,ro /dev/sdb1"], warn: "Natijani hech qachon o'sha bo'limga saqlamang." },
      { scr: "rl-trash", title: "Savatdan tiklash (Fayllar ilovasi)", body: "Fayllar ilovasi › chap panel › «Savat». Faylni tanlab yuqoridagi «Tiklash» tugmasini bosing — u asl jildiga qaytadi." },
      { scr: "rl-trashcli", title: "Savat terminalda", body: "Savat — oddiy jild: ~/.local/share/Trash. files — fayllarning o'zi, info — asl yo'li va sanasi. trash-cli paketi qulay buyruqlar beradi.", code: ["ls ~/.local/share/Trash/files", "sudo apt install trash-cli", "trash-list", "trash-restore"], bullets: ["rm bilan o'chirilgan fayl Savatga tushmaydi!", "O'rniga trash-put ishlatishni odat qiling"] },
      { scr: "rl-timeshift", title: "Timeshift snapshotlari", body: "Timeshift yoqilgan bo'lsa, o'chirishdan oldingi snapshotni tanlab «Ko'rish» bosing va faylni nusxalang. Butun tizimni tiklash shart emas.", code: ["sudo timeshift --list"], tip: "Standart sozlamada Timeshift uy jildini zaxiralamaydi — buni sozlamalarda yoqing." },
      { scr: "rl-dejadup", title: "«Zaxiralar» (Déjà Dup)", body: "Ubuntu'ning o'z zaxira ilovasi: «Tiklash» yorlig'ida sanani tanlab, faylni asl joyiga yoki boshqa jildga tiklang.", tip: "Hozirdanoq yoqing: tashqi disk yoki bulut, har kuni avtomatik." },
      { scr: "rl-ddrescue", title: "Avval disk tasvirini oling", body: "Ma'lumot juda muhim yoki disk shubhali bo'lsa, ddrescue bilan to'liq nusxa (image) oling va barcha tajribalarni nusxada qiling. Asl disk zararsiz qoladi.", code: ["sudo apt install gddrescue", "sudo ddrescue -d /dev/sdb1 /mnt/boshqa/disk.img /mnt/boshqa/disk.map"], bullets: ["Maqsad disk manbadan katta bo'lsin", "disk.map — to'xtab qolsa, davom ettirish uchun"] },
      { scr: "rl-photorec", title: "PhotoRec (testdisk paketi)", body: "Matnli interfeys: disk → bo'lim → fayl tizimi (ext2/3/4 yoki Other) → Free yoki Whole → saqlash jildi (boshqa disk) → C. Natija recup_dir.* jildlarida.", code: ["sudo apt install testdisk", "sudo photorec /d ~/Tiklangan/ /dev/sdb1"] },
      { scr: "rl-extundelete", title: "extundelete (ext3/ext4)", body: "ext jurnalidan inode ma'lumotini izlaydi va fayl nomi bilan tiklashga urinadi. Bo'lim uzilgan bo'lishi shart. Zamonaviy ext4 da natija kafolatlanmaydi — bo'lmasa PhotoRec'ga qayting.", code: ["sudo extundelete /dev/sdb1 --restore-file Documents/referat.odt", "sudo extundelete /dev/sdb1 --restore-all --after $(date -d '1 hour ago' +%s)"] },
      { scr: "rl-trim", title: "SSD va TRIM", body: "SSD da fstrim haftada bir marta bo'sh bloklarni tozalaydi. TRIM o'tgach ma'lumot qaytmaydi. Tiklash rejalashtirilsa, avval TRIM ni to'xtating. Jismoniy nosozlikda — mutaxassis.", code: ["systemctl status fstrim.timer", "sudo systemctl stop fstrim.timer"] },
    ],
  },
  mac: {
    label: "macOS",
    emoji: "🍎",
    steps: [
      { scr: "rm-undo", title: "Darhol ⌘ + Z", body: "Finder'da o'chirishdan keyin darhol ⌘ + Z — «Undo Move to Trash». Keyin diskka yangi narsa yozishni to'xtating.", keys: "⌘ + Z" },
      { scr: "rm-trash", title: "Trash › Put Back", body: "Dock'dagi Trash'ni oching, fayl ustida o'ng tugma › «Put Back» — fayl asl jildiga qaytadi.", bullets: ["Jild: ~/.Trash", "«Delete Immediately» qilingan fayl Trash'da bo'lmaydi"] },
      { scr: "rm-tm", title: "Time Machine", body: "Menyu qatoridagi Time Machine › «Browse Time Machine Backups». Fayl turgan jildni ochib, o'ngdagi vaqt chizig'idan o'chirishdan oldingi sanani tanlang, faylni belgilab «Restore».", tip: "Sozlash: System Settings › General › Time Machine › zaxira diskini qo'shing." },
      { scr: "rm-snap", title: "Mahalliy snapshotlar (tmutil)", body: "Time Machine disk ulanmagan bo'lsa ham macOS ba'zan ichki diskda mahalliy snapshot saqlaydi. Terminalda tekshiring.", code: ["tmutil listbackups", "tmutil listlocalsnapshots /"] },
      { scr: "rm-icloud", title: "iCloud: Recently Deleted", body: "icloud.com › Drive › «Recently Deleted» yoki Finder › iCloud Drive › Recently Deleted: 30 kun saqlanadi. Rasmlar — Photos › «Recently Deleted» albomi." },
      { scr: "rm-versions", title: "Hujjat versiyalari", body: "Pages, Numbers, Keynote, TextEdit versiyalarni o'zi saqlaydi: File › Revert To › Browse All Versions. O'zgartirib yuborilgan hujjat uchun ham ishlaydi." },
      { scr: "rm-tools", title: "Tiklash dasturlari va Apple SSD", body: "Tashqi disk, flesh yoki SD karta uchun Disk Drill yoki PhotoRec (brew install testdisk) ishlaydi. Apple Silicon va T2 Mac'larning ichki SSD si doim shifrlangan va TRIM yoqiq — o'chirilgan fayl dasturlar bilan deyarli tiklanmaydi.", code: ["brew install testdisk", "sudo photorec"], warn: "Mac uchun zaxira — yagona ishonchli yo'l." },
      { scr: "rm-firstaid", title: "Disk Utility va mutaxassis", body: "Disk ko'rinmasa yoki xato bersa: Disk Utility › diskni tanlang › «First Aid». Hal bo'lmasa — Apple Support yoki ma'lumot tiklash laboratoriyasi." },
    ],
  },
};

export default function RecoveryGuide() {
  const [os, setOs] = useState<OS>("win");
  const g = guides[os];
  const steps: Step[] = g.steps.map(({ scr, ...s }) => ({ ...s, visual: <OsSim def={REC[scr]} /> }));
  return (
    <div style={{ marginTop: 24 }}>
      <h2>Fayl o&apos;chirilganda aslida nima bo&apos;ladi? — o&apos;zingiz sinab ko&apos;ring</h2>
      <p style={{ color: "var(--muted)", maxWidth: 760 }}>
        Tugmalarni ketma-ket bosing va disk ichida nima o&apos;zgarishini kuzating. HDD va SSD ni almashtirib, natijani solishtiring.
      </p>
      <DeletionSim />
      <h2>Tizim bo&apos;yicha bosqichma-bosqich tiklash</h2>
      <div className="tabs">
        {(Object.keys(guides) as OS[]).map((k) => (
          <button key={k} className={`tab${os === k ? " on" : ""}`} onClick={() => setOs(k)}>
            {guides[k].emoji} {guides[k].label} · {guides[k].steps.length} qadam
          </button>
        ))}
      </div>
      <Stepper key={os} steps={steps} autoMs={10000} />
    </div>
  );
}
