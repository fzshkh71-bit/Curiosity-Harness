'use strict';
/* Curiosity Harness: what the Mentor is asked, and how its answers are stored. */

const LEVELS = ['New to it', 'Some background', 'Working knowledge'];
const DEPTH = ['Plain language', 'Some maths or formal method', 'Full technical depth'];
const CONF = ['High', 'Medium', 'Low'];
const MODE_NAME = { topic: 'Subject', syllabus: 'Syllabus', briefing: 'Briefing' };

function ctx(j) {
  return F('ctx', { title: j.title, field: j.field || 'not stated', goal: j.goal || 'not stated', level: j.level || 'not stated', depth: j.depth || 'not stated', region: j.region || 'not stated', baseline: clip(j.baseline, 700) || 'nothing yet', syl: j.mode === 'syllabus' ? F('ctxSyl', { s: clip(j.syllabus, 3000) }) : '' });
}
function readSoFar(j) {
  const done = [];
  (j.spine || []).forEach(b => (b.chapters || []).forEach(c => { if (c.done) done.push(`${c.label} of ${b.title}`); }));
  return done.length ? F('readSome', { list: done.slice(-12).join('; ') }) : F('readNone');
}

function createSubject(mode, f) {
  const j = {
    id: uid(), mode, created: Date.now(), u: Date.now(),
    title: clip(f.title, 120), field: clip(f.field, 60), goal: clip(f.goal, 300), level: f.level, depth: f.depth, region: clip(f.region, 80),
    syllabus: clip(f.syllabus, 6000), baseline: '', map: null, spine: [], support: [], brief: null,
    sessions: [], recalls: [], disputes: [], args: [], links: [], notes: [], glossary: [], thesis: null, open: ''
  };
  J.unshift(j); S.activeId = j.id; touch(j);
  return j;
}

/* ---------- normalise Mentor output ---------- */
function mkBook(o) {
  const chapters = (Array.isArray(o.chapters) ? o.chapters : []).slice(0, 10).filter(c => c && c.label).map(c => ({ id: uid(), label: clip(c.label, 120), why: clip(c.why, 260), done: false }));
  return {
    id: uid(), role: pick(o.role, ROLES, 'textbook'), title: clip(o.title, 160), author: clip(o.author, 120), year: clip(o.year, 12),
    why: clip(o.why, 360), confidence: pick(o.confidence, CONF, 'Medium'), edition: clip(o.edition, 260), start: clip(o.start, 260),
    chapters, status: 'suggested', t: Date.now()
  };
}
function mkSupport(o) {
  return { id: uid(), kind: pick(o.kind, ['paper', 'lecture', 'article', 'report'], 'lecture'), title: clip(o.title, 160), by: clip(o.by, 140), why: clip(o.why, 260), search: clip(o.search || o.title, 160), confidence: pick(o.confidence, CONF, 'Medium'), forCh: clip(o.for_chapter, 120) };
}
/* Search links the learner can open. These are search pages, never guessed addresses. */
function findLinks(b) {
  const s = q(b.title + ' ' + b.author);
  return [
    ['Library near you', 'https://search.worldcat.org/search?q=' + s],
    ['Borrow or preview', 'https://openlibrary.org/search?q=' + s],
    ['Editions and previews', 'https://www.google.com/search?tbm=bks&q=' + s],
    ['Used and low-price copies', 'https://www.bookfinder.com/search/?keywords=' + s]
  ];
}
const supportLink = x => x.kind === 'lecture' ? 'https://www.youtube.com/results?search_query=' + q(x.search) : x.kind === 'paper' ? 'https://scholar.google.com/scholar?q=' + q(x.search) : 'https://www.google.com/search?q=' + q(x.search);

