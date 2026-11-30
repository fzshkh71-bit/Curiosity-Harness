/* Captures every page of the app for the README, using a stand-in model with sample content.
   The model is intercepted in the browser, so no server, key or network is needed.
   Run: node build.js --open && NODE_PATH=... node evals/shots.js <outdir>   (set CHROME_PATH to use installed Chrome) */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const mocks = require('./mocks.js');
const { answer } = require('./answers.js');
const DIST = path.join(__dirname, '..', 'dist'), OUT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'docs', 'screenshots'));
fs.mkdirSync(OUT, { recursive: true });
const J = o => JSON.stringify(o);

/* sample model answers: richer than the test stand-in so each page looks like real use */
function sample(p) {
  const has = s => p.includes(s);
  if (has('TASK: Map the territory')) return J({
    concepts: [{ name: 'Time preference', why: 'People value money now over money later. This is why interest exists at all.' }, { name: 'The natural rate', why: 'The rate at which saving and investment balance, which actual rates drift around.' }, { name: 'Present value', why: 'Every asset price is a stream of future cash discounted at a rate.' }, { name: 'Credit cycles', why: 'How cheap credit and rising prices feed each other until they break.' }],
    prereqs: [{ name: 'Compound interest', link: 'The arithmetic under every discount rate.', quick: 'Any first-year finance textbook, the chapter on the time value of money.' }, { name: 'Supply and demand', link: 'Rates are the price of borrowing, so they move like any price.', quick: 'The opening chapters of an introductory economics text.' }],
    debates: [{ name: 'Do low rates cause bubbles?', sides: 'One school says cheap money distorts prices and starts booms. Another says weak demand and a savings glut explain low rates, and bubbles come from elsewhere.' }, { name: 'Is there a natural rate at all?', sides: 'Some treat it as a measurable anchor for policy. Others say it cannot be observed and policy built on it is guesswork.' }],
    sequence: ['Learn present value', 'Read a history of rates', 'Read the case that low rates cause bubbles', 'Read the rival case, then compare'],
    terms: [{ term: 'present value', short: 'PV', def: "Today's worth of money due later, after discounting." }, { term: 'natural rate of interest', short: 'r*', def: 'The rate at which saving and investment balance with stable prices.' }, { term: 'yield curve', short: '', def: 'A chart of interest rates on bonds of different lengths.' }] });
  if (has('TASK: Name one real book')) return J({
    books: [
      { role: 'textbook', title: 'A History of Interest Rates', author: 'Sidney Homer and Richard Sylla', year: '2005', why: 'The standard reference on five thousand years of rates.', confidence: 'High', edition: '4th edition, Wiley.', start: 'Start at Part I, then jump to the 20th century.', chapters: [{ label: 'Chapter 1: Ancient credit', why: 'How interest began, and what set the first rates.' }, { label: 'Chapter 2: Rome', why: 'Legal limits on rates and why they failed.' }] },
      { role: 'contrarian', title: 'The Price of Time', author: 'Edward Chancellor', year: '2022', why: 'Argues that low rates cause bubbles and waste.', confidence: 'High', edition: 'Penguin paperback.', start: 'Prologue, then Part II.', chapters: [{ label: 'Chapter 6: The natural rate', why: 'The case that policy rates drifted from it.' }] },
      { role: 'classic', title: 'The General Theory of Employment, Interest and Money', author: 'John Maynard Keynes', year: '1936', why: 'The rival view: rates are set by liquidity preference, not thrift.', confidence: 'High', edition: 'Any complete edition.', start: 'Chapters 13 and 14.', chapters: [{ label: 'Chapter 13: The theory of the rate of interest', why: 'Keynes against the classical account.' }] },
      { role: 'practitioner', title: 'The Alchemy of Finance', author: 'George Soros', year: '1987', why: 'How a trader reads credit cycles from the inside.', confidence: 'Medium', edition: 'Wiley, 2003 edition.', start: 'Part I.', chapters: [{ label: 'Chapter 2: The theory of reflexivity', why: 'Prices and beliefs feeding each other.' }] }],
    support: [{ kind: 'lecture', title: 'Financial Markets', by: 'Robert Shiller, Yale', why: 'Covers rates, bonds and bubbles in plain terms.', for_chapter: 'Chapter 6', search: 'Shiller Financial Markets Yale', confidence: 'High' }] });
  if (has('Prepare them to read it')) return J({ look_for: ['How the author defines interest and where it first appears', 'Why rates fall as societies become more stable', 'What the author treats as the evidence'], hold: ['What set the earliest rates?', 'Why did Rome cap rates, and did it work?', 'What changed once coinage spread?'], terms: [{ term: 'usury', short: '', def: 'Charging interest above the legal limit.' }, { term: 'consumption loan', short: '', def: 'A loan for food or needs, not for investment.' }], pace: 'About 45 minutes. Keep a pencil and note page numbers.' });
  if (has('Compare their recall')) return J({ score: 7, items: [{ label: 'Origin of interest', verdict: 'match', you: 'Grain loans in early Mesopotamia', reference: 'Loans of grain and silver in Mesopotamia, repaid at harvest.', note: 'You have the base of the whole history.' }, { label: 'Why rates fell over time', verdict: 'partial', you: 'Societies got richer', reference: 'Rates trend down as property rights, law and capital markets stabilise.', note: 'Richer is part of it. The author stresses security of lending.' }, { label: 'Rome and the rate cap', verdict: 'miss', you: '', reference: 'Roman law capped rates, but custom and loopholes kept real rates higher.', note: 'You skipped this one entirely.' }], reread: 'The section on Roman limits and how they were avoided.', caveat: 'Graded from the model and the chapter title, not from the page.', review: ['Why did early rates sit near 20%?', 'What pushes rates down over centuries?'], next: 'Next chapter: watch for law versus custom.' });
  if (has('TASK: If the page they cite')) return J({ upheld: true, reply: 'You are right to push back. The passage you cite does support your reading, and my summary overstated the order of events.' });
  if (has('Argue against them')) return J({ school: 'Keynesian view', counter: 'Rates follow demand, not the reverse. In a weak economy central banks cut rates because nobody wants to borrow, so low rates are a symptom, not the cause of asset booms.', question: 'What evidence shows the causation runs from low rates to bubbles, and not from weak demand to both?' });
  if (has('TASK: They hold the line')) return J({ held: true, verdict: 'You answered with evidence and named a specific episode. That holds.', weakest: 'You assume central banks control the natural rate. They only influence the market rate.' });
  if (has('TASK: Is the structure really')) return J({ strength: 'strong', comment: 'Discounting works the same way in both fields: you weigh a future stream against a price today. Your link is genuine, not decorative.', book: { title: 'The Ecology of Commerce', author: 'Paul Hawken', why: 'Looks at how discounting treats future ecological costs.', confidence: 'Medium' } });
  if (has('TASK: In four sentences')) return 'You caught the logic gap in line 2 and the omission in line 6, and your reasons named the actual problem. You missed that inflation moves bond yields, so line 3 slid past you. Next time, check every factual claim against a source before you trust the argument built on it.';
  if (has('TASK: Define "')) return J({ term: 'carry trade', short: '', def: 'Borrowing in a low-rate currency to invest in a higher-rate one, and living off the difference.' });
  if (has('Help at exactly')) return 'Look at what the author says the loans were repaid in, and when. What does that suggest about why interest existed?';
  if (has('Stress-test it')) return "1. **Weakest point:** you say rates cause every boom, but your own evidence is two episodes. Name one boom that happened with high rates.\n2. **Missing school:** you do not address the view that weak demand explains low rates.\n3. **Strong:** your account of why long-run rates fall is specific and tied to the reading.\n\nBefore you move on, rewrite point 1 with a counter-example.";
  return answer(p);
}

