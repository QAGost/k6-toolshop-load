// One user, one pass: proves the journey and the checks work before any load.
import { browseJourney } from '../lib/journey.js';
import { THRESHOLDS } from '../lib/config.js';

export const options = { vus: 1, iterations: 1, thresholds: THRESHOLDS };

export default function () {
    browseJourney();
}
