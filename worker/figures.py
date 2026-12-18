"""Diagramma va chizmalar: AI faqat tuzilmali tavsif beradi (daraxt, qatlamlar, maket, oqim, ustunlar),
rasmni shu kod matplotlib bilan chizadi. Shuning uchun chizma har doim tekis, o'qiladigan va xatosiz chiqadi."""
import math
import textwrap
import traceback

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
from matplotlib.patches import FancyBboxPatch, Rectangle  # noqa: E402

W = 6.5  # dyuym (taxminan 165 mm — A4 matn kengligi)
INK, LINE = "#1F2937", "#334155"
FILLS = ["#E8F0FA", "#D5E3F5", "#C2D6EE", "#AFC9E7", "#9CBCE0", "#89AFD9"]
DPI = 200


def _s(v, n=60):
    return " ".join(str(v or "").split())[:n]


def _wrap(text, width):
    lines = textwrap.wrap(text, width=max(4, int(width)), break_long_words=True) or [text]
    return "\n".join(lines[:4])


def _canvas(h):
    fig = plt.figure(figsize=(W, h))
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, W)
    ax.set_ylim(0, h)
    ax.axis("off")
    return fig, ax


def _box(ax, cx, cy, w, h, text, fill, size):
    ax.add_patch(FancyBboxPatch((cx - w / 2, cy - h / 2), w, h, boxstyle="round,pad=0,rounding_size=0.05", fc=fill, ec=LINE, lw=1, zorder=2))
    ax.text(cx, cy, text, ha="center", va="center", fontsize=size, color=INK, linespacing=1.15, zorder=3)


def _fs(box_w):
    return 9 if box_w > 1.3 else 8 if box_w > 0.95 else 7


def _chars(box_w, size):
    return box_w * 72 / (size * 0.62)


def tree(spec):
    nodes = [n for n in (spec.get("nodes") or [])[:40] if isinstance(n, dict) and _s(n.get("label"), 50)]
    if len(nodes) < 2:
        return None
    n = len(nodes)
    parent = []
    for i, nd in enumerate(nodes):
        p = nd.get("parent")
        parent.append(p if isinstance(p, int) and 0 <= p < i else -1)
    for i in range(1, n):  # bitta ildiz: ota ko'rsatilmaganlar birinchi tugunga bog'lanadi
        if parent[i] == -1:
            parent[i] = 0
    kids = [[] for _ in range(n)]
    depth = [0] * n
    for i in range(1, n):
        kids[parent[i]].append(i)
        depth[i] = depth[parent[i]] + 1
    slot, counter = [0.0] * n, [0]

    def place(i):
        if not kids[i]:
            slot[i] = counter[0]
            counter[0] += 1
        else:
            for c in kids[i]:
                place(c)
            slot[i] = (slot[kids[i][0]] + slot[kids[i][-1]]) / 2

    place(0)
    leaves, levels = counter[0], max(depth) + 1
    labels = [_s(nd["label"], 50) for nd in nodes]
    if leaves <= 7:  # yuqoridan pastga
        unit = W / leaves
        bw = min(1.7, unit * 0.88)
        fs = _fs(bw)
        text = [_wrap(t, _chars(bw, fs)) for t in labels]
        bh = max(0.42, 0.17 * max(t.count("\n") + 1 for t in text) + 0.2)
        row = bh + 0.5
        H = levels * row + 0.1
        pos = [((slot[i] + 0.5) * unit, H - 0.05 - bh / 2 - depth[i] * row) for i in range(n)]
        fig, ax = _canvas(H)
        for i in range(1, n):
            (px, py), (cx, cy) = pos[parent[i]], pos[i]
            my = (py - bh / 2 + cy + bh / 2) / 2
            ax.plot([px, px, cx, cx], [py - bh / 2, my, my, cy + bh / 2], color=LINE, lw=1, zorder=1)
        for i in range(n):
            _box(ax, pos[i][0], pos[i][1], bw, bh, text[i], FILLS[min(depth[i], len(FILLS) - 1)], fs)
        return fig
    # ko'p barg: chapdan o'ngga
    colw = W / levels
    bw = min(2.0, colw * 0.82)
    fs = _fs(bw)
    text = [_wrap(t, _chars(bw, fs)) for t in labels]
    bh = max(0.4, 0.17 * max(t.count("\n") + 1 for t in text) + 0.16)
    unit = bh + 0.14
    H = leaves * unit + 0.1
    pos = [((depth[i] + 0.5) * colw, H - 0.05 - (slot[i] + 0.5) * unit) for i in range(n)]
    fig, ax = _canvas(H)
    for i in range(1, n):
        (px, py), (cx, cy) = pos[parent[i]], pos[i]
        mx = (px + bw / 2 + cx - bw / 2) / 2
        ax.plot([px + bw / 2, mx, mx, cx - bw / 2], [py, py, cy, cy], color=LINE, lw=1, zorder=1)
    for i in range(n):
        _box(ax, pos[i][0], pos[i][1], bw, bh, text[i], FILLS[min(depth[i], len(FILLS) - 1)], fs)
    return fig


