/* Adapter checks against stand-in servers. No network, no key. Run: node evals/adapter.js
   Covers: Ollama and DeepSeek share one request shape, errors are classified the same way for both,
   model listing, the "not installed" and "refused this page" explanations, and the memory-size check. */
const assert = require('assert');
const { Model } = require('../harness/adapter.js');
const mocks = require('./mocks.js');
let pass = 0, failed = 0;
const t = async (name, fn) => { try { await fn(); pass++; console.log('ok   ' + name); } catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + (e && e.message || JSON.stringify(e))); process.exitCode = 1; } };
const code = async p => { try { await p; return 'no error'; } catch (e) { return e && e.code; } };
const realFetch = global.fetch;

(async () => {
  /* parity: the two providers send the same request apart from address, model name and auth */
  await t('parity: ollama and deepseek build the same request', () => {
    const o = Model.build({ provider: 'ollama', url: 'http://localhost:11434/v1', model: 'm', key: '' }, 'hello');
    const d = Model.build({ provider: 'deepseek', url: 'https://api.deepseek.com/v1', model: 'm', key: 'K' }, 'hello');
    assert.deepStrictEqual(o.body, d.body);
    assert.strictEqual(o.url.replace(/^.*\/v1/, ''), d.url.replace(/^.*\/v1/, ''));
    const oh = Object.assign({}, o.headers), dh = Object.assign({}, d.headers); delete dh.authorization;
    assert.deepStrictEqual(oh, dh);
  });
  await t('parity: ollama accepts an optional key (proxy in front) the same way', () => assert.strictEqual(Model.build({ provider: 'ollama', url: 'http://x/v1', model: 'm', key: 'K' }, 'h').headers.authorization, 'Bearer K'));

  const ol = await mocks.ollama({ models: ['llama3.1:latest', 'qwen2.5:7b'] });
  Model.set({ provider: 'ollama', url: ol.url + '/v1', model: 'llama3.1', key: '' });
  await t('ollama: a bare model name resolves to :latest and answers', async () => { assert(Model.ready()); assert.strictEqual(await Model.test(), true); });
  await t('ollama: no Authorization header is sent', () => assert(ol.st.log.filter(l => l.method === 'POST').every(l => l.auth === null)));
  await t('ollama: model list comes from /v1/models', async () => assert.deepStrictEqual(await Model.models(), ['llama3.1:latest', 'qwen2.5:7b']));
  await t('ollama: a model that is not installed is code no_such_model, with the server message', async () => {
    Model.set({ model: 'mistral' }); let e; try { await Model.complete('hi'); } catch (x) { e = x; }
    assert.strictEqual(e.code, 'no_such_model'); assert(/not found/.test(e.detail));
    const x = await Model.explain(e); assert(/mistral/.test(x.title)); assert.deepStrictEqual(x.models, ['llama3.1:latest', 'qwen2.5:7b']);
    assert(x.steps.some(s => /ollama pull mistral/.test(s)), 'tells you the pull command');
  });
  Model.set({ model: 'llama3.1' });

  await t('ollama: a refused page (403) is code blocked, and the fix names the page address', async () => {
    global.fetch = (u, i = {}) => realFetch(u, Object.assign({}, i, { headers: Object.assign({}, i.headers, { origin: 'https://me.github.io' }) }));
    global.location = { origin: 'https://me.github.io', protocol: 'https:' };
    try {
      assert.strictEqual(await code(Model.complete('hi')), 'blocked');
      const x = await Model.explain({ code: 'blocked' });
      assert(/refused this page/.test(x.title)); assert(x.steps.some(s => s.includes('OLLAMA_ORIGINS=https://me.github.io')));
      assert(x.steps.some(s => /launchctl/.test(s)) && x.steps.some(s => /systemctl/.test(s)) && x.steps.some(s => /Windows/.test(s)));
      assert(x.steps.some(s => /npm run serve/.test(s)));
    } finally { global.fetch = realFetch; delete global.location; }
  });
  await t('ollama: opened as a file (origin null) gets its own explanation', async () => {
    global.location = { origin: 'null', protocol: 'file:' };
    try { const x = await Model.explain({ code: 'blocked' }); assert(x.steps.some(s => /opened the page as a file/.test(s))); assert(x.steps.some(s => s.includes('OLLAMA_ORIGINS=*'))); } finally { delete global.location; }
  });

  await t('ollama: server not running is code network, explained as "nothing is answering"', async () => {
    await ol.close();
    assert.strictEqual(await code(Model.complete('hi')), 'network');
    const x = await Model.explain({ code: 'network' }); assert(/Nothing is answering/.test(x.title)); assert(x.steps.some(s => /ollama serve/.test(s)));
  });

  const small = await mocks.ollama({ models: ['llama3.1:latest'], ctx: 2048 });
  Model.set({ provider: 'ollama', url: small.url + '/v1', model: 'llama3.1' });
  await t('memory check: a 2048-token window loses the start of a long prompt and the check says so', async () => assert.strictEqual(await Model.contextCheck(), false));
  await t('memory check: the cut is detected from usage.prompt_tokens', async () => { await Model.complete('The secret word is PELICAN. ' + 'The quick brown fox jumps over the lazy dog. '.repeat(240)); assert.strictEqual(Model.truncated, true); });
  const big = await mocks.ollama({ models: ['llama3.1:latest'], ctx: 16384 });
  Model.set({ url: big.url + '/v1' });
  await t('memory check: a 16384-token window passes and is not flagged as cut', async () => { assert.strictEqual(await Model.contextCheck(), true); assert.strictEqual(Model.truncated, false); });
  await small.close(); await big.close();

  const ds = await mocks.openai({ key: 'sk-good' });
  Model.set({ provider: 'deepseek', url: ds.url + '/v1', model: 'deepseek-chat', key: 'sk-good' });
  await t('deepseek: connects with the key in the auth header only', async () => { assert.strictEqual(await Model.test(), true); const l = ds.st.log.filter(x => x.method === 'POST'); assert(l.length && l.every(x => x.auth === 'Bearer sk-good')); });
  await t('deepseek: model list uses the same call as ollama', async () => assert.deepStrictEqual(await Model.models(), ['deepseek-chat', 'deepseek-reasoner']));
  await t('deepseek: wrong key is bad_key (401)', async () => { Model.set({ key: 'sk-bad' }); assert.strictEqual(await code(Model.complete('hi')), 'bad_key'); const x = await Model.explain({ code: 'bad_key' }); assert(/refused the key/.test(x.title)); Model.set({ key: 'sk-good' }); });
  await t('deepseek: unknown model name is a plain failure that carries the provider message', async () => { Model.set({ model: 'nope' }); let e; try { await Model.complete('hi'); } catch (x) { e = x; } assert.strictEqual(e.code, 'failed'); assert(/Model Not Exist/.test(e.detail)); Model.set({ model: 'deepseek-chat' }); });
  ds.st.balance = false;
  await t('deepseek: no balance is code billing (402)', async () => { assert.strictEqual(await code(Model.complete('hi')), 'billing'); const x = await Model.explain({ code: 'billing' }); assert(/no balance/.test(x.title)); });
  ds.st.balance = true;
  await t('deepseek: a 403 from a hosted provider is still a key problem, not an origin problem', async () => {
    global.fetch = async () => ({ ok: false, status: 403, text: async () => '{"error":{"message":"forbidden"}}' });
    Model.set({ url: 'https://api.deepseek.com/v1' });
    try { assert.strictEqual(await code(Model.complete('hi')), 'bad_key'); } finally { global.fetch = realFetch; Model.set({ url: ds.url + '/v1' }); }
  });
  await t('deepseek: 429 is rate_limited', async () => { global.fetch = async () => ({ ok: false, status: 429, text: async () => '' }); try { assert.strictEqual(await code(Model.complete('hi')), 'rate_limited'); } finally { global.fetch = realFetch; } });
  await t('no leak: the key never appears in an explanation', async () => { for (const c of ['network', 'blocked', 'no_such_model', 'bad_key', 'billing', 'timeout', 'failed']) { const x = await Model.explain({ code: c, detail: 'x' }); assert(!JSON.stringify(x).includes('sk-good')); } });
  await ds.close();
  console.log(pass + ' passed' + (failed ? ', ' + failed + ' failed' : ''));
})();
