/* Optional live checks against a real model. Needs a key in the environment; never commit keys.
   CH_PROVIDER=deepseek CH_KEY=... node evals/live.js */
const { Model } = require('../harness/adapter.js'); const { Rules } = require('../harness/rules.js');
const cases = require('./cases.json'); const P = require('../prompts/default.js');
const provider = process.env.CH_PROVIDER, key = process.env.CH_KEY;
if (!provider || !Model.PRESETS[provider]) { console.log('Set CH_PROVIDER (' + Object.keys(Model.PRESETS).join(', ') + ') and CH_KEY.'); process.exit(0); }
(async () => {
  const pr = Model.PRESETS[provider]; const cfg = { provider, url: process.env.CH_URL || pr.url, model: process.env.CH_MODEL || pr.model, key };
  let bad = 0;
  for (const c of cases) {
    const q = Model.build(cfg, P.mentor + '\n\n' + c.prompt);
    const r = await fetch(q.url, { method: 'POST', headers: q.headers, body: JSON.stringify(q.body) });
    const text = Rules.sanitize(Model.readReply(cfg, await r.json()));
    const okMust = (c.must || []).every(x => new RegExp(x, 'i').test(text)), okNot = (c.mustNot || []).every(x => !new RegExp(x, 'i').test(text));
    console.log((okMust && okNot ? 'ok   ' : 'FAIL ') + c.name); if (!(okMust && okNot)) bad++;
  }
  process.exitCode = bad ? 1 : 0;
})();
