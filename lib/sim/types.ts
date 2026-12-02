import type * as THREE from "three";

export type Vec3 = [number, number, number];

export type CableDef = {
  from: Vec3; // kabel boshlanadigan nuqta (masalan quvvat bloki porti)
  via: Vec3[]; // oraliq nuqtalar
  color: number;
  radius?: number;
  end?: Vec3; // ulagichdan kabel chiqish nuqtasi (ulagich lokal koordinatasida)
};

export type PartDef = {
  id: string;
  type: string; // slot.type bilan mos kelishi kerak
  name: string;
  emoji: string;
  group: string;
  desc: string;
  fact: string;
  where: string; // qayerga o'rnatiladi
  slot: string; // asosiy slot (avto-yig'ish va drag tekisligi uchun)
  requires?: string[]; // avval o'rnatilishi kerak bo'lgan qismlar (id yoki type)
  why?: string; // requires bajarilmaganda tushuntirish
  build: () => THREE.Object3D;
  /** asosiy xususiyatlar: [nomi, qiymati] — hover va ma'lumot panelida */
  specs?: [string, string][];
  /** qanday o'rnatiladi — bosqichlar (demo rejimida ham ko'rsatiladi) */
  steps?: string[];
  cable?: CableDef;
  view?: string; // tortilganda kamera shu ko'rinishga o'tadi
};

export type SlotDef = {
  id: string;
  type: string;
  pos: Vec3;
  rot?: Vec3;
  explode: Vec3;
  label: string;
  hint: string;
};

export type ViewDef = { id: string; label: string; pos: Vec3; target: Vec3 };

export type BootReport = {
  ok: boolean;
  title: string;
  detail: string;
  lines: string[]; // POST ekranida chiqadigan qatorlar
  beeps: number;
  screen: "off" | "post" | "nodisplay";
};

export type Scenario = {
  id: "pc" | "laptop";
  title: string;
  intro: string;
  buildStatic: (root: THREE.Group) => { led?: THREE.Mesh };
  parts: PartDef[];
  slots: SlotDef[];
  order: string[]; // tavsiya etilgan yig'ish tartibi
  views: ViewDef[];
  startView: string;
  bootCheck: (placed: Set<string>) => BootReport;
  screenPart: string; // ekran texturasi joylanadigan qism id
  screenSize: [number, number];
};

/** Qism ichidagi alohida element (masalan, platadagi slot yoki ulagich): mesh.userData.feature */
export type Feature = { name: string; desc: string };
