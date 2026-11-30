# Security

- Report vulnerabilities privately through GitHub Security Advisories on this repository. Please do not open a public issue.
- Never commit API keys. If one is committed by mistake, revoke it at the provider first, then remove it from history.
- The app calls model providers directly from the browser using the learner's own key. Do not deploy it with a shared key embedded; use a server-side proxy with login and spend limits instead.
- Text from the learner is wrapped in triple quotes and treated as data. Model output has links stripped. Report any bypass.
