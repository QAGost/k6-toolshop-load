// Single source for the target and the thresholds. Override the target with
//   k6 run -e API_URL=https://... scripts/smoke.js
export const API_URL = __ENV.API_URL || 'https://api.practicesoftwaretesting.com';

// A product name the shop sells and that the search must find (whole word).
export const SEARCH_TERM = __ENV.SEARCH_TERM || 'pliers';

export const JSON_HEADERS = { headers: { Accept: 'application/json', 'Content-Type': 'application/json' } };

// Service levels the browse journey is held to (p95 in milliseconds).
export const THRESHOLDS = {
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
    'http_req_duration{name:list}': ['p(95)<1500'],
    'http_req_duration{name:detail}': ['p(95)<1500'],
    'http_req_duration{name:search}': ['p(95)<2000'],
};
