# Security Policy

## Scope

This is a **portfolio and demo project**: small k6 performance tests for the public Toolshop demo
API (practicesoftwaretesting.com), and the CI around them. The journey is read-only and logs in to
nothing, so no credentials are needed or stored.

Reports are welcome, especially about:

- a committed credential or token, in the files or the git history;
- a workflow that runs untrusted input or code with write permissions;
- a compromised or outdated pinned action or k6 version;
- a script that could put more load on the demo site than this README promises.

The demo site belongs to its owners (Testsmith). A vulnerability in it is reported to them, not
here.

## Supported versions

Only the `main` branch is maintained.

## Reporting a vulnerability

Please **do not open a public issue with details**. Use GitHub's private reporting instead:
**Security** tab, then **Report a vulnerability**. You can expect an initial reply within 7 days.

## What is in place

| Control | Where |
|---------|-------|
| No credentials anywhere: the journey is anonymous and read-only | `lib/journey.js` |
| Leaked-credential scan of new commits, and of the whole history weekly (TruffleHog) | `.github/workflows/ci.yml` |
| Every script validated offline on every push and pull request (`k6 inspect`) | `.github/workflows/ci.yml` |
| Load stays deliberately tiny; CI runs only the 1-user smoke test, never the load test | `scripts/`, `.github/workflows/smoke.yml` |
| GitHub Actions pinned to full commit SHAs, and the k6 binary to an exact version; read-only tokens, no persisted checkout credentials | `.github/workflows/` |
| Automated update PRs for actions, with a 7-day cooldown | `.github/dependabot.yml` |
| Secret scanning with push protection | GitHub settings |
| Commits are signed (SSH signing key) and show as Verified on GitHub | git history |
| `main` is protected: changes only via pull request with passing CI, signed commits; no force pushes or deletion | GitHub ruleset |
| Static security analysis of the scripts and workflows (CodeQL) | GitHub code scanning |
