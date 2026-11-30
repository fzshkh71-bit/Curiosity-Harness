'use strict';
/* Curiosity Harness app: router, actions, init. */

const ROUTES = ['begin', 'study', 'audit', 'shelf', 'me', 'method'];
const SHELF = ['library', 'glossary', 'notes'], ME = ['record', 'memory', 'settings'];
function setRoute(r) {
  if (SHELF.indexOf(r) >= 0) { UI.shelfTab = r; r = 'shelf'; } else if (ME.indexOf(r) >= 0) { UI.meTab = r; r = 'me'; }
  ROUTE = ROUTES.indexOf(r) >= 0 ? r : '';
}
function go(route) {
  UI.reset = true;
  if (location.hash.slice(1) !== route) { location.hash = route; return; }
  setRoute(route); render();
}
function onHash() { setRoute(location.hash.slice(1)); UI.reset = true; render(); }

const need = (cond, msg) => { if (!cond) { toast(msg); return false; } return true; };
const elData = el => el.dataset;
function ctxOf(d) { const j = jById(d.j) || activeJ(); const b = j && bookById(j, d.b || (j.cur && j.cur.b)); const c = b && chapterById(b, d.c || (j.cur && j.cur.c)); return { j, b, c }; }
const HINT_COST = [0, 2, 4, 8];

