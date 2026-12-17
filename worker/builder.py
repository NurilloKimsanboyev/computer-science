"""DOCX yig'ish (python-docx) va PDF (LibreOffice). Formatlashni faqat shu kod bajaradi."""
import os
import re
import shutil
import subprocess
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_TAB_ALIGNMENT, WD_TAB_LEADER
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Mm, Pt, RGBColor
from pypdf import PdfReader

import config

TOC_TITLE = {"uz": "MUNDARIJA", "ru": "СОДЕРЖАНИЕ", "en": "CONTENTS"}
BAD_XML = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\ud800-\udfff\ufffe\uffff]")


def clean(s):
    return BAD_XML.sub("", str(s or "")).strip()


def _font(style, name, size, bold=None):
    f = style.font
    f.name, f.size = name, Pt(size)
    f.color.rgb = RGBColor(0, 0, 0)
    if bold is not None:
        f.bold = bold
    f.italic = False
    rf = style.element.get_or_add_rPr().get_or_add_rFonts()
    for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rf.set(qn(a), name)
    for a in ("w:asciiTheme", "w:hAnsiTheme", "w:cstheme", "w:eastAsiaTheme"):
        rf.attrib.pop(qn(a), None)


def _page_number(section):
    p = section.footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.first_line_indent = 0
    fld = OxmlElement("w:fldSimple")
    fld.set(qn("w:instr"), "PAGE")
    r = OxmlElement("w:r")
    t = OxmlElement("w:t")
    t.text = "1"
    r.append(t)
    fld.append(r)
    p._p.append(fld)


def build_docx(path, plan, sections, lang, toc_pages=None):
    st = plan["style"]
    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Mm(210), Mm(297)
    sec.left_margin, sec.right_margin = Mm(st["margin_left_mm"]), Mm(st["margin_right_mm"])
    sec.top_margin, sec.bottom_margin = Mm(st["margin_top_mm"]), Mm(st["margin_bottom_mm"])
    _page_number(sec)

    normal = doc.styles["Normal"]
    _font(normal, st["font"], st["size"])
    pf = normal.paragraph_format
    pf.line_spacing, pf.space_after, pf.space_before = st["line_spacing"], 0, 0
    pf.first_line_indent, pf.alignment = Mm(12.5), WD_ALIGN_PARAGRAPH.JUSTIFY
    for name, extra, align in (("Heading 1", 2, WD_ALIGN_PARAGRAPH.CENTER), ("Heading 2", 0, WD_ALIGN_PARAGRAPH.LEFT), ("Heading 3", 0, WD_ALIGN_PARAGRAPH.LEFT)):
        h = doc.styles[name]
        _font(h, st["font"], st["size"] + extra, bold=True)
        hf = h.paragraph_format
        hf.space_before, hf.space_after, hf.keep_with_next, hf.alignment = Pt(12), Pt(8), True, align
        hf.first_line_indent = 0 if extra else Mm(12.5)
    for name in ("List Bullet", "List Number"):
        _font(doc.styles[name], st["font"], st["size"])

    def para(text, bold=False, align=None, indent=None, style=None):
        p = doc.add_paragraph(style=style)
        r = p.add_run(clean(text))
        r.bold = bold or None
        if align is not None:
            p.alignment = align
        if indent is not None:
            p.paragraph_format.first_line_indent = indent
        return p

    title = para(plan["title"].upper(), bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, indent=0)
    title.paragraph_format.space_after = Pt(18)

    if plan.get("toc"):
        para(TOC_TITLE.get(lang, TOC_TITLE["uz"]), bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, indent=0)
        width = sec.page_width - sec.left_margin - sec.right_margin
        for i, s in enumerate(sections):
            number = str(toc_pages[i]) if toc_pages else "0"
            p = para(f"{clean(s['heading'])}\t{number}", align=WD_ALIGN_PARAGRAPH.LEFT, indent=0)
            p.paragraph_format.tab_stops.add_tab_stop(width, WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)
            p.paragraph_format.left_indent = Mm(8) if s["level"] == 2 else 0
        doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)

    for s in sections:
        doc.add_heading(clean(s["heading"]), level=s["level"])
        for b in s["blocks"]:
            kind = b.get("type")
            if kind == "subheading" and clean(b.get("text")):
                doc.add_heading(clean(b["text"]), level=3)
            elif kind in ("bullets", "numbered"):
                # raqamlar qo'lda yoziladi: Word'ning avtomatik ro'yxati bo'limlar orasida davom etib ketadi
                for n, item in enumerate(b.get("items") or [], 1):
                    if kind == "bullets":
                        para(item, style="List Bullet")
                    else:
                        para(f"{n}. {clean(item)}")
            elif kind == "table" and b.get("rows"):
                rows = b["rows"][:200]
                cols = min(12, max(len(r) for r in rows))
                if not cols:
                    continue
                t = doc.add_table(rows=len(rows), cols=cols)
                t.style, t.alignment = "Table Grid", WD_TABLE_ALIGNMENT.CENTER
                for i, row in enumerate(rows):
                    for j, value in enumerate(row[:cols]):
                        cp = t.cell(i, j).paragraphs[0]
                        cp.paragraph_format.first_line_indent = 0
                        cp.paragraph_format.line_spacing = 1
                        cp.alignment = WD_ALIGN_PARAGRAPH.LEFT
                        run = cp.add_run(clean(value))
                        run.font.size = Pt(max(9, st["size"] - 2))
                        run.bold = True if i == 0 else None
                doc.add_paragraph()
            elif clean(b.get("text")):
                para(b["text"])
    doc.core_properties.title = clean(plan["title"])[:200]
    doc.core_properties.author = ""
    doc.save(path)


