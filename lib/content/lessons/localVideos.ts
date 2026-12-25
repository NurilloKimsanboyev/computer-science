/**
 * Saytning o'zida turgan video darslar (public/videos). Kalit — shu videoning YouTube id'si.
 * "Materiallar"da YouTube havolasi turaveradi, sahifada esa o'z pleyerimiz ochiladi:
 * begona videolar va reklama chiqmaydi.
 * Yangi video: faylni public/videos/... ga qo'ying va shu yerga qator qo'shing.
 */
const win = (slug: string) => ({ src: `/videos/windows/${slug}.mp4`, poster: `/videos/windows/${slug}.jpg` });

const localVideos: Record<string, { src: string; poster: string }> = {
  lru105j7TlM: win("start"),
  n2oULwOWgCs: win("desktop"),
  awyPxDNuooA: win("window"),
  qfcXRhXu1n0: win("programs"),
  F_TvLiFee3Y: win("settings"),
  xyZljwaOwYE: win("accounts"),
  dhrOE3e9Q14: win("update"),
  kJZyajSpbFo: win("task-manager"),
  c0Aln36bDgw: win("printer"),
  "FkhSK-90Kpo": win("slow"),
};

export const localVideo = (youtubeId: string | undefined) => (youtubeId ? localVideos[youtubeId] : undefined) ?? null;
