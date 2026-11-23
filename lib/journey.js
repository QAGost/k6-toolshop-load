import http from 'k6/http';
import { check, group } from 'k6';
import { API_URL, JSON_HEADERS, SEARCH_TERM } from './config.js';

const tagged = (name) => ({ ...JSON_HEADERS, tags: { name } });

// What a shopper does without logging in: list the catalogue, open a product,
// search by name. Read-only: it creates no data on the shared demo site.
export function browseJourney() {
    let productId;

    group('list products', () => {
        const res = http.get(`${API_URL}/products?page=1`, tagged('list'));
        check(res, {
            'list is 200': (r) => r.status === 200,
            'list has products': (r) => r.json('data').length > 0,
        });
        productId = res.json('data.0.id');
    });

    group('product detail', () => {
        const res = http.get(`${API_URL}/products/${productId}`, tagged('detail'));
        check(res, {
            'detail is 200': (r) => r.status === 200,
            'detail has the requested id': (r) => r.json('id') === productId,
            'detail has a positive price': (r) => r.json('price') > 0,
        });
    });

    group('search', () => {
        // The search is a QUERY request with the term in the body.
        const res = http.request('QUERY', `${API_URL}/products/search`, JSON.stringify({ q: SEARCH_TERM }), tagged('search'));
        check(res, {
            'search is 200': (r) => r.status === 200,
            'search finds products': (r) => r.json('data').length > 0,
        });
    });
}
