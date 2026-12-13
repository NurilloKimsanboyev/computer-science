import { getStore, type Row } from "@/lib/server/store";
import { fail, ok, ownerGuard, serverError } from "@/lib/server/http";
import { dayOf, hourOf, visitsOfDay } from "@/lib/server/visits";

const RANGES: Record<string, { from: number; n: number }> = {
  today: { from: 0, n: 1 },
  yesterday: { from: 1, n: 1 },
  "7": { from: 0, n: 7 },
  "30": { from: 0, n: 30 },
};

type Count = { k: string; n: number };
const top = (m: Map<string, number>, limit = 10): Count[] =>
  [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([k, n]) => ({ k, n }));
const bump = (m: Map<string, number>, k: string | null | undefined, by = 1) => {
  const key = k || "Noma'lum";
  m.set(key, (m.get(key) ?? 0) + by);
};
const durSec = (r: Row) => Math.max(0, Math.round((Date.parse(r.last_at) - Date.parse(r.first_at)) / 1000));

export async function GET(req: Request) {
  try {
    const no = await ownerGuard();
    if (no) return no;
    const key = new URL(req.url).searchParams.get("range") ?? "today";
    const r = RANGES[key];
    if (!r) return fail("Noto'g'ri davr.");

    const days: string[] = [];
    for (let i = r.from + r.n - 1; i >= r.from; i--) days.push(dayOf(Date.now() - i * 86_400_000));
    const perDay = await Promise.all(days.map((d) => visitsOfDay(d)));
    const rows = perDay.flat().filter((x) => !x.staff);

    // Kunlik qatorlar
    const series = days.map((d, i) => {
      const list = perDay[i].filter((x) => !x.staff);
      const logged = new Set(list.filter((x) => x.student_id).map((x) => x.student_id)).size;
      return { day: d, visitors: list.length, logged, guests: list.filter((x) => !x.student_id).length, views: list.reduce((s, x) => s + (x.views ?? 0), 0) };
    });

    // Soatlar (bitta kun tanlanganda)
    const hours = Array.from({ length: 24 }, () => ({ logged: 0, guests: 0 }));
    if (r.n === 1) for (const x of rows) hours[hourOf(x.first_at)][x.student_id ? "logged" : "guests"]++;

    const devices = new Map<string, number>(), os = new Map<string, number>(), browsers = new Map<string, number>();
    const cities = new Map<string, number>(), countries = new Map<string, number>(), refs = new Map<string, number>();
    const landing = new Map<string, number>(), pages = new Map<string, number>(), langs = new Map<string, number>();
    for (const x of rows) {
      bump(devices, x.device);
      bump(os, x.os);
      bump(browsers, x.browser);
      bump(countries, x.country);
      if (x.city) bump(cities, x.city);
      bump(refs, x.ref ?? (x.utm ? `utm: ${x.utm}` : "To'g'ridan-to'g'ri"));
      bump(landing, x.landing);
      if (x.lang) bump(langs, x.lang.slice(0, 2));
      for (const [p, n] of Object.entries((x.pages ?? {}) as Record<string, number>)) bump(pages, p, Number(n) || 0);
    }

    const uniqVisitors = new Set(rows.map((x) => x.vid)).size;
    const loggedIds = new Set(rows.filter((x) => x.student_id).map((x) => x.student_id as string));
    const guestVids = new Set(rows.filter((x) => !x.student_id).map((x) => x.vid));
    const views = rows.reduce((s, x) => s + (x.views ?? 0), 0);
    const durs = rows.map(durSec).filter((s) => s > 0);
    const bounce = rows.filter((x) => (x.views ?? 0) <= 1).length;

    // Kirgan o'quvchilar ro'yxati
    const students = loggedIds.size
      ? await Promise.all([...loggedIds].slice(0, 300).map((id) => getStore().get("students", { id })))
      : [];
    const sName = new Map(students.filter(Boolean).map((s) => [s!.id as string, s!]));
    const byStudent = new Map<string, Row[]>();
    for (const x of rows) if (x.student_id) (byStudent.get(x.student_id) ?? byStudent.set(x.student_id, []).get(x.student_id)!).push(x);
    const loggedList = [...byStudent.entries()]
      .map(([id, list]) => {
        const s = sName.get(id);
        const last = list.reduce((a, b) => (a.last_at > b.last_at ? a : b));
        return {
          id,
          name: (s?.name as string) ?? "O'chirilgan hisob",
          plan: s ? (s.pro_until && Date.parse(s.pro_until) > Date.now() ? "Maxsus" : s.paid_until && Date.parse(s.paid_until) > Date.now() ? "Samarali" : "Boshlash") : "—",
          days: new Set(list.map((x) => x.day)).size,
          views: list.reduce((n, x) => n + (x.views ?? 0), 0),
          minutes: Math.round(list.reduce((n, x) => n + durSec(x), 0) / 60),
          device: [...new Set(list.map((x) => x.device))].join(", "),
          os: last.os,
          browser: last.browser,
          city: last.city ?? last.country ?? null,
          last_at: last.last_at,
          last_path: last.last_path,
        };
      })
      .sort((a, b) => (a.last_at < b.last_at ? 1 : -1));

    // Mehmonlar (oxirgi 150 ta tashrif)
    const guestList = rows
      .filter((x) => !x.student_id)
      .sort((a, b) => (a.last_at < b.last_at ? 1 : -1))
      .slice(0, 150)
      .map((x) => ({
        day: x.day,
        first_at: x.first_at,
        last_at: x.last_at,
        device: x.device,
        os: x.os,
        browser: x.browser,
        city: x.city ?? null,
        country: x.country ?? null,
        ref: x.ref ?? (x.utm ? `utm: ${x.utm}` : null),
        landing: x.landing,
        views: x.views ?? 0,
        minutes: Math.round(durSec(x) / 60),
        is_new: x.is_new === true,
        screen: x.screen ?? null,
      }));

    return ok({
      range: key,
      days,
      totals: {
        visitors: uniqVisitors,
        logged: loggedIds.size,
        guests: guestVids.size,
        views,
        new_visitors: rows.filter((x) => x.is_new).length,
        avg_minutes: durs.length ? Math.round((durs.reduce((a, b) => a + b, 0) / durs.length / 60) * 10) / 10 : 0,
        pages_per_visit: rows.length ? Math.round((views / rows.length) * 10) / 10 : 0,
        bounce_pct: rows.length ? Math.round((bounce / rows.length) * 100) : 0,
      },
      series,
      hours: r.n === 1 ? hours : null,
      breakdown: {
        devices: top(devices),
        os: top(os),
        browsers: top(browsers),
        countries: top(countries),
        cities: top(cities),
        refs: top(refs),
        landing: top(landing),
        pages: top(pages, 15),
        langs: top(langs),
      },
      logged: loggedList,
      guests: guestList,
    });
  } catch (e) {
    return serverError(e);
  }
}
