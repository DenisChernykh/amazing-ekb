#!/usr/bin/env python3
"""Loopback-only static preview. Only files from this prototype may be served."""
import argparse
import contextlib
import functools
import http.server
import os
from pathlib import Path
import urllib.request
import sys

ROOT = Path(__file__).resolve().parent
PORT = 48272

class GuideHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = dict(http.server.SimpleHTTPRequestHandler.extensions_map, **{
        ".js":"text/javascript; charset=utf-8", ".mjs":"text/javascript; charset=utf-8",
        ".json":"application/json; charset=utf-8", ".md":"text/plain; charset=utf-8",
        ".webp":"image/webp", ".woff2":"font/woff2", ".ttf":"font/ttf"})
    def send_head(self):
        target = Path(self.translate_path(self.path)).resolve()
        if not target.is_relative_to(ROOT) or any(p.startswith(".") for p in target.relative_to(ROOT).parts):
            self.send_error(404)
            return
        return super().send_head()

    def list_directory(self, path):
        self.send_error(404)

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; object-src 'none'; frame-src 'self'; base-uri 'none'; form-action 'self'; connect-src 'self'")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, fmt, *args):
        if os.getenv("AE_LOG"):
            super().log_message(fmt, *args)

    def handle(self):
        with contextlib.suppress(ConnectionResetError, BrokenPipeError):
            return super().handle()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", default=PORT, type=int)
    parser.add_argument("--open", action="store_true")
    args=parser.parse_args()
    url="http://127.0.0.1:%s/" % args.port
    if args.open:
        import webbrowser
        try:
            with urllib.request.urlopen(url+"data/catalogue.json", timeout=1) as response:
                if response.status==200 and response.read()==(ROOT / "data" / "catalogue.json").read_bytes():
                    print("Сервер уже открыт",url)
                    webbrowser.open(url)
                    sys.exit()
        except OSError:
            pass
    server=http.server.ThreadingHTTPServer(("127.0.0.1", args.port),functools.partial(GuideHandler,directory=str(ROOT)))
    print("Amazing EKB",url,flush=True)
    if args.open:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
