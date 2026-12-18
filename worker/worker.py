"""UniBilim fayl worker'i: saytdan ish oladi, hujjat tayyorlaydi, natijani qaytaradi. Faqat chiquvchi ulanish."""
import json
import sys
import tempfile
import time
import traceback
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

import ai
import builder
import config
import reader
import writer

SITE = config.get("SITE_URL", "http://localhost:3000").rstrip("/")
SECRET = config.get("DOC_WORKER_SECRET")
DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):  # maxfiy so'z boshqa manzilga ketib qolmasin
        return None


api_opener = urllib.request.build_opener(NoRedirect)


def api(body):
    req = urllib.request.Request(
        f"{SITE}/api/studio/worker",
        data=json.dumps(body).encode(),
        headers={"content-type": "application/json", "authorization": f"Bearer {SECRET}"},
    )
    with api_opener.open(req, timeout=60) as r:
        return json.load(r)


def full(url):
    return urllib.parse.urljoin(SITE + "/", url)


def download(url):
    with urllib.request.urlopen(full(url), timeout=300) as r:
        return r.read()


def upload(url, path: Path, ctype):
    req = urllib.request.Request(full(url), data=path.read_bytes(), method="PUT", headers={"content-type": ctype})
    urllib.request.urlopen(req, timeout=300).close()


def report(job, kind, **extra):
    tokens = dict(ai.usage)
    api({"action": "report", "id": job["id"], "claim": job["claim"], "kind": kind, "in_tok": tokens["in"], "out_tok": tokens["out"], **extra})
    ai.usage["in"] -= tokens["in"]
    ai.usage["out"] -= tokens["out"]


def run(job):
    ai.usage.update({"in": 0, "out": 0})
    blocks = reader.read_files([(f["name"], download(f["url"])) for f in job["files"]])
    if job["mode"] != "write" and not blocks:
        raise config.JobError("Fayllarda matn topilmadi.")
    if job["task"] == "plan":
        report(job, "progress", progress="Reja tuzilmoqda")
        report(job, "plan", plan=writer.make_plan(job, blocks))
        return
    writer.check_size(job, blocks)
    say = lambda text: report(job, "progress", progress=text)  # noqa: E731
    sections = writer.write_sections(job, blocks, say)
    say("Word va PDF yig'ilmoqda")
    limit = writer.target_pages(job)
    with tempfile.TemporaryDirectory() as tmp:
        docx, pdf, pages, notes = builder.build(Path(tmp), job["plan"], sections, job["lang"])
        shrink = 1.0
        # Hujjat so'ralgan sahifadan oshsa, bo'limlar qisqartirilib qayta yoziladi (faqat AI yozgan rejimda; ikki martagacha)
        for _ in range(2):
            if not (pdf and job["mode"] == "write" and pages > limit):
                break
            shrink *= max(0.4, limit / pages * 0.92)
            say(f"Hujjat {pages} sahifa chiqdi, {limit} sahifaga qisqartirilmoqda")
            sections = writer.write_sections(job, blocks, say, shrink=shrink)
            say("Word va PDF qayta yig'ilmoqda")
            docx, pdf, pages, notes = builder.build(Path(tmp), job["plan"], sections, job["lang"])
        if pages > limit:
            notes.append(f"Hujjat {pages} sahifa chiqdi (so'ralgan/tarif chegarasi {limit}).")
        if job["plan"].get("note"):
            notes.append(job["plan"]["note"])
        if any(f["name"].lower().endswith(("docx", "pdf")) for f in job["files"]):
            notes.append("Yuklangan fayldagi rasm va formulalar hozircha ko'chirilmaydi.")
        upload(job["upload"]["docx"], docx, DOCX_TYPE)
        if pdf:
            upload(job["upload"]["pdf"], pdf, "application/pdf")
        report(job, "done", pdf=bool(pdf), pages=pages, notes="\n".join(notes))


def handle(job):
    print(f"Ish: {job['id']} ({job['task']}, {job['mode']})")
    try:
        run(job)
        print("  bajarildi")
    except config.JobError as e:
        print("  xato:", e)
        report(job, "failed", error=str(e))
    except urllib.error.HTTPError as e:
        if e.code == 409:  # bekor qilingan yoki boshqa worker olgan
            print("  ish bekor qilingan")
            return
        traceback.print_exc()
        report(job, "failed", error="Server bilan aloqada xato. Qayta urinib ko'ring.")
    except Exception:
        traceback.print_exc()
        report(job, "failed", error="Hujjatni tayyorlashda kutilmagan xato.")


def main(once=False):
    if not SECRET:
        sys.exit("DOC_WORKER_SECRET yo'q (worker/.env)")
    if not (SITE.startswith("https://") or SITE.startswith("http://localhost") or SITE.startswith("http://127.0.0.1")):
        sys.exit("SITE_URL https:// bilan boshlanishi kerak")
    if not builder.soffice():
        print("DIQQAT: LibreOffice topilmadi, PDF tayyorlanmaydi (SOFFICE ni ko'rsating).")
    print("Worker ishga tushdi:", SITE)
    while True:
        try:
            job = api({"action": "claim"}).get("job")
            if job:
                handle(job)
            elif once:
                return
            else:
                time.sleep(10)
        except KeyboardInterrupt:
            return
        except Exception as e:  # internet uzilishi va h.k.
            print("Aloqa xatosi:", e)
            if once:
                raise
            time.sleep(30)


if __name__ == "__main__":
    main(once="--once" in sys.argv)
