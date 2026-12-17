-- Kompyuter Akademiyasi — Supabase sxemasi (v2: faqat yozma topshiriqlar)
-- Supabase → SQL Editor ga to'liq joylab, "Run" bosing.

create extension if not exists "pgcrypto";

create table if not exists groups (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,
  name        text not null,
  created_at  timestamptz not null default now()
);
-- Guruhga ochilgan darslar: {"/hardware/cpu": "2026-11-26T10:00:00Z", ...}
alter table groups add column if not exists unlocks jsonb not null default '{}'::jsonb;

create table if not exists students (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  phone         text not null unique,
  pin_hash      text not null,
  group_id      uuid references groups(id) on delete set null,
  approved      boolean not null default false,   -- ustoz tasdiqlamaguncha topshiriq ko'rinmaydi
  sv            int not null default 0,           -- sessiya versiyasi: PIN tiklanganda/chiqarilganda oshadi, eski sessiyalar bekor bo'ladi
  fail_count    int not null default 0,
  lock_level    int not null default 0,           -- ketma-ket bloklanishlar: 10 daq → 30 daq → 1.5 soat ...
  locked_until  timestamptz,
  last_seen     timestamptz,
  created_at    timestamptz not null default now()
);
create index if not exists students_group_idx on students(group_id);

create table if not exists progress (
  student_id  uuid primary key references students(id) on delete cascade,
  data        jsonb not null default '{}'::jsonb,   -- brauzerdan kelgan TAXMINIY faollik (baho emas)
  meta        jsonb not null default '{}'::jsonb,   -- server hisob-kitobi (tezlik chegarasi)
  updated_at  timestamptz not null default now()
);

create table if not exists assignments (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  description  text not null default '',
  kind         text not null default 'text' check (kind = 'text'),
  config       jsonb not null default '{}'::jsonb,  -- {max, hard_deadline, questions:[{q, ref}]}  (ref — faqat ustozga)
  group_id     uuid references groups(id) on delete cascade,   -- null = hamma guruhlar
  due_at       timestamptz,
  published    boolean not null default false,
  created_at   timestamptz not null default now()
);

create table if not exists submissions (
  id                 uuid primary key default gen_random_uuid(),
  assignment_id      uuid not null references assignments(id) on delete cascade,
  student_id         uuid not null references students(id) on delete cascade,
  answer             jsonb not null default '{}'::jsonb,   -- {answers:[...]}
  score              numeric,
  max_score          numeric,
  status             text not null default 'submitted' check (status in ('submitted','graded')),
  feedback           text not null default '',
  first_submitted_at timestamptz not null default now(),   -- o'zgarmaydi (server soati)
  submitted_at       timestamptz not null default now(),   -- oxirgi tahrir (server soati)
  edits              int not null default 0,
  graded_at          timestamptz,
  created_at         timestamptz not null default now(),
  unique (assignment_id, student_id)
);
create index if not exists submissions_student_idx on submissions(student_id);

-- Barcha jadvallar faqat server (service_role kaliti) orqali ishlaydi.
-- RLS yoqilgan va hech qanday policy yo'q: anon kalit bilan hech narsa o'qib bo'lmaydi.
alter table groups      enable row level security;
alter table students    enable row level security;
alter table progress    enable row level security;
alter table assignments enable row level security;
alter table submissions enable row level security;

/* ───────── v3: mustaqil (pullik) o'quvchilar, to'lovlar, AI ustoz ───────── */
alter table students add column if not exists plan text not null default 'group';   -- 'group' | 'self'
alter table students add column if not exists paid_until timestamptz;

-- Talaba "to'ladim" deb yuborgan xabarlar; ustoz tasdiqlaydi
create table if not exists payments (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references students(id) on delete cascade,
  months      int not null default 1,
  amount      int not null,
  note        text not null default '',
  status      text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_note  text not null default '',
  created_at  timestamptz not null default now(),
  decided_at  timestamptz
);
create index if not exists payments_status on payments(status);

-- Mustaqil o'quvchining darslari: qachon ochdi, qachon tugatdi (vaqt faqat serverda yoziladi)
create table if not exists lesson_log (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references students(id) on delete cascade,
  key         text not null,
  opened_at   timestamptz not null default now(),
  done_at     timestamptz,
  created_at  timestamptz not null default now(),
  unique (student_id, key)
);

