import { Fragment, ReactNode } from "react";

/** AI javobini xavfsiz ko'rsatish: ```kod``` bloklari, `inline`, **qalin**, ro'yxatlar. HTML ishlatilmaydi. */
export function inline(t: string, k: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(`[^`\n]+`|\*\*[^*\n]+\*\*)/g;
  let last = 0, m: RegExpExecArray | null, n = 0;
  while ((m = re.exec(t))) {
    if (m.index > last) out.push(t.slice(last, m.index));
    const x = m[0];
    // qalin matn ichidagi `kod` ham qayta ishlanadi (masalan **`=`**)
    out.push(x.startsWith("`") ? <code key={`${k}-${n++}`} className="md-ic">{x.slice(1, -1)}</code> : <b key={`${k}-${n++}`}>{inline(x.slice(2, -2), `${k}-${n}b`)}</b>);
    last = m.index + x.length;
  }
  if (last < t.length) out.push(t.slice(last));
  return out;
}

export default function Markdownish({ text }: { text: string }) {
  const parts = text.split(/```[a-zA-Z0-9]*\n?/);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <pre key={i} className="code" style={{ margin: "8px 0", whiteSpace: "pre-wrap" }}>{p.replace(/\n$/, "")}</pre>
        ) : (
          <Fragment key={i}>
            {p.split("\n").map((line, j) => {
              const li = /^\s*([-*•]|\d+[.)])\s+/.exec(line);
              const h = /^#{1,4}\s+/.exec(line);
              if (!line.trim()) return <div key={j} style={{ height: 6 }} />;
              if (h) return <div key={j} style={{ fontWeight: 700, marginTop: 4 }}>{inline(line.slice(h[0].length), `${i}-${j}`)}</div>;
              return (
                <div key={j} style={li ? { paddingLeft: 16, textIndent: -12 } : undefined}>
                  {li ? (/\d/.test(li[1]) ? li[1] + " " : "• ") : ""}
                  {inline(li ? line.slice(li[0].length) : line, `${i}-${j}`)}
                </div>
              );
            })}
          </Fragment>
        ),
      )}
    </>
  );
}
