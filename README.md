# k6 load tests: Toolshop demo API

Small, readable [k6](https://k6.io) performance tests for the public API of the
[Practice Software Testing](https://practicesoftwaretesting.com) demo shop. They are the performance
layer of my QA portfolio, next to the functional, API and E2E suites in
[playwright-qa-portfolio](https://github.com/QAGost/playwright-qa-portfolio).

By Goran Ost, QA engineer with 20 years in the field.

## What it tests

One read-only shopper journey, so the tests create no data on the shared site:

1. list the catalogue (`GET /products?page=1`)
2. open a product (`GET /products/{id}`, the id comes from step 1)
3. search by name (`QUERY /products/search`, the term is in the request body)

Each step is a k6 `check` on status and content, not only on speed: a fast wrong answer fails.

| Script                   | Load                                     | Purpose                                      |
| ------------------------ | ---------------------------------------- | -------------------------------------------- |
| `scripts/smoke.js`       | 1 user, 1 pass                           | Prove the journey and its checks work        |
| `scripts/browse-load.js` | up to 3 users for 30 s, with think time  | Hold the journey to the thresholds below     |

## Thresholds are acceptance criteria

Each threshold verifies one acceptance criterion of requirement `PERF-01`. The criterion texts live with the functional requirements in [api-e2e-python](https://github.com/QAGost/api-e2e-python/blob/main/specs/acceptance_criteria.yaml). The numbers live in [`lib/config.js`](lib/config.js), the one place every script reads them from.

| Criterion   | Measure                         | Limit         |
| ----------- | ------------------------------- | ------------- |
| PERF-01.AC1 | p95 of list requests            | under 1500 ms |
| PERF-01.AC2 | p95 of detail requests          | under 1500 ms |
| PERF-01.AC3 | p95 of search requests          | under 2000 ms |
| PERF-01.AC4 | Failed requests                 | under 1 %     |
| PERF-01.AC5 | Checks passing                  | over 99 %     |

Every run prints one line per criterion and writes `<script>.criteria.json`:

```text
  criterion     outcome   observed      threshold
  PERF-01.AC1   passed    237 ms        http_req_duration{name:list} p(95)<1500
  PERF-01.AC5   failed    85.71 %       checks rate>0.99
```

CI uploads the smoke run's file as the `perf-criteria` artifact. The acceptance workflow of api-e2e-python downloads it, so the performance criteria appear in the same traceability matrix as the functional ones. k6 still exits non-zero when a threshold fails.

## Result (2026-11-23, from a home connection)

| Run                   | Journeys | Checks         | p95 list | p95 detail | p95 search |
| --------------------- | -------- | -------------- | -------- | ---------- | ---------- |
| Smoke                 | 1        | 7 of 7         | 231 ms   | 146 ms     | 194 ms     |
| Browse load (3 users) | 59       | 413 of 413     | 215 ms   | 191 ms     | 197 ms     |

The checks can fail: `-e SEARCH_TERM=zzzznomatch` makes the "search finds products" check fail and
the run exit non-zero.

## Run it

```bash
k6 run scripts/smoke.js
k6 run scripts/browse-load.js
k6 run -e API_URL=https://other-host scripts/smoke.js   # another target
```

Install k6 from <https://grafana.com/docs/k6/latest/set-up/install-k6/> (Windows: `winget install GrafanaLabs.k6`).

## A note on being polite

The target is a free demo site run by volunteers. The load here is deliberately tiny and read-only. It
is a demonstration of method (journey, checks, thresholds, think time), not a stress test. Do not point
heavier load at it.

## Not done yet

- A write journey (register, add to cart, check out) against a private copy of the app, where creating
  data is harmless.
- Comparing the CI smoke summary against a stored baseline (CI itself is in place, see below).
- Stress, spike and soak profiles, which only make sense against a copy I run myself.

## CI and security

- [`ci.yml`](.github/workflows/ci.yml) is the required check for merging, and it sends no requests. It:
  - validates every script offline with `k6 inspect`;
  - scans for leaked credentials with TruffleHog, on new commits and on the whole history weekly.
- [`smoke.yml`](.github/workflows/smoke.yml) runs the 1-user smoke test against the live site on weekday mornings and on every change. It is not a required check, because the demo site's downtime should not block merges.
- The load test is never run in CI.
- Actions are pinned to commit SHAs and k6 to an exact version, and tokens are read-only. [SECURITY.md](SECURITY.md) lists every control and how to report a problem.

## Licence

MIT, see [LICENSE](LICENSE). The shop is by Testsmith and has its own licence; none of its code is here.
