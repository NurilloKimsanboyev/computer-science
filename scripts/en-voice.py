#!/usr/bin/env python3
# Inglizcha ovoz fayllarini yasaydi (Kokoro-82M, Apache-2.0: bepul, internet xizmatisiz, kompyuterning o'zida ishlaydi).
# To'g'ridan-to'g'ri emas, `npm run en:voice` orqali chaqiriladi.
# Kirish: JSON [{key,text,voice,speed,word?,ph?}], chiqish: <papka>/<key>.mp3
import json, os, subprocess, sys, time, urllib.request

src, out, models = sys.argv[1], sys.argv[2], sys.argv[3]
part, parts = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (0, 1)
BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
os.makedirs(models, exist_ok=True)
os.makedirs(out, exist_ok=True)
for f in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
    p = os.path.join(models, f)
    if not os.path.exists(p):
        print("Yuklanmoqda:", f, flush=True)
        urllib.request.urlretrieve(BASE + f, p + ".part")
        os.replace(p + ".part", p)

import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro

o = ort.SessionOptions()
if parts > 1:
    o.intra_op_num_threads = 1
sess = ort.InferenceSession(os.path.join(models, "kokoro-v1.0.onnx"), o, providers=["CPUExecutionProvider"])
k = Kokoro.from_session(sess, os.path.join(models, "voices-v1.0.bin"))



def last_word(s, sr):
    """Oxirgi pauzadan keyingi bo'lak. Yakka so'z modelda noaniq chiqadi (fast → "vast"), gap oxirida esa toza —
    shuning uchun "The word is … fast." deb o'qitib, oxirgi so'zini kesib olamiz."""
    n = sr // 100
    e = np.array([np.sqrt((s[i:i + n] ** 2).mean()) for i in range(0, len(s) - n, n)])
    quiet = e < 0.018 * float(np.abs(s).max())
    last = len(e) - 1
    while last > 0 and quiet[last]:
        last -= 1
    i, run = last, 0
    while i > 0:
        run = run + 1 if quiet[i] else 0
        if run >= 12:
            break
        i -= 1
    if i == 0:
        return None
    w = s[max(0, i + run - 4) * n:(last + 6) * n].copy()
    f = min(len(w) // 4, sr // 200)
    w[:f] *= np.linspace(0, 1, f)
    w[-f:] *= np.linspace(1, 0, f)
    return w


def speak_word(x, lang):
    ph = (x.get("ph") or k.tokenizer.phonemize(x["text"], lang)).rstrip(". ") + "."
    for lead in ("The word is...", "Listen to this word:", "Say the word..."):
        s, sr = k.create(k.tokenizer.phonemize(lead, lang) + " " + ph, voice=x["voice"], speed=0.85, lang=lang, is_phonemes=True)
        w = last_word(np.asarray(s, dtype=np.float32), sr)
        if w is not None and 0.2 < len(w) / sr < 0.35 + 0.13 * len(x["text"]):
            return w, sr
    print("! tekshiring:", x["text"], flush=True)
    return k.create(x["text"] + ".", voice=x["voice"], speed=x["speed"], lang=lang)


items = [x for i, x in enumerate(json.load(open(src, encoding="utf8"))) if i % parts == part]
todo = [x for x in items if not os.path.exists(os.path.join(out, x["key"] + ".mp3"))]
t0 = time.time()
for n, x in enumerate(todo, 1):
    lang = "en-gb" if x["voice"].startswith("b") else "en-us"
    s, sr = speak_word(x, lang) if x.get("word") else k.create(x["text"], voice=x["voice"], speed=x["speed"], lang=lang)
    s = np.asarray(s, dtype=np.float32)
    # ovoz balandligi hammasida bir xil; boshida/oxirida qisqa jimlik (telefon ovozni "yutib" qo'ymasligi uchun)
    s = s * (0.89 / max(1e-4, float(np.abs(s).max())))
    s = np.concatenate([np.zeros(int(sr * 0.08), np.float32), s, np.zeros(int(sr * 0.12), np.float32)])
    dst = os.path.join(out, x["key"] + ".mp3")
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "40k", "-f", "mp3", dst + ".part"], input=s.tobytes())
    if r.returncode:
        sys.exit("ffmpeg xatosi (o'rnatish: brew install ffmpeg)")
    os.replace(dst + ".part", dst)
    if n % 50 == 0 or n == len(todo):
        print(f"{n}/{len(todo)}  {time.time() - t0:.0f} s", flush=True)