-- AI ustozdan foydalanish (kunlik limit va xarajatni kuzatish)
create table if not exists ai_usage (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references students(id) on delete cascade,
  day         text not null,
  count       int not null default 0,
  in_tok      int not null default 0,
  out_tok     int not null default 0,
  created_at  timestamptz not null default now(),
  unique (student_id, day)
);

-- Sozlamalar (narx, karta, AI limiti) — dashboarddan o'zgartiriladi
create table if not exists settings (
  id          text primary key,
  data        jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);

alter table payments   enable row level security;
alter table lesson_log enable row level security;
alter table ai_usage   enable row level security;
alter table settings   enable row level security;

/* ───────── v4: ustoz ro'yxati — faqat shu raqamlar ro'yxatdan o'ta oladi ───────── */
create table if not exists roster (
  id          uuid primary key default gen_random_uuid(),
  group_id    uuid not null references groups(id) on delete cascade,
  phone       text not null,
  name        text not null default '',
  created_at  timestamptz not null default now(),
  unique (group_id, phone)
);
alter table roster enable row level security;
-- v5: bitta talaba bir nechta guruhda (paketda) bo'lishi mumkin
alter table roster drop constraint if exists roster_phone_key;
create unique index if not exists roster_group_phone on roster(group_id, phone);

-- v5: guruh qaysi paket va necha soatlik variant bo'yicha o'qiydi
alter table groups add column if not exists package text;
alter table groups add column if not exists hours int not null default 24;

/* ───────── v6: o'qituvchilar va qo'shimcha materiallar (video, matn, havola) ───────── */
create table if not exists teachers (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  phone       text not null unique,
  pass_hash   text not null,
  active      boolean not null default true,
  sv          int not null default 0,
  created_at  timestamptz not null default now()
);
-- Bo'lim yoki darsga qo'shilgan materiallar. Video serverga yuklanmaydi: faqat YouTube/Vimeo/Drive havolasi saqlanadi.
create table if not exists contents (
  id          uuid primary key default gen_random_uuid(),
  key         text not null,                 -- dars yoki bo'lim manzili, masalan /hardware/cpu yoki /hardware
  kind        text not null check (kind in ('video','note','link')),
  title       text not null default '',
  body        text not null default '',
  url         text not null default '',
  author_id   text not null,
  author_name text not null,
  published   boolean not null default true,
  sort        int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz
);
create index if not exists contents_key on contents(key);
alter table teachers enable row level security;
alter table contents enable row level security;

/* ───────── v7: yo'nalishlar katalogi va blokli darslar (dashboarddan tahrirlanadi) ───────── */
create table if not exists tracks (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  kind        text not null default 'custom' check (kind in ('builtin','custom')),
  title       text not null,
  emoji       text not null default '📘',
  summary     text not null default '',
  category    text not null default '',
  level       text not null default 'boshlang''ich',
  access      text not null default 'group' check (access in ('open','group')),
  status      text not null default 'draft' check (status in ('draft','published')),
  author_id   text not null default '',
  author_name text not null default '',
  sort        int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz
);
create table if not exists lessons (
  id          uuid primary key default gen_random_uuid(),
  track_id    uuid not null references tracks(id) on delete cascade,
  slug        text not null,
  title       text not null,
  module      text not null default '',
  sort        int not null default 0,
  blocks      jsonb not null default '[]'::jsonb,   -- ishchi nusxa
  pub         jsonb,                                 -- e'lon qilingan nusxa {title, module, blocks}
  status      text not null default 'draft' check (status in ('draft','review','published')),
  review_note text not null default '',
  author_id   text not null default '',
  author_name text not null default '',
  reviewed_by text not null default '',
  reviewed_at timestamptz,
  version     int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz,
  unique (track_id, slug)
);
create table if not exists lesson_versions (
  id          uuid primary key default gen_random_uuid(),
  lesson_id   uuid not null references lessons(id) on delete cascade,
  version     int not null,
  title       text not null,
  module      text not null default '',
  blocks      jsonb not null,
  saved_by    text not null default '',
  created_at  timestamptz not null default now()
);
create index if not exists lessons_track on lessons(track_id);
create index if not exists lesson_versions_lesson on lesson_versions(lesson_id);
alter table tracks enable row level security;
alter table lessons enable row level security;
alter table lesson_versions enable row level security;

