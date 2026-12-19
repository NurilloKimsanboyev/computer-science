import { NextResponse } from "next/server";
import { fail, serverError } from "@/lib/server/http";
import { downloadUrl, ownJob, studioUser } from "@/lib/server/studio";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const u = await studioUser();
    if ("error" in u) return fail(u.error!, u.status);
    const job = await ownJob((await params).id, u.s.id);
    const kind = new URL(req.url).searchParams.get("f") === "pdf" ? "pdf" : "docx";
    const key = job?.result?.[kind];
    if (!job || !key) return fail("Fayl topilmadi.", 404);
    const name = `${String(job.plan?.title || "hujjat").replace(/[^\p{L}\p{N} _-]+/gu, "").trim().slice(0, 80) || "hujjat"}.${kind}`;
    const url = await downloadUrl(key, name);
    // lokal rejimda nisbiy havola qaytadi
    return NextResponse.redirect(new URL(url, req.url), 302);
  } catch (e) {
    return serverError(e);
  }
}
