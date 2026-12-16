# Local dev server for site/ with caching disabled.
import functools, http.server, sys
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()
port = int(sys.argv[1]) if len(sys.argv) > 1 else 5174
http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(H, directory="site")).serve_forever()