/* ───────── ESKI (v1) SXEMANI ALLAQACHON ISHGA TUSHIRGAN BO'LSANGIZ ─────────
   Yuqoridagi "create table if not exists" mavjud jadvallarga tegmaydi.
   Quyidagilarni alohida ishga tushiring (avval test/typing topshiriqlarini o'chiring):

   delete from assignments where kind <> 'text';
   alter table assignments drop constraint if exists assignments_kind_check;
   alter table assignments add constraint assignments_kind_check check (kind = 'text');
   alter table students add column if not exists approved boolean not null default false;
   alter table students add column if not exists sv int not null default 0;
   alter table students add column if not exists lock_level int not null default 0;
   alter table progress add column if not exists meta jsonb not null default '{}'::jsonb;
   alter table submissions add column if not exists first_submitted_at timestamptz not null default now();
   alter table submissions add column if not exists edits int not null default 0;
   update students set approved = true;   -- eski talabalarni tasdiqlangan deb belgilash
*/

/* ───────── v8: bepul darslar + obuna / kursni alohida sotib olish (guruhlarsiz) ───────── */
-- access: 'open' — bepul, hammaga; 'paid' — obuna yoki alohida xarid bilan ('group' — eski qiymat, bepul deb hisoblanadi)
alter table tracks drop constraint if exists tracks_access_check;
alter table tracks add constraint tracks_access_check check (access in ('open','group','paid'));
alter table tracks add column if not exists price int not null default 0;
alter table tracks alter column access set default 'open';
update tracks set access = 'open' where access = 'group';

-- To'lov turi: 'sub' — oylik obuna, 'track' — bitta kursni sotib olish
alter table payments add column if not exists kind text not null default 'sub';
alter table payments add column if not exists track_id uuid references tracks(id) on delete set null;

-- Sotib olingan kurslar (muddatsiz)
create table if not exists purchases (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references students(id) on delete cascade,
  track_id    uuid not null references tracks(id) on delete cascade,
  payment_id  uuid,
  created_at  timestamptz not null default now(),
  unique (student_id, track_id)
);
alter table purchases enable row level security;

-- ============ v9: o'yinlar reytingi (kunlik / haftalik) ============
-- Har o'quvchining har o'yin bo'yicha KUNLIK eng yaxshi natijasi. Haftalik reyting shu kunlardan yig'iladi.
create table if not exists game_scores (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references students(id) on delete cascade,
  game        text not null,
  day         date not null,                 -- Toshkent vaqti bo'yicha sana
  score       int  not null default 0,
  name        text not null default '',      -- reytingda ko'rsatiladigan ism (yozilgan paytdagi)
  updated_at  timestamptz not null default now(),
  unique (student_id, game, day)
);
create index if not exists game_scores_board on game_scores (game, day, score desc);
alter table game_scores enable row level security;

-- ============ v10: Telegram orqali kirish ============
alter table students add column if not exists tg_id text unique;
alter table students add column if not exists tg_username text;
create table if not exists tg_logins (
  id            uuid primary key default gen_random_uuid(),
  token         text not null unique,          -- havoladagi bir martalik token
  nonce_hash    text not null,                 -- brauzer cookie'sining sha256 si
  status        text not null default 'pending' check (status in ('pending','ok','used')),
  tg_id         text,
  tg_name       text,
  tg_username   text,
  origin        text,
  created_at    timestamptz not null default now(),
  confirmed_at  timestamptz
);
alter table tg_logins enable row level security;
-- eski so'rovlarni vaqti-vaqti bilan tozalash:  delete from tg_logins where created_at < now() - interval '1 day';

-- ============ v11: sayt tarjimasi keshi (UZ → RU/EN, AI) ============
create table if not exists translations (
  id          uuid primary key default gen_random_uuid(),
  k           text not null unique,        -- til + matn xeshi
  lang        text not null check (lang in ('ru','en')),
  src         text not null,
  out         text not null,
  created_at  timestamptz not null default now()
);
alter table translations enable row level security;

-- ============ v12: Speaking imtihoni (Multilevel CEFR; IELTS — zaxira) ============
create table if not exists speaking_exams (
  id          text primary key,                 -- masalan 20261205-ab12c
  student_id  uuid references students(id) on delete cascade,  -- null = ustoz/administrator sinovi
  kind        text not null default 'multilevel' check (kind in ('multilevel','ielts')),
  status      text not null default 'recording',
  day         text not null,                    -- Toshkent sanasi (kunlik limit uchun)
  data        jsonb not null default '{}'::jsonb, -- savollar, transkriptlar, AI baholash, Telegram holati
  created_at  timestamptz not null default now()
);
create index if not exists speaking_exams_student on speaking_exams (student_id, day);
create index if not exists speaking_exams_created on speaking_exams (created_at desc);
alter table speaking_exams enable row level security;

