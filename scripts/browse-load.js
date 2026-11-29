// A gentle load: 3 virtual users for 30 seconds, with think time. The target is
// a public demo site run by volunteers, so the load stays deliberately small.
import { sleep } from 'k6';
import { browseJourney } from '../lib/journey.js';
import { THRESHOLDS } from '../lib/config.js';
import { criteriaSummary } from '../lib/summary.js';

export const options = {
    stages: [
        { duration: '10s', target: 3 },
        { duration: '30s', target: 3 },
        { duration: '5s', target: 0 },
    ],
    thresholds: THRESHOLDS,
};

export const handleSummary = criteriaSummary('browse-load');

export default function () {
    browseJourney();
    sleep(1 + Math.random()); // think time between journeys
}
