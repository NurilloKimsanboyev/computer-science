/** Dashboarddan yaratilgan darslarning manzili: /yonalish/<yo'nalish>/<dars> */
export const DYN_RE = /^\/yonalish\/[a-z0-9][a-z0-9-]{1,59}\/[a-z0-9][a-z0-9-]{0,79}$/;
export const isDynKey = (k: string) => DYN_RE.test(k);
export const dynKey = (track: string, lesson: string) => `/yonalish/${track}/${lesson}`;

/** Lotin sarlavhadan manzil (slug) yasash: "Python asoslari" → "python-asoslari" */
export function slugify(x: string): string {
  return (
    x
      .toLowerCase()
      .replace(/[‘’ʻʼ'`]/g, "")
      .replace(/sh/g, "sh")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "yonalish"
  );
}

export const CATEGORIES = [
  "Kompyuter va ofis",
  "IT va dasturlash",
  "Internet, tarmoq va xavfsizlik",
  "Sun'iy intellekt",
  "Biznes va moliya",
  "Marketing va dizayn",
  "Kundalik raqamli hayot",
  "Kasbiy ko'nikmalar",
];
export const LEVELS = ["boshlang'ich", "o'rta", "yuqori"];
