// AI'dan tuzilgan (JSON) javob olish: majburiy tool chaqiruvi orqali. Sarflangan tokenlar umumiy hisobga qo'shiladi.
import { AI_MODEL } from "./ai";
import { addGlobal, isAccountError, markDown } from "./aiBudget";

export async function aiJson<T = any>(opts: { system: string; user: string; name: string; schema: Record<string, unknown>; maxTokens: number; timeoutMs?: number }): Promise<{ data: T; tokens: number }> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw Object.assign(new Error("AI kaliti sozlanmagan"), { status: 503 });
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), opts.timeoutMs ?? 50_000);
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: AI_MODEL(),
        max_tokens: opts.maxTokens,
        system: [{ type: "text", text: opts.system, cache_control: { type: "ephemeral" } }],
        tools: [{ name: opts.name, description: "Return the result in this exact structure.", input_schema: opts.schema }],
        tool_choice: { type: "tool", name: opts.name },
        messages: [{ role: "user", content: opts.user }],
      }),
      signal: ctl.signal,
    });
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok) {
      const m = j?.error?.message || `AI ${r.status}`;
      if (isAccountError(r.status, m)) markDown(m);
      throw Object.assign(new Error(m), { status: r.status });
    }
    const u = j?.usage ?? {};
    const tokens = (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.output_tokens ?? 0);
    await addGlobal(tokens, "chat");
    const block = (Array.isArray(j.content) ? j.content : []).find((b: any) => b?.type === "tool_use" && b?.name === opts.name);
    if (!block?.input) throw new Error("AI javobi to'liq emas");
    return { data: block.input as T, tokens };
  } finally {
    clearTimeout(timer);
  }
}
