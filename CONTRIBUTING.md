# Contributing

1. Fork, branch, change.
2. `node evals/run.js` must pass.
3. Prompt changes: keep the JSON shapes (the app parses them) and every `{placeholder}` the original had. `evals/run.js` checks the pack loads.
4. Writing rules apply to anything a learner reads: British English, short forms spelled out on first use, numbers one to nine in words.
5. No keys, no personal data, no private prompt sets in pull requests.

## Build output

`dist/` is committed so the launcher works straight from a download. After changing `app/`, `harness/` or `prompts/`, run `node build.js --open` and commit the new `dist/` with your change.
