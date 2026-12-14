import Link from "next/link";
import { redirect } from "next/navigation";
import { listExams, viewer } from "@/lib/server/speaking/exams";
import { MODE_NAMES } from "@/lib/speaking/types";
import { when } from "@/lib/speaking/client/util";
import AdminTabs from "@/features/speaking/AdminTabs";

export const dynamic = "force-dynamic";
export const metadata = { title: "Speaking — barcha natijalar", robots: { index: false } };

export default async function Page() {
  const v = await viewer().catch(() => null);
  if (v?.kind !== "staff") redirect("/dashboard");
  const rows = await listExams(v, 200);
  return (
    <div className="wrap">
      <AdminTabs active="results" />
      <header className="top">
        <div className="brand">
          <h1>🎤 Speaking — barcha natijalar</h1>
          <span>O‘quvchilarning oxirgi {rows.length} ta testi. Natijani ochib, tinglash va AI bilan qayta baholash mumkin.</span>
        </div>
        <Link className="btn primary" href="/speaking/multilevel">Imtihonni sinab ko‘rish</Link>
      </header>
      <div className="card">
        {rows.length === 0 ? (
          <p className="note">Hali test topshirilmagan.</p>
        ) : (
          <div className="history">
            {rows.map((r) => (
              <a key={r.id} href={`/speaking/r/${r.id}`}>
                <span>
                  <b>{r.candidate || r.userName}</b>{" "}
                  <span className="note">
                    · {when(r.createdAt)} · {MODE_NAMES[r.mode]} · {r.answers} ta javob
                    {r.userName !== r.candidate ? ` · ${r.userName}` : ""}
                  </span>
                </span>
                <span className="num">{r.total != null ? `${r.total} / ${r.max}` : "—"}</span>
                <span className="lvl-tag">{r.level || "—"}</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
