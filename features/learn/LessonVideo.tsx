import { getStore } from "@/lib/server/store";
import { byOrder, publicContent } from "@/lib/server/contents";
import { parseVideo } from "@/lib/content/hardware/media";
import { localVideo } from "@/lib/content/lessons/localVideos";
import { fmtDate } from "@/lib/utils/format";
import VideoCard from "./VideoCard";

/**
 * Dars boshidagi video (sarlavhadan keyin). Serverda chiziladi — sahifa ochilgach sakramaydi.
 * Dars ochiqligini sahifadagi gate() tekshirgan bo'lishi shart.
 */
export default async function LessonVideo({ k }: { k: string }) {
  let rows: Record<string, any>[] = [];
  try {
    rows = await getStore().list("contents", { eq: { key: k } });
  } catch {
    return null; // baza javob bermasa dars baribir ochilsin
  }
  const videos = rows
    .filter((r) => r.kind === "video" && r.published !== false)
    .sort(byOrder)
    .map(publicContent)
    .filter((v) => v.embed);
  if (!videos.length) return null;
  return (
    <section className="lvids" aria-label="Video dars">
      {videos.map((v) => (
        <VideoCard key={v.id} title={v.title} body={v.body ?? ""} embed={v.embed!} youtube={v.provider === "youtube"} local={v.provider === "youtube" ? localVideo(parseVideo(v.url)?.id) : null} by={`${v.author_name} · ${fmtDate(v.created_at)}`} />
      ))}
    </section>
  );
}