-- O'quvchi hisobini Telegram botga ulash (natijalarni botga yuborish uchun)
create table if not exists tg_links (
  token       text primary key,
  student_id  uuid not null references students(id) on delete cascade,
  used        boolean not null default false,
  created_at  timestamptz not null default now()
);
alter table tg_links enable row level security;
-- Audio yozuvlar Supabase Storage'dagi "speaking" (yopiq) bucketida saqlanadi — sayt uni birinchi yozuvda o'zi yaratadi.

-- ============ v13: "Sun'iy intellekt 0 dan" kursi (moslashuvchan, gamifikatsiyalangan) ============
create table if not exists si_progress (
  student_id      uuid primary key references students(id) on delete cascade,
  name            text not null default '',          -- reyting uchun qisqa ism ("Alisher V.")
  data            jsonb not null default '{}'::jsonb, -- darslar holati, boss natijalari, faol kunlar
  meta            jsonb not null default '{}'::jsonb, -- kunlik cheklovlar (aldashga qarshi)
  xp              integer not null default 0,
  mastered        integer not null default 0,
  first_mastered  integer not null default 0,         -- birinchi urinishda o'zlashtirilgan darslar
  first_rate      integer not null default 0,         -- birinchi urinishlar o'rtacha %
  active7         integer not null default 0,         -- oxirgi 7 kundagi faol kunlar
  streak          integer not null default 0,
  week_xp         integer not null default 0,
  updated_at      timestamptz not null default now()
);
create index if not exists si_progress_xp on si_progress (xp desc);
create index if not exists si_progress_fast on si_progress (first_mastered desc);
create index if not exists si_progress_active on si_progress (active7 desc);
create index if not exists si_progress_week on si_progress (week_xp desc);
alter table si_progress enable row level security;

-- ============ v14: "Maxsus" tarif (jonli darslar, kengaytirilgan AI va Speaking) ============
alter table students add column if not exists pro_until timestamptz;