def layers(spec):
    items = [_s(x, 40) for x in (spec.get("items") or [])[:8] if _s(x)]
    n = len(items)
    if n < 2:
        return None
    ty = 0.46
    tx = min(0.8, (W - 0.3 - 2.4) / (2 * (n - 1)))
    Wt = 2 * (n - 1) * tx + 2.4
    H = 2 * (n - 1) * ty + 0.9 + 0.1
    fig, ax = _canvas(H)
    ox = (W - Wt) / 2
    for i, name in enumerate(items):
        x, y = ox + i * tx, 0.05 + i * ty
        w, h = Wt - 2 * i * tx, H - 0.1 - 2 * i * ty
        ax.add_patch(Rectangle((x, y), w, h, fc=FILLS[i % len(FILLS)], ec=LINE, lw=1, zorder=1 + i))
        if i < n - 1:
            ax.text(x + w / 2, y + h - ty / 2, name, ha="center", va="center", fontsize=9, color=INK, zorder=10)
        else:
            ax.text(x + w / 2, y + h / 2, name, ha="center", va="center", fontsize=9, color=INK, zorder=10)
    return fig


def layout(spec):
    regs = []
    for r in (spec.get("regions") or [])[:20]:
        try:
            x, y, w, h = (max(0.0, min(100.0, float(r.get(k)))) for k in ("x", "y", "w", "h"))
        except (TypeError, ValueError, AttributeError):
            continue
        w, h = min(w, 100 - x), min(h, 100 - y)
        if w >= 1 and h >= 1 and _s(r.get("label"), 40):
            regs.append((x, y, w, h, _s(r["label"], 40)))
    if len(regs) < 2:
        return None
    H = 4.4
    fig, ax = _canvas(H)
    ax.add_patch(Rectangle((0.08, 0.08), W - 0.16, H - 0.16, fc="white", ec=LINE, lw=1.4, zorder=0))
    iw, ih = W - 0.3, H - 0.3
    for i, (x, y, w, h, label) in enumerate(regs):
        X, Y = 0.15 + x / 100 * iw, 0.15 + (100 - y - h) / 100 * ih
        bw, bh = w / 100 * iw, h / 100 * ih
        ax.add_patch(Rectangle((X, Y), bw, bh, fc=FILLS[i % len(FILLS)], ec=LINE, lw=1, zorder=1))
        fs = 9 if bw > 1.2 and bh > 0.4 else 7
        ax.text(X + bw / 2, Y + bh / 2, _wrap(label, _chars(bw * 0.9, fs)), ha="center", va="center", fontsize=fs, color=INK, zorder=3)
    return fig


