# Fayl studiyasi worker'i (server kompyuter, Windows)

Sayt buyurtmani navbatga qo'yadi, bu dastur uni olib, DOCX/PDF tayyorlaydi. Kompyuterda port ochish kerak emas.

## Bir martalik sozlash
1. **Supabase → SQL Editor**: `supabase/schema.sql` faylini qayta Run qiling (yangi `doc_jobs` jadvali).
2. **Vercel → Environment Variables**: `DOC_WORKER_SECRET` qo'shing (kamida 24 belgi, tasodifiy), keyin qayta deploy qiling.
   Bu o'zgaruvchi bo'lmaguncha studiya yopiq turadi.
3. Server kompyuterida: Python 3.12, LibreOffice, Git o'rnating; repozitoriyani yuklab oling.
4. `worker\.env.example` dan nusxa olib `worker\.env` yarating va qiymatlarni yozing.
5. `worker\run.bat` ni ishga tushiring. Birinchi ishga tushishda kutubxonalarni o'zi o'rnatadi.

Kompyuter yonganda o'zi ishlashi uchun: `Win+R` → `shell:startup` → shu papkaga `run.bat` yorlig'ini qo'ying.
Quvvat sozlamalarida uyqu rejimini o'chiring.

## Sinov
`.env` da `DOC_AI_FAKE=1` bo'lsa AI chaqirilmaydi (pul sarflanmaydi). `python worker.py --once` navbatni bir marta bo'shatadi.

Sahifa: `https://<sayt>/studiya` (hozircha menyuga qo'shilmagan).
