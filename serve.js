// Same as serve.py, for people who have Node but not Python.
const http = require('http'), fs = require('fs'), path = require('path'), { exec } = require('child_process');
const dist = path.join(__dirname, 'dist'), root = fs.existsSync(path.join(dist, 'index.html')) ? dist : __dirname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
const server = http.createServer((q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]), f = path.join(root, p === '/' ? 'index.html' : p);
  if (!f.startsWith(root)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end('Not found'); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d); });
});
let port = 8080;
server.on('error', e => { if (e.code === 'EADDRINUSE' && port < 8099) { port++; server.listen(port, '127.0.0.1'); } else { console.error(e.message); process.exit(1); } });
server.on('listening', () => {
  const url = 'http://localhost:' + port;
  console.log('\nCuriosity Harness is running at ' + url + '\nYour browser should open by itself. To stop it, close this window or press Control+C.\n');
  exec((process.platform === 'win32' ? 'start ""' : process.platform === 'darwin' ? 'open' : 'xdg-open') + ' ' + url);
});
server.listen(port, '127.0.0.1');
