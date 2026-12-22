import Link from "next/link";
import type { Metadata } from "next";
import { desc } from "@/lib/utils/seo";
import { notFound } from "next/navigation";
import { getStore } from "@/lib/server/store";
import { getStaff } from "@/lib/server/auth";
import { gate } from "@/lib/server/gate";
import { lessonOrder, lightLessons, pubOf } from "@/lib/server/tracks";
import { dynKey } from "@/lib/content/catalog/trackKeys";
import type { Block } from "@/lib/content/lessons/blocks";
import BlockView from "@/features/learn/blocks/BlockView";
import { infographicFor } from "@/lib/content/lessons/infographics";
import { withWidgets } from "@/lib/content/lessons/lessonWidgets";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ track: string; lesson: string }> }): Promise<Metadata> {
  const { track, lesson } = await params;
  const store = getStore();
  const t = await store.get("tracks", { slug: track });
  if (!t || t.kind !== "custom") return {};
  const l = await store.get("lessons", { track_id: t.id, slug: lesson });
  const shown = l ? pubOf(l) : null;
  if (!shown) return {};
  const d = desc(`${shown.title} — «${t.title}» kursidan dars${shown.module ? ` (${shown.module})` : ""}. Tushunarli izohlar, interaktiv mashqlar, o'zbek tilida.`);
  return { title: `${shown.title} — ${t.title}`, description: d, alternates: { canonical: `/yonalish/${track}/${lesson}` }, openGraph: { type: "article", title: shown.title, description: d } };
}

export default async function Page({ params, searchParams }: { params: Promise<{ track: string; lesson: string }>; searchParams: Promise<{ preview?: string }> }) {
  const { track, lesson } = await params;
  const sp = await searchParams;
  const store = getStore();
  const t = await store.get("tracks", { slug: track });
  if (!t || t.kind !== "custom") notFound();
  const l = await store.get("lessons", { track_id: t.id, slug: lesson });
  if (!l) notFound();

  // Ustoz/administrator ishchi nusxani oldindan ko'ra oladi (?preview=1)
  const staff = await getStaff();
  const preview = !!staff && sp.preview === "1";
  const shown: { title: string; module: string; blocks: Block[] } | null = preview ? { title: l.title, module: l.module ?? "", blocks: l.blocks ?? [] } : pubOf(l);
  if (!shown || (!preview && t.status !== "published")) notFound();
  if (!preview) await gate(dynKey(track, lesson));

  // qo'shni darslar: faqat sarlavhalar (matnlari yuklanmaydi)
  const siblings = (await lightLessons({ track_id: t.id })).filter((x) => x.ptitle).sort(lessonOrder);
  const i = siblings.findIndex((x) => x.id === l.id);
  const prev = i > 0 ? siblings[i - 1] : null;
  const next = i >= 0 && i < siblings.length - 1 ? siblings[i + 1] : null;

  return (
    <div>
      {preview && <div className="msg">👁️ Oldindan ko&apos;rish: bu ishchi nusxa ({l.status === "published" ? "e'lon qilingan" : l.status === "review" ? "tekshiruvda" : "qoralama"}). Talabalar {l.pub ? "e'lon qilingan versiyani" : "hech narsani"} ko&apos;radi.</div>}
      <div className="crumbs">
        <Link href="/">Asosiy sahifa</Link> / <Link href="/yonalish">Yo&apos;nalishlar</Link> / <Link href={`/yonalish/${t.slug}`}>{t.title}</Link>{shown.module ? ` / ${shown.module}` : ""}
      </div>
      <h1>{shown.title}</h1>
      <p className="small">
        by {l.author_name || "—"}
        {l.reviewed_by && !preview ? ` · Tekshirgan: ${l.reviewed_by}${l.reviewed_at ? ", " + new Date(l.reviewed_at).toLocaleDateString("uz-UZ") : ""}` : ""}
      </p>
      <BlockView blocks={withWidgets(withInfographic(shown.blocks, `/yonalish/${t.slug}/${l.slug}`), `/yonalish/${t.slug}/${l.slug}`)} storeKey={`${t.slug}/${l.slug}`} />
      {!preview && (
        <div className="pager">
          {prev ? <Link className="btn" href={dynKey(t.slug, prev.slug)}>← {prev.ptitle}</Link> : <Link className="btn" href={`/yonalish/${t.slug}`}>← {t.title}</Link>}
          {next ? <Link className="btn pri" href={dynKey(t.slug, next.slug)}>{next.ptitle} →</Link> : <span />}
        </div>
      )}
    </div>
  );
}

/** Darsda o'z infografikasi bo'lmasa — tayyor infografikani birinchi matndan keyin qo'yadi */
function withInfographic(blocks: Block[], key: string): Block[] {
  if (blocks.some((b) => b.t === "anim")) return blocks;
  const a = infographicFor(key);
  if (!a) return blocks;
  const at = Math.max(0, blocks.findIndex((b) => b.t === "text") + 1);
  return [...blocks.slice(0, at), { t: "anim", ...a }, ...blocks.slice(at)];
}
