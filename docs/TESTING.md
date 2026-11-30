# Real-model test run

**Status: template, not yet filled in.** The automated tests use stand-in servers. This page is for a manual run of the whole product against a real model on a real computer. Fill it in, add your screenshots to `docs/screenshots/real-run/`, and list them under Screenshots.

## Setup

| | |
|---|---|
| Date | YYYY-MM-DD |
| App version | v3.0.0 |
| Started with | `start.command` (Mac) or `start.bat` (Windows), at http://localhost:8080 |
| Model | e.g. llama3.1:latest (from `ollama list`) |
| Ollama version | from `ollama --version` |
| Computer | e.g. MacBook Air, Apple M2, 16 GB |
| Memory window | default, or `OLLAMA_CONTEXT_LENGTH=16384` |
| Subject used | e.g. How interest rates shape asset prices |

## Result per step

Mark each step Pass, Partly or Fail, and add one honest line about the quality of the answer, not only whether it ran.

| Step | Result | What I saw |
|---|---|---|
| Check my setup (three Done, models listed) | | |
| Map the territory | | |
| Reading spine (are the books real?) | | |
| Chapter brief | | |
| Recall feedback | | |
| Dispute | | |
| Argue | | |
| Connect | | |
| Audit (were the planted flaws sensible?) | | |
| Thesis stress-test | | |
| Glossary definition | | |

## Screenshots

Add one line per screenshot, for example:

```
![Settings after Check my setup](screenshots/real-run/01-settings.webp)
```

## Problems found

List every failure, wrong book, slow answer or odd result, even small ones. For each: what happened, and what you did about it.

-

## Verdict

Two or three sentences: is this model good enough for the Mentor's tasks, and which task was weakest?
