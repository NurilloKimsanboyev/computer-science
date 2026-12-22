import Link from "next/link";
import { GLOSSARY, GLOSSARY_GROUPS, GLOSSARY_SOURCE } from "@/lib/content/lessons/glossary";
import GlossaryView from "./GlossaryView";

export const metadata = { title: "AKT atamalari lug'ati", description: "Kompyuter va IT atamalarining o'zbekcha izohli lug'ati: inglizcha, ruscha va o'zbekcha nomlari.", alternates: { canonical: "/lugat" } };

export default function Lugat() {
  return (
    <div>
      <div className="crumbs"><Link href="/">Asosiy sahifa</Link> / AKT atamalari</div>
      <h1 style={{ marginBottom: 4 }}>AKT atamalari lug&apos;ati</h1>
      <p style={{ color: "var(--muted)", maxWidth: 760, marginTop: 0 }}>
        Darslarda ishlatiladigan asosiy atamalarning o&apos;zbekcha, inglizcha va ruscha muqobillari. Manba:{" "}
        <a href={GLOSSARY_SOURCE.url} target="_blank" rel="noreferrer">&quot;{GLOSSARY_SOURCE.title}&quot;</a> ({GLOSSARY_SOURCE.publisher}, {GLOSSARY_SOURCE.year}).
        Lug&apos;at bilan bugungi amaliyot farq qiladigan joylarda izoh berilgan.
      </p>
      <GlossaryView items={GLOSSARY} groups={GLOSSARY_GROUPS} />
    </div>
  );
}
