"""Claude API: tuzilgan (JSON) javob. Claude Sonnet 5.5 majburiy tool_choice'ni qabul qilmaydi — 'auto' ishlatiladi."""
import json
import time
import urllib.error
import urllib.request

import config

usage = {"in": 0, "out": 0}


def obj(**props):
    return {"type": "object", "properties": props, "required": list(props), "additionalProperties": False}


def arr(item):
    return {"type": "array", "items": item}


STR = {"type": "string"}
NUM = {"type": "number"}
INT = {"type": "integer"}
BOOL = {"type": "boolean"}


def ask(system: str, user: str, name: str, schema: dict) -> dict:
    key = config.get("ANTHROPIC_API_KEY")
    if not key:
        raise config.JobError("Serverda AI kaliti sozlanmagan.")
    body = {
        "model": config.get("DOC_AI_MODEL", "claude-sonnet-5-5"),
        "max_tokens": 16000,
        "system": system + f"\n\nAnswer only by calling the `{name}` tool exactly once.",
        "tools": [{"name": name, "description": "Return the result.", "input_schema": schema, "strict": True}],
        "tool_choice": {"type": "auto"},
        "messages": [{"role": "user", "content": user}],
    }
    for attempt in range(4):
        req = urllib.request.Request(
            "https://api.anthropic.com/v1/messages",
            data=json.dumps(body).encode(),
            headers={"content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01"},
        )
        try:
            with urllib.request.urlopen(req, timeout=600) as r:
                j = json.load(r)
        except urllib.error.HTTPError as e:
            detail = e.read().decode(errors="replace")[:500]
            if e.code in (429, 500, 502, 503, 529) and attempt < 3:
                time.sleep(10 * (attempt + 1))
                continue
            print("AI xatosi:", e.code, detail)
            raise config.JobError("AI xizmati javob bermadi. Keyinroq qayta urinib ko'ring.")
        except (urllib.error.URLError, TimeoutError) as e:
            if attempt < 3:
                time.sleep(10 * (attempt + 1))
                continue
            print("AI aloqa xatosi:", e)
            raise config.JobError("AI xizmatiga ulanib bo'lmadi.")
        u = j.get("usage", {})
        usage["in"] += u.get("input_tokens", 0) + u.get("cache_read_input_tokens", 0) + u.get("cache_creation_input_tokens", 0)
        usage["out"] += u.get("output_tokens", 0)
        if j.get("stop_reason") == "refusal":
            raise config.JobError("AI bu topshiriqni bajarishdan bosh tortdi.")
        if j.get("stop_reason") == "max_tokens":
            raise config.JobError("Bo'lim juda uzun chiqdi. Hujjatni kichikroq bo'limlarga ajratib so'rang.")
        for block in j.get("content", []):
            if block.get("type") == "tool_use" and block.get("name") == name:
                return block["input"]
    raise config.JobError("AI javobi to'liq kelmadi.")
