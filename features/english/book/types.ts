// Kitob o'qish oynasining umumiy tushunchalari. Manba (PDF yoki matn) sahifa chizadi va so'zlar o'rnini beradi;
// varaqlash, bosish, ovoz va belgilash hammasi uchun bir xil ishlaydi.
export type Paper = "krem" | "oq" | "tun";
export const PAPERS: Record<Paper, { bg: string; ink: string; soft: string }> = {
  krem: { bg: "#f8f1e2", ink: "#2b2418", soft: "#8a7a5e" },
  oq: { bg: "#ffffff", ink: "#161b26", soft: "#7b8494" },
  tun: { bg: "#171b22", ink: "#d3d7de", soft: "#7f8894" },
};
/** So'z: matni va sahifadagi o'rni (0..1 ulushlarda) */
export type Word = { t: string; x: number; y: number; w: number; h: number; line: number; brk?: boolean };
export type Ref = { p: number; i: number; at: number };
/** Ovoz bilan bir yo'la o'qiladigan bo'lak (gap). w — so'zlari va ularning matndagi boshlanish o'rni */
export type Unit = { text: string; w: Ref[]; /** butun xatboshining tayyor ovoz fayli bor; parts — boshqa ovoz uchun gaplari */ clip?: boolean; parts?: Unit[] };
export type Doc = {
  count: number;
  /** eni / bo'yi */
  ratio: number;
  /** birinchi sahifa — muqova: u kitobning o'ng tomonida yolg'iz turadi */
  cover: boolean;
  words(p: number): Promise<Word[]>;
  units(p: number): Promise<Unit[]>;
  /** g — sahifaning ekrandagi o'lchami (px), k — piksel zichligi */
  draw(p: number, c: HTMLCanvasElement, g: { w: number; h: number; k: number; paper: Paper }): Promise<void>;
  destroy?(): void;
};
export type Box = { w: number; h: number; font: number; paper: Paper };
/** Kitob: qismlardan (bob) iborat; har qism — alohida Doc */
export type Source = {
  id: string;
  title: string;
  sub: string;
  parts: string[];
  /** reflow — matn ekran o'lchamiga moslab teriladi (shriftni o'zgartirsa bo'ladi) */
  reflow: boolean;
  load(part: number, box: Box): Promise<Doc>;
};