-- ============ v15: saytga kirishlar statistikasi (admin → Statistika) ============
-- Har bir qurilma (brauzer) uchun kuniga bitta qator. IP manzil saqlanmaydi.
create table if not exists visits (
  id          uuid primary key default gen_random_uuid(),
  day         date not null,                    -- Toshkent vaqti bo'yicha sana
  vid         text not null,                    -- qurilmaning tasodifiy identifikatori (localStorage)
  student_id  uuid references students(id) on delete set null, -- tizimga kirgan bo'lsa
  staff       boolean not null default false,   -- admin/o'qituvchi (statistikada hisobga olinmaydi)
  is_new      boolean not null default false,   -- saytga birinchi marta kirgan qurilma
  device      text,                             -- Telefon / Planshet / Kompyuter
  os          text,
  browser     text,
  country     text,
  region      text,
  city        text,
  lang        text,
  screen      text,
  ref         text,                             -- qayerdan kelgan (Google, Telegram, …)
  utm         text,
  landing     text,                             -- birinchi ochilgan sahifa
  last_path   text,
  pages       jsonb not null default '{}'::jsonb, -- {sahifa: ko'rishlar soni}
  views       integer not null default 0,
  first_at    timestamptz not null default now(),
  last_at     timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  unique (day, vid)
);
create index if not exists visits_day on visits (day, first_at);
create index if not exists visits_student on visits (student_id) where student_id is not null;
alter table visits enable row level security;

-- ============ v16: Speaking simulyatorining alohida oylik obunasi ============
alter table students add column if not exists speak_until timestamptz;  -- obuna tugash vaqti
alter table students add column if not exists speak_daily integer;      -- kuniga nechta imtihon (3 / 5 / 9)

-- ============ v17: SAT®ga tayyorlov kursi (alohida obuna va progress) ============
alter table students add column if not exists sat_until timestamptz;    -- SAT obunasi tugash vaqti
create table if not exists sat_progress (
  student_id  uuid primary key references students(id) on delete cascade,
  data        jsonb not null default '{}'::jsonb,  -- darslar holati, diagnostika va sinov imtihonlari natijalari
  updated_at  timestamptz not null default now()
);
alter table sat_progress enable row level security;

-- ============ v18: dars oxiridagi tekshiruv (test + AI savol-javob → o'zlashtirish foizi) ============
-- Bazadagi (Yo'nalishlar) darslar uchun AI tuzgan testlar keshi: dars matni o'zgarsa qayta tuziladi
create table if not exists lesson_checks (
  key         text primary key,                  -- /yonalish/<yo'nalish>/<dars>
  hash        text not null,                     -- dars matnining izi
  title       text not null default '',
  def         jsonb not null,                    -- {points, qs:[{q,o,a,why}]}
  created_at  timestamptz not null default now()
);
alter table lesson_checks enable row level security;
-- O'quvchining oxirgi urinishi: test natijasi, AI savollari darajasi va berilgan savollar
create table if not exists lesson_attempts (
  student_id  uuid not null references students(id) on delete cascade,
  key         text not null,
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now(),
  primary key (student_id, key)
);
alter table lesson_attempts enable row level security;
-- AI savol-javob kunlik hisoblagichi (rejim bo'yicha limit: Sozlamalar → check_daily)
create table if not exists check_usage (
  student_id  uuid not null references students(id) on delete cascade,
  day         date not null,
  count       integer not null default 0,
  primary key (student_id, day)
);
alter table check_usage enable row level security;

-- ============ v19: Ingliz tili bo'limi (ochiq material) — o'quvchi progressi ============
create table if not exists english_progress (
  student_id  uuid primary key references students(id) on delete cascade,
  data        jsonb not null default '{}'::jsonb,  -- grammatika darslari, so'zlar (takrorlash qutilari), testlar, kunlik reja
  updated_at  timestamptz not null default now()
);
alter table english_progress enable row level security;

-- ============ v20: Kirish faqat Telegram orqali, telefon raqamlari saqlanmaydi ============
-- Butun blokni bir marta, shu tartibda ishga tushiring.

-- 1) Guruh a'zoligi telefon o'rniga o'quvchi ID bo'yicha (ustoz o'quvchini o'zi qo'shadi).
--    Avval mavjud yozuvlar telefon orqali o'quvchiga bog'lanadi, keyin telefon ustuni o'chiriladi.
alter table roster add column if not exists student_id uuid references students(id) on delete cascade;
update roster r set student_id = s.id from students s where r.student_id is null and s.phone = r.phone;
delete from roster where student_id is null;
alter table roster drop constraint if exists roster_group_id_phone_key;
drop index if exists roster_group_phone;
alter table roster drop column if exists phone;
create unique index if not exists roster_group_student on roster(group_id, student_id);

-- 2) O'quvchilar: telefon va PIN endi ishlatilmaydi — barcha raqamlar o'chiriladi.
alter table students alter column phone drop not null;
alter table students alter column pin_hash drop not null;
update students set phone = null, pin_hash = null, fail_count = 0, lock_level = 0, locked_until = null;
-- Telegram'siz (telefon bilan ochilgan) hisoblarning sessiyalari bekor qilinadi
update students set sv = sv + 1 where tg_id is null;
-- Telegram username ham saqlanmaydi: faqat ism-familiya va kirish uchun Telegram ID
update students set tg_username = null;
update tg_logins set tg_name = null, tg_username = null;

-- 3) O'qituvchilar: Telegram orqali kirish, telefon va parol saqlanmaydi
alter table teachers add column if not exists tg_id text unique;
alter table teachers add column if not exists invite_hash text;
alter table teachers add column if not exists invite_exp timestamptz;
alter table teachers alter column phone drop not null;
alter table teachers alter column pass_hash drop not null;
update teachers set phone = null, pass_hash = null, sv = sv + 1;

-- 4) Kirish so'rovi kim uchun: o'quvchi yoki o'qituvchi; eski so'rovlar tozalanadi
alter table tg_logins add column if not exists kind text not null default 'student';
delete from tg_logins where created_at < now() - interval '1 day';

-- ============ v21: Fayl studiyasi — hujjat buyurtmalari ============
create table if not exists doc_jobs (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references students(id) on delete cascade,
  status      text not null default 'draft',
  tier        text not null default 'free',
  mode        text not null,
  lang        text not null default 'uz',
  request     text not null default '',
  files       jsonb not null default '[]'::jsonb,
  plan        jsonb,
  feedback    text not null default '',
  revisions   int not null default 0,
  result      jsonb,
  error       text not null default '',
  progress    text not null default '',
  claim       text not null default '',
  attempts    int not null default 0,
  in_tok      int not null default 0,
  out_tok     int not null default 0,
  purged      boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists doc_jobs_status on doc_jobs(status, updated_at);
create index if not exists doc_jobs_student on doc_jobs(student_id, created_at);
alter table doc_jobs enable row level security;
