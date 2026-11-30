# Prompts

`prompts/default.js` is the open set. It runs the whole app and is meant to be forked and improved.

To use a stronger private set, create `prompts/private/prompts.js` with the same keys and placeholders. `node build.js` then seals it into the bundle (XOR-encoded, split key, shuffled order). This is obfuscation, not encryption: anyone who runs the page can recover the text. Keep a private set only in a hosted build where it never reaches the browser (see ROADMAP).

`prompts/private/` is in `.gitignore`.
