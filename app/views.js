'use strict';
/* Curiosity Harness views. Every string from the learner or the Mentor goes through esc() or md(). */

let ROUTE = '';
const NAV = [['', 'Desk', 'desk'], ['study', 'Study', 'book'], ['audit', 'Audit', 'eye'], ['shelf', 'Shelf', 'shelf'], ['me', 'Me', 'person']];

const IC = {
  desk: '<path d="M3 10h18M5 10v9M19 10v9M8 6h8l2 4H6z"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  shelf: '<path d="M4 4v16M9 4v16M14 6l4 14M3 20h18"/>',
  pen: '<path d="M4 20l4-1L19 8a2.1 2.1 0 0 0-3-3L5 16z"/><path d="M14 7l3 3"/>',
  award: '<circle cx="12" cy="9" r="5"/><path d="M8.5 13 7 22l5-3 5 3-1.5-9"/>',
  people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.6 3-5.5 6-5.5s5.4 1.9 6 5.5"/><path d="M16 5.2a3 3 0 0 1 0 5.6M18 14.8c1.7.7 2.7 2.4 3 5.2"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  recall: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  scale: '<path d="M12 3v18M5 21h14M6 7h12"/><path d="m6 7-3 7h6zM18 7l-3 7h6z"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  brain: '<path d="M8 4a3 3 0 0 0-3 3v1a3 3 0 0 0-1 5 3 3 0 0 0 3 4 3 3 0 0 0 5 1V5a3 3 0 0 0-4-1z"/><path d="M16 4a3 3 0 0 1 3 3v1a3 3 0 0 1 1 5 3 3 0 0 1-3 4 3 3 0 0 1-5 1"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  gloss: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 8h6M9 12h6"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'
};
const ic = (n, cls) => `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;
const badge = (t, c) => `<span class="badge ${c || ''}">${esc(t)}</span>`;
const stat = (n, l) => `<div class="stat"><b>${n}</b><span>${esc(l)}</span></div>`;
const ta = (k, ph, rows) => `<textarea data-draft="${esc(k)}" rows="${rows || 5}" placeholder="${esc(ph)}">${esc(dv(k))}</textarea><div class="wc" data-wc="${esc(k)}">${words(dv(k))} words</div>`;
const inp = (k, ph, type) => `<input data-draft="${esc(k)}" type="${type || 'text'}" value="${esc(dv(k))}" placeholder="${esc(ph)}">`;
const selx = (k, opts, def) => { const v = dv(k) || def || opts[0]; return `<select data-draft="${esc(k)}">${opts.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`; };
const field = (label, html, hint) => `<label class="field"><span>${esc(label)}</span>${html}${hint ? `<small>${esc(hint)}</small>` : ''}</label>`;
const btn = (act, label, extra, cls) => `<button class="btn ${cls || ''}" data-act="${act}" ${extra || ''}>${label}</button>`;
function mentorBtn(key, act, label, extra, cls) {
  const b = busy[key];
  return `<button class="btn ${cls || 'pri'}" data-act="${act}" ${extra || ''} ${b ? 'disabled' : ''}>${b ? '<i class="spin"></i>The Mentor is thinking' : label}</button>`;
}
const mentorBox = (html, label) => `<div class="mentor"><div class="who">${ic('bulb')}${esc(label || 'Mentor')}</div>${html}</div>`;
const confTag = c => badge(c + ' confidence', c === 'High' ? 'ok' : c === 'Low' ? 'bad' : 'warn');

/* ---------- top bar ---------- */
function navHtml() {
  return NAV.map(n => `<button class="${ROUTE === n[0] ? 'on' : ''}" data-act="nav" data-to="${n[0]}">${ic(n[2])}<span>${n[1]}</span></button>`).join('');
}
function chipHtml() {
  const r = rankOf(S.merits);
  return `<b>${S.merits}</b> merits · ${esc(r.name)}`;
}

/* ---------- Desk ---------- */
function resumeCard() {
  const ls = lastSession(); const j = activeJ();
  if (ls) {
    const b = bookById(ls.j, ls.s.book), c = chapterById(b, ls.s.ch);
    if (b && c) {
      const done = c.done; const nx = nextAssignment(ls.j);
      return `<div class="bookmark">
        <div class="bm-art" aria-hidden="true">${bookArt(b.role)}</div>
        <div class="bm-body">
          <h2>${esc(b.title)}</h2>
          <p class="by">${esc(b.author)} · ${esc(c.label)}${ls.s.page ? ' · page ' + esc(ls.s.page) : ''}</p>
          <p class="left">You left off ${daysAgo(ls.s.t) ? daysAgo(ls.s.t) + ' days ago' : 'today'}.</p>
          ${ls.s.line ? `<blockquote>${esc(ls.s.line)}</blockquote>` : ''}
          ${ls.s.open ? `<p class="openq">${ic('bulb')}<span>Your open question: <em>${esc(ls.s.open)}</em></span></p>` : ''}
          <div class="row">${btn('open', `${ic('book')}${done && nx ? 'Start ' + esc(clip(nx.c.label, 40)) : 'Back to the book'}`, `data-j="${ls.j.id}"`, 'pri')}</div>
        </div></div>`;
    }
  }
  if (j) {
    const a = nextAssignment(j);
    return `<div class="bookmark">
      <div class="bm-art" aria-hidden="true">${bookArt(a ? a.b.role : 'textbook')}</div>
      <div class="bm-body">
        <h2>${esc(j.title)}</h2>
        <p class="by">${a ? 'Next reading: ' + esc(a.c.label) + ' of ' + esc(a.b.title) : esc(stageLabel(j))}</p>
        <div class="row">${btn('open', `${ic('arrow')}Continue`, `data-j="${j.id}"`, 'pri')}</div>
      </div></div>`;
  }
  return '';
}
function bookArt(role) {
  const col = { textbook: 'var(--forest)', classic: 'var(--q-book)', contrarian: 'var(--char)', practitioner: 'var(--gold)' }[role] || 'var(--forest)';
  return `<svg class="bookdoodle" viewBox="0 0 220 200" aria-hidden="true">
  <path d="M34 52C70 40 98 46 112 62V172C98 156 70 152 34 164Z" fill="${col}" opacity=".22" transform="translate(6 6)"/>
  <path d="M190 52C154 40 126 46 112 62V172C126 156 154 152 190 164Z" fill="${col}" opacity=".22" transform="translate(6 6)"/>
  <g fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M30 48C68 36 98 42 112 58V168C98 152 68 148 30 160Z"/><path d="M194 48C156 36 126 42 112 58V168C126 152 156 148 194 160Z"/>
    <path d="M46 72c20-6 42-4 56 6M46 88c20-6 42-4 56 6M46 104c20-6 42-4 56 6M46 120c20-6 42-4 56 6" opacity=".5"/>
    <path d="M178 72c-20-6-42-4-56 6M178 88c-20-6-42-4-56 6M178 104c-20-6-42-4-56 6" opacity=".5"/>
    <path d="M150 38v70l9-9 9 9V42" stroke="${col}" stroke-width="3" fill="${col}" fill-opacity=".85"/>
  </g></svg>`;
}
function welcomeBack() {
  const gap = S.prevSeen ? daysAgo(S.prevSeen) : 0;
  if (!(S.returnPending) || gap < 14 || !J.length) return '';
  const rv = S.reviews.filter(r => jById(r.j)).slice(-3);
  return `<section class="card back">
    <h3>Welcome back. Start small.</h3>
    <p>It has been ${gap} days. There is no backlog to clear. Read 10 pages, then answer ${rv.length === 1 ? 'one question' : rv.length ? rv.length + ' questions' : 'a few questions'} from what you read before. That is the whole task for today.</p>
    ${rv.length ? `<ol class="plain">${rv.map(r => `<li>${esc(r.q)}</li>`).join('')}</ol>` : ''}
    <div class="row">${btn('open', `${ic('book')}Read 10 pages`, `data-j="${(lastSession() || {}).j ? lastSession().j.id : J[0].id}"`, 'pri')}${btn('dismissBack', 'Not today')}</div>
  </section>`;
}
function reviewCard() {
  const due = dueReviews();
  if (!due.length) return `<section class="card quiet"><h3>${ic('recall')}Fading ideas</h3><p class="mute">Nothing is due. Ideas you recall come back here after 1, 3, 7, 16 and 35 days, just before you would forget them.</p></section>`;
  const r = due[0], j = jById(r.j);
  return `<section class="card review">
    <h3>${ic('recall')}${due.length} idea${due.length > 1 ? 's' : ''} about to fade</h3>
    <p class="mute">From ${esc(j.title)}${r.ref ? ', ' + esc(r.ref) : ''}. Answer from memory, then grade yourself honestly.</p>
    <p class="rq">${esc(r.q)}</p>
    ${ta('rev:' + r.id, 'Two sentences from memory', 3)}
    <div class="row">${btn('rev', 'Got it', `data-id="${r.id}" data-g="good"`, 'pri')}${btn('rev', 'Shaky', `data-id="${r.id}" data-g="shaky"`)}${btn('rev', 'Gone', `data-id="${r.id}" data-g="gone"`)}</div>
  </section>`;
}
function debtCard() {
  const owed = J.filter(j => j.mode === 'briefing' && j.brief).map(j => ({ j, n: (j.spine || []).reduce((a, b) => a + (b.chapters || []).filter(c => !c.done).length, 0) })).filter(x => x.n);
  if (!owed.length) return '';
  return `<section class="card debt"><h3>${ic('book')}Reading you owe</h3>
    ${owed.map(x => `<div class="debtrow"><span>${esc(x.j.title)}</span><b>${x.n} chapter${x.n > 1 ? 's' : ''}</b>${btn('open', 'Pay it back', `data-j="${x.j.id}"`, 'sm')}</div>`).join('')}
    <p class="mute small">A Briefing is a loan. It stays here until you have read the chapters behind it.</p></section>`;
}
function tHtml(big) {
  const t = tShape();
  if (!t.spine) return `<div class="t empty"><p class="mute">Your T appears as you read. The stem is depth in one subject. The bar across the top is breadth in the other fields you connect to it.</p></div>`;
  const segs = Math.max(1, Math.min(14, Math.ceil(t.spine.depth / 4)));
  const maxB = Math.max(1, ...t.breadth.map(b => b.depth));
  return `<div class="t ${big ? 'big' : ''}">
    <div class="t-bar">${t.breadth.length ? t.breadth.map(b => `<span style="--w:${(0.35 + 0.65 * b.depth / maxB).toFixed(2)}" title="${esc(b.name)}">${esc(clip(b.name, 22))}</span>`).join('') : '<em>Connect a chapter to another field to start your breadth</em>'}</div>
    <div class="t-stem">${Array.from({ length: segs }, (_, i) => `<i style="--o:${(1 - i / (segs + 3)).toFixed(2)}"></i>`).join('')}</div>
    <div class="t-name">${esc(t.spine.name)} <small>depth ${t.spine.depth}</small></div>
  </div>`;
}
function ladderHtml() {
  const L = ladder();
  return `<ol class="ladder">${L.rungs.map((r, i) => `<li class="${r.ok ? 'ok' : i === L.at ? 'now' : ''}"><b>${esc(r.name)}</b><span>${esc(r.need)}${r.have && !r.ok ? ' · ' + esc(r.have) : ''}</span></li>`).join('')}</ol>`;
}
function weekStats() {
  const since = Date.now() - 7 * DAY;
  const mins = J.reduce((a, j) => a + (j.sessions || []).filter(s => s.t > since).reduce((b, s) => b + (s.minutes || 0), 0), 0);
  const recalls = J.reduce((a, j) => a + (j.recalls || []).filter(r => r.t > since).length, 0);
  const audits = (S.audits || []).filter(a => a.t > since && a.result).length;
  const ratio = S.appMin >= 1 ? (readMinutes() / S.appMin).toFixed(1) + '×' : '–';
  return `<div class="stats">${stat(fmtMin(mins), 'read this week')}${stat(recalls, 'recalls this week')}${stat(audits, 'audits this week')}${stat(ratio, 'reading time to app time')}</div>`;
}
function greeting() { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; }
const hashStr = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
function spineBook(j) {
  const h = hashStr(j.title), tall = 220 + (h % 80), wide = 66 + ((h >> 3) % 30);
  const total = (j.spine || []).reduce((a, b) => a + (b.chapters || []).length, 0), done = chaptersDone(j);
  const pct = total ? Math.round(done / total * 100) : 0, tone = ['forest', 'wine', 'char', 'gold'][h % 4];
  return `<button class="spine t-${tone}" style="--h:${tall}px;--w:${wide}px;--p:${pct}%" data-act="open" data-j="${j.id}" aria-label="${esc(j.title)}, ${pct} percent read"><i class="sp-fill"></i><small>${pct}%</small><b>${esc(clip(j.title, 44))}</b></button>`;
}
function weekSentence() {
  const since = Date.now() - 7 * DAY;
  const mins = J.reduce((a, j) => a + (j.sessions || []).filter(s => s.t > since).reduce((b, s) => b + (s.minutes || 0), 0), 0);
  const rec = J.reduce((a, j) => a + (j.recalls || []).filter(r => r.t > since).length, 0);
  const au = (S.audits || []).filter(a => a.t > since && a.result).length;
  const ratio = S.appMin >= 1 ? readMinutes() / S.appMin : 0;
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  return `This week you read for ${fmtMin(mins)}, wrote ${plural(rec, 'recall')} and marked ${plural(au, 'audit')}.${ratio >= 0.1 ? ` For every minute in this app, you spent ${ratio.toFixed(1)} reading.` : ''}`;
}
function viewDesk() {
  if (!J.length) return viewWelcome();
  const d = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  return `<section class="home-head"><p class="hand">${esc(d)}</p><h1>${greeting()}.</h1><p class="week">${esc(weekSentence())}</p></section>
  <div class="desk">
    <div class="desk-main">${resumeCard()}${welcomeBack()}
      <h2 class="sec2">Your shelf</h2>
      <div class="shelf">${J.map(spineBook).join('')}<button class="spine new" data-act="nav" data-to="begin" aria-label="Start a new subject">${ic('plus')}<b>New subject</b></button></div><div class="plank" aria-hidden="true"></div>
    </div>
    <aside class="desk-side">${reviewCard()}${debtCard()}
      <section class="card"><h3>Your T</h3><p class="small mute">Depth in one field, knowledge across others.</p>${tHtml()}</section>
      <section class="card"><h3>Reading ladder</h3>${ladderHtml()}</section>
    </aside></div>`;
}
function viewWelcome() {
  return `<section class="hero">
    <div class="hero-copy">
      <p class="hand">Hello. I am Quill.</p>
      <h1>Read <mark>the books</mark>. I will check you actually did.</h1>
      <p class="lede">Name something you want to understand. I find the textbook, the founding work, the rival school and the practitioner, tell you which chapters matter, then test what stayed with you. I never summarise a chapter you have not read. The aim is someone who reads deeply, thinks independently and can judge work written by artificial intelligence (AI), software that writes text and analysis.</p>
      <div class="row">${btn('nav', `${ic('plus')}Start a subject`, 'data-to="begin"', 'pri lg')}${btn('replayTour', 'Take the tour', '', 'lg')}</div>
    </div>
    <div class="hero-art" aria-hidden="true">${mascot('wave', true)}</div>
  </section>
  ${loopStrip()}
  <section class="band two">
    <div class="card"><h3>What I will not do</h3><p>No chapter summaries. No audio digests of books. No answers before you have tried. Explanations exist, but they sit behind a ladder of questions and hints, and they cost merits.</p></div>
    <div class="card"><h3>What this trains</h3><p>Reading stamina. Recall without notes. Arguing with a rival school. Linking fields. Catching the mistakes in confident AI work that only a reader would catch.</p></div>
  </section>`;
}
function loopStrip(cur) {
  const L = [['compass', 'Map', 'See the field, its debates and its prerequisites.'], ['book', 'Read', 'A chapter of a real book, away from the screen.'], ['recall', 'Recall', 'Write what you took from it, book closed.'], ['scale', 'Argue', 'Defend your view against a rival school.'], ['link', 'Connect', 'Tie it to a field outside your subject.']];
  return `<ol class="loop">${L.map((s, i) => `<li class="${cur === s[1].toLowerCase() ? 'on' : ''}"><b>${s[1]}</b><span>${s[2]}</span></li>`).join('')}</ol>`;
}

/* ---------- Begin ---------- */
function viewBegin() {
  const m = UI.beginMode;
  const opts = [
    ['topic', 'A subject', 'Name what you want to understand. The Mentor maps it and builds a reading spine of four books.'],
    ['syllabus', 'A whole syllabus', 'Paste a course outline or reading list. The Mentor orders it into units and finds the books behind it.'],
    ['briefing', 'A Briefing', 'For when you need working knowledge fast. You get the core ideas, plus the chapters you owe, which stay on your Desk until read.']
  ];
  return `<section class="page-head"><h1>Start something new</h1><p class="lede">Choose how you want to begin. Every route ends in real books.</p></section>
  <div class="choices">${opts.map(o => `<button class="choice ${m === o[0] ? 'on' : ''}" data-act="beginMode" data-m="${o[0]}"><b>${o[1]}</b><span>${o[2]}</span></button>`).join('')}</div>
  ${m ? `<section class="card form">
    ${field(m === 'syllabus' ? 'Course or syllabus name' : 'What do you want to understand?', inp('b:title', m === 'syllabus' ? 'For example, Intermediate Macroeconomics' : 'For example, how interest rates shape asset prices'))}
    <div class="grid2">
      ${field('Field it belongs to', inp('b:field', 'For example, Economics'), 'Used to draw your T, the picture of depth in one field and breadth across others.')}
      ${field('Where you live or study', inp('b:region', 'For example, Mumbai, India'), 'For editions and libraries you can reach.')}
    </div>
    ${field('What you want to be able to do', inp('b:goal', 'For example, read a central bank statement and judge it'))}
    <div class="grid2">${field('Starting point', selx('b:level', LEVELS))}${field('Depth', selx('b:depth', DEPTH))}</div>
    ${m === 'syllabus' ? field('Paste the syllabus', ta('b:syllabus', 'Units, topics, reading list, anything you have', 8)) : ''}
    <div class="row">${btn('create', `${ic('arrow')}Begin`, `data-m="${m}"`, 'pri')}</div>
  </section>` : ''}`;
}

/* ---------- Study ---------- */
function stageOf(j) {
  if (!j.baseline) return 'baseline';
  if (j.mode === 'briefing') { if (!j.brief || !j.briefSeen) return 'briefing'; }
  else { if (!j.map) return 'map'; if (!j.spine.length || !j.spineSeen) return 'spine'; }
  return nextAssignment(j) ? 'loop' : 'thesis';
}
function stageLabel(j) {
  return { baseline: 'Next: write what you already know', briefing: 'Next: the Briefing', map: 'Next: map the territory', spine: 'Next: the reading spine', loop: 'Reading', thesis: 'Next: your thesis' }[stageOf(j)];
}
function curOf(j) {
  let b = j.cur && bookById(j, j.cur.b), c = b && chapterById(b, j.cur.c);
  if (!c || c.done) { const a = nextAssignment(j); if (!a) return null; j.cur = { b: a.b.id, c: a.c.id, stage: 'read' }; b = a.b; c = a.c; }
  return { b, c, stage: j.cur.stage || 'read' };
}
function viewStudy() {
  const j = activeJ();
  if (!j) return viewBegin();
  const st = UI.peek || stageOf(j);
  const switcher = J.length > 1 ? `<select data-act-change="switchJ" aria-label="Switch subject">${J.map(x => `<option value="${x.id}" ${x.id === j.id ? 'selected' : ''}>${esc(clip(x.title, 50))}</option>`).join('')}</select>` : '';
  const rail = [];
  rail.push(['baseline', 'Baseline', !!j.baseline]);
  if (j.mode === 'briefing') rail.push(['briefing', 'Briefing', !!j.briefSeen]);
  else { rail.push(['map', 'Map', !!j.map]); rail.push(['spine', 'Reading spine', !!j.spineSeen]); }
  rail.push(['loop', 'Chapters · ' + chaptersDone(j) + ' read', !nextAssignment(j) && j.spine.length > 0]);
  rail.push(['thesis', 'Thesis', !!(j.thesis && j.thesis.review)]);
  const real = stageOf(j);
  const order = rail.map(r => r[0]);
  return `<section class="study-head">
    <div><h1>${esc(j.title)}</h1><p class="meta">${esc(MODE_NAME[j.mode])}${j.field ? ' · ' + esc(j.field) : ''}</p>${j.goal ? `<p class="mute">Goal: ${esc(j.goal)}</p>` : ''}</div>
    <div class="row">${switcher}${btn('nav', `${ic('plus')}New`, 'data-to="begin"', 'sm')}</div>
  </section>
  <div class="study">
    <nav class="rail" aria-label="Progress">${rail.map(r => { const reach = order.indexOf(r[0]) <= order.indexOf(real); return `<button class="${r[2] ? 'done' : ''} ${st === r[0] ? 'on' : ''}" data-act="peek" data-s="${r[0]}" ${reach ? '' : 'disabled'}>${r[2] ? ic('check') : '<i class="dot"></i>'}${esc(r[1])}</button>`; }).join('')}
      <p class="mute small">Subject started ${fmtDate(j.created)}. ${fmtMin(minutesOf(j))} read so far.</p>
      ${btn('delJ', 'Remove subject', `data-j="${j.id}"`, 'ghost sm')}
    </nav>
    <div class="panel">${({ baseline: pBaseline, briefing: pBriefing, map: pMap, spine: pSpine, loop: pLoop, thesis: pThesis }[st] || pLoop)(j)}</div>
  </div>`;
}
function pBaseline(j) {
  if (j.baseline) return `<h2>Your baseline</h2><p class="mute">Written ${fmtDate(j.created)}, before any help. Compare it with your thesis at the end.</p><div class="quote">${esc(j.baseline)}</div>`;
  return `<h2>Before any help, write what you already know</h2>
    <p>Write what you think ${esc(j.title)} is about, how you think it works, and what you have heard about it. Guesses are fine. This is the yardstick your later writing is measured against, so do it without looking anything up.</p>
    ${ta('base:' + j.id, 'What I already know or believe…', 7)}
    <div class="row">${btn('saveBase', `${ic('check')}Save baseline`, `data-j="${j.id}"`, 'pri')}<span class="mute small">30 words or more.</span></div>`;
}
function pMap(j) {
  if (!j.map) return `<h2>Map the territory</h2><p>The Mentor lays out the core concepts, the prerequisites and how each connects, and where experts disagree. It does not teach the subject yet.</p>${mentorBtn('map', 'runMap', `${ic('compass')}Map it`)}`;
  const m = j.map;
  return `<h2>The territory</h2>
    ${m.units && m.units.length ? `<h4>Units</h4><ol class="plain">${m.units.map(u => `<li><b>${esc(u.name)}</b>: ${esc(u.covers)}</li>`).join('')}</ol>` : ''}
    <h4>Core concepts</h4><ul class="plain">${m.concepts.map(c => `<li><b>${esc(c.name)}</b>: ${esc(c.why)}</li>`).join('')}</ul>
    ${m.prereqs.length ? `<h4>Prerequisites</h4><div class="list">${m.prereqs.map(p => `<div class="item"><b>${esc(p.name)}</b><p>${esc(p.link)}</p><p class="mute small">Quick route: ${esc(p.quick)}</p></div>`).join('')}</div>` : ''}
    <h4>Where experts disagree</h4><ul class="plain">${m.debates.map(d => `<li><b>${esc(d.name)}</b>: ${esc(d.sides)}</li>`).join('')}</ul>
    <h4>Sequence</h4><ol class="plain">${m.sequence.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
    <div class="row">${j.spine.length ? btn('peek', `${ic('arrow')}See the reading spine`, 'data-s="spine"', 'pri') : mentorBtn('spine', 'runSpine', `${ic('shelf')}Build my reading spine`)}</div>`;
}
function bookCard(j, b, compact) {
  const st = { suggested: 'Not yet found', have: 'Copy in hand', reading: 'Reading', finished: 'Finished' }[b.status];
  const done = (b.chapters || []).filter(c => c.done).length;
  return `<article class="book r-${b.role}">
    <div class="book-top"><span class="role">${esc(ROLE_NAME[b.role])}</span>${confTag(b.confidence)}</div>
    <h3>${esc(b.title)}</h3><p class="by">${esc(b.author)}${b.year ? ', ' + esc(b.year) : ''}</p>
    <p>${esc(b.why)}</p>
    ${!compact ? `${b.start ? `<p class="small"><b>Where to start:</b> ${esc(b.start)}</p>` : ''}
    ${b.edition ? `<p class="small"><b>Edition:</b> ${esc(b.edition)}</p>` : ''}
    <ol class="chs">${(b.chapters || []).map(c => `<li class="${c.done ? 'done' : ''}">${c.done ? ic('check') : ''}<b>${esc(c.label)}</b> <span>${esc(c.why)}</span></li>`).join('')}</ol>` : `<p class="small mute">${done} of ${(b.chapters || []).length} chapters read</p>`}
    <div class="find"><span class="small mute">Find a copy:</span>${findLinks(b).map(l => `<a href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join('')}</div>
    <div class="row"><span class="badge">${esc(st)}</span>${b.status === 'suggested' ? btn('haveBook', `${ic('check')}I have a copy`, `data-j="${j.id}" data-b="${b.id}"`, 'sm') : ''}${b.status !== 'finished' && b.status !== 'suggested' ? btn('finishBook', 'Mark finished', `data-j="${j.id}" data-b="${b.id}"`, 'sm ghost') : ''}</div>
    <p class="small mute">The Mentor works from memory. Confirm the book and its chapters on the shelf before relying on them.</p>
  </article>`;
}
function supportHtml(j) {
  if (!(j.support || []).length) return '';
  return `<h4>Support for hard chapters</h4><div class="list">${j.support.map(x => `<div class="item"><span class="badge">${esc(x.kind)}</span> <b>${esc(x.title)}</b> <span class="mute">${esc(x.by)}</span><p class="small">${esc(x.why)}${x.forCh ? ' Helps with ' + esc(x.forCh) + '.' : ''}</p><a class="small" href="${esc(supportLink(x))}" target="_blank" rel="noopener">Search for it</a></div>`).join('')}</div>`;
}
function pSpine(j) {
  if (!j.spine.length) return `<h2>The reading spine</h2><p>Four books, one per role: the standard textbook, the founding classic, the strongest rival, and a practitioner. For each, the chapters that matter in the order to read them.</p>${mentorBtn('spine', 'runSpine', `${ic('shelf')}Build my reading spine`)}`;
  return `<h2>Your reading spine</h2>
    <p class="mute">Get hold of at least one book before you start. Libraries, lending libraries and low-price editions are linked on each card.</p>
    <div class="books">${j.spine.map(b => bookCard(j, b)).join('')}</div>
    ${supportHtml(j)}
    <div class="row">${btn('startReading', `${ic('book')}Start reading`, `data-j="${j.id}"`, 'pri')}${mentorBtn('spine', 'runSpine', 'Suggest a different spine', '', '')}</div>`;
}
function pBriefing(j) {
  if (!j.brief) return `<h2>The Briefing</h2><p>You get the four to six ideas that carry most of ${esc(j.title)}, stated plainly, and then the chapters you owe. A Briefing gives you enough to follow a conversation, not enough to make decisions. The chapters behind it stay on your Desk until you read them.</p>${mentorBtn('briefing', 'runBriefing', `${ic('bulb')}Brief me`)}`;
  return `<h2>Briefing</h2>
    <div class="list">${j.brief.core.map(c => `<div class="item"><b>${esc(c.idea)}</b> ${confTag(c.confidence)}<p>${esc(c.explain)}</p></div>`).join('')}</div>
    ${j.brief.caveat ? `<p class="warnline">${esc(j.brief.caveat)}</p>` : ''}
    <h2>The reading you owe</h2>
    <div class="books">${j.spine.map(b => bookCard(j, b)).join('')}</div>
    ${!j.briefSeen ? `<div class="row">${btn('startDebt', `${ic('book')}Start paying it back`, `data-j="${j.id}"`, 'pri')}</div>` : ''}`;
}
function steps(cur) {
  const L = [['read', 'Read', 'book'], ['recall', 'Recall', 'recall'], ['argue', 'Argue', 'scale'], ['connect', 'Connect', 'link']];
  const i = L.findIndex(x => x[0] === cur);
  return `<ol class="steps">${L.map((s, k) => `<li class="${k < i ? 'done' : k === i ? 'on' : ''}">${ic(s[2])}${s[1]}</li>`).join('')}</ol>`;
}
function pLoop(j) {
  const cur = curOf(j);
  if (!cur) return pThesis(j);
  const { b, c, stage } = cur;
  return `<div class="ch-head"><h2>${esc(c.label)}</h2><p class="by">${esc(ROLE_NAME[b.role])} · ${esc(b.title)} · ${esc(b.author)}</p></div>
    ${steps(stage)}
    ${({ read: sRead, recall: sRecall, argue: sArgue, connect: sConnect }[stage] || sRead)(j, b, c)}`;
}
function hintLadder(j, key, where, draftKey) {
  const h = (UI.hints = UI.hints || {})[key] || { level: 0, texts: [] };
  const costs = [0, 2, 4, 8];
  const names = ['Ask me a question', 'Give a hint', 'Point me to the page', 'Explain it'];
  const lvl = h.texts.length;
  return `<details class="hints" ${lvl ? 'open' : ''}><summary>${ic('bulb')}Stuck?</summary>
    <p class="small mute">Each step gives a little more. Try the cheaper ones first. A full explanation costs 8 merits.</p>
    ${h.texts.map((t, i) => mentorBox(md(t), names[i])).join('')}
    ${lvl < 4 ? mentorBtn('hint:' + key, 'hint', `${names[lvl]}${costs[lvl] ? ' · ' + costs[lvl] + ' merits' : ' · free'}`, `data-k="${esc(key)}" data-where="${esc(where)}" data-d="${esc(draftKey)}" data-l="${lvl}"`, 'sm') : ''}
  </details>`;
}
function sRead(j, b, c) {
  const sess = (j.sessions || []).filter(s => s.ch === c.id);
  const T = S.timer && S.timer.c === c.id ? S.timer : null;
  const k = 'sess:' + c.id;
  return `${b.status === 'suggested' ? `<div class="warnline">You have not marked a copy of this book as found. ${findLinks(b).slice(0, 2).map(l => `<a href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join(' · ')} ${btn('haveBook', 'I have a copy', `data-j="${j.id}" data-b="${b.id}"`, 'sm')}</div>` : ''}
    <p><b>Why this chapter:</b> ${esc(c.why)}</p>
    ${c.brief ? mentorBox(`<h4>Look for</h4><ul>${c.brief.look.map(x => `<li>${esc(x)}</li>`).join('')}</ul><h4>Afterwards you should be able to answer</h4><ol>${c.brief.hold.map(x => `<li>${esc(x)}</li>`).join('')}</ol>${c.brief.terms.length ? `<h4>Key terms, added to your glossary</h4><ul>${c.brief.terms.map(t => typeof t === 'string' ? `<li>${esc(t)}</li>` : `<li><b>${esc(t.term)}</b>${t.short ? ' (' + esc(t.short) + ')' : ''}: ${esc(t.def)}</li>`).join('')}</ul>` : ''}${c.brief.pace ? `<p class="small">${esc(c.brief.pace)}</p>` : ''}`, 'Before you read')
      : mentorBtn('cbrief', 'runCBrief', `${ic('compass')}What should I look for?`, '', '')}
    <section class="session">
      <h4>${ic('clock')}Reading session</h4>
      <p class="small mute">Read the chapter in the book, away from this screen. Log the session when you stop. Time read does not earn merits; what you recall does.</p>
      <div class="timer">${T ? `<b data-timer>${fmtMin((Date.now() - T.start) / 60000)}</b>${btn('timerStop', 'Stop', '', 'pri sm')}` : btn('timerStart', `${ic('clock')}Start the clock`, `data-j="${j.id}" data-b="${b.id}" data-c="${c.id}"`, 'sm')}</div>
      <div class="grid3">${field('Minutes', inp(k + ':min', 'For example, 40', 'number'))}${field('Page you reached', inp(k + ':page', 'For example, 142'))}<label class="field chk"><input type="checkbox" data-draft="${k}:fin" ${dv(k + ':fin') === 'on' ? 'checked' : ''}><span>I finished the chapter</span></label></div>
      ${field('Where you stopped, in one line', inp(k + ':line', 'The last idea you were on'), 'This is what greets you when you come back.')}
      ${field('One question still open', inp(k + ':open', 'Something you do not understand yet'))}
      <div class="row">${btn('logSession', `${ic('check')}Log session`, `data-j="${j.id}" data-b="${b.id}" data-c="${c.id}"`, 'pri')}</div>
      ${sess.length ? `<ul class="sess">${sess.slice().reverse().map(s => `<li><b>${fmtDate(s.t)}</b> ${fmtMin(s.minutes)}${s.page ? ' · to p.' + esc(s.page) : ''}${s.line ? ' · ' + esc(s.line) : ''}</li>`).join('')}</ul>` : ''}
    </section>
    ${sess.some(s => s.fin) ? `<div class="row">${btn('stage', `${ic('arrow')}Close the book and recall`, `data-j="${j.id}" data-s="recall"`, 'pri')}</div>` : ''}`;
}
function sRecall(j, b, c) {
  const last = (j.recalls || []).filter(r => r.ch === c.id).slice(-1)[0];
  const k = 'rec:' + c.id;
  const form = `<p>Close the book. Write what the chapter argued, how it argued it, and an example the author used. Write from memory, in your own words.</p>
    ${c.brief ? `<ol class="plain small">${c.brief.hold.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}
    ${ta(k + ':text', 'From memory…', 9)}
    <details class="page-box"><summary>${ic('book')}Grade me against the page (stronger)</summary>
      <p class="small mute">After writing, type or paste the chapter's key paragraphs. The Mentor then grades you against the actual text instead of its memory of the book. The page wins.</p>
      ${ta(k + ':page', 'Key paragraphs from the chapter', 6)}</details>
    ${field('How well do you think you did?', selx(k + ':self', ['1 - barely', '2', '3 - partly', '4', '5 - fully'], '3 - partly'))}
    ${hintLadder(j, k, 'recalling ' + c.label + ' of ' + b.title, k + ':text')}
    <div class="row">${mentorBtn('recall', 'runRecall', `${ic('recall')}Compare with the chapter`, `data-j="${j.id}" data-b="${b.id}" data-c="${c.id}"`)}<span class="mute small">60 words or more.</span></div>`;
  if (!last || UI.retry === c.id) return form;
  const V = { match: 'ok', partial: 'warn', miss: 'bad', misconception: 'bad' };
  return `<div class="score"><b>${last.score}</b><span>out of 10 · graded against ${last.graded === 'page' ? 'the page you supplied' : 'the Mentor\'s memory of the book'} · you guessed ${last.self} of 5</span></div>
    ${last.caveat ? `<p class="warnline">${esc(last.caveat)}</p>` : ''}
    <div class="list">${last.items.map((it, i) => `<div class="item v-${it.verdict}">
      <div>${badge(it.verdict, V[it.verdict])} <b>${esc(it.label)}</b></div>
      ${it.you ? `<p class="small"><span class="mute">You:</span> ${esc(it.you)}</p>` : ''}
      <p class="small"><span class="mute">The chapter:</span> ${esc(it.reference)}</p>
      ${it.note ? `<p class="small mute">${esc(it.note)}</p>` : ''}
      ${it.dispute ? `<p class="small"><b>${it.dispute.upheld ? 'Dispute upheld.' : 'Dispute not upheld.'}</b> ${esc(it.dispute.reply)}</p>` : UI.disp === last.id + ':' + i ? `<div class="disp">${ta('disp:' + last.id + ':' + i, 'Quote or describe what the page actually says', 3)}${mentorBtn('disp', 'runDispute', 'Submit dispute', `data-j="${j.id}" data-r="${last.id}" data-i="${i}"`, 'sm')}</div>` : btn('openDisp', `${ic('flag')}The page says otherwise`, `data-k="${last.id}:${i}"`, 'ghost sm')}
    </div>`).join('')}</div>
    ${last.reread ? mentorBox(`<p><b>Reread:</b> ${esc(last.reread)}</p>${last.next ? `<p>${esc(last.next)}</p>` : ''}`) : ''}
    <div class="row">${last.score >= 5 ? btn('stage', `${ic('arrow')}Next: argue`, `data-j="${j.id}" data-s="argue"`, 'pri') : btn('retry', `${ic('book')}Reread and try again`, `data-c="${c.id}"`, 'pri')}${last.score >= 5 ? btn('retry', 'Try the recall again', `data-c="${c.id}"`) : btn('stage', 'Move on anyway', `data-j="${j.id}" data-s="argue"`)}</div>`;
}
function sArgue(j, b, c) {
  const a = (j.args || []).find(x => x.ch === c.id);
  const k = 'arg:' + c.id;
  if (!a) return `<p>State the author's position in this chapter, then say whether you agree and why. The Mentor will argue the other side, as the strongest critic from a rival school would.</p>
    ${ta(k + ':stance', 'The author argues… I agree / disagree because…', 6)}
    <div class="row">${mentorBtn('argue', 'runArgueOpen', `${ic('scale')}Challenge me`, `data-j="${j.id}" data-b="${b.id}" data-c="${c.id}"`)}${btn('stage', 'Skip for this chapter', `data-j="${j.id}" data-s="connect"`, 'ghost')}</div>`;
  if (!a.verdict) return `<div class="quote">${esc(a.stance)}</div>
    ${mentorBox(`<p class="small mute">${esc(a.school)}</p><p>${esc(a.counter)}</p><p><b>${esc(a.question)}</b></p>`, 'The other side')}
    ${ta(k + ':def', 'Your defence. Concede what is right, hold what you can support.', 6)}
    ${hintLadder(j, k, 'defending a position on ' + c.label + ' against: ' + a.counter, k + ':def')}
    <div class="row">${mentorBtn('argue', 'runArgueJudge', `${ic('scale')}Judge my defence`, `data-j="${j.id}" data-c="${c.id}"`)}</div>`;
  return `<div class="quote">${esc(a.stance)}</div>
    ${mentorBox(`<p class="small mute">${esc(a.school)}</p><p>${esc(a.counter)}</p>`, 'The other side')}
    <div class="quote">${esc(a.defence)}</div>
    ${mentorBox(`<p>${a.held ? badge('You held the line', 'ok') : badge('Not yet held', 'warn')}</p><p>${esc(a.verdict)}</p>${a.weakest ? `<p class="small"><b>Weakest step left:</b> ${esc(a.weakest)}</p>` : ''}`, 'Verdict')}
    <div class="row">${btn('stage', `${ic('arrow')}Next: connect`, `data-j="${j.id}" data-s="connect"`, 'pri')}</div>`;
}
function sConnect(j, b, c) {
  const l = (j.links || []).find(x => x.ch === c.id);
  const k = 'con:' + c.id;
  if (!l) return `<p>Name a field outside ${esc(j.field || 'this subject')} where the same structure shows up, and explain the link. Breadth across fields is what makes the top of your T.</p>
    ${field('The other field', inp(k + ':field', 'For example, ecology, military history, thermodynamics'))}
    ${ta(k + ':link', 'The same pattern appears there because…', 5)}
    ${hintLadder(j, k, 'connecting ' + c.label + ' to another field', k + ':link')}
    <div class="row">${mentorBtn('connect', 'runConnect', `${ic('link')}Test the connection`, `data-j="${j.id}" data-c="${c.id}"`)}${btn('closeCh', 'Skip and close the chapter', `data-j="${j.id}" data-b="${b.id}" data-c="${c.id}"`, 'ghost')}</div>`;
  return `<div class="quote"><b>${esc(l.field)}:</b> ${esc(l.link)}</div>
    ${mentorBox(`<p>${badge(l.strength + ' connection', l.strength === 'strong' ? 'ok' : l.strength === 'partial' ? 'warn' : 'bad')}</p><p>${esc(l.comment)}</p>${l.book && l.book.title ? `<p class="small"><b>To go deeper:</b> ${esc(l.book.title)} by ${esc(l.book.author)}. ${esc(l.book.why)} ${confTag(l.book.confidence)}</p>` : ''}`)}
    <div class="row">${btn('closeCh', `${ic('check')}Close this chapter`, `data-j="${j.id}" data-b="${b.id}" data-c="${c.id}"`, 'pri')}</div>`;
}
function pThesis(j) {
  const t = j.thesis;
  if (t && t.review) return `<h2>Your thesis</h2><div class="quote">${esc(t.model)}</div>${mentorBox(md(t.review), 'Examiner')}
    <h4>Your baseline, from before you started</h4><div class="quote mute">${esc(j.baseline)}</div>
    <div class="row">${btn('nav', `${ic('shelf')}Add more books in the Library`, 'data-to="library"')}${btn('nav', `${ic('eye')}Audit machine-written work on this subject`, 'data-to="audit"', 'pri')}</div>`;
  const k = 'th:' + j.id;
  return `<h2>Write your own model of the subject</h2>
    <p>${nextAssignment(j) ? 'You can write this at any point, but it is strongest once the spine is read.' : 'You have read the spine.'} Write how ${esc(j.title)} works as you now understand it: the mechanism, the evidence, and where you side in the debates. The Mentor stress-tests it as an examiner would.</p>
    ${ta(k, 'My model…', 12)}
    <div class="row">${mentorBtn('thesis', 'runThesis', `${ic('scale')}Stress-test it`, `data-j="${j.id}"`)}<span class="mute small">150 words or more.</span></div>`;
}

/* ---------- Audit the AI ---------- */
const FORMATS = ['An investment memo with a recommendation', 'A financial model laid out as assumptions and calculations', 'A policy brief for a decision-maker', 'A historical argument about causes', 'A research summary of what the evidence shows', 'A technical explanation for a colleague'];
const FLAW_TYPES = { 'wrong-fact': 'Wrong fact', 'bad-assumption': 'Bad assumption', 'logic-gap': 'Logic gap', misapplied: 'Misapplied concept', omission: 'Left-out risk' };
function viewAudit() {
  const a = UI.auditId && S.audits.find(x => x.id === UI.auditId);
  if (a) return auditWork(a);
  const subs = J.filter(j => j.spine && j.spine.length);
  const hist = S.audits.filter(x => x.result).slice().reverse();
  return `<section class="page-head"><h1>Audit the AI</h1><p class="lede">Artificial intelligence (AI), software that writes text and analysis, hands you confident work in your subject. Some of it is wrong. Find the flaws using what you read, and say which book would have caught them. This is the skill of the next decade: reading machine-written work well enough to decide whether to act on it.</p></section>
  ${subs.length ? `<section class="card form">
    <div class="grid2">${field('Subject', `<select data-draft="au:j">${subs.map(j => `<option value="${j.id}" ${dv('au:j') === j.id ? 'selected' : ''}>${esc(clip(j.title, 60))}</option>`).join('')}</select>`)}${field('What the AI produces', selx('au:fmt', FORMATS))}</div>
    <div class="choices two">${[['training', 'Training', 'You are told there are three flaws.'], ['live', 'Live', 'You are not told how many. Sometimes the work is correct, and passing clean work is part of the test.']].map(m => `<button class="choice ${(dv('au:mode') || 'training') === m[0] ? 'on' : ''}" data-act="auMode" data-m="${m[0]}"><b>${m[1]}</b><span>${m[2]}</span></button>`).join('')}</div>
    <div class="row">${mentorBtn('audit', 'runAudit', `${ic('eye')}Hand me the work`)}</div>
  </section>` : `<section class="card"><p>Build a reading spine for a subject first. The audit is written against what you have read.</p>${btn('nav', 'Start a subject', 'data-to="begin"', 'pri')}</section>`}
  ${hist.length ? `<h3 class="sec">Past audits</h3><div class="list">${hist.map(x => `<button class="item rowbtn" data-act="openAudit" data-id="${x.id}"><b>${esc(x.title)}</b><span class="mute small">${fmtDate(x.t)} · ${esc(x.mode)} · ${x.result.total ? x.result.found + ' of ' + x.result.total + ' found' : 'clean work'}${x.result.false ? ' · ' + x.result.false + ' false flag' + (x.result.false > 1 ? 's' : '') : ''} · +${x.result.pts}</span></button>`).join('')}</div>` : ''}`;
}
function auditWork(a) {
  const j = jById(a.j); const R = a.result;
  const flagged = {}; (a.flags || []).forEach(f => { flagged[f.line] = f; });
  const flawAt = {}; a.flaws.forEach(f => { flawAt[f.line] = f; });
  const open = UI.auLine;
  return `<section class="page-head"><h1>${esc(a.title)}</h1><p class="meta">Audit · ${esc(a.mode === 'live' ? 'Live' : 'Training')}${j ? ' · ' + esc(j.title) : ''}</p><p class="lede">${esc(a.context)}</p>
    <p class="mute">${R ? '' : a.mode === 'live' ? 'Flag every line you would not sign off. If you find nothing wrong, submit with no flags.' : 'There ' + (a.flaws.length === 1 ? 'is 1 flaw' : 'are ' + a.flaws.length + ' flaws') + '. Click a line to flag it.'}</p></section>
  <ol class="doc">${a.lines.map((l, i) => { const n = i + 1, f = flagged[n], w = flawAt[n];
    let cls = f ? 'flagged' : ''; if (R) cls = w && f ? 'hit' : w ? 'missed' : f ? 'false' : '';
    return `<li class="${cls}"><button class="ln" data-act="auLine" data-n="${n}" ${R ? 'disabled' : ''}><span class="n">${n}</span><span class="tx">${esc(l)}${(f && !R) || (R && (w || f)) ? pencilSvg(R ? (w && f ? 'hit' : w ? 'missed' : 'false') : 'flag', n === UI.auFresh) : ''}</span>${f && !R ? `<em>${markSvg(f.type)}${esc(FLAW_TYPES[f.type])}</em>` : ''}</button>
      ${!R && open === n ? `<div class="flagform">${field('What kind of problem', `<select data-draft="auf:${a.id}:${n}:type">${Object.keys(FLAW_TYPES).map(t => `<option value="${t}" ${dv('auf:' + a.id + ':' + n + ':type') === t || (!dv('auf:' + a.id + ':' + n + ':type') && f && f.type === t) ? 'selected' : ''}>${FLAW_TYPES[t]}</option>`).join('')}</select>`)}${ta('auf:' + a.id + ':' + n + ':why', 'Why it is wrong, and which book or chapter shows it', 3)}<div class="row">${btn('auFlag', `${ic('flag')}Flag this line`, `data-n="${n}"`, 'pri sm')}${f ? btn('auUnflag', 'Remove flag', `data-n="${n}"`, 'sm ghost') : ''}</div></div>` : ''}
      ${R && (w || f) ? `<div class="reveal">${w ? `<p>${markSvg(w.type)}<b>${f ? 'Found' : 'Missed'}: ${esc(FLAW_TYPES[w.type] || w.type)}.</b> ${esc(w.why)}</p><p class="small">${ic('book')}Go back to: ${esc(w.ref)}</p>` : `<p><b>False flag.</b> This line was correct.</p>`}${f ? `<p class="small mute">You said: ${esc(FLAW_TYPES[f.type])}. ${esc(f.why)}</p>` : ''}</div>` : ''}</li>`; }).join('')}</ol>
  ${R ? `<div class="score"><b>${R.total ? R.found + '/' + R.total : R.false ? 'Missed' : 'Clean'}</b><span>${R.total ? 'flaws found' : R.false ? 'The work was correct. You flagged ' + R.false + ' line' + (R.false > 1 ? 's' : '') + ' that were fine.' : 'The work was correct and you passed it. Knowing when to trust is half the skill.'}${R.typeOk ? ' · ' + R.typeOk + ' typed correctly' : ''}${R.false && R.total ? ' · ' + R.false + ' false flag' + (R.false > 1 ? 's' : '') : ''} · +${R.pts} merits</span></div>
    ${a.review ? mentorBox(md(a.review), 'On your reasoning') : busy.aureview ? mentorBox('<p><i class="spin"></i>Reading your reasons…</p>') : ''}
    <div class="row">${btn('auNew', `${ic('eye')}Another audit`, '', 'pri')}</div>`
    : `<div class="row sticky-act"><span class="mute">${Object.keys(flagged).length} line${Object.keys(flagged).length === 1 ? '' : 's'} flagged</span>${btn('auSubmit', `${ic('check')}Submit audit`, '', 'pri')}${btn('auNew', 'Abandon', '', 'ghost')}</div>`}`;
}


/* Proofreader's marks: one drawn mark per kind of flaw, and the pencil loop drawn round a line. */
const MARKS = {
  'wrong-fact': 'M2 11C8 6 14 16 26 9',
  'bad-assumption': 'M3 4L25 3L26 16L4 17Z',
  'logic-gap': 'M9 7C9 0 22 0 20 7C19 11 14 10 14 14M14 18v.1',
  misapplied: 'M2 15q3-6 6 0t6 0t6 0t6 0',
  omission: 'M7 17L14 5L21 17M14 5v-3'
};
const markSvg = t => `<svg class="mk" viewBox="0 0 28 20" aria-hidden="true"><path d="${MARKS[t] || MARKS.omission}"/></svg>`;
const pencilSvg = (kind, fresh) => `<svg class="pencil ${kind} ${fresh ? 'fresh' : ''}" viewBox="0 0 300 44" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="${kind === 'false' ? 'M4 24C80 16 200 30 296 20' : 'M8 24C16 6 110 2 190 6C270 10 296 24 268 36C196 46 60 44 22 36C-2 30 4 16 40 8'}"/></svg>`;

/* ---------- Library ---------- */
function viewLibrary() {
  const withBooks = J.filter(j => (j.spine || []).length);
  return `<section class="page-head"><h1>Library</h1><p class="lede">Every book across your subjects, with the routes to a real copy. ${booksFinished().length} finished, ${fmtMin(readMinutes())} read, longest unbroken session ${fmtMin(longestSession())}.</p></section>
  <section class="card"><h3>${ic('shelf')}Reading ladder</h3><p class="small mute">Stamina is built in rungs: chapters, then whole books, then textbooks, then founding works, then rival schools read side by side.</p>${ladderHtml()}</section>
  ${withBooks.map(j => `<h3 class="sec">${esc(j.title)}</h3><div class="books">${j.spine.map(b => bookCard(j, b, true)).join('')}</div>${supportHtml(j)}`).join('') || '<p class="mute">No books yet. Start a subject and the Mentor builds a reading spine.</p>'}
  ${J.length ? `<section class="card form"><h3>${ic('plus')}Add a book you own</h3>
    <div class="grid2">${field('Subject', `<select data-draft="nb:j">${J.map(j => `<option value="${j.id}" ${dv('nb:j') === j.id ? 'selected' : ''}>${esc(clip(j.title, 60))}</option>`).join('')}</select>`)}${field('Role', `<select data-draft="nb:role">${ROLES.map(r => `<option value="${r}" ${dv('nb:role') === r ? 'selected' : ''}>${esc(ROLE_NAME[r])}</option>`).join('')}</select>`)}</div>
    <div class="grid2">${field('Title', inp('nb:title', 'Title'))}${field('Author', inp('nb:author', 'Author'))}</div>
    ${field('Chapters to read, one per line', ta('nb:chs', 'Chapter 1: …', 4))}
    <div class="row">${btn('addBook', `${ic('plus')}Add to the spine`, '', 'pri')}</div></section>` : ''}`;
}

/* ---------- Glossary ---------- */
function termRow(j, g) {
  return `<div class="item term"><div class="term-top"><b>${esc(g.term)}</b>${g.short ? ` <span class="badge">${esc(g.short)}</span>` : ''}<span class="badge ${g.src === 'you' ? 'ok' : ''}">${g.src === 'you' ? 'Added by you' : 'Added by the Mentor'}</span></div>
    <p>${esc(g.def)}</p><p class="small mute">${esc(j.title)}${g.where ? ' · ' + esc(g.where) : ''}${btn('delTerm', 'Remove', `data-j="${j.id}" data-id="${g.id}"`, 'ghost sm')}</p></div>`;
}
function viewGlossary() {
  const f = UI.glj || '';
  const q = (UI.glq || '').toLowerCase();
  const rows = [];
  J.filter(j => !f || j.id === f).forEach(j => (j.glossary || []).forEach(g => { if (!q || (g.term + ' ' + g.short + ' ' + g.def).toLowerCase().indexOf(q) >= 0) rows.push([j, g]); }));
  rows.sort((a, b) => a[1].term.localeCompare(b[1].term, 'en-GB'));
  let last = '';
  const list = rows.map(r => { const L = r[1].term[0].toUpperCase(); const h = L !== last ? `<h4 class="letter-h">${esc(L)}</h4>` : ''; last = L; return h + termRow(r[0], r[1]); }).join('');
  return `<section class="page-head"><h1>Glossary</h1><p class="lede">Every term the Mentor defines for you collects here, with the short form beside it. Add your own, in your own words. Putting a definition into your own words is one of the best ways to learn it.</p></section>
  ${J.length ? `<section class="card form"><h3>${ic('plus')}Add a term</h3>
    <div class="grid2">${field('Subject', `<select data-draft="gl:j">${J.map(j => `<option value="${j.id}" ${dv('gl:j') === j.id ? 'selected' : ''}>${esc(clip(j.title, 60))}</option>`).join('')}</select>`)}${field('Term', inp('gl:term', 'The word or short form'))}</div>
    <div class="grid2">${field('Short form, if it has one', inp('gl:short', 'For example, GDP'))}<div></div></div>
    ${field('Definition in your own words', ta('gl:def', 'What it means', 3))}
    <div class="row">${btn('addTerm', `${ic('plus')}Add to glossary`, '', 'pri')}${mentorBtn('define', 'runDefine', `${ic('bulb')}Ask the Mentor to draft it`, '', '')}</div>
    <p class="small mute">The Mentor's draft fills the boxes above. Edit it before you add it, and check it against your book.</p></section>` : ''}
  ${glossaryCount() ? `<div class="grid2 filters">${field('Show', `<select data-act-change="glFilterSel"><option value="">All subjects</option>${J.map(j => `<option value="${j.id}" ${f === j.id ? 'selected' : ''}>${esc(clip(j.title, 50))}</option>`).join('')}</select>`)}${field('Search', `<input type="text" data-act-input="glq" value="${esc(UI.glq || '')}" placeholder="Search terms and definitions">`)}</div>` : ''}
  <div class="list">${list || (glossaryCount() ? '<p class="mute">No terms match.</p>' : '<p class="mute">No terms yet. The Mentor adds the main terms when it maps a subject or prepares you for a chapter.</p>')}</div>`;
}

/* ---------- Notes ---------- */
const TAG_RE = /(^|\s)#([a-z0-9][\w-]*)/gi;
const noteHtml = t => esc(t).replace(TAG_RE, (m, a, b) => `${a}<button class="hash" data-act="tag" data-tag="${b.toLowerCase()}">#${b}</button>`).replace(/\n/g, '<br>');
function viewNotes() {
  const all = J.reduce((a, j) => a.concat((j.notes || []).map(n => Object.assign({ _j: j }, n))), []).sort((a, b) => b.t - a.t);
  const tags = {}; all.forEach(n => (n.text.match(TAG_RE) || []).forEach(x => { const t = x.trim().slice(1).toLowerCase(); tags[t] = (tags[t] || 0) + 1; }));
  const f = UI.tag; const shown = f ? all.filter(n => new RegExp('#' + f + '\\b', 'i').test(n.text)) : all;
  return `<section class="page-head"><h1>Notes</h1><p class="lede">Your commonplace book. Tag with # to link notes across subjects, the way ideas link across fields.</p></section>
  ${J.length ? `<section class="card form">${field('Subject', `<select data-draft="nt:j">${J.map(j => `<option value="${j.id}" ${dv('nt:j') === j.id ? 'selected' : ''}>${esc(clip(j.title, 60))}</option>`).join('')}</select>`)}${ta('nt:text', 'A note. Use #tags like #interest-rates or #wicksell', 4)}<div class="row">${btn('addNote', `${ic('plus')}Add note`, '', 'pri')}</div></section>` : ''}
  ${Object.keys(tags).length ? `<div class="tags">${f ? btn('tag', 'All', 'data-tag=""', 'sm') : ''}${Object.keys(tags).sort().map(t => `<button class="hash ${f === t ? 'on' : ''}" data-act="tag" data-tag="${t}">#${t} <small>${tags[t]}</small></button>`).join('')}</div>` : ''}
  <div class="list">${shown.map(n => `<div class="item note"><p>${noteHtml(n.text)}</p><span class="small mute">${esc(n._j.title)}${n.ch ? ' · ' + esc(n.ch) : ''} · ${fmtDate(n.t)}</span></div>`).join('') || '<p class="mute">No notes yet.</p>'}</div>`;
}

/* ---------- Record ---------- */
function portfolioItems() {
  const out = [];
  J.forEach(j => {
    (j.recalls || []).forEach(r => out.push({ t: r.t, kind: 'Recall', title: r.chLabel + ', ' + r.bookTitle, meta: r.score + '/10', body: r.text }));
    (j.args || []).filter(a => a.verdict).forEach(a => out.push({ t: a.t, kind: 'Argument', title: j.title, meta: a.held ? 'held' : 'not held', body: a.stance + '\n\nDefence: ' + a.defence }));
    (j.links || []).forEach(l => out.push({ t: l.t, kind: 'Connection', title: j.title + ' to ' + l.field, meta: l.strength, body: l.link }));
    if (j.thesis && j.thesis.review) out.push({ t: j.thesis.t, kind: 'Thesis', title: j.title, meta: '', body: j.thesis.model });
  });
  S.audits.filter(a => a.result).forEach(a => out.push({ t: a.t, kind: 'Audit', title: a.title, meta: a.result.total ? a.result.found + '/' + a.result.total : 'clean', body: (a.flags || []).map(f => 'Line ' + f.line + ' (' + FLAW_TYPES[f.type] + '): ' + f.why).join('\n') || 'Passed with no flags.' }));
  return out.sort((a, b) => b.t - a.t);
}
function viewRecord() {
  const r = rankOf(S.merits); const pct = r.ceil ? Math.round((S.merits - r.floor) / (r.ceil - r.floor) * 100) : 100;
  const items = portfolioItems();
  return `<section class="page-head"><h1>Record</h1><p class="lede">The evidence of what you have read and thought. For someone without a university behind them, this record is the credential.</p></section>
  <div class="grid2 top">
    <section class="card"><h3>${ic('award')}Your T</h3><p class="small mute">The stem is your deepest subject. The bar is the fields you have connected to it.</p>${tHtml(true)}</section>
    <section class="card"><h3>Rank: ${esc(r.name)}</h3><div class="meter"><i style="width:${pct}%"></i></div><p class="small mute">${S.merits} merits${r.next ? ' · ' + (r.ceil - S.merits) + ' to ' + esc(r.next) : ''}. Merits come from recall, argument, audits and finished books. Reading time alone earns none.</p>
      <div class="dist">${DIST.map(d => `<div class="${S.awards.indexOf(d.id) >= 0 ? 'on' : ''}"><b>${esc(d.name)}</b><span>${esc(d.desc)}</span></div>`).join('')}</div></section>
  </div>
  <h3 class="sec">Portfolio · ${items.length} pieces of written work</h3>
  ${items.length ? `<div class="row">${btn('copyPortfolio', `${ic('copy')}Copy the portfolio as text`, '', 'sm')}</div>` : ''}
  <div class="list">${items.map(x => `<details class="item"><summary><span class="badge">${esc(x.kind)}</span> <b>${esc(x.title)}</b> <span class="mute small">${fmtDate(x.t)}${x.meta ? ' · ' + esc(x.meta) : ''}</span></summary><p class="pre">${esc(x.body)}</p></details>`).join('') || '<p class="mute">Your recalls, arguments, connections, audits and theses collect here.</p>'}</div>
  <h3 class="sec">Ledger</h3><div class="ledger">${S.ledger.slice(0, 40).map(l => `<div><span>${fmtDate(l.t)}</span><span>${esc(l.note)}${l.j ? ' <em>' + esc(clip(l.j, 40)) + '</em>' : ''}</span><b class="${l.pts < 0 ? 'neg' : ''}">${l.pts > 0 ? '+' : ''}${l.pts}</b></div>`).join('') || '<p class="mute">Nothing yet.</p>'}</div>`;
}

/* ---------- Method ---------- */
const RULES = Rules.LIST;
function viewMethod() {
  return `<section class="page-head"><h1>How it works</h1><p class="lede">One loop, repeated chapter by chapter, across a spine of real books.</p></section>
  ${loopStrip()}
  <section class="card"><h3>The house rules</h3><ol class="plain">${RULES.map(r => `<li>${esc(r)}</li>`).join('')}</ol></section>
  <section class="card"><h3>The four books in a spine</h3><div class="list">${ROLES.map(r => `<div class="item"><b>${esc(ROLE_NAME[r])}</b><p>${esc(ROLE_WHY[r])}</p></div>`).join('')}</div></section>
`;
}

/* ---------- render ---------- */
function render() {
  $('#nav').innerHTML = navHtml();
  $('#chip').innerHTML = chipHtml();
  const v = { '': viewDesk, begin: viewBegin, study: viewStudy, audit: viewAudit, library: viewLibrary, glossary: viewGlossary, notes: viewNotes, record: viewRecord, method: viewMethod, memory: viewMemory, settings: viewSettings, shelf: viewShelf, me: viewMe }[ROUTE] || viewDesk;
  $('#app').innerHTML = v() + `<footer class="foot"><span id="store-note"></span>${btn('nav', 'How it works', 'data-to="method"', 'ghost sm')}</footer>`;
  paintStore();
  paintGuide();
  if (UI.reset) { window.scrollTo(0, 0); UI.reset = false; const a = $('#app'); a.classList.remove('turn'); void a.offsetWidth; a.classList.add('turn'); }
}


/* ---------- Quill, the guide ---------- */
/* Quill: an ink doodle with a printed-in-two-passes look. The colour blobs sit slightly off the outline, like a risograph misprint. */
function mascot(mood, draw) {
  const wave = mood === 'wave', peek = mood === 'peek';
  const L = d => `<path pathLength="1" d="${d}"/>`;
  return `<svg class="dragon ${draw ? 'draw' : ''} ${peek ? 'peek' : ''}" viewBox="0 0 170 180" role="img" aria-label="Quill, a small dragon in round glasses, drawn in ink">
  <g class="fills">
    <path d="M52 104C40 128 50 152 80 154C112 156 124 132 112 106C106 94 60 92 52 104Z" fill="var(--q-body)" transform="translate(5 5)"/>
    <path d="M44 62C40 34 66 20 88 24C112 28 124 46 118 68C112 88 66 92 50 82C46 78 45 70 44 62Z" fill="var(--q-body)" transform="translate(5 5)"/>
    <path d="M50 100C26 96 14 70 22 52C34 60 42 72 52 84Z" fill="var(--q-wing)" transform="translate(5 5)"/>
    <path d="M114 100C138 96 150 72 142 54C130 62 122 74 112 86Z" fill="var(--q-wing)" transform="translate(5 5)"/>
    <path d="M60 118L82 124L104 118V142L82 148L60 142Z" fill="var(--q-book)" opacity=".85" transform="translate(4 4)"/>
    <circle cx="66" cy="56" r="11" fill="var(--q-lens)" opacity=".55"/><circle cx="98" cy="56" r="11" fill="var(--q-lens)" opacity=".55"/>
  </g>
  <g class="ink" fill="none" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
    ${L('M52 104C40 128 50 152 80 154C112 156 124 132 112 106C106 94 60 92 52 104Z')}
    ${L('M44 62C40 34 66 20 88 24C112 28 124 46 118 68C112 88 66 92 50 82C46 78 45 70 44 62Z')}
    ${L('M58 30L50 10L72 24')}${L('M104 30L116 12L92 24')}
    ${L('M50 100C26 96 14 70 22 52C34 60 42 72 52 84')}
    ${L('M114 100C138 96 150 72 142 54C130 62 122 74 112 86')}
    <circle pathLength="1" cx="66" cy="56" r="12"/><circle pathLength="1" cx="98" cy="56" r="12"/>${L('M78 54Q82 50 86 54')}
    ${L('M72 76Q82 84 94 76')}
    <path d="M78 69v.1M86 69v.1" stroke-width="3.4"/>
    <path d="M68 59v.1M100 59v.1" stroke-width="5"/>
    ${L('M68 114C66 138 98 138 96 114')}
    ${L('M60 118L82 124L104 118V142L82 148L60 142Z')}${L('M82 124V148')}${L('M66 128l10 3M66 134l10 3M88 131l10-3M88 137l10-3')}
    ${L('M112 138C136 148 152 134 146 116C142 126 132 130 120 126')}${L('M146 116l7-7-1 11')}
    ${L('M62 154q-6 9 6 9h10')}${L('M96 154q-6 9 6 9h10')}
    ${wave ? '<g class="arm-w">' + L('M114 108C128 100 136 88 130 76') + '<circle cx="130" cy="74" r="4"/></g>' : L('M114 110C122 118 118 128 110 130')}
  </g></svg>`;
}
const TOUR = [
  ['Hello. I am Quill.', 'I live in the margins. When you read, I stay quiet. When you have written something, I mark it, the way a good teacher would. I do not hand you summaries.'],
  ['Name a subject', 'Tell me what you want to understand. I will sketch the territory, then pick four books for you: the standard textbook, the founding work, a rival school and someone who did the work.'],
  ['Read. Recall. Argue. Connect.', 'You read each chapter away from this screen. Then you write what you remember, defend a view against a rival school, and tie it to another field. I help only after you have tried.'],
  ['Catch the AI out', 'I will hand you confident, AI-written work with mistakes hidden in it. Circle the lines you would not sign off. This is how you stay the person who decides.'],
  ['Your shelf', 'Every subject you start becomes a book on your shelf. Come back any time and I will tell you where you left off and what is about to fade.']
];
function whenWord(t) { const d = daysAgo(t); return d === 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'; }
function summaryItems() {
  const out = []; const ls = lastSession();
  if (ls) { const b = bookById(ls.j, ls.s.book), c = b && chapterById(b, ls.s.ch); if (b && c) out.push({ ic: 'book', t: `You left off in <b>${esc(c.label)}</b> of <i>${esc(b.title)}</i>, ${whenWord(ls.s.t)}.` }); }
  const due = dueReviews().length; if (due) out.push({ ic: 'recall', t: `<b>${due} idea${due > 1 ? 's' : ''}</b> ${due > 1 ? 'are' : 'is'} about to fade. A two-minute recall keeps ${due > 1 ? 'them' : 'it'}.` });
  const owed = J.filter(j => j.mode === 'briefing' && j.brief).reduce((a, j) => a + (j.spine || []).reduce((x, b) => x + (b.chapters || []).filter(c => !c.done).length, 0), 0);
  if (owed) out.push({ ic: 'shelf', t: `You owe <b>${owed} chapter${owed > 1 ? 's' : ''}</b> from your Briefings.` });
  const since = Date.now() - 7 * DAY; const mins = J.reduce((a, j) => a + (j.sessions || []).filter(s => s.t > since).reduce((b, s) => b + (s.minutes || 0), 0), 0);
  if (mins) out.push({ ic: 'clock', t: `This week you have read for <b>${fmtMin(mins)}</b>.` });
  return out;
}
function gateHtml() {
  if (!UI.gate) return '';
  if (UI.gate === 'tour') {
    const i = UI.tourStep || 0, st = TOUR[i], last = i === TOUR.length - 1;
    return `<div class="gate-in" role="dialog" aria-modal="true" aria-label="Welcome tour">
      <div class="gate-art">${mascot(i === 0 ? 'wave' : '', i === 0)}</div>
      <div class="bubble"><h2>${esc(st[0])}</h2><p>${esc(st[1])}</p>
        <div class="dots" aria-label="Step ${i + 1} of ${TOUR.length}">${TOUR.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
        <div class="row">${i ? btn('tourPrev', 'Back') : btn('gateGo', 'Skip tour', 'data-to=""', 'ghost')}${last ? btn('gateGo', `${ic('arrow')}Go to my desk`, 'data-to=""', 'pri lg') : btn('tourNext', `Next${ic('arrow')}`, '', 'pri')}</div></div></div>`;
  }
  const items = summaryItems(); const ls = lastSession();
  const lead = J.length ? (items.length ? 'Here is where things stand.' : 'Nothing is waiting for you. Pick a subject when you are ready.') : 'You have not started a subject yet. Name something you want to understand and I will find the books.';
  return `<div class="gate-in" role="dialog" aria-modal="true" aria-label="Welcome back">
    <div class="gate-art">${mascot('wave', true)}</div>
    <div class="bubble"><h2>${greeting()}. Welcome back.</h2><p>${lead}</p>
      ${items.length ? `<ul class="sumlist">${items.map(x => `<li>${ic(x.ic)}<span>${x.t}</span></li>`).join('')}</ul>` : ''}
      <div class="row">${J.length ? btn('gateGo', 'Go to my desk', 'data-to=""', 'pri lg') : btn('gateGo', `${ic('plus')}New subject`, 'data-to="begin"', 'pri lg')}${ls && J.length ? btn('gateOpen', `${ic('book')}Continue reading`, `data-j="${ls.j.id}"`, 'lg') : ''}</div></div></div>`;
}
const TIPS = {
  '': 'Your shelf. Pull a spine to carry on reading.',
  begin: 'Pick a door. All three lead to real books.',
  audit: 'Circle every line you would not sign off. Some pieces are clean, so be careful.',
  library: 'Every book from every subject, and where to find a copy.',
  glossary: 'My terms are marked. Add your own, in your own words.',
  notes: 'Tag a note with # and it gathers here.',
  record: 'Proof of your reading. Yours to copy and keep.',
  method: 'The rules I work by.',
  memory: 'This is what I keep about you, as plain files. Write your profile and I read it before every task.',
  settings: 'Choose the model I think with. Your key stays in this browser.'
};
const STUDY_TIPS = { baseline: 'Write what you already know. No searching. It shows where you start.', briefing: 'The briefing is the short version. The chapters behind it are what you owe.', map: 'The map shows the debates and prerequisites before you read.', spine: 'These four books are your spine. Find them in a library, then read away from the screen.', loop: 'Read a chapter, log the session, then close the book and recall.', thesis: 'Time to write your own position on the subject.' };
const tabKey = () => ROUTE === 'shelf' ? (UI.shelfTab || 'library') : ROUTE === 'me' ? (UI.meTab || 'record') : ROUTE;
function tipText() {
  if (ROUTE === 'study') { const j = activeJ(); return j ? STUDY_TIPS[UI.peek || stageOf(j)] : TIPS.begin; }
  if (ROUTE === '' && !J.length) return 'Press Start a subject and I will sketch the territory and find your books.';
  return TIPS[tabKey()] || TIPS[''];
}
function paintGuide() {
  const g = $('#gate'), gd = $('#guide');
  document.body.classList.toggle('gated', !!UI.gate);
  if (g) { const h = gateHtml(); if (g.dataset.key !== (UI.gate || '') + (UI.tourStep || 0) + (UI.gate === 'summary' ? J.length : '')) { g.innerHTML = h; g.dataset.key = (UI.gate || '') + (UI.tourStep || 0) + (UI.gate === 'summary' ? J.length : ''); } }
  if (!gd) return;
  if (UI.gate) { gd.innerHTML = ''; return; }
  if (UI.tipRoute !== tabKey() + (ROUTE === 'study' ? (UI.peek || '') : '')) { UI.tipRoute = tabKey() + (ROUTE === 'study' ? (UI.peek || '') : ''); UI.tipOpen = true; UI.tipFresh = true; }
  gd.innerHTML = `${UI.tipOpen ? `<div class="tip ${UI.tipFresh ? 'fresh' : ''}" role="status"><p>${esc(tipText())}</p><button class="tip-x" data-act="tipToggle" aria-label="Hide tip">${ic('plus', 'x')}</button></div>` : ''}<button class="guide-btn" data-act="tipToggle" aria-label="Quill, your guide. Show or hide tip">${mascot('peek')}</button>`;
  UI.tipFresh = false;
}


/* ---------- Memory and Settings (version 2) ---------- */
function viewMemory() {
  const fs = Mem.files(S, J); const cur = fs.find(f => f.path === UI.memFile) || fs[0];
  return `<section class="page-head"><h1>Memory</h1><p class="lede">What the Mentor knows about you, kept as plain files you can read, edit, export and delete. The Mentor reads a short digest of these before each task.</p></section>
  <div class="study">
    <nav class="rail" aria-label="Memory files">${fs.map(f => `<button class="${f.path === cur.path ? 'on' : ''}" data-act="memFile" data-p="${esc(f.path)}">${ic(f.editable ? 'pen' : 'book')}${esc(clip(f.path, 26))}</button>`).join('')}
      <p class="small mute">Files are generated from your own work, except profile.md, which you write.</p></nav>
    <section class="panel">
      <h3>${esc(cur.path)}</h3>
      ${cur.editable ? `<p class="small mute">Write a few lines about your goals, background and how you study. This is the only file the Mentor takes from you directly.</p>
        <textarea rows="9" data-memabout placeholder="For example: I work in finance, I learn best from worked examples, I am preparing for a career change.">${esc(S.about || '')}</textarea>
        <div class="row">${btn('saveAbout', `${ic('check')}Save profile`, '', 'pri')}</div>`
        : `<pre>${esc(cur.text)}</pre>`}
      <div class="row">${btn('exportMem', `${ic('copy')}Copy all files as Markdown`, '', 'sm')}${btn('dlMem', 'Download', '', 'sm')}${btn('wipeMem', 'Clear profile', '', 'sm ghost')}</div>
    </section></div>`;
}

/* A local model needs three things to line up. This card names them before anything fails, and checks them in one press. */
function setupGuide() {
  const env = Model.env(), st = UI.setup || {}, mk = v => v === 'ok' ? '<b class="mk ok">Done</b>' : v === 'bad' ? '<b class="mk bad">Not yet</b>' : '<b class="mk">To do</b>';
  const file = env.file, okOrigin = !file && /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/.test(env.origin);
  const page = st.page === 'bad' || file ? 'bad' : okOrigin ? 'ok' : st.page;
  return `<div class="setup" aria-live="polite"><h4>Connect a model on this computer</h4>
    ${file ? `<p class="warnline"><b>This page was opened as a file.</b> Ollama will refuse it. Close this tab, then double-click <code>start.command</code> (Mac) or <code>start.bat</code> (Windows) in the app folder. It opens this app at an address Ollama accepts.</p>` : ''}
    <ol>
      <li>${mk(page)} <span><b>Open the app with the launcher.</b> Double-click <code>start.command</code> (Mac) or <code>start.bat</code> (Windows). ${file ? 'You are not using it yet.' : (/^https?:\/\/(localhost|127\.0\.0\.1)/.test(env.origin) ? 'You are on ' + esc(env.origin) + ', which Ollama accepts.' : 'You are on ' + esc(env.origin) + ', which Ollama may refuse.')}</span></li>
      <li>${mk(st.run)} <span><b>Start Ollama.</b> Open the Ollama app, or run <code>ollama serve</code>.</span></li>
      <li>${mk(st.models)} <span><b>Choose your model.</b> ${st.n ? esc(st.n + (st.n === 1 ? ' model' : ' models')) + ' found. Click one below, then press Save and test.' : (st.models === 'ok' ? 'Your model answered the test.' : 'Press the button, then click one of the models it finds.')}${st.picked ? ' Your typed model was not installed, so I selected ' + esc(st.picked) + '.' : ''}</span></li>
    </ol>
    <div class="row">${btn('checkSetup', `${ic('check')}${st.busy ? 'Checking…' : 'Check my setup'}`, st.busy ? 'disabled' : '', 'pri sm')}</div></div>`;
}
function viewSettings() {
  const c = Model.cfg, P = Model.PRESETS, pr = P[c.provider] || {};
  const art = pr.kind === 'artifact';
  return comfortHtml() + `<section class="page-head"><h1>Settings</h1><p class="lede">Choose the model the Mentor thinks with. This version can run on Claude when it is opened on claude.ai, on your own key, or on a free model on your own computer.</p></section>
  <section class="card form">
    <h3>${ic('gear')}Model</h3>
    <label class="field"><span>Provider</span><select data-act-change="setProvider">${!c.provider ? '<option value="">Choose one</option>' : ''}${Object.keys(P).map(k => `<option value="${k}" ${k === c.provider ? 'selected' : ''}>${esc(P[k].label)}</option>`).join('')}</select></label>
    ${c.provider && !art ? `<div class="grid2">
      <label class="field"><span>Address</span><input type="text" data-model="url" value="${esc(c.url)}" autocomplete="off"></label>
      <label class="field"><span>Model name</span><input type="text" data-model="model" value="${esc(c.model)}" autocomplete="off"></label></div>
      ${pr.nokey ? '<p class="small mute">No key needed for a model running on your own computer. Tip: Ollama keeps a small memory by default, so start it with <code>OLLAMA_CONTEXT_LENGTH=16384</code> for long chapters.</p>' : `<label class="field"><span>API key</span><input type="password" data-model="key" value="${esc(c.key)}" autocomplete="off" placeholder="Paste your key"><small>Stored only in this browser and sent only to the address above. Never saved to your account or any database.</small></label>
      <label class="field chk"><input type="checkbox" data-model="remember" ${c.remember ? 'checked' : ''}><span>Remember the key on this device</span></label>`}` : ''}
    ${art ? '<p class="small mute">Uses the Claude connection built into this page. Nothing to set up.</p>' : ''}
    ${pr.nokey ? setupGuide() : ''}
    <div class="row">${c.provider ? btn('saveModel', `${ic('check')}Save and test`, '', 'pri') : ''}${c.provider && !art ? btn('findModels', `${ic('shelf')}Find my models`, '', 'sm') : ''}${c.key ? btn('clearKey', 'Remove key', '', 'ghost') : ''}<span class="small mute" id="model-state">${Model.ready() ? 'Ready: ' + esc(Model.label()) : 'Not ready yet'}</span></div>
    ${UI.ctxNote ? `<p class="small ${/failed/.test(UI.ctxNote) ? 'warnline' : 'mute'}">${esc(UI.ctxNote)}</p>` : ''}
    ${UI.modelList && UI.modelList.length ? `<div class="tags" aria-label="Models found">${UI.modelList.map(m => `<button class="hash ${m === c.model ? 'on' : ''}" data-act="pickModel" data-m="${esc(m)}">${esc(m)}</button>`).join('')}</div>` : ''}
    ${UI.modelDiag ? `<div class="diag" role="alert"><h4>${esc(UI.modelDiag.title)}</h4><ol>${UI.modelDiag.steps.map(s => `<li>${esc(s).replace(/`([^`]+)`/g, '<code>$1</code>')}</li>`).join('')}</ol>${UI.modelDiag.models && UI.modelDiag.models.length ? `<div class="tags">${UI.modelDiag.models.slice(0, 12).map(m => `<button class="hash" data-act="pickModel" data-m="${esc(m)}">${esc(m)}</button>`).join('')}</div>` : ''}</div>` : ''}
  </section>
  <section class="card"><h3>${ic('shelf')}Where your data lives</h3><p class="small">Your subjects, notes and memory are saved in this browser${UI.store === 'account' ? ' and in your claude.ai account' : ''}. Your key never leaves this browser. Browsers run local models and some providers block direct requests from web pages; if a test fails with a network error, that is the likely cause.</p></section>`;
}


/* ---------- Shelf and Me: grouped destinations ---------- */
const tabsHtml = (list, cur) => `<div class="tabs" role="tablist">${list.map(t => `<button role="tab" aria-selected="${t[0] === cur}" class="${t[0] === cur ? 'on' : ''}" data-act="nav" data-to="${t[0]}">${t[1]}</button>`).join('')}</div>`;
function viewShelf() {
  const t = UI.shelfTab || 'library';
  return `<section class="page-head"><h1>Shelf</h1>${tabsHtml([['library', 'Books'], ['glossary', 'Glossary'], ['notes', 'Notes']], t)}</section><div class="sub">${({ library: viewLibrary, glossary: viewGlossary, notes: viewNotes }[t] || viewLibrary)()}</div>`;
}
function viewMe() {
  const t = UI.meTab || 'record';
  return `<section class="page-head"><h1>Me</h1>${tabsHtml([['record', 'Record'], ['memory', 'Memory'], ['settings', 'Settings']], t)}</section><div class="sub">${({ record: viewRecord, memory: viewMemory, settings: viewSettings, shelf: viewShelf, me: viewMe }[t] || viewRecord)()}</div>`;
}
const seg = (k, opts) => `<div class="seg" role="group">${opts.map(o => `<button class="${Prefs.get(k) === o[0] ? 'on' : ''}" aria-pressed="${Prefs.get(k) === o[0]}" data-act="pref" data-k="${k}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div>`;
function comfortHtml() {
  return `<section class="card form"><h3>Reading comfort</h3>
    <div class="field"><span>Text size</span>${seg('size', [['s', 'Small'], ['m', 'Medium'], ['l', 'Large'], ['xl', 'Largest']])}</div>
    <div class="field"><span>Line spacing</span>${seg('lh', [['normal', 'Normal'], ['loose', 'Roomy']])}</div>
    <div class="field"><span>Typeface</span>${seg('font', [['default', 'Alegreya'], ['hyper', 'Easy-read (Atkinson)']])}</div>
    <div class="field"><span>Light</span>${seg('theme', [['auto', 'Match my device'], ['light', 'Daylight'], ['dark', 'Lamplight']])}</div>
    <div class="field"><span>Contrast</span>${seg('contrast', [['normal', 'Normal'], ['high', 'High']])}</div>
    <p class="small mute">These settings stay on this device.</p></section>`;
}
