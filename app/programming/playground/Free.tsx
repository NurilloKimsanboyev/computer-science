"use client";
import { useState } from "react";
import Playground from "@/features/code/Playground";
import type { CodeMode } from "@/lib/content/lessons/programming";

const START: Record<CodeMode, string> = {
  js: `// Bu yerda istalgan JavaScript kodini yozing
for (let i = 1; i <= 3; i++) {
  console.log("Salom,", i);
}`,
  py: `# Bu yerda Python kodini yozing
ism = "Dunyo"
for i in range(3):
    print(f"Salom, {ism}! {i + 1}")`,
  web: `<h1>Salom, dunyo!</h1>
<p style="color: teal">Bu yerda HTML, CSS va JavaScript yozishingiz mumkin.</p>`,
};

export default function Free() {
  const [mode, setMode] = useState<CodeMode>("js");
  return (
    <div>
      <div className="tabs">
        <button className={`tab${mode === "js" ? " on" : ""}`} onClick={() => setMode("js")}>JavaScript (konsol)</button>
        <button className={`tab${mode === "web" ? " on" : ""}`} onClick={() => setMode("web")}>HTML / CSS / JS (sahifa)</button>
        <button className={`tab${mode === "py" ? " on" : ""}`} onClick={() => setMode("py")}>🐍 Python</button>
      </div>
      <Playground key={mode} mode={mode} starter={START[mode]} storeKey={`free-${mode}`} height={460} />
    </div>
  );
}
