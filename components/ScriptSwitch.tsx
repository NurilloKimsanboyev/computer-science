"use client";
import { useEffect, useState } from "react";
import { toCyr } from "@/lib/translit";

/**
 * Lotin ⇄ Кирилл: sahifadagi matn brauzerda kirillga o'giriladi (serverga yuk yo'q).
 * Kod, kod maydonlari, kiritish maydonlari va havolalar o'zgarmaydi.
 */
const SKIP = "script,style,code,pre,kbd,textarea,input,iframe,svg,.code,.pg,[data-no-translit],[data-no-tr]";
const orig = new WeakMap<Text, string>();
const written = new WeakMap<Text, string>();
const touched = new Set<Text>();
let obs: MutationObserver | null = null;
let titleOrig = "";

function convert(node: Text) {
  const p = node.parentElement;
  if (!p || p.closest(SKIP)) return;
  const v = node.nodeValue ?? "";
  if (written.get(node) === v) return; // o'zimiz yozgan qiymat
  if (!/[A-Za-z]/.test(v)) return;
  orig.set(node, v);
  const c = toCyr(v);
  written.set(node, c);
  touched.add(node);
  if (c !== v) node.nodeValue = c;
}

function walk(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) return convert(root as Text);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n: Node | null;
  while ((n = w.nextNode())) convert(n as Text);
  if (root instanceof Element) {
    for (const el of root.querySelectorAll<HTMLInputElement>("input[placeholder],textarea[placeholder]")) {
      if (!el.dataset.phLat) el.dataset.phLat = el.placeholder;
      el.placeholder = toCyr(el.dataset.phLat);
    }
  }
}

export function cyrEnable() {
  walk(document.body);
  titleOrig = document.title;
  document.title = toCyr(document.title);
  obs = new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === "characterData") convert(m.target as Text);
      else m.addedNodes.forEach((n) => walk(n));
    }
  });
  obs.observe(document.body, { subtree: true, childList: true, characterData: true });
  document.documentElement.lang = "uz-Cyrl";
}

export function cyrDisable() {
  obs?.disconnect();
  obs = null;
  for (const n of touched) {
    const o = orig.get(n);
    if (n.isConnected && o !== undefined && n.nodeValue === written.get(n)) n.nodeValue = o;
  }
  touched.clear();
  for (const el of document.querySelectorAll<HTMLInputElement>("[data-ph-lat]")) el.placeholder = el.dataset.phLat!;
  if (titleOrig) document.title = titleOrig;
  document.documentElement.lang = "uz";
}

export default function ScriptSwitch() {
  const [cyr, setCyr] = useState(false);
  useEffect(() => {
    try {
      if (localStorage.getItem("kn-script") === "cyr") setCyr(true);
    } catch {}
  }, []);
  useEffect(() => {
    if (!cyr) return;
    cyrEnable();
    return () => cyrDisable();
  }, [cyr]);
  return (
    <button
      className="iconbtn"
      data-no-translit
      style={{ width: "auto", padding: "0 10px", fontWeight: 700, fontSize: ".85rem" }}
      title={cyr ? "Lotin yozuviga o'tish" : "Кирилл ёзувига ўтиш"}
      onClick={() => {
        const v = !cyr;
        setCyr(v);
        try {
          localStorage.setItem("kn-script", v ? "cyr" : "lat");
        } catch {}
      }}
    >
      {cyr ? "Lot" : "Кир"}
    </button>
  );
}
