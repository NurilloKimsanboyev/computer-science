"""worker/.env faylini o'qiydi (muhit o'zgaruvchisi ustun turadi)."""
import os
from pathlib import Path

_env = Path(__file__).with_name(".env")
if _env.exists():
    for line in _env.read_text(encoding="utf-8-sig").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"'))


def get(name: str, default: str = "") -> str:
    return os.environ.get(name) or default


class JobError(Exception):
    """Foydalanuvchiga ko'rsatiladigan xato."""
