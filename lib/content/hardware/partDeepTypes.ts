// Har bir qism uchun chuqur ma'lumot (tarix, ishlab chiqarish, qo'llanish, kelajak)
export type Deep = {
  w: string; // kim o'ylab topgan / qayerdan paydo bo'lgan
  t: [string, string][]; // xronologiya: [yil, voqea]
  m: string; // qayerda ishlab chiqariladi
  f: string; // bayroqlar
  u: string[]; // qo'llanish sohalari: "emoji Nomi"
  n: string; // hozirgi holat
  x: string; // kelajak
  s: [string, string][]; // 3 ta raqam (qiymat, izoh)
};
export type DeepMap = Record<string, Deep>; // kalit: `${slug}:${qism nomi}`
