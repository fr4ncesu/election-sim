"""The game's local server (v1.71; BridgeBuild_Decisions 8): serves this folder on a free port and opens the game in the
default browser. Python's own http.server, with the script types set explicitly (some Windows machines map .js to plain
text in the registry, and a browser refuses a module Worker served that way). Leave the window open while playing."""
import http.server, os, sys, threading, webbrowser

os.chdir(os.path.dirname(os.path.abspath(__file__)))


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = dict(http.server.SimpleHTTPRequestHandler.extensions_map,
                          **{".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css",
                             ".json": "application/json", ".wasm": "application/wasm", ".zip": "application/zip"})

    def log_message(self, *a):
        pass


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True

    def handle_error(self, request, address):   # the browser drops a streamed download it no longer needs: not an error
        if not isinstance(sys.exc_info()[1], (ConnectionError, BrokenPipeError)):
            super().handle_error(request, address)


srv = Server(("127.0.0.1", 0), Handler)
url = f"http://localhost:{srv.server_address[1]}/index.html"
print(f"The Cold War election game is at {url}")
print("Leave this window open while you play; close it to stop the game's server.")
sys.stdout.flush()
if "--no-browser" not in sys.argv:
    threading.Timer(.6, webbrowser.open, (url,)).start()
try:
    srv.serve_forever()
except KeyboardInterrupt:
    pass
