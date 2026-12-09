import { notFound } from "next/navigation";
import { grammarById } from "@/lib/english/plan";
import GrammarLesson from "@/components/english/GrammarLesson";

export function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return params.then(({ id }) => {
    const u = grammarById(id);
    return u ? { title: `${u.en} — ${u.title} | Ingliz tili grammatikasi`, description: `${u.level} daraja: ${u.goal}`, alternates: { canonical: `/english/grammar/${id}` } } : {};
  });
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!grammarById(id)) notFound();
  return <div className="wrap"><GrammarLesson id={id} /></div>;
}
