# Serves the app at http://localhost:8080 (or the next free port) and opens your browser.
# Run by start.command (Mac, Linux) and start.bat (Windows). Needs only Python 3.
import http.server, os, sys, threading, webbrowser

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.join(here, 'dist') if os.path.isfile(os.path.join(here, 'dist', 'index.html')) else here
os.chdir(root)

class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.css': 'text/css'}
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()

server = None
for port in range(8080, 8100):
    try:
        server = http.server.ThreadingHTTPServer(('127.0.0.1', port), Handler); break
    except OSError:
        continue
if not server:
    sys.exit('Could not find a free port between 8080 and 8099. Close other programs and try again.')

url = 'http://localhost:%d' % port
print('\nCuriosity Harness is running at ' + url)
print('Your browser should open by itself. To stop it, close this window or press Control+C.\n')
threading.Timer(0.8, lambda: webbrowser.open(url)).start()
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
