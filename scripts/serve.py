#!/usr/bin/env python3
"""Static server for the story site.

Same as `python3 -m http.server`, except leftover local archive folders
are not served if they reappear on disk.
"""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

BLOCKED_PREFIXES = (
    "/assets/bad",
    "/assets/obsolete",
    "/assets/social",
)


class Handler(SimpleHTTPRequestHandler):
    def _blocked(self):
        path = self.path.split("?", 1)[0]
        return any(path == prefix or path.startswith(prefix + "/") for prefix in BLOCKED_PREFIXES)

    def do_GET(self):
        if self._blocked():
            self.send_error(404, "Not found")
            return
        super().do_GET()

    def do_HEAD(self):
        if self._blocked():
            self.send_error(404, "Not found")
            return
        super().do_HEAD()


if __name__ == "__main__":
    ThreadingHTTPServer(("", 8080), Handler).serve_forever()
