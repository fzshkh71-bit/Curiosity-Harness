# Roadmap

Done in v2: model adapter (Anthropic, OpenAI-compatible, Ollama, claude.ai), Markdown memory files with a digest the Mentor reads, link-stripping rule, open default prompts, offline evals.

Next:
1. Wire the remaining rules into the screens: hint ladder (5), attempt-before-help (3), session-before-assessment (2).
2. Tool layer: named tools (find_books, queue_review, grade_recall, generate_audit) with validated arguments, and a loop that lets the Mentor call them.
3. Memory as the source of truth: write learner files directly, with a "forget this" control per line.
4. Server proxy: holds the provider key, requires login, caps spend per user; private prompts live here.
5. Live eval suite with graded cases for recall, argument and audit quality, run on every prompt or model change.
6. Live web and YouTube search through the proxy (the browser cannot do this safely).
