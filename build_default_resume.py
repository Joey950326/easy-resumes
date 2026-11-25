"""Regenerate default-resume.json from index.html embedded template."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
INDEX = ROOT / "index.html"
OUT = ROOT / "default-resume.json"


def main() -> None:
    text = INDEX.read_text(encoding="utf-8")
    start = text.index('<div class="resume" id="resume">')
    start = text.index(">", start) + 1
    end = text.index("</div>\n</div>\n\n<script", start)
    inner = text[start:end]
    data = {"version": 1, "savedAt": None, "html": inner, "photo": ""}
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {OUT} ({len(inner)} chars html)")


if __name__ == "__main__":
    main()