// Single source for the target and the thresholds. Override the target with
//   k6 run -e API_URL=https://... scripts/smoke.js
export const API_URL = __ENV.API_URL || 'https://api.practicesoftwaretesting.com';

// A product name the shop sells and that the search must find (whole word).
export const SEARCH_TERM = __ENV.SEARCH_TERM || 'pliers';

export const JSON_HEADERS = { headers: { Accept: 'application/json', 'Content-Type': 'application/json' } };

// The performance criteria every script is held to. Each threshold carries the id of the
// acceptance criterion it verifies: the criterion texts live with the other requirements in
// api-e2e-python (specs/acceptance_criteria.yaml, requirement PERF-01); the numbers live here.
// Every run writes the outcome per criterion to <script>.criteria.json (lib/summary.js).
export const CRITERIA = [
    { id: 'PERF-01.AC1', metric: 'http_req_duration{name:list}', threshold: 'p(95)<1500' },
    { id: 'PERF-01.AC2', metric: 'http_req_duration{name:detail}', threshold: 'p(95)<1500' },
    { id: 'PERF-01.AC3', metric: 'http_req_duration{name:search}', threshold: 'p(95)<2000' },
    { id: 'PERF-01.AC4', metric: 'http_req_failed', threshold: 'rate<0.01' },
    { id: 'PERF-01.AC5', metric: 'checks', threshold: 'rate>0.99' },
];

// k6's thresholds option, built from the criteria: { metric: [threshold, ...] }.
export const THRESHOLDS = CRITERIA.reduce((all, c) => {
    (all[c.metric] = all[c.metric] || []).push(c.threshold);
    return all;
}, {});
