import { notFound } from "next/navigation";
import { vunitById } from "@/lib/english/vocab";
import WordsLesson from "@/components/english/WordsLesson";

export function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return params.then(({ id }) => {
    const u = vunitById(id);
    return u ? { title: `${u.n}-unit: ${u.title} — ingliz tili lug'ati (${u.level})`, alternates: { canonical: `/english/words/${id}` } } : {};
  });
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!vunitById(id)) notFound();
  return <div className="wrap"><WordsLesson id={id} /></div>;
}
