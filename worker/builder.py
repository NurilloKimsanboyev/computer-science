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
from PIL import Image
from pypdf import PdfReader

import config

try:
    import figures
except ImportError:  # matplotlib o'rnatilmagan: chizmalarsiz davom etamiz
    figures = None

TOC_TITLE = {"uz": "MUNDARIJA", "ru": "СОДЕРЖАНИЕ", "en": "CONTENTS"}
FIG_LABEL = {"uz": "{n}-rasm.", "ru": "Рис. {n}.", "en": "Figure {n}."}
CODE_FONT = "Courier New"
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


def _code_block(doc, text):
    """Dastur kodi: monospace, bo'sh joylar saqlanadi, och kulrang fon, qator oralig'i 1."""
    lines = BAD_XML.sub("", str(text)).replace("\r", "").strip("\n").split("\n")[:300]
    p = doc.add_paragraph()
    pf = p.paragraph_format
    pf.first_line_indent, pf.line_spacing = 0, 1
    pf.space_before, pf.space_after = Pt(4), Pt(10)
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), "F3F4F6")
    p._p.get_or_add_pPr().insert_element_before(
        shd, "w:tabs", "w:suppressAutoHyphens", "w:kinsoku", "w:wordWrap", "w:overflowPunct", "w:topLinePunct", "w:autoSpaceDE",
        "w:autoSpaceDN", "w:bidi", "w:adjustRightInd", "w:snapToGrid", "w:spacing", "w:ind", "w:contextualSpacing", "w:mirrorIndents",
        "w:suppressOverlap", "w:jc", "w:textDirection", "w:textAlignment", "w:textboxTightWrap", "w:outlineLvl", "w:divId", "w:cnfStyle",
        "w:rPr", "w:sectPr", "w:pPrChange",
    )
    for i, line in enumerate(lines):
        line = line.expandtabs(4)
        line = re.sub(r"^ +", lambda m: "\u00a0" * len(m.group()), line)  # chekinish yo'qolmasin
        run = p.add_run(line)
        run.font.name, run.font.size = CODE_FONT, Pt(10)
        rf = run._r.get_or_add_rPr().get_or_add_rFonts()
        for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
            rf.set(qn(a), CODE_FONT)
        if i < len(lines) - 1:
            run.add_break()


def _figure(doc, b, workdir, st, content_mm, lang, number, stats):
    """Chizmani PNG qilib chizadi (bir marta) va raqamlangan sarlavha bilan qo'yadi. Qaytaradi: yangi tartib raqami."""
    if "_png" not in b:
        b["_png"] = ""
        out = Path(workdir) / f"fig_{abs(id(b))}.png"
        if figures and figures.render(b, out):
            b["_png"] = str(out)
        else:
            stats["figures_skipped"] += 1
    if not b["_png"]:
        return number
    number += 1
    with Image.open(b["_png"]) as im:
        natural_mm = im.width / figures.DPI * 25.4
        natural_mm = min(natural_mm, 200 * im.width / im.height)  # sahifadan baland bo'lib ketmasin (balandligi <= 200 mm)
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pf = p.paragraph_format
    pf.first_line_indent, pf.line_spacing, pf.keep_with_next = 0, 1, True
    pf.space_before, pf.space_after = Pt(8), Pt(4)
    # matn kengligiga to'liq teng rasmni LibreOffice o'ngga surib, chegaradan chiqarib yuboradi: 5 mm zaxira qoldiramiz
    p.add_run().add_picture(b["_png"], width=Mm(min(natural_mm, content_mm - 5)))
    caption = doc.add_paragraph()
    caption.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cf = caption.paragraph_format
    cf.first_line_indent, cf.line_spacing, cf.space_after = 0, 1, Pt(12)
    size = Pt(max(10, st["size"] - 2))
    lab = caption.add_run(FIG_LABEL.get(lang, FIG_LABEL["uz"]).format(n=number) + " ")
    lab.bold, lab.font.size = True, size
    text = caption.add_run(clean(b.get("text")))
    text.font.size = size
    return number


def build_docx(path, plan, sections, lang, toc_pages=None, stats=None):
    stats = stats if stats is not None else {"figures_skipped": 0}
    workdir = Path(path).parent
    fig_no = 0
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
            elif kind == "code":
                if clean(b.get("text")):
                    _code_block(doc, b["text"])
            elif kind == "figure":
                fig_no = _figure(doc, b, workdir, st, (sec.page_width - sec.left_margin - sec.right_margin) / 36000, lang, fig_no, stats)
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


def _page_lines(text):
    return [n for n in (_norm(l) for l in text.splitlines()) if n]


def _heading_on(lines, key):
    """Sarlavha sahifada ALOHIDA satr(lar) sifatida turishi kerak (2-3 qatorga o'rab ketishi mumkin).
    Oddiy matn ichidagi shu so'zlar (masalan 'shakllar va jadvallar') hisobga olinmaydi.
    Mundarija qatorlari oxirida sahifa raqami bor, shuning uchun ular ham mos kelmaydi."""
    for i in range(len(lines)):
        acc = ""
        for j in range(i, min(i + 3, len(lines))):
            acc += lines[j]
            if acc == key:
                return True
            if not key.startswith(acc):
                break
    return False


def heading_pages(pdf: Path, sections):
    """Mundarija uchun: har bir sarlavha nechanchi sahifada turganini PDF'dan topadi."""
    pages = [_page_lines(p.extract_text() or "") for p in PdfReader(str(pdf)).pages]
    out, at = [], 0
    for s in sections:
        key = _norm(s["heading"])
        hit = next((i for i in range(at, len(pages)) if _heading_on(pages[i], key)), None)
        if hit is None:
            return None
        out.append(hit + 1)
        at = hit
    return out


def build(workdir: Path, plan, sections, lang):
    """Qaytaradi: (docx, pdf | None, sahifalar soni, izohlar)."""
    docx = workdir / "out.docx"
    notes = []
    stats = {"figures_skipped": 0}
    build_docx(docx, plan, sections, lang, stats=stats)
    pdf = to_pdf(docx)
    if not pdf:
        if plan.get("toc"):
            plan = {**plan, "toc": False}
            build_docx(docx, plan, sections, lang, stats=stats)
        notes.append("PDF hozircha tayyorlanmadi, Word fayli berildi.")
    elif plan.get("toc"):
        numbers = heading_pages(pdf, sections)
        if numbers:
            build_docx(docx, plan, sections, lang, toc_pages=numbers, stats=stats)
            pdf = to_pdf(docx)
            check = heading_pages(pdf, sections) if pdf else None
            if check and check != numbers:  # raqamlar kengligi sahifani siljitgan bo'lsa, bir marta tuzatamiz
                build_docx(docx, plan, sections, lang, toc_pages=check, stats=stats)
                pdf = to_pdf(docx)
        else:
            plan = {**plan, "toc": False}
            build_docx(docx, plan, sections, lang, stats=stats)
            pdf = to_pdf(docx)
            notes.append("Mundarija sahifa raqamlarini aniqlab bo'lmadi, shuning uchun mundarija qo'shilmadi.")
    if stats["figures_skipped"]:
        notes.append(f"{stats['figures_skipped']} ta chizmani chizib bo'lmadi, matnda ularga havola bo'lsa e'tibor bermang.")
    return docx, pdf, (len(PdfReader(str(pdf)).pages) if pdf else 0), notes
