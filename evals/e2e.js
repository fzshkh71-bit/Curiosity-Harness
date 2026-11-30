/* End-to-end test in a real browser. No network, no key: the model is a stand-in server (evals/mocks.js).
   Run: npm i -D playwright && node build.js --open && node evals/e2e.js
   (set CHROME_PATH to use an installed Chrome instead of a downloaded one) */
const assert = require('assert'), path = require('path');
const { chromium } = require('playwright');
const mocks = require('./mocks.js');
const DIST = path.join(__dirname, '..', 'dist');
let pass = 0, failed = 0;
const t = async (name, fn) => { try { await fn(); pass++; console.log('ok   ' + name); } catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + (e && e.message || e)); process.exitCode = 1; } };
const WORDS = Array(70).fill('word').join(' ');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
  const okPage = await mocks.statics(DIST, 8080, '127.0.0.1');      // an address Ollama allows by default
  const badPage = await mocks.statics(DIST, 8081, '127.0.0.2');     // an address Ollama does not allow by default
  const errors = [];

  async function open(url, tag) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } }), pg = await ctx.newPage();
    pg.on('pageerror', e => errors.push(tag + ' PAGEERR ' + e)); pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|CORS|net::/.test(m.text())) errors.push(tag + ' CONSOLE ' + m.text()); });
    await pg.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    await pg.goto(url); await pg.waitForTimeout(400);
    if (await pg.locator('[data-act=gateGo]').count()) { await pg.locator('[data-act=gateGo]').first().click(); await pg.waitForTimeout(200); }
    return pg;
  }
  const settle = async pg => { await pg.waitForTimeout(120); await pg.waitForFunction(() => !document.querySelector('.spin') && !/Testing|Checking memory/.test((document.getElementById('model-state') || {}).textContent || '')); };
  async function settings(pg, o = {}) {
    await pg.evaluate('location.hash="settings"'); await pg.waitForTimeout(200);
    if (o.provider) { await pg.selectOption('select[data-act-change=setProvider]', o.provider); await pg.waitForTimeout(150); }
    for (const k of ['url', 'model', 'key']) if (o[k] != null && await pg.locator(`[data-model=${k}]`).count()) await pg.locator(`[data-model=${k}]`).fill(o[k]);
  }
  async function saveTest(pg) {
    await pg.locator('[data-act=saveModel]').click(); await settle(pg);
    return { state: (await pg.locator('#model-state').innerText()).trim(), diag: await pg.locator('.diag h4').count() ? (await pg.locator('.diag h4').innerText()).trim() : '', steps: await pg.locator('.diag li').allInnerTexts(), note: await pg.locator('.card.form p.small.mute, .card.form p.warnline').allInnerTexts() };
  }
  /* the whole product, start to finish, through whichever model is connected */
  async function flow(pg) {
    const act = async (sel, n = 0) => { await pg.locator(sel).nth(n).click(); await settle(pg); };
    const fill = (k, v) => pg.locator(`[data-draft="${k}"]`).fill(v);
    await pg.evaluate('location.hash="begin"'); await pg.waitForTimeout(200); await act('[data-act=beginMode][data-m=topic]');
    await fill('b:title', 'How interest rates shape asset prices'); await fill('b:field', 'Economics'); await fill('b:region', 'Mumbai, India'); await act('[data-act=create]');
    const jid = await pg.evaluate("JSON.parse(localStorage.getItem('curiosity-harness-v2')).S.activeId");
    await fill('base:' + jid, WORDS); await act('[data-act=saveBase]'); await act('[data-act=runMap]'); await act('[data-act=runSpine]');
    await act('[data-act=haveBook]'); await act('[data-act=startReading]'); await act('[data-act=runCBrief]');
    const c = await pg.getAttribute('[data-act=logSession]', 'data-c');
    await fill(`sess:${c}:min`, '40'); await fill(`sess:${c}:page`, '42'); await fill(`sess:${c}:line`, 'Rome capped rates'); await fill(`sess:${c}:open`, 'Why did custom beat law?');
    await pg.locator(`[data-draft="sess:${c}:fin"]`).check(); await act('[data-act=logSession]');
    await act('[data-act=stage][data-s=recall]'); await fill(`rec:${c}:text`, WORDS);
    await act('.hints summary'); await act('[data-act=hint]'); await act('[data-act=runRecall]'); await act('[data-act=openDisp]');
    const rid = await pg.getAttribute('[data-act=runDispute]', 'data-r'); await fill(`disp:${rid}:0`, 'The page clearly says grain loans came first, page 17.'); await act('[data-act=runDispute]');
    await act('[data-act=stage][data-s=argue]'); await fill(`arg:${c}:stance`, WORDS); await act('[data-act=runArgueOpen]'); await fill(`arg:${c}:def`, WORDS); await act('[data-act=runArgueJudge]');
    await act('[data-act=stage][data-s=connect]'); await fill(`con:${c}:field`, 'Ecology'); await fill(`con:${c}:link`, WORDS); await act('[data-act=runConnect]'); await act('[data-act=closeCh]');
    await pg.evaluate('location.hash="audit"'); await pg.waitForTimeout(200); await act('[data-act=runAudit]');
    await act('[data-act=auLine][data-n="2"]'); const aid = (await pg.locator('[data-draft^="auf:"]').first().getAttribute('data-draft')).split(':')[1];
    await fill(`auf:${aid}:2:why`, 'A long trend does not predict next year at all'); await pg.locator(`[data-draft="auf:${aid}:2:type"]`).selectOption('logic-gap'); await act('[data-act=auFlag]');
    await act('[data-act=auSubmit]');
    // the remaining tasks: thesis stress-test, glossary draft, and a second subject started as a Briefing
    const LONG = Array(170).fill('word').join(' ');
    // the thesis step unlocks once the whole spine is read; mark the remaining chapters done and reload
    await pg.evaluate(`(()=>{const k='curiosity-harness-v2',o=JSON.parse(localStorage.getItem(k));for(const j of o.J||[])for(const b of j.spine||[])for(const c of b.chapters||[])c.done=true;localStorage.setItem(k,JSON.stringify(o));})()`);
    await pg.evaluate('location.hash="study"'); await pg.reload(); await pg.waitForTimeout(400);
    if (await pg.locator('[data-act=gateGo]').count()) { await pg.locator('[data-act=gateGo]').first().click(); await pg.waitForTimeout(200); }
    await pg.evaluate('location.hash="study"'); await pg.waitForTimeout(250); await settle(pg);
    await fill('th:' + jid, LONG); await act('[data-act=runThesis]');
    await pg.evaluate('location.hash="glossary"'); await pg.waitForTimeout(250);
    await fill('gl:term', 'carry trade'); await act('[data-act=runDefine]'); await act('[data-act=addTerm]');
    await pg.evaluate('location.hash="begin"'); await pg.waitForTimeout(200); await act('[data-act=beginMode][data-m=briefing]');
    await fill('b:title', 'Duration risk in bonds'); await fill('b:field', 'Finance'); await fill('b:region', 'Mumbai, India'); await act('[data-act=create]');
    const bid = await pg.evaluate("JSON.parse(localStorage.getItem('curiosity-harness-v2')).S.activeId");
    await fill('base:' + bid, WORDS); await act('[data-act=saveBase]'); await act('[data-act=runBriefing]');
    return pg.evaluate("(o=>({merits:o.S.merits,awards:o.S.awards,subjects:o.J.length||0,spine:(o.J[0]&&o.J[0].spine||[]).length,audits:(o.S.audits||[]).length}))(JSON.parse(localStorage.getItem('curiosity-harness-v2')))");
  }
  const norm = s => s.replace(/\d{1,2}:\d{2}/g, 'T');

  /* ---------- Ollama and DeepSeek through the same flow ---------- */
  let ol; try { ol = await mocks.ollama({ port: 11434, models: ['llama3.1:latest'] }); } catch (e) { ol = await mocks.ollama({ models: ['llama3.1:latest'] }); }
  const ollamaUrl = ol.port === 11434 ? null : ol.url + '/v1';
  let stateO, stateD, pgO;
  await t('ollama: Save and test connects on the default address and passes the memory check', async () => {
    pgO = await open('http://127.0.0.1:8080/', 'ollama'); await settings(pgO, { provider: 'ollama', url: ollamaUrl });
    const r = await saveTest(pgO); assert(/Ready: llama3\.1/.test(r.state), r.state + ' | ' + r.diag); assert(r.note.some(n => /Memory check passed/.test(n)), JSON.stringify(r.note)); assert.strictEqual(r.diag, '');
  });
  await t('ollama: the whole product runs end to end (map, spine, read, recall, dispute, argue, connect, audit)', async () => { stateO = await flow(pgO); assert(stateO.merits > 0 && stateO.subjects === 2 && stateO.spine >= 1 && stateO.audits === 1, JSON.stringify(stateO)); });
  await t('ollama: no key was sent and none stored', async () => {
    assert(ol.st.log.filter(l => l.method === 'POST').every(l => l.auth === null));
    assert.strictEqual(await pgO.evaluate("Object.keys(localStorage).concat(Object.keys(sessionStorage)).some(k=>/key/i.test(JSON.parse(localStorage.getItem(k)||sessionStorage.getItem(k)||'{}').key||''))"), false);
  });
  const ds = await mocks.openai({ key: 'sk-good' });
  const pgD = await open('http://127.0.0.1:8080/', 'deepseek');
  await pgD.route('https://api.deepseek.com/**', async route => { const u = new URL(route.request().url()); route.fulfill({ response: await route.fetch({ url: ds.url + u.pathname + u.search }) }); });
  await t('deepseek: Save and test connects on its default address with a key', async () => {
    await settings(pgD, { provider: 'deepseek', key: 'sk-good' }); const r = await saveTest(pgD); assert(/Ready: deepseek-chat/.test(r.state), r.state + ' | ' + r.diag); assert.strictEqual(r.diag, '');
  });
  await t('deepseek: the same flow runs end to end', async () => { stateD = await flow(pgD); assert(stateD.merits > 0, JSON.stringify(stateD)); });
  await t('parity: both providers end in the identical app state', () => assert.deepStrictEqual(stateO, stateD));
  await t('parity: both providers were sent the identical prompts, in the identical order', () => {
    const a = ol.st.prompts.filter(p => !/PELICAN|single word: ready/.test(p)).map(norm), b = ds.st.prompts.filter(p => !/single word: ready/.test(p)).map(norm);
    assert.strictEqual(a.length, b.length, 'prompt counts differ: ' + a.length + ' vs ' + b.length);
    a.forEach((p, i) => assert.strictEqual(p, b[i], 'prompt ' + i + ' differs'));
    console.log('     ' + a.length + ' prompts compared, all identical');
  });
  await t('deepseek: key is sent as a Bearer header only, and stored only under the settings key', async () => {
    assert(ds.st.log.filter(l => l.method === 'POST' || l.method === 'GET').every(l => l.auth === 'Bearer sk-good'));
    assert.strictEqual(await pgD.evaluate("Object.keys(localStorage).filter(k=>k!=='ch2-model').some(k=>localStorage.getItem(k).includes('sk-good'))"), false);
  });
  await t('coverage: all 14 kinds of Mentor task ran through both providers', () => {
    const kinds = { map: 'TASK: Map the territory', spine: 'TASK: Name one real book', briefing: 'TASK: Give a short briefing', chapterBrief: 'TASK: Prepare them to read it', recall: 'TASK: Compare their recall', dispute: 'TASK: If the page they cite', argueOpen: 'TASK: Argue against them', argueJudge: 'TASK: They hold the line', connect: 'TASK: Is the structure really', define: 'TASK: Define "', hint: 'TASK: Help at exactly', thesis: 'TASK: Stress-test it', audit: 'TASK: Write a piece of professional work', auditReview: 'TASK: In four sentences' };
    for (const [name, m] of Object.entries(kinds)) { assert(ol.st.prompts.some(p => p.includes(m)), 'ollama never ran: ' + name); assert(ds.st.prompts.some(p => p.includes(m)), 'deepseek never ran: ' + name); }
  });
  await t('no page error or console error in either run', () => assert.deepStrictEqual(errors, []));

  /* ---------- find my models ---------- */
  await t('ollama: Find my models lists what is installed and a click selects it', async () => {
    await settings(pgO, {}); await pgO.locator('[data-act=findModels]').click(); await settle(pgO);
    assert.deepStrictEqual(await pgO.locator('[data-act=pickModel]').allInnerTexts(), ['llama3.1:latest']);
    await pgO.locator('[data-act=pickModel]').click(); await pgO.waitForTimeout(150); assert.strictEqual(await pgO.locator('[data-model=model]').inputValue(), 'llama3.1:latest');
  });
  await t('deepseek: Find my models uses the same button and lists its models', async () => {
    await settings(pgD, {}); await pgD.locator('[data-act=findModels]').click(); await settle(pgD);
    assert.deepStrictEqual(await pgD.locator('[data-act=pickModel]').allInnerTexts(), ['deepseek-chat', 'deepseek-reasoner']);
  });

  /* ---------- failures: each says what is wrong and how to fix it ---------- */
  await t('ollama: model not installed lists the installed ones; clicking one fixes it', async () => {
    const m = await mocks.ollama({ models: ['qwen2.5:7b'] }); const pg = await open('http://127.0.0.1:8080/', 'notinstalled');
    await settings(pg, { provider: 'ollama', url: m.url + '/v1', model: 'llama3.1' }); const r = await saveTest(pg);
    assert(/llama3\.1.*not found/.test(r.diag), r.diag); assert(r.steps.some(s => /ollama pull llama3\.1/.test(s)));
    await pg.locator('[data-act=pickModel]').first().click(); await pg.waitForTimeout(150); const r2 = await saveTest(pg);
    assert(/Ready: qwen2\.5:7b/.test(r2.state), r2.state); await m.close(); await pg.context().close();
  });
  await t('ollama: a page from an address Ollama does not allow is told exactly what to allow, and the fix works', async () => {
    const m = await mocks.ollama({ models: ['llama3.1:latest'] }); const pg = await open('http://127.0.0.2:8081/', 'blockedorigin');
    await settings(pg, { provider: 'ollama', url: m.url + '/v1' }); const r = await saveTest(pg);
    assert(/Ollama is running, but it refused this page/.test(r.diag), r.diag + ' | ' + r.state);
    assert(r.steps.some(s => s.includes('OLLAMA_ORIGINS=http://127.0.0.2:8081')), JSON.stringify(r.steps));
    assert(m.st.log.some(l => l.allowed === false), 'the server saw and refused the origin');
    m.st.origins.push('http://127.0.0.2:8081');             // the user follows the step and restarts Ollama
    const r2 = await saveTest(pg); assert(/Ready: llama3\.1/.test(r2.state), r2.state + ' | ' + r2.diag); await m.close(); await pg.context().close();
  });
  await t('ollama: a page opened as a file (origin "null") gets the file-specific advice', async () => {
    const m = await mocks.ollama({ models: ['llama3.1:latest'] }); const pg = await open('file://' + path.join(DIST, 'index.html'), 'filepage');
    await settings(pg, { provider: 'ollama', url: m.url + '/v1' }); const r = await saveTest(pg);
    assert(/refused this page/.test(r.diag), r.diag + ' | ' + r.state); assert(r.steps.some(s => /opened the page as a file/.test(s)), JSON.stringify(r.steps)); assert(r.steps.some(s => /npm run serve/.test(s)));
    await m.close(); await pg.context().close();
  });
  await t('ollama: not running says so, and starting it fixes it', async () => {
    const m = await mocks.ollama({ models: ['llama3.1:latest'] }), port = m.port; await m.close();
    const pg = await open('http://127.0.0.1:8080/', 'notrunning'); await settings(pg, { provider: 'ollama', url: 'http://127.0.0.1:' + port + '/v1' });
    const r = await saveTest(pg); assert(/Nothing is answering/.test(r.diag), r.diag); assert(r.steps.some(s => /ollama serve/.test(s)));
    const m2 = await mocks.ollama({ port, models: ['llama3.1:latest'] }); const r2 = await saveTest(pg); assert(/Ready: llama3\.1/.test(r2.state), r2.state); await m2.close(); await pg.context().close();
  });
  await t('ollama: a small memory window is caught by the memory check, with the fix', async () => {
    const m = await mocks.ollama({ models: ['llama3.1:latest'], ctx: 2048 }); const pg = await open('http://127.0.0.1:8080/', 'smallctx');
    await settings(pg, { provider: 'ollama', url: m.url + '/v1' }); const r = await saveTest(pg);
    assert(/Ready/.test(r.state)); assert(r.note.some(n => /Memory check failed.*OLLAMA_CONTEXT_LENGTH/.test(n)), JSON.stringify(r.note)); await m.close(); await pg.context().close();
  });
  /* ---------- the guided setup card ---------- */
  const marks = async pg => (await pg.locator('.setup .mk').allInnerTexts()).map(x => x.trim());
  const check = async pg => { await pg.locator('[data-act=checkSetup]').click(); await settle(pg); await pg.waitForTimeout(200); };
  await t('setup card: one press checks all three things and picks an installed model', async () => {
    const m = await mocks.ollama({ models: ['qwen2.5:7b', 'mistral:latest'] }); const pg = await open('http://127.0.0.1:8080/', 'setupok');
    await settings(pg, { provider: 'ollama', url: m.url + '/v1' }); 
    await check(pg); assert.deepStrictEqual(await marks(pg), ['Done', 'Done', 'Done']);
    assert.strictEqual(await pg.locator('[data-model=model]').inputValue(), 'qwen2.5:7b'); assert(/2 models found/.test(await pg.locator('.setup').innerText()));
    await m.close(); await pg.context().close();
  });
  await t('setup card: choosing Ollama in the list runs the check by itself', async () => {
    const pg = await open('http://127.0.0.1:8080/', 'setupauto'); await settings(pg, {});
    await pg.locator('[data-act-change=setProvider]').selectOption('ollama'); await pg.waitForTimeout(1200); assert.deepStrictEqual(await marks(pg), ['Done', 'Done', 'Done']); await pg.context().close();
  });
  await t('setup card: a refused page address shows step 1 as not done and Ollama as running', async () => {
    const m = await mocks.ollama({ models: ['llama3.1:latest'] }); const pg = await open('http://127.0.0.2:8081/', 'setupblocked');
    await settings(pg, { provider: 'ollama', url: m.url + '/v1' }); await check(pg);
    assert.deepStrictEqual(await marks(pg), ['Not yet', 'Done', 'To do']); assert(/refused this page/.test(await pg.locator('.diag').innerText())); await m.close(); await pg.context().close();
  });
  await t('setup card: Ollama not running shows step 2 as not done', async () => {
    const m = await mocks.ollama({ models: ['llama3.1:latest'] }), port = m.port; await m.close();
    const pg = await open('http://127.0.0.1:8080/', 'setupdown'); await settings(pg, { provider: 'ollama', url: 'http://127.0.0.1:' + port + '/v1' }); await check(pg);
    assert.strictEqual((await marks(pg))[1], 'Not yet'); await pg.context().close();
  });
  await t('setup card: a page opened as a file is told to use the launcher before anything is tried', async () => {
    const pg = await open('file://' + path.join(DIST, 'index.html'), 'setupfile'); await settings(pg, { provider: 'ollama' });
    const txt = await pg.locator('.setup').innerText(); assert(/opened as a file/.test(txt) && /start\.command/.test(txt) && /start\.bat/.test(txt), txt); await pg.context().close();
  });

  await t('dark mode: hovering the light/dark switch keeps the knob centred in its track', async () => {
    const pg = await open('http://127.0.0.1:8080/', 'knob'); await pg.locator('#mode').click(); await pg.waitForTimeout(900);
    await pg.mouse.move(0, 700); await pg.waitForTimeout(600); await pg.locator('#mode').hover(); await pg.waitForTimeout(900);
    const dy = await pg.evaluate(() => { const k = document.querySelector('#mode .knob').getBoundingClientRect(), m = document.querySelector('#mode').getBoundingClientRect(); return (k.top + k.height / 2) - (m.top + m.height / 2); });
    assert(Math.abs(dy) <= 1, 'the knob sat ' + dy + 'px off centre on hover'); await pg.context().close();
  });
  await t('deepseek: wrong key says the key was refused', async () => {
    const pg = await open('http://127.0.0.1:8080/', 'badkey');
    await pg.route('https://api.deepseek.com/**', async route => { const u = new URL(route.request().url()); route.fulfill({ response: await route.fetch({ url: ds.url + u.pathname + u.search }) }); });
    await settings(pg, { provider: 'deepseek', key: 'sk-wrong' }); const r = await saveTest(pg); assert(/refused the key/.test(r.diag), r.diag); await pg.context().close();
  });
  await t('deepseek: an empty balance says so', async () => {
    ds.st.balance = false; const pg = await open('http://127.0.0.1:8080/', 'nobalance');
    await pg.route('https://api.deepseek.com/**', async route => { const u = new URL(route.request().url()); route.fulfill({ response: await route.fetch({ url: ds.url + u.pathname + u.search }) }); });
    await settings(pg, { provider: 'deepseek', key: 'sk-good' }); const r = await saveTest(pg); assert(/no balance/.test(r.diag), r.diag); ds.st.balance = true; await pg.context().close();
  });

  await ol.close(); await ds.close(); await okPage.close(); await badPage.close(); await browser.close();
  console.log(pass + ' passed' + (failed ? ', ' + failed + ' failed' : ''));
})().catch(e => { console.error('E2E crashed:', e); process.exit(1); });
