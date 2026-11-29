import { API_URL, CRITERIA } from './config.js';

// The value a threshold judges, e.g. 'p(95)<1500' -> 'p(95)', 'rate<0.01' -> 'rate'.
const statOf = (threshold) => threshold.split(/[<>=]/)[0].trim();

function observed(criterion, metric) {
    const stat = statOf(criterion.threshold);
    const value = metric && metric.values ? metric.values[stat] : undefined;
    if (value === undefined) return null;
    return stat === 'rate' ? `${(value * 100).toFixed(2)} %` : `${Math.round(value)} ms`;
}

function outcome(criterion, metric) {
    const result = metric && metric.thresholds ? metric.thresholds[criterion.threshold] : undefined;
    if (result === undefined) return 'not run'; // the metric never got a sample in this run
    return result.ok ? 'passed' : 'failed';
}

function text(report, data) {
    const count = (name) => (data.metrics[name] ? data.metrics[name].values.count : 0);
    const lines = [
        '',
        `  ${report.source}  ->  ${report.target}`,
        `  ${count('iterations')} journeys, ${count('http_reqs')} requests`,
        '',
        '  criterion     outcome   observed      threshold',
    ];
    for (const r of report.results) {
        lines.push(`  ${r.criterion.padEnd(13)} ${r.outcome.padEnd(9)} ${String(r.observed ?? '-').padEnd(13)} ${r.check}`);
    }
    return lines.join('\n') + '\n\n';
}

// handleSummary for a script: prints one line per criterion and writes <name>.criteria.json,
// the evidence file the traceability matrix in api-e2e-python reads.
// (k6 still exits non-zero when a threshold fails; this only changes what is reported.)
export function criteriaSummary(name) {
    return function handleSummary(data) {
        const report = {
            tool: 'k6',
            source: `k6-toolshop-load/scripts/${name}.js`,
            target: API_URL,
            finished_at: new Date().toISOString(),
            results: CRITERIA.map((c) => ({
                criterion: c.id,
                check: `${c.metric} ${c.threshold}`,
                outcome: outcome(c, data.metrics[c.metric]),
                observed: observed(c, data.metrics[c.metric]),
            })),
        };
        return { stdout: text(report, data), [`${name}.criteria.json`]: JSON.stringify(report, null, 2) };
    };
}
