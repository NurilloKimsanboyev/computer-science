import data from "./images.json";

export type PhotoInfo = { file: string; url: string; author: string; license: string };
export const photos = data as Record<string, PhotoInfo>;
export type PhotoId = keyof typeof data;

export const alt: Record<string, string> = {
  case: "Ochiq korpus ichidagi kompyuter: asosiy plata, protsessor sovutgichi, videokarta, disklar",
  cpu: "Intel Core i7 protsessori, yuqoridan ko'rinish",
  cpu2: "Intel Core i7 protsessori, perspektiv ko'rinish",
  ram: "DDR4 tezkor xotira moduli",
  motherboard: "Asosiy plata (Gigabyte, mATX, Intel LGA1150)",
  gpu: "ASUS GeForce videokarta (PCI Express)",
  ssd: "Samsung M.2 NVMe SSD",
  hdd: "Ochilgan 3.5 dyuymli qattiq disk (HDD)",
  psu: "ATX quvvat bloki (PSU)",
  psu2: "ATX quvvat bloki ichki tuzilishi",
  cooler: "Noctua protsessor sovutgichi (kuller)",
  heatpipe: "Issiqlik quvurlari (heat pipe) bor radiator",
  monitor: "Yassi LCD monitor",
  peripherals: "Simsiz klaviatura va sichqoncha",
  back: "Kompyuter korpusining orqa tomoni: portlar va kengaytirish slotlari",
};

export const commonsPage = (id: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(photos[id].file.replace(/ /g, "_"))}`;

export const slugPhotos: Record<string, string[]> = {
  cpu: ["cpu", "cpu2"],
  ram: ["ram"],
  motherboard: ["motherboard"],
  gpu: ["gpu"],
  storage: ["ssd", "hdd"],
  psu: ["psu", "psu2"],
  cooling: ["cooler", "heatpipe"],
  monitor: ["monitor"],
  peripherals: ["peripherals"],
  ports: ["back"],
};