def flow(spec):
    steps = [_s(x, 60) for x in (spec.get("items") or [])[:10] if _s(x)]
    n = len(steps)
    if n < 2:
        return None
    if n <= 5:
        bw = min(1.6, (W - 0.2) / n * 0.78)
        fs = _fs(bw)
        text = [_wrap(f"{i + 1}. {t}", _chars(bw, fs)) for i, t in enumerate(steps)]
        bh = max(0.55, 0.17 * max(t.count("\n") + 1 for t in text) + 0.25)
        H = bh + 0.3
        fig, ax = _canvas(H)
        step = (W - bw) / (n - 1) if n > 1 else 0
        xs = [bw / 2 + i * step for i in range(n)] if n > 1 else [W / 2]
        for i in range(n):
            _box(ax, xs[i], H / 2, bw, bh, text[i], FILLS[1], fs)
            if i:
                ax.annotate("", xy=(xs[i] - bw / 2, H / 2), xytext=(xs[i - 1] + bw / 2, H / 2), arrowprops=dict(arrowstyle="-|>", color=LINE, lw=1.2), zorder=1)
        return fig
    bw, bh, gap = 4.6, 0.46, 0.3
    H = n * bh + (n - 1) * gap + 0.1
    fig, ax = _canvas(H)
    ys = [H - 0.05 - bh / 2 - i * (bh + gap) for i in range(n)]
    for i in range(n):
        _box(ax, W / 2, ys[i], bw, bh, _wrap(f"{i + 1}. {steps[i]}", _chars(bw, 9)), FILLS[1], 9)
        if i:
            ax.annotate("", xy=(W / 2, ys[i] + bh / 2), xytext=(W / 2, ys[i - 1] - bh / 2), arrowprops=dict(arrowstyle="-|>", color=LINE, lw=1.2), zorder=1)
    return fig


def bar(spec):
    labels = [_s(x, 28) for x in (spec.get("items") or [])]
    values = []
    for v in spec.get("values") or []:
        try:
            f = float(v)
        except (TypeError, ValueError):
            return None
        if not math.isfinite(f):
            return None
        values.append(f)
    n = min(len(labels), len(values), 20)
    if n < 2:
        return None
    labels, values = labels[:n], values[:n]
    horizontal = max(len(t) for t in labels) > 10 or n > 8
    fig, ax = plt.subplots(figsize=(W, max(2.6, 0.36 * n + 0.8) if horizontal else 3.4))
    colors = [FILLS[3]] * n
    if horizontal:
        ys = list(range(n))[::-1]
        ax.barh(ys, values, color=colors, ec=LINE, lw=0.8)
        ax.set_yticks(ys)
        ax.set_yticklabels(labels, fontsize=9)
        for y, v in zip(ys, values):
            ax.text(v, y, f" {v:g}", va="center", fontsize=8, color=INK)
    else:
        ax.bar(range(n), values, color=colors, ec=LINE, lw=0.8)
        ax.set_xticks(range(n))
        ax.set_xticklabels(labels, fontsize=9)
        for x, v in zip(range(n), values):
            ax.text(x, v, f"{v:g}", ha="center", va="bottom", fontsize=8, color=INK)
    for side in ("top", "right"):
        ax.spines[side].set_visible(False)
    ax.tick_params(axis="both", colors=INK, labelsize=9)
    ax.margins(y=0.12, x=0.12)
    fig.tight_layout()
    return fig


KINDS = {"tree": tree, "layers": layers, "layout": layout, "flow": flow, "bar": bar}


def render(spec, path) -> bool:
    """spec — hujjat bo'limidagi 'figure' bloki. Chizib bo'lmasa False qaytaradi (hujjat baribir yig'iladi)."""
    fn = KINDS.get(str(spec.get("kind") or "").strip())
    if not fn:
        return False
    try:
        fig = fn(spec)
        if fig is None:
            return False
        fig.savefig(str(path), dpi=DPI, facecolor="white", bbox_inches="tight", pad_inches=0.05)
        plt.close(fig)
        return True
    except Exception:
        traceback.print_exc()
        plt.close("all")
        return False