const TASKS = {
  map: j => F('map', { ctx: ctx(j), syl: j.mode === 'syllabus' ? F('mapSyl') : '', units: j.mode === 'syllabus' ? F('mapUnits') : '' }),
  spine: j => F('spine', { ctx: ctx(j), mapped: j.map ? F('spineMapped', { list: (j.map.concepts || []).map(c => c.name).join(', ') }) : '', bookFields: F('bookFields') }),
  briefing: j => F('briefing', { ctx: ctx(j), bookFields: F('bookFields') }),
  chapterBrief: (j, b, c) => F('chapterBrief', { ctx: ctx(j), read: readSoFar(j), ch: c.label, book: b.title, author: b.author }),
  recall: (j, b, c, text, passage) => F('recall', { ctx: ctx(j), ch: c.label, book: b.title, author: b.author, text: clip(text, 4000), source: passage ? F('recallPage', { p: clip(passage, 6000) }) : F('recallMem') }),
  dispute: (j, r, it, claim) => F('dispute', { ctx: ctx(j), book: r.bookTitle, ch: r.chLabel, label: it.label, ref: it.reference, verdict: it.verdict, claim: clip(claim, 2000) }),
  argueOpen: (j, b, c, stance) => { const k = (j.spine || []).find(x => x.role === 'contrarian'); return F('argueOpen', { ctx: ctx(j), ch: c.label, book: b.title, stance: clip(stance, 2500), contra: k ? F('argueContra', { t: k.title }) : '' }); },
  argueJudge: (j, a, reply) => F('argueJudge', { ctx: ctx(j), stance: clip(a.stance, 1500), school: a.school, counter: a.counter, question: a.question, reply: clip(reply, 2500) }),
  connect: (j, c, field, link) => F('connect', { ctx: ctx(j), ch: c.label, field2: field, link: clip(link, 2000) }),
  hint: (j, where, level, own) => F('hint', { ctx: ctx(j), where, own: clip(own, 1500) || 'nothing', level: F(['hint0', 'hint1', 'hint2', 'hint3'][level]) }),
  define: (j, term) => F('define', { ctx: ctx(j), term: clip(term, 80) }),
  thesis: (j, model) => F('thesis', { ctx: ctx(j), read: readSoFar(j), model: clip(model, 5000) }),
  audit: (j, format, clean, n) => F('audit', { ctx: ctx(j), read: readSoFar(j), format, plant: clean ? F('auditClean') : F('auditFlaws', { n }) }),
  auditReview: (j, a, flags) => F('auditReview', { ctx: ctx(j), title: a.title, lines: a.lines.map((l, i) => (i + 1) + '. ' + l).join(' | '), flaws: a.flaws.length ? a.flaws.map(f => 'line ' + f.line + ' (' + f.type + '): ' + f.why).join(' | ') : F('auditNoFlaws'), flags: flags.length ? flags.map(f => 'line ' + f.line + ' as ' + f.type + ': ' + f.why).join(' | ') : F('auditNoFlags') })
};

/* ---------- apply Mentor output ---------- */
function applyMap(j, o) {
  j.map = {
    concepts: (o.concepts || []).slice(0, 5).map(c => ({ name: clip(c.name, 100), why: clip(c.why, 260) })),
    prereqs: (o.prereqs || []).slice(0, 4).map(p => ({ name: clip(p.name, 100), link: clip(p.link, 260), quick: clip(p.quick, 260) })),
    debates: (o.debates || []).slice(0, 3).map(d => ({ name: clip(d.name, 100), sides: clip(d.sides, 300) })),
    sequence: arr(o.sequence, 6, 200),
    units: (o.units || []).slice(0, 6).map(u => ({ name: clip(u.name, 100), covers: clip(u.covers, 260) }))
  };
  addTerms(j, o.terms, 'mentor', 'Territory map');
}
function applySpine(j, o) {
  const books = (o.books || []).filter(b => b && b.title && b.author).slice(0, 4).map(mkBook).filter(b => b.chapters.length);
  const seen = {}; j.spine = books.filter(b => { if (seen[b.role]) return false; seen[b.role] = 1; return true; });
  j.spine.sort((a, b) => ROLES.indexOf(a.role) - ROLES.indexOf(b.role));
  j.support = (o.support || []).filter(x => x && x.title).slice(0, 4).map(mkSupport);
}
function applyBriefing(j, o) {
  j.brief = { core: (o.core || []).slice(0, 6).map(c => ({ idea: clip(c.idea, 120), explain: clip(c.explain, 500), confidence: pick(c.confidence, CONF, 'Medium') })), caveat: clip(o.caveat, 300), t: Date.now() };
  j.spine = (o.books || []).filter(b => b && b.title && b.author).slice(0, 3).map(mkBook).filter(b => b.chapters.length);
  addTerms(j, o.terms, 'mentor', 'Briefing');
}
