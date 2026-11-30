'use strict';
/* Two stand-in servers for offline tests of the model adapter.

   ollama()  behaves the way Ollama's documentation says it does:
     - answers only browser pages from localhost, 127.0.0.1 and 0.0.0.0 (any port) and app/file/tauri/vscode schemes,
       plus anything listed in OLLAMA_ORIGINS; every other Origin gets a bare 403 with no CORS headers
     - GET / says "Ollama is running"; GET /v1/models lists what is installed (ids carry a tag, such as qwen2.5:7b)
     - a model that is not installed gets 404 {"error":{"message":"model \"x\" not found, try pulling it first"}}
     - a prompt longer than the context window loses its START (the oldest part), and usage.prompt_tokens tops out at the window
   openai()  behaves like DeepSeek's hosted API: Bearer key required (401 otherwise), optional 402 "Insufficient Balance",
     a model list, no truncation.

   These follow documentation, not the real programs. They are for repeatable tests, not proof about a live install. */
const http = require('http');
const { answer } = require('./answers.js');

const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/;
const SCHEMES = /^(app|file|tauri|vscode-webview|vscode-file):\/\//;
const body = req => new Promise(r => { let d = ''; req.on('data', c => d += c); req.on('end', () => r(d)); });
const send = (res, code, obj, h) => { res.writeHead(code, Object.assign({ 'content-type': typeof obj === 'string' ? 'text/plain' : 'application/json' }, h || {})); res.end(typeof obj === 'string' ? obj : JSON.stringify(obj)); };
const listen = (srv, port, host) => new Promise((ok, no) => { srv.once('error', no); srv.listen(port, host || '127.0.0.1', () => ok(srv.address().port)); });

function reply(content, promptText, ctx) {
  const est = Math.ceil(promptText.length / 4), pt = ctx ? Math.min(est, ctx) : est;
  return { id: 'chatcmpl-test', object: 'chat.completion', created: 0, choices: [{ index: 0, message: { role: 'assistant', content }, finish_reason: 'stop' }], usage: { prompt_tokens: pt, completion_tokens: Math.ceil(content.length / 4), total_tokens: pt + Math.ceil(content.length / 4) } };
}

async function ollama(o = {}) {
  const st = { models: o.models || ['llama3.1:latest'], origins: o.origins || [], ctx: o.ctx || 0, log: [], prompts: [] };
  const allowed = origin => !origin ? true : st.origins.includes('*') || LOCAL.test(origin) || SCHEMES.test(origin) || st.origins.includes(origin);
  const srv = http.createServer(async (req, res) => {
    const origin = req.headers.origin, ok = allowed(origin);
    st.log.push({ method: req.method, url: req.url, origin: origin || null, auth: req.headers.authorization || null, allowed: ok });
    if (!ok) return send(res, 403, '');
    const cors = origin ? { 'access-control-allow-origin': origin, 'vary': 'Origin' } : {};
    if (req.method === 'OPTIONS') return send(res, 204, '', Object.assign({ 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': req.headers['access-control-request-headers'] || 'content-type,authorization' }, cors));
    if (req.method === 'GET' && req.url === '/') return send(res, 200, 'Ollama is running', cors);
    if (req.method === 'GET' && req.url === '/v1/models') return send(res, 200, { object: 'list', data: st.models.map(id => ({ id, object: 'model', created: 0, owned_by: 'library' })) }, cors);
    if (req.method === 'POST' && req.url === '/v1/chat/completions') {
      const j = JSON.parse(await body(req) || '{}'), name = String(j.model || '');
      if (!st.models.some(m => m === name || m === name + ':latest')) return send(res, 404, { error: { message: 'model "' + name + '" not found, try pulling it first', type: 'api_error', param: null, code: null } }, cors);
      let p = (j.messages || []).map(m => m.content).join('\n');
      if (st.ctx && p.length > st.ctx * 4) p = p.slice(p.length - st.ctx * 4);
      st.prompts.push(p);
      return send(res, 200, reply(answer(p), p, st.ctx), cors);
    }
    send(res, 404, '404 page not found', cors);
  });
  const port = await listen(srv, o.port || 0);
  return { port, st, url: 'http://127.0.0.1:' + port, close: () => new Promise(r => srv.close(r)) };
}

async function openai(o = {}) {
  const st = { key: o.key || 'sk-test-valid', balance: o.balance !== false, models: o.models || ['deepseek-chat', 'deepseek-reasoner'], log: [], prompts: [] };
  const srv = http.createServer(async (req, res) => {
    const origin = req.headers.origin, cors = { 'access-control-allow-origin': origin || '*', 'access-control-allow-headers': 'content-type,authorization', 'access-control-allow-methods': 'GET,POST,OPTIONS' };
    st.log.push({ method: req.method, url: req.url, origin: origin || null, auth: req.headers.authorization || null });
    if (req.method === 'OPTIONS') return send(res, 204, '', cors);
    if (req.headers.authorization !== 'Bearer ' + st.key) return send(res, 401, { error: { message: 'Authentication Fails', type: 'authentication_error', param: null, code: 'invalid_request_error' } }, cors);
    if (!st.balance) return send(res, 402, { error: { message: 'Insufficient Balance', type: 'unknown_error', param: null, code: 'invalid_request_error' } }, cors);
    if (req.method === 'GET' && /\/models$/.test(req.url)) return send(res, 200, { object: 'list', data: st.models.map(id => ({ id, object: 'model', owned_by: 'deepseek' })) }, cors);
    if (req.method === 'POST' && /\/chat\/completions$/.test(req.url)) {
      const j = JSON.parse(await body(req) || '{}');
      if (!st.models.includes(j.model)) return send(res, 400, { error: { message: 'Model Not Exist', type: 'invalid_request_error' } }, cors);
      const p = (j.messages || []).map(m => m.content).join('\n'); st.prompts.push(p);
      return send(res, 200, reply(answer(p), p, 0), cors);
    }
    send(res, 404, { error: { message: 'not found' } }, cors);
  });
  const port = await listen(srv, o.port || 0);
  return { port, st, url: 'http://127.0.0.1:' + port, close: () => new Promise(r => srv.close(r)) };
}

/* a tiny static server for dist/, bound to the address you choose, so a page can come from an allowed or a blocked origin */
function statics(dir, port, host) {
  const fs = require('fs'), path = require('path'), types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
  const srv = http.createServer((q, s) => {
    const f = path.join(dir, q.url === '/' ? 'index.html' : q.url.split('?')[0].replace(/\.\./g, ''));
    fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); return s.end('Not found'); } s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); s.end(d); });
  });
  return listen(srv, port, host).then(p => ({ port: p, close: () => new Promise(r => srv.close(r)) }));
}
module.exports = { ollama, openai, statics };