const ACT = {
  nav: d => { UI.auditId = d.to === 'audit' ? UI.auditId : UI.auditId; go(d.to || ''); },
  open: d => { S.activeId = d.j; UI.peek = null; touch(); go('study'); },
  beginMode: d => { UI.beginMode = d.m; render(); },
  create: d => {
    if (!need(dv('b:title').trim().length > 2, 'Name what you want to understand.')) return;
    if (d.m === 'syllabus' && !need(words(dv('b:syllabus')) >= 15, 'Paste the syllabus first, 15 words or more.')) return;
    createSubject(d.m, { title: dv('b:title'), field: dv('b:field'), goal: dv('b:goal'), level: dv('b:level') || LEVELS[0], depth: dv('b:depth') || DEPTH[0], region: dv('b:region'), syllabus: dv('b:syllabus') });
    clearDrafts('b:'); UI.beginMode = null; UI.peek = null; go('study');
  },
  peek: d => { const j = activeJ(); UI.peek = d.s === stageOf(j) ? null : d.s; render(); },
  delJ: d => {
    if (UI.confirmDel !== d.j) { UI.confirmDel = d.j; toast('Click Remove subject again to delete it and its work.'); return; }
    J = J.filter(j => j.id !== d.j); S.reviews = S.reviews.filter(r => r.j !== d.j); removeRemote(d.j); S.activeId = J[0] ? J[0].id : null; UI.confirmDel = null; touch(); go('');
  },
  saveBase: d => {
    const j = jById(d.j), t = dv('base:' + j.id);
    if (!need(words(t) >= 30, 'Write at least 30 words first.')) return;
    j.baseline = t.trim(); clearDrafts('base:' + j.id); award(j, 5, 'Baseline written.'); render();
  },
  runMap: () => { const j = activeJ(); withMentor('map', async () => { const o = await askJSON(TASKS.map(j), o => Array.isArray(o.concepts) && o.concepts.length); applyMap(j, o); UI.peek = null; award(j, 5, 'Territory mapped.'); }); },
  runSpine: () => {
    const j = activeJ();
    withMentor('spine', async () => {
      const o = await askJSON(TASKS.spine(j), o => Array.isArray(o.books) && o.books.length);
      applySpine(j, o); j.spineSeen = false; UI.peek = null; UI.reset = true;
      if (!j.spine.length) toast('No usable books came back. Try again.'); touch(j);
    });
  },
  startReading: d => { const j = jById(d.j); if (!need(j.spine.length, 'Build the spine first.')) return; j.spineSeen = true; UI.peek = null; touch(j); UI.reset = true; render(); },
  runBriefing: () => { const j = activeJ(); withMentor('briefing', async () => { const o = await askJSON(TASKS.briefing(j), o => Array.isArray(o.core) && Array.isArray(o.books)); applyBriefing(j, o); UI.peek = null; award(j, 5, 'Briefing received. The reading is now owed.'); }); },
  startDebt: d => { const j = jById(d.j); if (!need(j.spine.length, 'No chapters came back. Run the Briefing again.')) return; j.briefSeen = true; UI.peek = null; touch(j); UI.reset = true; render(); },
  haveBook: d => { const { j, b } = ctxOf(d); if (b.status === 'suggested') { b.status = 'have'; award(j, 5, 'A real copy found.'); } render(); },
  finishBook: d => { const { j, b } = ctxOf(d); if (b.status !== 'finished') { b.status = 'finished'; award(j, 25, 'Book finished.'); } render(); },
  runCBrief: () => {
    const j = activeJ(), cur = curOf(j);
    withMentor('cbrief', async () => {
      const o = await askJSON(TASKS.chapterBrief(j, cur.b, cur.c), o => Array.isArray(o.look_for) && Array.isArray(o.hold));
      const terms = (Array.isArray(o.terms) ? o.terms : []).slice(0, 5).filter(t => t && t.term && t.def).map(t => ({ term: clip(t.term, 80), short: clip(t.short, 20), def: clip(t.def, 400) }));
      cur.c.brief = { look: arr(o.look_for, 5, 220), hold: arr(o.hold, 3, 220), terms, pace: clip(o.pace, 240) };
      addTerms(j, terms, 'mentor', cur.c.label); touch(j);
    });
  },
  timerStart: d => { S.timer = { start: Date.now(), j: d.j, b: d.b, c: d.c }; touch(); render(); },
  timerStop: () => {
    const T = S.timer; if (!T) return;
    const k = 'sess:' + T.c + ':min'; const m = Math.max(1, Math.round((Date.now() - T.start) / 60000));
    setDraft(k, String((parseInt(dv(k), 10) || 0) + m)); S.timer = null; touch(); render();
  },
  logSession: d => {
    const { j, b, c } = ctxOf(d); const k = 'sess:' + c.id;
    const minutes = parseInt(dv(k + ':min'), 10) || 0, fin = dv(k + ':fin') === 'on';
    if (!need(minutes > 0 || fin, 'Enter the minutes you read, or tick that you finished.')) return;
    if (S.timer && S.timer.c === c.id) ACT.timerStop();
    const s = { id: uid(), t: Date.now(), book: b.id, ch: c.id, minutes: parseInt(dv(k + ':min'), 10) || minutes, page: clip(dv(k + ':page'), 12), line: clip(dv(k + ':line'), 240), open: clip(dv(k + ':open'), 240), fin };
    j.sessions.push(s); if (s.open) j.open = s.open;
    if (b.status === 'suggested' || b.status === 'have') b.status = 'reading';
    clearDrafts(k);
    if (S.returnPending) { S.returnPending = false; S.returned = true; award(j, 10, 'Back to the book after time away.'); }
    else { touch(j); toast(fin ? 'Chapter logged. Close the book and recall it.' : 'Session logged. Your place is saved.'); }
    render();
  },
  stage: d => { const j = jById(d.j); curOf(j); j.cur.stage = d.s; UI.retry = null; UI.disp = null; touch(j); UI.reset = true; render(); },
  retry: d => { UI.retry = d.c; render(); },
  runRecall: d => {
    const { j, b, c } = ctxOf(d); const k = 'rec:' + c.id;
    const text = dv(k + ':text'), passage = dv(k + ':page').trim();
    if (!need(words(text) >= 60, 'Write at least 60 words from memory first.')) return;
    const self = parseInt(dv(k + ':self'), 10) || 3, hints = ((UI.hints || {})[k] || { texts: [] }).texts.length;
    withMentor('recall', async () => {
      const o = await askJSON(TASKS.recall(j, b, c, text, passage), o => o.score != null && Array.isArray(o.items) && o.items.length);
      const score = Math.max(0, Math.min(10, Math.round(+o.score || 0)));
      const r = { id: uid(), t: Date.now(), ch: c.id, book: b.id, chLabel: c.label, bookTitle: b.title, text: text.trim(), score, self, hints, graded: passage ? 'page' : 'memory',
        items: o.items.slice(0, 8).map(it => ({ label: clip(it.label, 140), verdict: pick(it.verdict, ['match', 'partial', 'miss', 'misconception'], 'partial'), you: clip(it.you, 240), reference: clip(it.reference, 320), note: clip(it.note, 200) })),
        reread: clip(o.reread, 300), caveat: clip(o.caveat, 300), next: clip(o.next, 240) };
      j.recalls.push(r);
      arr(o.review, 2, 260).forEach(qq => queueReview(j, qq, c.label + ' of ' + b.title));
      clearDrafts(k + ':text'); clearDrafts(k + ':page'); UI.retry = null; if (UI.hints) delete UI.hints[k];
      const pts = 4 + score + (passage ? 3 : 0) + (!hints && score >= 7 ? 3 : 0);
      award(j, pts, 'Recall compared' + (passage ? ' against the page.' : '.'));
    });
  },
  openDisp: d => { UI.disp = d.k; render(); },
  runDispute: d => {
    const j = jById(d.j), r = j.recalls.find(x => x.id === d.r), i = +d.i, it = r && r.items[i];
    const claim = dv('disp:' + r.id + ':' + i);
    if (!need(words(claim) >= 10, 'Say what the page says, 10 words or more.')) return;
    withMentor('disp', async () => {
      const o = await askJSON(TASKS.dispute(j, r, it, claim), o => typeof o.upheld !== 'undefined');
      it.dispute = { upheld: o.upheld === true || o.upheld === 'true', reply: clip(o.reply, 400), claim: clip(claim, 600) };
      j.disputes.push({ t: Date.now(), upheld: it.dispute.upheld });
      UI.disp = null; clearDrafts('disp:' + r.id + ':' + i);
      if (it.dispute.upheld) { if (it.verdict !== 'match') { it.verdict = 'match'; r.score = Math.min(10, r.score + 1); } award(j, 10, 'Dispute upheld. The page wins.'); } else touch(j);
    });
  },
  runArgueOpen: d => {
    const { j, b, c } = ctxOf(d); const k = 'arg:' + c.id; const stance = dv(k + ':stance');
    if (!need(words(stance) >= 40, 'State the position and your view, 40 words or more.')) return;
    withMentor('argue', async () => {
      const o = await askJSON(TASKS.argueOpen(j, b, c, stance), o => o.counter && o.question);
      j.args.push({ id: uid(), t: Date.now(), ch: c.id, stance: stance.trim(), school: clip(o.school, 120), counter: clip(o.counter, 700), question: clip(o.question, 300) });
      clearDrafts(k + ':stance'); touch(j);
    });
  },
  runArgueJudge: d => {
    const { j, c } = ctxOf(d); const k = 'arg:' + c.id; const def = dv(k + ':def'); const a = j.args.find(x => x.ch === c.id);
    if (!need(words(def) >= 30, 'Write your defence, 30 words or more.')) return;
    withMentor('argue', async () => {
      const o = await askJSON(TASKS.argueJudge(j, a, def), o => o.verdict);
      a.defence = def.trim(); a.held = o.held === true || o.held === 'true'; a.verdict = clip(o.verdict, 600); a.weakest = clip(o.weakest, 300);
      clearDrafts(k + ':def'); if (UI.hints) delete UI.hints[k];
      award(j, a.held ? 12 : 4, a.held ? 'You held your position.' : 'Defence answered.');
    });
  },
  runConnect: d => {
    const { j, c } = ctxOf(d); const k = 'con:' + c.id; const f = dv(k + ':field').trim(), link = dv(k + ':link');
    if (!need(f.length > 1, 'Name the other field.')) return;
    if (!need(words(link) >= 25, 'Explain the link, 25 words or more.')) return;
    withMentor('connect', async () => {
      const o = await askJSON(TASKS.connect(j, c, f, link), o => o.strength && o.comment);
      const strength = pick(o.strength, ['strong', 'partial', 'surface'], 'partial');
      const bk = o.book || {};
      j.links.push({ t: Date.now(), ch: c.id, field: clip(f, 60), link: link.trim(), strength, comment: clip(o.comment, 600), book: { title: clip(bk.title, 160), author: clip(bk.author, 120), why: clip(bk.why, 260), confidence: pick(bk.confidence, CONF, 'Medium') } });
      clearDrafts(k); if (UI.hints) delete UI.hints[k];
      award(j, { strong: 10, partial: 6, surface: 2 }[strength], 'Connection tested.');
    });
  },
  closeCh: d => {
    const { j, b, c } = ctxOf(d);
    c.done = true; c.t = Date.now(); j.cur = null; UI.hints = {};
    award(j, 5, 'Chapter closed.');
    if ((b.chapters || []).every(x => x.done) && b.status !== 'finished') { b.status = 'finished'; award(j, 25, 'Book finished: ' + clip(b.title, 40) + '.'); }
    UI.reset = true; render();
  },
  runThesis: d => {
    const j = jById(d.j), model = dv('th:' + j.id);
    if (!need(words(model) >= 150, 'Write at least 150 words.')) return;
    withMentor('thesis', async () => { const t = await ask(TASKS.thesis(j, model)); j.thesis = { model: model.trim(), review: t, t: Date.now() }; clearDrafts('th:' + j.id); award(j, 30, 'Thesis stress-tested.'); });
  },
  hint: d => {
    const j = activeJ(), lvl = +d.l, cost = HINT_COST[lvl];
    if (cost && !need(S.merits >= cost, 'You need ' + cost + ' merits for this. Try the cheaper step, or reread the chapter.')) return;
    UI.hints = UI.hints || {}; const h = UI.hints[d.k] = UI.hints[d.k] || { texts: [] };
    withMentor('hint:' + d.k, async () => { const t = await ask(TASKS.hint(j, d.where, lvl, dv(d.d))); h.texts.push(t); if (cost) spend(j, cost, ['', 'Hint', 'Page pointer', 'Explanation'][lvl] + ' used.'); });
  },

  /* audit */
  auMode: d => { setDraft('au:mode', d.m); render(); },
  runAudit: () => {
    const subs = J.filter(j => j.spine && j.spine.length); const j = jById(dv('au:j')) || subs[0];
    if (!need(j && j.spine.length, 'Build a reading spine first.')) return;
    const fmt = dv('au:fmt') || FORMATS[0], mode = dv('au:mode') || 'training';
    const clean = mode === 'live' && Math.random() < 0.25, n = mode === 'training' ? 3 : 2 + Math.floor(Math.random() * 3);
    withMentor('audit', async () => {
      const o = await askJSON(TASKS.audit(j, fmt, clean, n), o => Array.isArray(o.lines) && o.lines.length >= 5 && Array.isArray(o.flaws));
      const lines = arr(o.lines, 18, 400).map(l => l.replace(/^\s*\d+[.)]\s*/, ''));
      const seen = {};
      const flaws = clean ? [] : o.flaws.map(f => ({ line: parseInt(f.line, 10), type: pick(f.type, Object.keys(FLAW_TYPES), 'wrong-fact'), why: clip(f.why, 400), ref: clip(f.ref, 200) })).filter(f => f.line >= 1 && f.line <= lines.length && !seen[f.line] && (seen[f.line] = 1));
      if (!clean && !flaws.length) throw { code: 'format' };
      const a = { id: uid(), t: Date.now(), j: j.id, format: fmt, mode, title: clip(o.title, 160) || fmt, context: clip(o.context, 300), lines, flaws, flags: [], result: null, review: '' };
      S.audits.push(a); S.audits = S.audits.slice(-60); UI.auditId = a.id; UI.auLine = null; UI.reset = true; touch(j);
    });
  },
  openAudit: d => { UI.auditId = d.id; UI.reset = true; render(); },
  auNew: () => { UI.auditId = null; UI.auLine = null; UI.reset = true; render(); },
  auLine: d => { const n = +d.n; UI.auLine = UI.auLine === n ? null : n; render(); },
  auFlag: d => {
    const a = S.audits.find(x => x.id === UI.auditId), n = +d.n, k = 'auf:' + a.id + ':' + n;
    const why = dv(k + ':why'); if (!need(words(why) >= 5, 'Say why it is wrong, five words or more.')) return;
    a.flags = a.flags.filter(f => f.line !== n).concat({ line: n, type: dv(k + ':type') || 'wrong-fact', why: clip(why, 500) });
    UI.auFresh = n; UI.auLine = null; touch(); render(); UI.auFresh = null;
  },
  auUnflag: d => { const a = S.audits.find(x => x.id === UI.auditId); a.flags = a.flags.filter(f => f.line !== +d.n); UI.auLine = null; touch(); render(); },
  auSubmit: () => {
    const a = S.audits.find(x => x.id === UI.auditId), j = jById(a.j);
    const lines = a.flaws.map(f => f.line);
    const hits = a.flags.filter(f => lines.indexOf(f.line) >= 0);
    const typeOk = hits.filter(f => a.flaws.find(w => w.line === f.line).type === f.type).length;
    const fal = a.flags.length - hits.length, total = a.flaws.length;
    let pts = total ? hits.length * 6 + typeOk * 2 - fal * 2 : (fal ? 0 : 15);
    pts = Math.max(0, pts);
    a.result = { found: hits.length, total, typeOk, false: fal, pts };
    clearDrafts('auf:' + a.id);
    award(j, pts, 'Audit submitted.'); UI.reset = true; render();
    withMentor('aureview', async () => { a.review = await ask(TASKS.auditReview(j, a, a.flags)); touch(); });
  },

  /* library, notes, record */
  addBook: () => {
    const j = jById(dv('nb:j')) || J[0]; const title = dv('nb:title').trim(), author = dv('nb:author').trim();
    if (!need(title && author, 'Give the title and the author.')) return;
    const chs = dv('nb:chs').split('\n').map(s => s.trim()).filter(Boolean);
    if (!need(chs.length, 'List at least one chapter to read.')) return;
    const b = mkBook({ role: dv('nb:role') || 'textbook', title, author, why: 'Added by you from your own shelf.', confidence: 'High', chapters: chs.map(l => ({ label: l, why: '' })) });
    b.status = 'have'; j.spine.push(b); if (j.mode !== 'briefing') j.spineSeen = true;
    clearDrafts('nb:'); award(j, 5, 'Book added to the spine.'); render();
  },
  addNote: () => {
    const j = jById(dv('nt:j')) || J[0], t = dv('nt:text').trim();
    if (!need(t.length > 2, 'Write the note first.')) return;
    const cur = j.cur && bookById(j, j.cur.b) && chapterById(bookById(j, j.cur.b), j.cur.c);
    j.notes.unshift({ id: uid(), t: Date.now(), text: clip(t, 4000), ch: cur ? cur.label : '' });
    clearDrafts('nt:text'); touch(j); render();
  },
  tag: d => { UI.tag = d.tag || null; render(); },
  copyPortfolio: () => copyText(portfolioItems().map(x => `${x.kind}: ${x.title} (${fmtDate(x.t)}${x.meta ? ', ' + x.meta : ''})\n${x.body}`).join('\n\n---\n\n'), 'Portfolio copied.'),

  /* glossary */
  glFilter: d => { UI.glj = d.j || ''; render(); },
  runDefine: () => {
    const j = jById(dv('gl:j')) || J[0], t = dv('gl:term').trim();
    if (!need(t.length > 1, 'Type the term first.')) return;
    withMentor('define', async () => {
      const o = await askJSON(TASKS.define(j, t), o => o.def);
      setDraft('gl:term', clip(o.term || t, 80)); setDraft('gl:short', clip(o.short, 20)); setDraft('gl:def', clip(o.def, 400)); touch();
    });
  },
  addTerm: () => {
    const j = jById(dv('gl:j')) || J[0], term = dv('gl:term').trim(), def = dv('gl:def').trim();
    if (!need(term && words(def) >= 3, 'Give the term and a definition in your own words, three words or more.')) return;
    if (!need(addTerms(j, [{ term, short: dv('gl:short'), def }], 'you', ''), 'That term is already in this glossary.')) return;
    clearDrafts('gl:term'); clearDrafts('gl:short'); clearDrafts('gl:def'); award(j, 1, 'Term added to the glossary.'); render();
  },
  delTerm: d => { const j = jById(d.j); j.glossary = (j.glossary || []).filter(x => x.id !== d.id); touch(j); render(); },

  /* desk */
  tourNext: () => { UI.tourStep = Math.min((UI.tourStep || 0) + 1, TOUR.length - 1); render(); },
  tourPrev: () => { UI.tourStep = Math.max((UI.tourStep || 0) - 1, 0); render(); },
  replayTour: () => { UI.gate = 'tour'; UI.tourStep = 0; render(); },
  gateGo: d => { if (UI.gate === 'tour') { S.tourDone = true; touch(); } UI.gate = null; go(d.to || ''); },
  gateOpen: d => { UI.gate = null; S.activeId = d.j; UI.peek = null; touch(); go('study'); },
  tipToggle: () => { UI.tipOpen = !UI.tipOpen; render(); },
  memFile: d => { UI.memFile = d.p; render(); },
  saveAbout: () => { const el = $('[data-memabout]'); S.about = el ? el.value.slice(0, 1500) : S.about; touch(); toast('Profile saved. The Mentor will read it before each task.'); render(); },
  exportMem: () => copyText(Mem.exportAll(S, J), 'All memory files copied as Markdown.'),
  dlMem: () => { const b = new Blob([Mem.exportAll(S, J)], { type: 'text/markdown' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'curiosity-harness-memory.md'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); },
  wipeMem: () => { S.about = ''; touch(); toast('Profile cleared.'); render(); },
  saveModel: async () => {
    $$('[data-model]').forEach(el => { const k = el.dataset.model; Model.set({ [k]: k === 'remember' ? el.checked : el.value.trim() }); });
    UI.modelDiag = null; UI.ctxNote = ''; UI.modelList = null; UI.setup = null;
    const st = $('#model-state'); if (st) st.textContent = 'Testing...';
    try {
      const ok = await Model.test();
      if (ok && Model.isLocalUrl(Model.baseOf(Model.cfg))) { if (st) st.textContent = 'Checking memory size...'; try { UI.ctxNote = (await Model.contextCheck()) ? 'Memory check passed: the model kept a long prompt intact.' : 'Memory check failed: this model lost the start of a long prompt. Long chapters will break. Start Ollama with OLLAMA_CONTEXT_LENGTH=16384, then test again.'; } catch (e) { UI.ctxNote = 'Memory check could not run.'; } }
      toast(ok ? 'Connected. The Mentor is ready.' : 'The model replied, but not as expected. Check the model name.');
      if (ok) UI.setup = { page: 'ok', run: 'ok', models: 'ok' };   // the model just answered, so all three things are in place
    } catch (e) { UI.modelDiag = await Model.explain(e); toast(errMsg(e)); }
    render();
  },
  findModels: async () => {
    UI.modelDiag = null; $$('[data-model]').forEach(el => { const k = el.dataset.model; if (k !== 'remember') Model.set({ [k]: el.value.trim() }); });
    try { UI.modelList = await Model.models(); toast(UI.modelList.length ? UI.modelList.length + ' model' + (UI.modelList.length === 1 ? '' : 's') + ' found.' : 'Connected, but no models are installed.'); }
    catch (e) { UI.modelList = null; UI.modelDiag = await Model.explain(e); toast(errMsg(e)); }
    render();
  },
  checkSetup: async () => {
    $$('[data-model]').forEach(el => { const k = el.dataset.model; if (k !== 'remember') Model.set({ [k]: el.value.trim() }); });   // read what was typed before the page redraws
    const run = UI.setupRun = (UI.setupRun || 0) + 1; UI.modelDiag = null; UI.setup = { busy: true }; render();
    const out = { page: 'wait', run: 'wait', models: 'wait', n: 0 };
    try {
      const list = await Model.models(); if (run !== UI.setupRun) return; UI.modelList = list; out.page = 'ok'; out.run = 'ok'; out.n = UI.modelList.length; out.models = out.n ? 'ok' : 'bad';
      if (out.n && !UI.modelList.some(m => m === Model.cfg.model || m.replace(/:latest$/, '') === Model.cfg.model)) { Model.set({ model: UI.modelList[0] }); out.picked = UI.modelList[0]; }
    } catch (e) {
      const dg = await Model.explain(e), up = await Model.probe(Model.cfg.url); if (run !== UI.setupRun) return; UI.modelList = null; UI.modelDiag = dg;
      out.run = up ? 'ok' : 'bad'; out.page = up ? 'bad' : 'wait';
    }
    if (run !== UI.setupRun) return;                 // a newer check has started; drop this older answer
    UI.setup = out; render();
  },
  pickModel: d => { Model.set({ model: d.m }); UI.modelDiag = null; render(); },
  clearKey: () => { Model.clearKey(); toast('Key removed from this browser.'); render(); },
  mode: () => { Prefs.set('theme', document.documentElement.dataset.mode === 'dark' ? 'light' : 'dark'); render(); },
  pref: d => { Prefs.set(d.k, d.v); render(); },
  dismissBack: () => { S.returnPending = false; touch(); render(); },
  rev: d => { gradeReview(d.id, d.g); clearDrafts('rev:' + d.id); if (d.g === 'good') award(null, 1, 'Recalled before it faded.'); else { touch(); toast(d.g === 'gone' ? 'It comes back tomorrow. Reread the passage if you can.' : 'It comes back sooner.'); } render(); }
};
async function copyText(t, msg) { try { await navigator.clipboard.writeText(t); toast(msg); } catch (e) { toast('Copy was blocked here. Select the text and copy it by hand.'); } }

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  const f = ACT[el.dataset.act]; if (!f) return;
  e.preventDefault(); f(elData(el));
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset && el.dataset.actInput === 'glq') { UI.glq = el.value; const pos = el.selectionStart; render(); const n = document.querySelector('[data-act-input="glq"]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { /* ignore */ } } return; } const k = el.dataset && el.dataset.draft; if (!k) return;
  setDraft(k, el.type === 'checkbox' ? (el.checked ? 'on' : '') : el.value);
  const w = document.querySelector(`[data-wc="${CSS.escape(k)}"]`); if (w) w.textContent = words(el.value) + ' words';
  localMirror(); clearTimeout(UI.dt); UI.dt = setTimeout(() => touch(), 1500);
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset && el.dataset.draft) { setDraft(el.dataset.draft, el.type === 'checkbox' ? (el.checked ? 'on' : '') : el.value); touch(); }
  if (el.dataset && el.dataset.actChange === 'setProvider') { Model.set({ provider: el.value }); UI.setup = null; UI.modelList = null; UI.modelDiag = null; render(); if (Model.PRESETS[el.value] && Model.PRESETS[el.value].nokey) ACT.checkSetup(); }
  if (el.dataset && el.dataset.actChange === 'glFilterSel') { UI.glj = el.value; render(); }
  if (el.dataset && el.dataset.actChange === 'switchJ') { S.activeId = el.value; UI.peek = null; touch(); render(); }
});
window.addEventListener('hashchange', onHash);

/* App time is counted so reading time can be shown against it. Reading on the clock does not count as app time. */
setInterval(() => { if (document.visibilityState === 'visible' && !S.timer) { S.appMin = (S.appMin || 0) + 0.5; localMirror(); } }, 30000);
setInterval(() => { const el = $('[data-timer]'); if (el && S.timer) el.textContent = fmtMin((Date.now() - S.timer.start) / 60000); }, 10000);

(async function init() {
  await initStore();
  S.prevSeen = S.lastSeen || 0;
  if (S.prevSeen && daysAgo(S.prevSeen) >= 14 && J.length) S.returnPending = true;
  S.lastSeen = Date.now();
  UI.gate = S.tourDone ? 'summary' : 'tour'; UI.tourStep = 0;
  onHash();
  await initSample();
  if (UI.gate === 'summary') { const g = $('#gate'); if (g) g.dataset.key = ''; render(); }
  touch();
})();
