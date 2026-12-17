# Kompyuter Akademiyasi (UniBilim) — loyiha xaritasi

Mustaqil o'rganuvchilar uchun o'zbek tilidagi onlayn ta'lim platformasi. **Next.js 15 (App Router) + React 19 + TypeScript**,
stil: qo'lda yozilgan `app/globals.css` + Tailwind v4 (faqat `tw:` prefiksi bilan, `app/ui.css`), ma'lumotlar bazasi: Supabase (`supabase/`).

## Papkalar
- `app/` — sahifalar va `api/` route'lar. Bo'lim stillari: `speaking.css`, `english.css`, `sat.css`, `si.css`; telefon/Mini App: `mobile.css`.
- `features/<bo'lim>/` — bo'lim komponentlari (speaking, typing, english, sat, si, office, ...).
- `components/layout/` — `Shell.tsx` (yuqori panel, menyu), `TelegramMiniApp.tsx` (Mini App rejimi), `CommandPalette.tsx`.
- `lib/server/` — faqat server: auth, telegram, store, speaking (baholash). `lib/content/` — dars va katalog ma'lumotlari.

## Muhim qoidalar
- Qat'iy CSP (`middleware.ts`, nonce bilan): inline skript/stil qo'shishdan oldin shuni tekshiring.
- Dizayn tokenlari `globals.css` boshida (`--bg --panel --line --brand ...`), kun/tun: `[data-theme]`.
- **Telegram Mini App**: `<html class="tg-app">` (layout'dagi bootstrap skript qo'yadi). Typing u yerda yashirin,
  kirish `/api/auth/telegram/webapp` (initData imzosi bilan). Oddiy brauzerda hech narsa o'zgarmaydi.
- **Speaking**: nutqni matnga o'girish brauzerning Web Speech API'sida (`lib/speaking/client/recognize.ts`);
  Telegram/Instagram WebView'da ishlamaydi — shuning uchun Mini App'da imtihon tashqi brauzerda ochiladi.

## Buyruqlar
`npm run dev` · `npx tsc --noEmit` (tip tekshiruvi) · `npm run build`

## O'qimang / o'zgartirmang (token tejash)
`node_modules/`, `.next/`, `.git/`, `.data/`, `public/` (rasm/audio), `package-lock.json`, `tsconfig.tsbuildinfo`,
`lib/speaking/multilevel.json` (katta savollar banki — kerak bo'lsa `grep` bilan qidiring), `SETUP.md` (faqat o'rnatish uchun).