const BASE = 'I think interest rates are the price of money, set by central banks. When rates are low, people borrow more and asset prices go up, like houses and shares. I have heard that low rates after 2008 caused a lot of bubbles, but I am not sure how much is true and how much is a story. I do not really understand why rates exist at all, or why they were so high in some centuries.';
const RECALL = 'The chapter says interest started with loans of grain and silver in Mesopotamia, repaid at harvest. Rates were very high, around 20 percent, because lending was risky and capital was scarce. The author argues that over the long run rates fall as law and property rights get stronger, and that lenders accept less when they trust they will be repaid. Rome tried to cap rates in law but I cannot remember how that went, only that it did not fully work. The example I remember best is the grain loan repaid with a share of the harvest.';
const STANCE = 'The author holds that rates fall as lending becomes safer, and I agree. I also hold that low rates cause bubbles: when borrowing is cheap, investors reach for yield and push prices past what the cash flows justify, as in the housing boom before 2008 and the tech boom before 2000.';
const DEFEND = 'In 2003 to 2005 the US policy rate stayed near one percent while house prices rose about forty percent. Demand for housing was not weak then, so the cheap money, not a lack of demand, is the better explanation for that boom.';
const LINK = 'In ecology, a species decides how much to invest now against a payoff later, which is discounting. A bank does the same with a loan. Both trade a sure present cost for an uncertain future return, so the structure is the same.';
const THESIS = 'Interest exists because people prefer money now to money later, and the rate is the price that balances that preference against the supply of savings. Over thousands of years rates have fallen as law, property rights and capital markets made lending safer, which the history shows from Mesopotamian grain loans to modern bonds. Low rates after 2008 did not by themselves cause asset bubbles, but they changed how investors weigh future cash flows, because a lower discount rate raises the present value of distant earnings. That raises prices of long-lived assets like houses and growth shares first. The rival view says weak demand explains both the low rates and the slow economy, and that is partly right: rates were low because borrowing was weak. Where I side is in the middle. Demand pushed rates down, and once they were low, the discounting effect inflated assets that pay far in the future. I am less sure about the natural rate, which I now think nobody can observe directly, so any policy built on a precise estimate of it is shakier than it sounds.';

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
  const srv = await mocks.statics(DIST, 8080, '127.0.0.1');
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1 });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await ctx.route(/localhost:11434|127\.0\.0\.1:11434/, route => {
    const req = route.request(), h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: h });
    if (/\/models/.test(req.url())) return route.fulfill({ status: 200, headers: h, body: J({ object: 'list', data: [{ id: 'llama3.1:latest', object: 'model' }, { id: 'qwen2.5:7b', object: 'model' }, { id: 'mistral:latest', object: 'model' }] }) });
    if (!/chat\/completions/.test(req.url())) return route.fulfill({ status: 200, headers: h, body: 'Ollama is running' });
    const body = JSON.parse(req.postData() || '{}'), p = ((body.messages || [])[0] || {}).content || '', text = sample(p);
    return route.fulfill({ status: 200, headers: h, body: J({ id: 'x', object: 'chat.completion', choices: [{ index: 0, message: { role: 'assistant', content: text }, finish_reason: 'stop' }], usage: { prompt_tokens: Math.ceil(p.length / 4), completion_tokens: Math.ceil(text.length / 4) } }) });
  });
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  const settle = async () => { await pg.waitForTimeout(150); await pg.waitForFunction(() => !document.querySelector('.spin') && !/Testing|Checking/.test((document.getElementById('model-state') || {}).textContent || '')); await pg.waitForTimeout(250); };
  const act = async (sel, n = 0) => { await pg.locator(sel).nth(n).click(); await settle(); };
  const fill = (k, v) => pg.locator(`[data-draft="${k}"]`).fill(v);
  const hash = async h => { await pg.evaluate(`location.hash="${h}"`); await settle(); };
  const list = [];
  const shot = async (name, o = {}) => {
    await pg.evaluate('window.scrollTo(0,0)');
    await pg.waitForFunction(() => getComputedStyle(document.getElementById('toast')).opacity === '0').catch(() => {});
    await pg.evaluate(keep => { const g = document.getElementById('guide'); if (g) g.style.visibility = keep ? '' : 'hidden'; }, !!o.guide);   // Quill's tip bubble covers fields, so keep it only where it is the point
    await pg.waitForTimeout(150);
    const vp = pg.viewportSize(), H = await pg.evaluate(() => document.documentElement.scrollHeight), cap = vp.width > 600 ? 1900 : 1500;
    await pg.screenshot({ path: path.join(OUT, name + '.png'), fullPage: true, clip: { x: 0, y: 0, width: vp.width, height: Math.min(Math.max(H, vp.height), cap) } });
    list.push(name); console.log('shot', name);
  };

  await pg.goto('http://127.0.0.1:8080/'); await pg.waitForTimeout(700);
  await shot('01-welcome');
  await act('[data-act=tourNext]'); await shot('02-tour-how-it-works');
  await act('[data-act=gateGo]', 0).catch(async () => { while (await pg.locator('[data-act=tourNext]').count()) await act('[data-act=tourNext]'); await act('[data-act=gateGo]', 0); });
  await shot('03-desk', { guide: true });
  await hash('begin'); await shot('04-begin');

  await hash('settings'); await pg.selectOption('select[data-act-change=setProvider]', 'ollama'); await pg.waitForTimeout(1200);
  await act('[data-act=pickModel]', 0); await act('[data-act=saveModel]'); await shot('05-settings-ollama');

  await hash('begin'); await act('[data-act=beginMode][data-m=topic]');
  await fill('b:title', 'How interest rates shape asset prices'); await fill('b:field', 'Economics'); await fill('b:region', 'Mumbai, India'); await shot('06-begin-subject'); await act('[data-act=create]');
  const jid = await pg.evaluate("JSON.parse(localStorage.getItem('curiosity-harness-v2')).S.activeId");
  await fill('base:' + jid, BASE); await shot('07-baseline'); await act('[data-act=saveBase]'); await shot('08-map-start');
  await act('[data-act=runMap]'); await act('[data-act=peek][data-s=map]'); await shot('09-map'); await act('[data-act=peek][data-s=spine]');
  await act('[data-act=runSpine]'); await shot('10-reading-spine');
  await act('[data-act=haveBook]'); await act('[data-act=startReading]'); await shot('11-read');
  await act('[data-act=runCBrief]'); await shot('12-chapter-brief');
  const c = await pg.getAttribute('[data-act=logSession]', 'data-c');
  await fill(`sess:${c}:min`, '40'); await fill(`sess:${c}:page`, '42'); await fill(`sess:${c}:line`, 'Rome capped rates by law but custom won'); await fill(`sess:${c}:open`, 'Why did custom beat the law?');
  await pg.locator(`[data-draft="sess:${c}:fin"]`).check(); await shot('13-reading-session'); await act('[data-act=logSession]');
  await act('[data-act=stage][data-s=recall]'); await fill(`rec:${c}:text`, RECALL); await shot('14-recall');
  await act('.hints summary'); await act('[data-act=hint]'); await act('[data-act=runRecall]'); await shot('15-recall-feedback');
  await act('[data-act=openDisp]'); const rid = await pg.getAttribute('[data-act=runDispute]', 'data-r'); await fill(`disp:${rid}:0`, 'The page clearly says grain loans came first, page 17.'); await shot('16-dispute'); await act('[data-act=runDispute]');
  await act('[data-act=stage][data-s=argue]'); await fill(`arg:${c}:stance`, STANCE); await shot('17-argue'); await act('[data-act=runArgueOpen]'); await shot('18-argue-counter', { guide: true });
  await fill(`arg:${c}:def`, DEFEND); await act('[data-act=runArgueJudge]'); await shot('19-argue-verdict');
  await act('[data-act=stage][data-s=connect]'); await fill(`con:${c}:field`, 'Ecology'); await fill(`con:${c}:link`, LINK); await shot('20-connect'); await act('[data-act=runConnect]'); await shot('21-connect-result');
  await act('[data-act=closeCh]');
  await pg.evaluate(`(()=>{const k='curiosity-harness-v2',o=JSON.parse(localStorage.getItem(k));for(const j of o.J||[])for(const b of j.spine||[])for(const c of b.chapters||[])c.done=true;localStorage.setItem(k,JSON.stringify(o));})()`);
  await pg.reload(); await pg.waitForTimeout(500); if (await pg.locator('[data-act=gateGo]').count()) await act('[data-act=gateGo]', 0); await hash('study');
  await fill('th:' + jid, THESIS); await shot('22-thesis'); await act('[data-act=runThesis]'); await shot('23-thesis-review');
  await hash('audit'); await shot('24-audit-start'); await act('[data-act=runAudit]'); await shot('25-audit-work');
  await act('[data-act=auLine][data-n="2"]'); const aid = (await pg.locator('[data-draft^="auf:"]').first().getAttribute('data-draft')).split(':')[1];
  await fill(`auf:${aid}:2:why`, 'A long trend does not predict what happens next year'); await pg.locator(`[data-draft="auf:${aid}:2:type"]`).selectOption('logic-gap'); await shot('26-audit-flagging'); await act('[data-act=auFlag]');
  await act('[data-act=auSubmit]'); await shot('27-audit-result');
  await hash('library'); await shot('28-shelf-books');
  await hash('glossary'); await shot('29-shelf-glossary');
  await hash('notes'); await shot('30-shelf-notes');
  await hash('record'); await shot('31-me-record');
  await hash('memory'); await shot('32-me-memory');
  await hash('method'); await shot('33-method');
  await hash(''); await shot('34-desk-with-progress');
  /* dark mode */
  await pg.locator('#mode').click(); await pg.waitForTimeout(300);
  await shot('35-dark-desk'); await hash('study'); await shot('36-dark-study'); await hash('audit'); await shot('37-dark-audit'); await hash('settings'); await shot('38-dark-settings');
  await pg.locator('#mode').click(); await pg.waitForTimeout(300);
  /* phone */
  await pg.setViewportSize({ width: 390, height: 844 }); await hash(''); await shot('39-phone-desk'); await hash('study'); await shot('40-phone-study');
  fs.writeFileSync(path.join(OUT, 'index.json'), J(list));
  console.log(errs.length ? 'PAGE ERRORS:\n' + errs.join('\n') : 'no page errors'); await browser.close(); await srv.close();
})().catch(e => { console.error('SHOTS FAILED', e); process.exit(1); });
