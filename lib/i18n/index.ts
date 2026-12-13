/**
 * Interfeys tarjimasi (UZ → RU / EN).
 * Sayt matni o'zbekcha yozilgan; RU/EN tanlanganda brauzer sahifadagi matnni almashtiradi:
 *   1) avval shu lug'atdan (qo'lda tarjima qilingan menyu, tugma, sarlavhalar),
 *   2) topilmasa — /api/translate orqali AI tarjima (serverda va brauzerda keshlanadi).
 * Kalit — matn tuguni (text node) ning bo'shliqlarsiz qiymati.
 */
export type Lang = "uz" | "ru" | "en";
export const LANGS: { id: Lang; short: string; name: string }[] = [
  { id: "uz", short: "UZ", name: "O'zbekcha" },
  { id: "ru", short: "RU", name: "Русский" },
  { id: "en", short: "EN", name: "English" },
];

type Pair = [ru: string, en: string];
const D: Record<string, Pair> = {
  // ── yuqori panel, menyu ──
  "UniBilim": ["UniBilim", "UniBilim"],
  "Dars, atama yoki o'yin qidirish…": ["Поиск уроков, терминов или игр…", "Search lessons, terms or games…"],
  "Ustoz paneli": ["Панель учителя", "Teacher panel"],
  "Kirish": ["Вход", "Sign in"],
  "Ro'yxatdan o'tish": ["Регистрация", "Sign up"],
  "Chiqish": ["Выйти", "Sign out"],
  "Asosiy mazmunga o'tish": ["Перейти к содержимому", "Skip to content"],
  "Barcha yo'nalishlar": ["Все направления", "All tracks"],
  "🧭 Barcha yo'nalishlar": ["🧭 Все направления", "🧭 All tracks"],
  "AKT atamalari": ["Термины ИКТ", "IT glossary"],
  "Ustoz rejimi:": ["Режим учителя:", "Teacher mode:"],
  "Progress:": ["Прогресс:", "Progress:"],
  "Kompyuter qismlari": ["Устройство компьютера", "Computer hardware"],
  "Shortkeylar": ["Горячие клавиши", "Keyboard shortcuts"],
  "Word · Excel · PowerPoint": ["Word · Excel · PowerPoint", "Word · Excel · PowerPoint"],
  "OS o'rnatish": ["Установка ОС", "Installing an OS"],
  "Internet": ["Интернет", "Internet"],
  "Xavfsizlik": ["Безопасность", "Security"],
  "Fayllar va jildlar": ["Файлы и папки", "Files and folders"],
  "Fayllar va papkalar": ["Файлы и папки", "Files and folders"],
  "Kompyuter tarmoqlari": ["Компьютерные сети", "Computer networks"],
  "Typing (tez yozish)": ["Слепая печать", "Touch typing"],
  "Dasturlash asoslari": ["Основы программирования", "Programming basics"],
  "AI va prompt engineering": ["ИИ и промпт-инжиниринг", "AI and prompt engineering"],
  "Kompyuter yig'ish (3D)": ["Сборка компьютера (3D)", "PC building (3D)"],
  "Quiz va mashq": ["Тесты и упражнения", "Quizzes and practice"],
  "Darslar (0 dan Pro gacha)": ["Уроки (с нуля до профи)", "Lessons (zero to pro)"],
  "Tezlik testi": ["Тест скорости", "Speed test"],
  "Erkin kod maydoni": ["Свободный редактор кода", "Code playground"],
  "Prompt laboratoriyasi": ["Лаборатория промптов", "Prompt lab"],
  "Shortkey mashqi": ["Тренировка горячих клавиш", "Shortcut drill"],
  "📋 Yo'nalish sahifasi": ["📋 Страница направления", "📋 Track page"],
  "📝 Topshiriqlar": ["📝 Задания", "📝 Assignments"],
  "Bosh sahifa": ["Главная", "Home"],
  "Yo'nalishlar": ["Направления", "Tracks"],
  "Python asoslari": ["Основы Python", "Python basics"],
  "Excel: formulalar, tahlil va hisobotlar": ["Excel: формулы, анализ и отчёты", "Excel: formulas, analysis and reports"],
  "Amaliy IT va kompyuter kurslari": ["Практические курсы по IT и компьютеру", "Hands-on IT and computer courses"],

  // ── bosh sahifa ──
  "Ko'rib tushuning,": ["Смотрите и понимайте,", "See it, understand it,"],
  "sinab o'rganing.": ["учитесь на практике.", "learn by doing."],
  "Darslarni ko'rish →": ["Смотреть уроки →", "Browse lessons →"],
  "🤔 Menga qaysi yo'nalish mos?": ["🤔 Какое направление мне подходит?", "🤔 Which track suits me?"],
  "Barcha darslar o'zbek tilida, lotin va kirillda": ["Все уроки на узбекском, латиница и кириллица", "All lessons in Uzbek, Latin and Cyrillic"],
  "Har darsda mashq, test yoki kod maydoni": ["В каждом уроке — практика, тест или редактор кода", "Every lesson has practice, a quiz or a code editor"],
  "Asosiy darslar bepul, ro'yxatdan o'tmasdan": ["Основные уроки бесплатны, без регистрации", "Core lessons are free, no sign-up needed"],
  "Savol tug'ilsa — AI ustoz 24/7 yordam beradi": ["Есть вопрос — ИИ-учитель поможет 24/7", "Got a question? The AI tutor helps 24/7"],
  "yo'nalish": ["направлений", "tracks"],
  "dars": ["уроков", "lessons"],
  "shortkey": ["горячих клавиш", "shortcuts"],
  "simulyator": ["симулятор", "simulator"],
  "Nimadan boshlaysiz?": ["С чего начнёте?", "Where will you start?"],
  "Barchasi": ["Все", "All"],
  "Interaktiv bo'limlar": ["Интерактивные разделы", "Interactive sections"],
  "Faqat o'qimang — sinab ko'ring": ["Не только читайте — пробуйте", "Don't just read — try it"],
  "Qanday ishlaydi": ["Как это работает", "How it works"],
  "Uch qadam": ["Три шага", "Three steps"],
  "Ko'p beriladigan savollar": ["Частые вопросы", "FAQ"],
  "Birinchi darsni bugun oching": ["Откройте первый урок сегодня", "Open your first lesson today"],
  "📄 Kurslar va o'quv rejalar": ["📄 Курсы и учебные планы", "📄 Courses and curricula"],
  "⭐ Obuna va maxsus kurslar": ["⭐ Подписка и спецкурсы", "⭐ Subscription and special courses"],
  "Obuna va maxsus kurslar": ["Подписка и спецкурсы", "Subscription and special courses"],
  "📈 Sizning progressingiz": ["📈 Ваш прогресс", "📈 Your progress"],
  "Batafsil o'rganish →": ["Подробнее →", "Learn more →"],
  "Kompyuter": ["Компьютер", "Computer"],
  "Sun'iy intellekt": ["Искусственный интеллект", "Artificial intelligence"],
  "Dasturlash": ["Программирование", "Programming"],

  // ── katalog ──
  "Amaliy darslar. Qidiring yoki toifani tanlang.": ["Практические уроки. Ищите или выберите категорию.", "Hands-on lessons. Search or pick a category."],
  "Har qanday daraja": ["Любой уровень", "Any level"],
  "Faqat bepul": ["Только бесплатные", "Free only"],
  "Hammasi": ["Все", "All"],
  "Kompyuter va ofis": ["Компьютер и офис", "Computer and office"],
  "IT va dasturlash": ["IT и программирование", "IT and programming"],
  "Internet, tarmoq va xavfsizlik": ["Интернет, сети и безопасность", "Internet, networks and security"],
  "Bepul": ["Бесплатно", "Free"],
  "Samarali": ["Эффективный", "Effective"],
  "Maxsus": ["Особый", "Special"],
  "🌱 Boshlash rejasi": ["🌱 Тариф «Старт»", "🌱 Start plan"],
  "Boshlash, Samarali va Maxsus rejalar": ["Тарифы «Старт», «Эффективный» и «Особый»", "Start, Effective and Special plans"],
  "Rejalar va maxsus kurslar": ["Тарифы и особые курсы", "Plans and special courses"],
  "Mening rejam": ["Мой тариф", "My plan"],
  "Rejani tanlash": ["Выбрать тариф", "Choose a plan"],
  "⭐ Obuna bilan": ["⭐ По подписке", "⭐ Subscription"],
  "🔎 Mos darslar:": ["🔎 Подходящие уроки:", "🔎 Matching lessons:"],
  "boshlang'ich": ["начальный", "beginner"],
  "o'rta": ["средний", "intermediate"],
  "yuqori": ["продвинутый", "advanced"],

  // ── 3D ──
  "🧊 3D model": ["🧊 3D-модель", "🧊 3D model"],
  "▶ Avtomatik": ["▶ Автоматически", "▶ Autoplay"],
  "⏸ To'xtatish": ["⏸ Пауза", "⏸ Pause"],
  "▶ Ishlash jarayoni": ["▶ Как это работает", "▶ How it works"],
  "🖥️ Kompyuter": ["🖥️ Компьютер", "🖥️ Computer"],
  "💻 Noutbuk": ["💻 Ноутбук", "💻 Laptop"],
  "⚛️ Kvant kompyuter": ["⚛️ Квантовый компьютер", "⚛️ Quantum computer"],

  // ── umumiy ──
  "← Oldingi": ["← Назад", "← Previous"],
  "Keyingi →": ["Далее →", "Next →"],
  "Saqlash": ["Сохранить", "Save"],
  "Bekor qilish": ["Отмена", "Cancel"],
  "Yuborish": ["Отправить", "Send"],
  "Tekshirish": ["Проверить", "Check"],
  "Qayta boshlash": ["Начать заново", "Restart"],
  "Boshlash": ["Начать", "Start"],
  "▶ Boshlash": ["▶ Начать", "▶ Start"],
  "Natija": ["Результат", "Result"],
  "Javob": ["Ответ", "Answer"],
  "Savol": ["Вопрос", "Question"],
  "Ism va familiya": ["Имя и фамилия", "Full name"],
  "Telefon raqam": ["Номер телефона", "Phone number"],
};

export function dictLookup(src: string, lang: Lang): string | undefined {
  if (lang === "uz") return undefined;
  const p = D[src];
  return p ? p[lang === "ru" ? 0 : 1] : undefined;
}
