'use strict';
/* Rules enforced in code. A prompt can be argued with; these cannot.
   Wired in today: sanitize (rule 6). Written and tested but not yet wired into the screens: nextHint (5), hasAttempt (3), mayAssess (2). See docs/ROADMAP.md. */
const Rules = (() => {
  const LIST = [
    'Books come first. Papers, lectures and articles support a hard chapter; they never replace the book.',
    'The Mentor never summarises a chapter you have not read.',
    'You write first. The Mentor responds after, and says plainly when you are wrong.',
    'When the Mentor and the page disagree, the page wins. A dispute that holds earns merits.',
    'Help comes in a ladder: a question, a hint, a pointer to the page, then an explanation that costs merits.',
    'The Mentor cannot browse or open books. It works from memory, tags its confidence, and links only to search pages.',
    'Merits come from evidence: recall, argument, audits, finished books. Time alone earns nothing.'
  ];
  /* Rule 6, in code: the Mentor may never output a link. Links to books are built by the app from search pages. */
  const URL_RE = /\b(?:https?:\/\/|www\.)[^\s)"'\]]+/gi;
  const sanitize = t => String(t == null ? '' : t).replace(URL_RE, '[link removed]');
  /* Rule 5, in code: hints go up the ladder one level at a time and never skip a level. */
  const nextHint = (done, want) => Math.min(Math.max(0, done || 0), Math.max(0, want == null ? done || 0 : want));
  /* Rule 3, in code: nothing is graded or explained until the learner has written something. */
  const hasAttempt = text => String(text || '').trim().split(/\s+/).filter(Boolean).length >= 3;
  /* Rule 2, in code: a chapter can only be recalled or argued after a reading session is logged for it. */
  const mayAssess = (j, chId) => !!(j && (j.sessions || []).some(s => s.ch === chId));
  return { LIST, sanitize, nextHint, hasAttempt, mayAssess };
})();
if (typeof module !== 'undefined') module.exports = { Rules };
