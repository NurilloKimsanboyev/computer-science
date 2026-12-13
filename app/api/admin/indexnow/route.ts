import sitemap from "@/app/sitemap";
import { SITE_URL } from "@/lib/utils/seo";
import { fail, ok, ownerGuard, serverError } from "@/lib/server/http";

/** IndexNow kaliti: public/<kalit>.txt fayli bilan bir xil bo'lishi kerak */
const KEY = "533153187ebc11b3e59f7e9e6589826b";

/**
 * Saytdagi barcha sahifalarni (sitemap.xml) IndexNow orqali qidiruv tizimlariga yuboradi:
 * Bing (va u orqali DuckDuckGo, Yahoo), Yandex, Seznam, Naver. Google IndexNow'ni qo'llamaydi — Search Console kerak.
 */
export async function POST() {
  try {
    const no = await ownerGuard();
    if (no) return no;
    const urls = (await sitemap()).map((u) => u.url).slice(0, 10000);
    const host = new URL(SITE_URL).host;
    const r = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key: KEY, keyLocation: `${SITE_URL}/${KEY}.txt`, urlList: urls }),
    });
    if (r.status !== 200 && r.status !== 202) return fail(`IndexNow javobi: ${r.status} ${(await r.text()).slice(0, 200)}`, 502);
    return ok({ sent: urls.length, status: r.status });
  } catch (e) {
    return serverError(e);
  }
}
