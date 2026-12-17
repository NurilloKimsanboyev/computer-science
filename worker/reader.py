"""Yuklangan fayllardan bloklar ro'yxati: sarlavha, abzas, jadval."""
import io
import re
import zipfile

from docx import Document
from docx.table import Table
from docx.text.paragraph import Paragraph
from pypdf import PdfReader

from config import JobError

MAX_UNZIPPED = 150 * 1024 * 1024


def _docx(data: bytes):
    try:
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            if sum(i.file_size for i in z.infolist()) > MAX_UNZIPPED:
                raise JobError("Word fayli ochilganda juda katta bo'lib ketadi.")
        doc = Document(io.BytesIO(data))
    except JobError:
        raise
    except Exception:
        raise JobError("Word fayli ochilmadi. Fayl .docx formatida ekanini tekshiring.")
    for el in doc.element.body.iterchildren():
        tag = el.tag.rsplit("}", 1)[-1]
        if tag == "p":
            p = Paragraph(el, doc)
            text = p.text.strip()
            if not text:
                continue
            style = (p.style.name if p.style is not None else "") or ""
            m = re.match(r"(?:Heading|Заголовок)\s*(\d)", style)
            yield {"type": "h", "level": int(m.group(1)), "text": text} if m else {"type": "p", "text": text}
        elif tag == "tbl":
            rows = [[c.text.strip() for c in r.cells] for r in Table(el, doc).rows]
            if rows:
                yield {"type": "table", "rows": rows}


def _pdf(data: bytes):
    try:
        pages = [(p.extract_text() or "") for p in PdfReader(io.BytesIO(data)).pages[:200]]
    except Exception:
        raise JobError("PDF ochilmadi (shikastlangan yoki parol bilan himoyalangan).")
    if not "".join(pages).strip():
        raise JobError("PDF ichida matn yo'q (skanerlangan bo'lishi mumkin). Skanlar hozircha o'qilmaydi.")
    # PDF'da abzas chegarasi saqlanmaydi: qator tinish belgisi bilan tugasa yoki keyingisi bosh harf bilan boshlansa uziladi
    buf = ""
    for line in "\n".join(pages).split("\n"):
        line = line.strip()
        if not line:
            if buf:
                yield {"type": "p", "text": buf}
            buf = ""
            continue
        if re.fullmatch(r"\d{1,3}", line):  # sahifa raqami
            continue
        if buf and re.search(r"[.!?:]$", buf) and line[:1].isupper():
            yield {"type": "p", "text": buf}
            buf = ""
        buf = (buf[:-1] + line if buf.endswith("-") else f"{buf} {line}") if buf else line
    if buf:
        yield {"type": "p", "text": buf}


def _text(data: bytes):
    try:
        s = data.decode("utf-8-sig")
    except UnicodeDecodeError:
        s = data.decode("cp1251", errors="replace")
    for chunk in re.split(r"\n\s*\n", s.replace("\r", "")):
        chunk = chunk.strip()
        m = re.match(r"(#{1,3})\s+([^\n]+)\n?", chunk)
        if m:
            yield {"type": "h", "level": len(m.group(1)), "text": m.group(2).strip()}
            chunk = chunk[m.end():].strip()
        if chunk:
            yield {"type": "p", "text": chunk}


def block_text(b) -> str:
    return "\n".join(" | ".join(r) for r in b["rows"]) if b["type"] == "table" else b["text"]


def read_files(files):
    """files: [(nom, baytlar)] → bloklar (id 1 dan)."""
    out = []
    for name, data in files:
        ext = name.rsplit(".", 1)[-1].lower()
        if ext == "docx":
            gen = _docx(data)
        elif ext == "pdf":
            if not data.startswith(b"%PDF"):
                raise JobError(f"{name}: bu PDF fayl emas.")
            gen = _pdf(data)
        else:
            gen = _text(data)
        for b in gen:
            out.append({"id": len(out) + 1, "file": name, **b})
    return out