def soffice():
    path = config.get("SOFFICE") or shutil.which("soffice") or r"C:\Program Files\LibreOffice\program\soffice.exe"
    return path if os.path.exists(path) else None


def to_pdf(docx: Path):
    exe = soffice()
    if not exe:
        return None
    profile = (docx.parent / "lo-profile").resolve().as_uri()
    subprocess.run(
        [exe, f"-env:UserInstallation={profile}", "--headless", "--convert-to", "pdf", "--outdir", str(docx.parent), str(docx)],
        check=True, timeout=240, capture_output=True,
    )
    pdf = docx.with_suffix(".pdf")
    return pdf if pdf.exists() else None


def _norm(s):
    return re.sub(r"\W+", "", s).casefold()


def heading_pages(pdf: Path, sections):
    """Mundarija uchun: har bir sarlavha nechanchi sahifada turganini PDF'dan topadi."""
    pages = [(p.extract_text() or "") for p in PdfReader(str(pdf)).pages]
    # mundarija sahifalaridan keyingi birinchi sahifadan boshlab izlaymiz (mundarija alohida sahifa bilan tugaydi)
    start = 0
    last = _norm(sections[-1]["heading"])
    for i, text in enumerate(pages):
        if last in _norm(text):
            start = i + 1
            break
    out, at = [], start
    for s in sections:
        key = _norm(s["heading"])
        hit = next((i for i in range(at, len(pages)) if key in _norm(pages[i])), None)
        if hit is None:
            return None
        out.append(hit + 1)
        at = hit
    return out


def build(workdir: Path, plan, sections, lang):
    """Qaytaradi: (docx, pdf | None, sahifalar soni, izohlar)."""
    docx = workdir / "out.docx"
    notes = []
    build_docx(docx, plan, sections, lang)
    pdf = to_pdf(docx)
    if not pdf:
        if plan.get("toc"):
            plan = {**plan, "toc": False}
            build_docx(docx, plan, sections, lang)
        notes.append("PDF hozircha tayyorlanmadi, Word fayli berildi.")
        return docx, None, 0, notes
    if plan.get("toc"):
        numbers = heading_pages(pdf, sections)
        if numbers:
            build_docx(docx, plan, sections, lang, toc_pages=numbers)
        else:
            plan = {**plan, "toc": False}
            build_docx(docx, plan, sections, lang)
            notes.append("Mundarija sahifa raqamlarini aniqlab bo'lmadi, shuning uchun mundarija qo'shilmadi.")
        pdf = to_pdf(docx)
    return docx, pdf, len(PdfReader(str(pdf)).pages), notes
