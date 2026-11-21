# Kompyuter Akademiyasi

Kompyuter savodxonligi kursi uchun interaktiv Next.js (App Router, TypeScript) web ilova.

## Ishga tushirish

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Tuzilma

- `app/` — sahifalar: `/hardware`, `/shortcuts`, `/office`, `/install`
- `lib/*.ts` — barcha kontent (matnlar) shu yerda; yangi dars qo'shish uchun faqat shu fayllarni tahrirlang
- `components/visuals/` — animatsiyali SVG infografikalar
- `components/` — Stepper, Ribbon, ShortcutList, FormulaDemo, DataFlow va boshqalar

Ctrl + K — butun sayt bo'yicha qidiruv.

## Talabalar, topshiriqlar va dashboard

`/login` (talaba), `/assignments` (topshiriqlar), `/dashboard` (ustoz paneli). Sozlash: **SETUP.md**.

Vercel ga deploy: loyihani GitHub ga yuklab, vercel.com da import qiling.
