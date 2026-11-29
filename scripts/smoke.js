// One user, one pass: proves the journey and the checks work before any load.
import { browseJourney } from '../lib/journey.js';
import { THRESHOLDS } from '../lib/config.js';
import { criteriaSummary } from '../lib/summary.js';

export const options = { vus: 1, iterations: 1, thresholds: THRESHOLDS };
export const handleSummary = criteriaSummary('smoke');

export default function () {
    browseJourney();
}
