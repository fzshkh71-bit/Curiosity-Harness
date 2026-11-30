'use strict';
/* Curiosity Harness core: helpers, storage, merits, spaced review, Mentor client. Classic script; top-level names are shared. */

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const words = s => (String(s || '').trim().match(/\S+/g) || []).length;
const clip = (s, n) => { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const DAY = 86400000;
const dkey = t => { const d = new Date(t == null ? Date.now() : t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const fmtMin = m => { m = Math.round(m || 0); const h = Math.floor(m / 60), r = m % 60; return h ? h + ' h' + (r ? ' ' + r + ' min' : '') : r + ' min'; };
const fmtDate = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
const daysAgo = t => Math.floor((Date.now() - (t || Date.now())) / DAY);
const arr = (a, n, m) => (Array.isArray(a) ? a : []).slice(0, n).map(x => clip(typeof x === 'string' ? x : JSON.stringify(x), m || 240));
const pick = (v, list, def) => list.indexOf(v) >= 0 ? v : def;
const q = s => encodeURIComponent(String(s || '').trim());

/* ---------- light markdown for Mentor text ---------- */
function mdInline(s) {
  return esc(s)
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>')
    .replace(/`([^`\n]+)`/g, '<code>$1</code>');
}
function md(text) {
  const out = []; let list = null;
  const close = () => { if (list) { out.push('</' + list + '>'); list = null; } };
  String(text || '').replace(/\r/g, '').split('\n').forEach(raw => {
    const l = raw.trimEnd(); let m;
    if (!l.trim()) { close(); return; }
    if ((m = l.match(/^#{1,4}\s+(.*)/))) { close(); out.push('<h4>' + mdInline(m[1]) + '</h4>'); }
    else if ((m = l.match(/^\s*[-*•]\s+(.*)/))) { if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; } out.push('<li>' + mdInline(m[1]) + '</li>'); }
    else if ((m = l.match(/^\s*(\d+)[.)]\s+(.*)/))) { if (list !== 'ol') { close(); out.push('<ol>'); list = 'ol'; } out.push('<li>' + mdInline(m[2]) + '</li>'); }
    else { close(); out.push('<p>' + mdInline(l) + '</p>'); }
  });
  close();
  return out.join('');
}

/* ---------- state ---------- */
const LS_KEY = 'curiosity-harness-v2';
const defaultS = () => ({ v: 2, merits: 0, ledger: [], awards: [], activeId: null, drafts: {}, lastSeen: 0, prevSeen: 0, reviews: [], audits: [], u: 0 });
let S = defaultS();
let J = [];
let db = null, dbId = null, dbOK = false;
const dirty = new Set();
let saveTimer = null, saving = false;
const UI = {};      // transient UI state, never saved
const busy = {};    // running Mentor calls

const activeJ = () => J.find(j => j.id === S.activeId) || J[0] || null;
const jById = id => J.find(j => j.id === id) || null;
const dv = (k) => S.drafts[k] || '';
const setDraft = (k, v) => { S.drafts[k] = v; };
const clearDrafts = prefix => Object.keys(S.drafts).forEach(k => { if (k.indexOf(prefix) === 0) delete S.drafts[k]; });

function loadLocal() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) { const o = JSON.parse(raw); S = Object.assign(defaultS(), o.S || {}); J = Array.isArray(o.J) ? o.J : []; }
  } catch (e) { /* start fresh */ }
}
function localMirror() { try { localStorage.setItem(LS_KEY, JSON.stringify({ S, J })); } catch (e) { /* storage unavailable */ } }

function compact(j) {
  let size = 0; try { size = JSON.stringify(j).length; } catch (e) { return j; }
  if (size < 220000) return j;
  const c = JSON.parse(JSON.stringify(j));
  c.sessions = (c.sessions || []).slice(-60);
  c.recalls = (c.recalls || []).slice(-30);
  return c;
}
function touch(j) {
  S.u = Date.now(); dirty.add('profile2');
  if (j) { j.u = Date.now(); dirty.add('s2_' + j.id); }
  localMirror();
  clearTimeout(saveTimer); saveTimer = setTimeout(flush, 900);
}
async function flush() {
  if (saving) { saveTimer = setTimeout(flush, 600); return; }
  if (!db || !dbOK) { dirty.clear(); return; }
  saving = true;
  const keys = Array.from(dirty); dirty.clear();
  try {
    const col = db.collection('data/users/' + dbId);
    for (const k of keys) {
      const data = k === 'profile2' ? S : compact(J.find(j => 's2_' + j.id === k) || null);
      if (data) await col.doc(k).set(JSON.parse(JSON.stringify(data)));
    }
    UI.store = 'account';
  } catch (e) { keys.forEach(k => dirty.add(k)); UI.store = 'local'; }
  saving = false; paintStore();
}
async function removeRemote(id) {
  if (!db || !dbOK) return;
  try { await db.collection('data/users/' + dbId).doc('s2_' + id).delete(); } catch (e) { /* ignore */ }
}
async function initStore() {
  loadLocal();
  UI.store = 'local';
  try {
    if (!(window.claude && claude.use)) return;
    const [u, d] = await Promise.all([claude.use('user'), claude.use('db')]);
    const id = u && u.id ? await u.id() : null;
    if (!d || !id) return;
    db = d; dbId = id;
    const snap = await db.collection('data/users/' + id).get();
    const remote = {};
    snap.docs.forEach(x => { remote[x.id] = x.data(); });
    if (remote.profile2 && (remote.profile2.u || 0) > (S.u || 0)) { const mine = S.drafts || {}; S = Object.assign(defaultS(), remote.profile2); S.drafts = Object.assign({}, S.drafts, mine); }
    Object.keys(remote).forEach(k => {
      if (k.indexOf('s2_') !== 0) return;
      const i = J.findIndex(j => 's2_' + j.id === k);
      if (i < 0) J.push(remote[k]); else if ((remote[k].u || 0) > (J[i].u || 0)) J[i] = remote[k];
    });
    dbOK = true; UI.store = 'account';
    dirty.add('profile2'); J.forEach(j => dirty.add('s2_' + j.id));
    clearTimeout(saveTimer); saveTimer = setTimeout(flush, 400);
  } catch (e) { dbOK = false; UI.store = 'local'; }
}

/* ---------- subjects and books ---------- */
const ROLES = ['textbook', 'classic', 'contrarian', 'practitioner'];
const ROLE_NAME = { textbook: 'The textbook', classic: 'The classic', contrarian: 'The contrarian', practitioner: 'The practitioner' };
const ROLE_WHY = {
  textbook: 'The standard book serious courses teach from. It gives you the field\'s vocabulary and methods.',
  classic: 'The founding work. You read it to see the idea in its original form, before later simplification.',
  contrarian: 'A strong book from a rival school. It stops you treating one view as the whole field.',
  practitioner: 'Written by someone who did the work. It shows how the ideas behave under real constraints.'
};
const allBooks = () => J.reduce((a, j) => a.concat((j.spine || []).map(b => Object.assign({ _j: j }, b))), []);
const bookById = (j, id) => (j.spine || []).find(b => b.id === id) || null;
const chapterById = (b, id) => (b && b.chapters || []).find(c => c.id === id) || null;
/* The next chapter to read: first unfinished chapter of the first book you have a copy of, in spine order. */
function nextAssignment(j) {
  const books = (j.spine || []).filter(b => b.status !== 'suggested').concat((j.spine || []).filter(b => b.status === 'suggested'));
  for (const b of books) for (const c of (b.chapters || [])) if (!c.done) return { b, c };
  return null;
}
const sessionsOf = (j, bid) => (j.sessions || []).filter(s => !bid || s.book === bid);
const minutesOf = (j, bid) => sessionsOf(j, bid).reduce((a, s) => a + (s.minutes || 0), 0);
const readMinutes = () => J.reduce((a, j) => a + minutesOf(j), 0);
const longestSession = () => J.reduce((m, j) => Math.max(m, ...(j.sessions || []).map(s => s.minutes || 0), 0), 0);
const lastSession = () => J.reduce((best, j) => (j.sessions || []).reduce((b, s) => (!b || s.t > b.s.t) ? { j, s } : b, best), null);
const chaptersDone = j => (j.spine || []).reduce((a, b) => a + (b.chapters || []).filter(c => c.done).length, 0);
const booksFinished = () => allBooks().filter(b => b.status === 'finished');

/* ---------- spaced review: ideas come back before they fade ---------- */
const STEPS = [1, 3, 7, 16, 35, 80];
function queueReview(j, qtext, ref) {
  if (!qtext) return;
  S.reviews.push({ id: uid(), j: j.id, q: clip(qtext, 300), ref: clip(ref, 140), step: 0, due: Date.now() + STEPS[0] * DAY, made: Date.now() });
  S.reviews = S.reviews.slice(-300);
}
const dueReviews = () => S.reviews.filter(r => r.due <= Date.now() && jById(r.j));
function gradeReview(id, grade) {
  const r = S.reviews.find(x => x.id === id); if (!r) return;
  if (grade === 'gone') r.step = 0;
  else if (grade === 'shaky') r.step = Math.max(0, r.step);
  else r.step = Math.min(STEPS.length - 1, r.step + 1);
  r.due = Date.now() + STEPS[r.step] * DAY;
  r.last = grade;
}

/* ---------- the reading ladder: stamina is built in rungs ---------- */
function ladder() {
  const chapters = J.reduce((a, j) => a + chaptersDone(j), 0);
  const fin = booksFinished();
  const rungs = [
    { name: 'Chapters', need: 'Recall three chapters', ok: chapters >= 3, have: Math.min(chapters, 3) + ' of 3' },
    { name: 'Whole books', need: 'Finish one book', ok: fin.length >= 1, have: Math.min(fin.length, 1) + ' of 1' },
    { name: 'Textbooks', need: 'Finish a textbook', ok: fin.some(b => b.role === 'textbook'), have: fin.some(b => b.role === 'textbook') ? 'Done' : 'Not yet' },
    { name: 'Classics', need: 'Finish a founding work', ok: fin.some(b => b.role === 'classic'), have: fin.some(b => b.role === 'classic') ? 'Done' : 'Not yet' },
    { name: 'Rival schools', need: 'Finish two books that disagree', ok: J.some(j => { const f = (j.spine || []).filter(b => b.status === 'finished'); return f.some(b => b.role === 'contrarian') && f.some(b => b.role !== 'contrarian'); }), have: '' }
  ];
  let at = 0; rungs.forEach((r, i) => { if (r.ok && at === i) at = i + 1; });
  return { rungs, at };
}

/* ---------- the T: one deep spine, a ring of breadth ---------- */
function tShape() {
  const fields = {};
  J.forEach(j => {
    const f = (j.field || j.title).trim();
    const d = chaptersDone(j) * 2 + (j.recalls || []).filter(r => r.score >= 6).length * 2 + (j.args || []).filter(a => a.held).length * 2 + (S.audits || []).filter(a => a.j === j.id && a.result).length * 3 + (j.thesis && j.thesis.review ? 6 : 0);
    fields[f] = fields[f] || { name: f, depth: 0, subj: true };
    fields[f].depth += d;
    (j.links || []).forEach(l => { const k = l.field.trim(); if (!k) return; fields[k] = fields[k] || { name: k, depth: 0 }; fields[k].depth += 1; });
  });
  const list = Object.values(fields).sort((a, b) => b.depth - a.depth);
  return { spine: list[0] || null, breadth: list.slice(1, 9) };
}

/* ---------- merits, ranks, distinctions. Merits are earned by evidence, never by time. ---------- */
const RANKS = [['Auditor', 0], ['Reader', 60], ['Scholar', 180], ['Fellow', 400], ['Polymath', 800]];
function rankOf(m) {
  let i = 0; RANKS.forEach((r, k) => { if (m >= r[1]) i = k; });
  const nx = RANKS[i + 1];
  return { name: RANKS[i][0], i, floor: RANKS[i][1], next: nx ? nx[0] : null, ceil: nx ? nx[1] : null };
}
const DIST = [
  { id: 'shelf', name: 'On the Shelf', desc: 'Get hold of a real copy of a spine book.', test: () => allBooks().some(b => b.status !== 'suggested') },
  { id: 'closed', name: 'Closed Book', desc: 'Pass a recall written without the book open.', test: () => J.some(j => (j.recalls || []).some(r => r.score >= 6)) },
  { id: 'page', name: 'Against the Page', desc: 'Have a recall graded against a passage you supplied.', test: () => J.some(j => (j.recalls || []).some(r => r.graded === 'page')) },
  { id: 'dissent', name: 'Dissent', desc: 'Correct the Mentor using the book, and have it upheld.', test: () => J.some(j => (j.disputes || []).some(d => d.upheld)) },
  { id: 'held', name: 'Held the Line', desc: 'Defend a position against the Mentor\'s counter-argument.', test: () => J.some(j => (j.args || []).some(a => a.held)) },
  { id: 'unaided', name: 'Unaided', desc: 'Pass a recall without using any hint.', test: () => J.some(j => (j.recalls || []).some(r => r.score >= 7 && !r.hints)) },
  { id: 'auditor', name: 'Sharp Eye', desc: 'Find every flaw in an Audit.', test: () => (S.audits || []).some(a => a.result && a.result.found === a.result.total && a.result.total > 0) },
  { id: 'trust', name: 'Calibrated Trust', desc: 'Correctly pass clean work written by artificial intelligence (AI), software that writes text and analysis, in a Live audit.', test: () => (S.audits || []).some(a => a.result && a.result.total === 0 && a.result.false === 0) },
  { id: 'bridge', name: 'Bridge', desc: 'Connect a chapter to a field outside your subject.', test: () => J.some(j => (j.links || []).length) },
  { id: 'book', name: 'Cover to Cover', desc: 'Finish a whole book.', test: () => booksFinished().length >= 1 },
  { id: 'debt', name: 'Debt Paid', desc: 'Read every chapter a Briefing said you owed.', test: () => J.some(j => j.mode === 'briefing' && j.spine && j.spine.length && !nextAssignment(j)) },
  { id: 'thesis', name: 'Thesis', desc: 'Submit your own model of a subject to be stress-tested.', test: () => J.some(j => j.thesis && j.thesis.review) },
  { id: 'return', name: 'Returned', desc: 'Come back after two weeks away and pick the book up again.', test: () => !!S.returned }
];
function checkDist() {
  const fresh = DIST.filter(d => S.awards.indexOf(d.id) < 0 && d.test()).map(d => d.id);
  if (fresh.length) {
    S.awards = S.awards.concat(fresh);
    const d = DIST.find(x => x.id === fresh[0]);
    setTimeout(() => toast('Distinction earned: ' + d.name), 1900);
  }
}
function award(j, pts, note) {
  if (pts > 0) {
    S.merits += pts;
    S.ledger.unshift({ t: Date.now(), pts, note, j: j ? j.title : '' });
    S.ledger = S.ledger.slice(0, 200);
    toast('+' + pts + ' merits. ' + note);
  }
  checkDist();
  touch(j);
}
function spend(j, pts, note) {
  S.merits = Math.max(0, S.merits - pts);
  S.ledger.unshift({ t: Date.now(), pts: -pts, note, j: j ? j.title : '' });
  touch(j);
}

/* ---------- glossary: the Mentor adds main terms, the learner adds their own ---------- */
function addTerms(j, list, src, where) {
  j.glossary = j.glossary || [];
  let n = 0;
  (Array.isArray(list) ? list : []).forEach(t => {
    if (!t) return;
    const term = clip(typeof t === 'string' ? t : t.term, 80).trim(), def = clip(typeof t === 'string' ? '' : t.def, 400).trim();
    if (!term || !def) return;
    const k = term.toLowerCase();
    if (j.glossary.some(x => x.term.toLowerCase() === k)) return;
    j.glossary.push({ id: uid(), term, short: clip(t.short, 20).trim(), def, src, where: clip(where, 80), t: Date.now() }); n++;
  });
  j.glossary = j.glossary.slice(-400);
  return n;
}
const glossaryCount = () => J.reduce((a, j) => a + (j.glossary || []).length, 0);

/* ---------- Mentor ---------- */
async function initSample() { await Model.init(); }

async function ask(task) {
  if (!Model.ready()) throw { code: 'no_model' };
  const mem = Mem.digest(S, J);
  const t = Rules.sanitize(await Model.complete(F('mentor') + '\n\n' + (mem ? mem + '\n' : '') + task));
  if (!t.trim()) throw { code: 'empty' };
  return t;
}
function parseJSON(t) {
  const s = String(t).replace(/```json|```/g, '');
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) throw { code: 'format' };
  try { return JSON.parse(s.slice(a, b + 1)); } catch (e) { throw { code: 'format' }; }
}
async function askJSON(task, check) {
  let last = { code: 'format' };
  for (let i = 0; i < 2; i++) {
    try {
      const t = await ask(i ? task + '\n\nYour last reply was not valid JSON or was cut off. Reply again with ONLY the JSON object and keep every string short.' : task);
      const o = parseJSON(t);
      if (!check || check(o)) return o;
      last = { code: 'format' };
    } catch (e) {
      if (e && ['not_granted', 'no_model', 'bad_key', 'network', 'timeout', 'rate_limited', 'blocked', 'billing', 'no_such_model', 'truncated'].indexOf(e.code) >= 0) throw e;
      last = e;
    }
  }
  if (Model.truncated) throw { code: 'truncated' };
  throw last;
}
function errMsg(e) {
  const c = e && e.code;
  if (c === 'not_granted' || c === 'no_model') return 'No model is connected yet. Open Settings and choose one.';
  if (c === 'bad_key') return 'The provider refused the key. Check it in Settings.';
  if (c === 'network') return 'Could not reach the model. Open Settings and press Save and test for a step-by-step check.';
  if (c === 'blocked') return 'Ollama refused this page. Open Settings and press Save and test to see the fix.';
  if (c === 'billing') return 'The provider says the account has no balance. Top it up and try again.';
  if (c === 'no_such_model') return 'That model was not found. Open Settings to see which models are available.';
  if (c === 'truncated') return 'The model cut the prompt short because its memory window is small. Open Settings for the fix.';
  if (c === 'timeout') return 'The model took too long. Try again.';
  if (c === 'rate_limited') return 'Too many requests. Wait a moment and try again.';
  if (c === 'format') return 'The Mentor\'s reply could not be read. Try again.';
  return 'The Mentor could not answer just now. Try again.';
}
async function withMentor(key, fn) {
  if (busy[key]) return;
  busy[key] = true; render();
  try { await fn(); } catch (e) { toast(errMsg(e)); }
  busy[key] = false; render();
}

/* ---------- toast ---------- */
let toastT = null;
function toast(msg) {
  const el = $('#toast'); if (!el) return;
  el.textContent = msg; el.className = 'toast show';
  clearTimeout(toastT); toastT = setTimeout(() => { el.className = 'toast'; }, 3800);
}
function paintStore() {
  const el = $('#store-note'); if (!el) return;
  el.textContent = UI.store === 'account' ? 'Saved to your account' : 'Saved in this browser';
}
