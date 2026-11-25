#!/usr/bin/env python3
"""Serve easy-resumes and write resume.json on POST /api/resume."""
from __future__ import annotations

import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
RESUME_PATH = os.path.join(ROOT, "resume.json")
DEFAULT_PORT = 8765


class ResumeHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_POST(self) -> None:
        if self.path.rstrip("/") != "/api/resume":
            self.send_error(404)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_error(411)
            return
        body = self.rfile.read(length)
        try:
            parsed = json.loads(body.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            self.send_error(400, "Invalid JSON")
            return
        if not isinstance(parsed, dict) or "html" not in parsed:
            self.send_error(400, "Expected object with html field")
            return
        with open(RESUME_PATH, "w", encoding="utf-8") as f:
            json.dump(parsed, f, ensure_ascii=False, indent=2)
        payload = json.dumps({"ok": True, "path": "resume.json"}).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def log_message(self, format: str, *args) -> None:
        if args and args[0].startswith("POST /api/resume"):
            return
        super().log_message(format, *args)


def main() -> None:
    port = int(os.environ.get("PORT", DEFAULT_PORT))
    server = ThreadingHTTPServer(("127.0.0.1", port), ResumeHandler)
    print(f"Serving {ROOT} at http://127.0.0.1:{port}/")
    print("POST /api/resume writes resume.json in the project folder.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


if __name__ == "__main__":
    main()