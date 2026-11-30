'use strict';
/* Model adapter. One call, complete(prompt), many back ends.
   The key lives only in this browser (localStorage or sessionStorage, key "ch2-model"). It is never put in app state,
   never synced to any database, and never sent anywhere except the provider you chose. */
const Model = (() => {
  const KEY = 'ch2-model';
  const PRESETS = {
    artifact: { label: 'Claude on claude.ai (no key needed)', kind: 'artifact', nokey: true },
    anthropic: { label: 'Anthropic API', kind: 'anthropic', url: 'https://api.anthropic.com', model: 'claude-sonnet-5-5' },
    openai: { label: 'OpenAI', kind: 'openai', url: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
    deepseek: { label: 'DeepSeek', kind: 'openai', url: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
    openrouter: { label: 'OpenRouter (many models)', kind: 'openai', url: 'https://openrouter.ai/api/v1', model: 'deepseek/deepseek-chat' },
    ollama: { label: 'Ollama (free, on your computer)', kind: 'openai', url: 'http://localhost:11434/v1', model: 'llama3.1', nokey: true },
    custom: { label: 'Other (OpenAI-compatible)', kind: 'openai', url: '', model: '' }
  };
  let cfg = { provider: '', url: '', model: '', key: '', remember: false };
  let sampleFn = null, truncated = false;
  const store = w => { try { return w ? localStorage : sessionStorage; } catch (e) { return null; } };
  function load() {
    for (const w of [true, false]) { const s = store(w); try { const v = s && JSON.parse(s.getItem(KEY) || 'null'); if (v && v.provider) { cfg = Object.assign(cfg, v, { remember: w }); return; } } catch (e) {} }
  }
  function save() {
    const l = store(true), s = store(false);
    try { l && l.removeItem(KEY); s && s.removeItem(KEY); } catch (e) {}
    const t = store(cfg.remember); try { t && t.setItem(KEY, JSON.stringify(cfg)); } catch (e) {}
  }
  async function init() {
    load();
    try { if (window.claude && claude.use) sampleFn = await claude.use('sample'); } catch (e) { sampleFn = null; }
    if (!cfg.provider && sampleFn) cfg.provider = 'artifact';
  }
  function set(p) {
    const preset = PRESETS[p.provider || cfg.provider] || {};
    if (p.provider && p.provider !== cfg.provider) { p.url = p.url != null ? p.url : preset.url || ''; p.model = p.model != null ? p.model : preset.model || ''; }
    cfg = Object.assign(cfg, p); save();
  }
  function clearKey() { cfg.key = ''; save(); }
  const ready = () => { const pr = PRESETS[cfg.provider]; if (!pr) return false; if (pr.kind === 'artifact') return !!sampleFn; return !!(cfg.url && cfg.model && (pr.nokey || cfg.key)); };
  const label = () => { const pr = PRESETS[cfg.provider]; return pr ? (pr.kind === 'artifact' ? 'Claude' : cfg.model || pr.label) : 'No model chosen'; };
  function fail(code, detail) { const e = { code, detail }; throw e; }
  const isLocalUrl = u => /^https?:\/\/(localhost|127\.\d+\.\d+\.\d+|0\.0\.0\.0|\[::1\]|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(String(u || ''));
  async function errBody(r) {
    try { const t = await r.text(); try { const j = JSON.parse(t); const m = j && (j.error && (j.error.message || j.error) || j.message); return String(m || t); } catch (e) { return t; } } catch (e) { return ''; }
  }
  /* One place that turns an HTTP status into a code the interface can explain. Same for every provider. */
  async function failStatus(r, url) {
    const b = String(await errBody(r)).slice(0, 300), s = r.status;
    if (s === 401) fail('bad_key', b);
    if (s === 402) fail('billing', b);
    if (s === 403) fail(isLocalUrl(url) ? 'blocked' : 'bad_key', b);
    if (s === 404) fail(/not found|no such model|try pulling|does not exist/i.test(b) ? 'no_such_model' : 'failed', b || s);
    if (s === 429) fail('rate_limited', b);
    fail('failed', s + (b ? ': ' + b : ''));
  }
  async function post(url, headers, body) {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 120000);
    let r;
    try { r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal: ctl.signal }); }
    catch (e) { clearTimeout(to); fail(e && e.name === 'AbortError' ? 'timeout' : 'network'); }
    clearTimeout(to);
    if (!r.ok) await failStatus(r, url);
    try { return await r.json(); } catch (e) { fail('failed'); }
  }
  const baseOf = c => { const pr = PRESETS[c.provider] || {}; return String(c.url || pr.url || '').replace(/\/+$/, ''); };
  /* Ask the provider which models it has. Same call for DeepSeek, OpenAI, OpenRouter, Ollama and any OpenAI-style server. */
  async function models() {
    const pr = PRESETS[cfg.provider]; if (!pr || pr.kind === 'artifact') return [];
    const h = {}; let url = baseOf(cfg) + '/models';
    if (pr.kind === 'anthropic') { url = baseOf(cfg) + '/v1/models'; Object.assign(h, { 'x-api-key': cfg.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }); }
    else if (cfg.key) h.authorization = 'Bearer ' + cfg.key;
    let r; try { r = await fetch(url, { headers: h }); } catch (e) { fail('network'); }
    if (!r.ok) await failStatus(r, url);
    let j; try { j = await r.json(); } catch (e) { fail('failed'); }
    return (j && (j.data || j.models) || []).map(m => m && (m.id || m.name)).filter(Boolean);
  }
  /* A request with mode "no-cors" gets through whenever something is listening, even if CORS would refuse the answer.
     So: probe fails = nothing is listening; probe works but the real call failed = the page's address was refused. */
  async function probe(url) {
    try { const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 4000); await fetch(new URL(url).origin + '/', { mode: 'no-cors', cache: 'no-store', signal: ctl.signal }); clearTimeout(to); return true; } catch (e) { return false; }
  }
  const envOf = () => {
    const l = typeof location !== 'undefined' ? location : { origin: '', protocol: '' };
    const file = l.protocol === 'file:' || l.origin === 'null' || /^file:/.test(l.origin || '');
    return { origin: file ? 'null' : l.origin, protocol: l.protocol, file };   // a page opened from a file sends "null" as its origin
  };
  function originFix(origin) {
    const o = origin && origin !== 'null' ? origin : 'http://localhost:8080';
    return [
      'Start Ollama again, allowing this page: ' + (origin && origin !== 'null' ? 'OLLAMA_ORIGINS=' + origin : 'OLLAMA_ORIGINS=*') + '.',
      'Mac app: run `launchctl setenv OLLAMA_ORIGINS "' + (origin && origin !== 'null' ? origin : '*') + '"`, then quit and reopen Ollama.',
      'Linux: run `sudo systemctl edit ollama`, add `Environment="OLLAMA_ORIGINS=' + (origin && origin !== 'null' ? origin : '*') + '"` under [Service], then `sudo systemctl restart ollama`.',
      'Windows: add a user environment variable OLLAMA_ORIGINS with that value, then quit and reopen Ollama.',
      'Or skip all of that: run this app on your own computer with `npm run serve` and open ' + o.replace(/^https?:\/\/[^/]+/, 'http://localhost:8080') + ', an address Ollama allows by default.'
    ];
  }
  /* Turn any failure into a plain explanation with the fix. Never shows a key. */
  async function explain(e) {
    const c = (e && e.code) || 'failed', pr = PRESETS[cfg.provider] || {}, url = baseOf(cfg), local = isLocalUrl(url), env = envOf();
    let host = url; try { host = new URL(url).host; } catch (x) { /* keep as typed */ }
    const out = { code: c, title: '', steps: [], models: [] };
    if (c === 'network') {
      const up = await probe(url);
      if (!up && local) {
        out.title = 'Nothing is answering at ' + host;
        out.steps = ['Start Ollama: open the Ollama app, or run `ollama serve` in a terminal.', 'Check the address above. Ollama listens on http://localhost:11434/v1 by default.'];
        if (env.protocol === 'https:') out.steps.push('This page is on https. Safari and Firefox block a website from talking to a program on your own computer, and Chrome may ask permission first. The safe route is to run this app on your own computer: `npm run serve`, then open http://localhost:8080.');
      } else if (up && local) {
        out.title = 'Ollama is running, but it refused this page';
        out.steps = (env.file ? ['You opened the page as a file, so the browser calls it "null" and Ollama will not match it.'] : ['Ollama only accepts web pages from localhost, 127.0.0.1 and 0.0.0.0 unless you allow more. This page is ' + env.origin + '.']).concat(originFix(env.origin));
      } else if (!up) {
        out.title = 'Could not reach ' + host;
        out.steps = ['Check your internet connection, any VPN, and whether an ad blocker or firewall is blocking ' + host + '.', 'Check the address above for typing mistakes.'];
      } else {
        out.title = host + ' is up, but it would not answer this page';
        out.steps = ['Some providers do not allow web pages to call them directly (a browser rule called CORS). Use OpenRouter, which does, or run a small proxy of your own.', 'A browser extension such as a privacy blocker can also cause this. Try a private window.'];
      }
    } else if (c === 'blocked') {
      out.title = 'Ollama refused this page';
      out.steps = (env.file ? ['You opened the page as a file, so the browser calls it "null".'] : ['This page is ' + env.origin + ', which Ollama does not allow by default.']).concat(originFix(env.origin));
    } else if (c === 'no_such_model') {
      out.title = 'The model "' + cfg.model + '" was not found';
      try { out.models = await models(); } catch (x) { out.models = []; }
      if (local) out.steps = [out.models.length ? 'Installed here: ' + out.models.join(', ') + '. Click one below to use it.' : 'Nothing is installed yet.', 'To install this one, run `ollama pull ' + cfg.model + '` in a terminal, wait for it to finish, then press Save and test again.'];
      else out.steps = [out.models.length ? 'This provider offers: ' + out.models.slice(0, 12).join(', ') + '. Click one below to use it.' : 'Check the model name in the provider\'s documentation.'];
    } else if (c === 'bad_key') {
      out.title = 'The provider refused the key';
      out.steps = ['Paste the key again, with no spaces before or after it.', 'Check that the key belongs to ' + (pr.label || 'this provider') + ' and has not been deleted.'];
    } else if (c === 'billing') {
      out.title = 'The account has no balance';
      out.steps = ['The provider says the account needs credit. Top it up on their site, then press Save and test.'];
    } else if (c === 'rate_limited') {
      out.title = 'Too many requests'; out.steps = ['Wait a minute and try again.'];
    } else if (c === 'timeout') {
      out.title = 'The model took too long';
      out.steps = [local ? 'A large local model can take minutes to load the first time. Try again, or pick a smaller model.' : 'Try again in a moment.'];
    } else if (c === 'truncated') {
      out.title = 'The model cut the prompt short';
      out.steps = ['Ollama keeps a small memory by default and silently drops the start of long prompts. Start it with `OLLAMA_CONTEXT_LENGTH=16384 ollama serve`, or raise "Context length" in the Ollama app settings, then try again.'];
    } else {
      out.title = 'The model answered with an error';
      out.steps = [e && e.detail ? String(e.detail) : 'Try again. If it keeps happening, check the model name and address.'];
    }
    return out;
  }
  /* request builders are pure so they can be unit-tested without a network */
  function build(c, prompt) {
    const pr = PRESETS[c.provider]; const base = baseOf(c);
    if (pr.kind === 'anthropic') return { url: base + '/v1/messages', headers: { 'content-type': 'application/json', 'x-api-key': c.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: { model: c.model, max_tokens: 4096, messages: [{ role: 'user', content: prompt }] } };
    const h = { 'content-type': 'application/json' }; if (c.key) h.authorization = 'Bearer ' + c.key;
    return { url: base + '/chat/completions', headers: h, body: { model: c.model, max_tokens: 4096, messages: [{ role: 'user', content: prompt }] } };
  }
  function readReply(c, j) {
    const pr = PRESETS[c.provider];
    if (pr.kind === 'anthropic') return (j && j.content || []).map(x => x.text || '').join('');
    return (j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
  }
  async function complete(prompt) {
    const pr = PRESETS[cfg.provider]; if (!pr || !ready()) fail('no_model');
    if (pr.kind === 'artifact') { const r = await sampleFn(prompt, { cache: false }); return (r && r.text) || ''; }
    const q = build(cfg, prompt);
    const j = await post(q.url, q.headers, q.body);
    const pt = j && j.usage && (j.usage.prompt_tokens || j.usage.input_tokens), est = prompt.length / 3.5;
    truncated = !!(pt && est > 1500 && est > pt * 1.3);
    return readReply(cfg, j);
  }
  /* Local models: hide a secret word at the start of a long prompt and ask for it back. A small context window loses it. */
  async function contextCheck() {
    const body = 'The quick brown fox jumps over the lazy dog. '.repeat(240);
    const t = await complete('The secret word is PELICAN. Remember it.\n\n' + body + '\n\nQuestion: what was the secret word at the very start? Reply with that single word only.');
    return /pelican/i.test(t);
  }
  async function test() { const t = await complete('Reply with the single word: ready'); return /ready/i.test(t); }
  return { PRESETS, init, set, clearKey, ready, label, complete, test, build, readReply, models, explain, contextCheck, isLocalUrl, baseOf, probe, env: envOf, get truncated() { return truncated; }, get cfg() { return cfg; } };
})();
if (typeof module !== 'undefined') module.exports = { Model };
