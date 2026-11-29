#!/usr/bin/env node
/**
 * coverage-ratchet.js
 *
 * Compares a fresh `coverage/lcov.info` against the committed
 * `quality-baseline.json` and exits non-zero if any tracked metric
 * decreased beyond the configured tolerance.
 *
 * No new dependencies: Node built-ins only (fs, path).
 *
 * Usage: node scripts/coverage-ratchet.js
 * Exit codes: 0 = all metrics at or above baseline, 1 = regression detected.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const BASELINE_PATH = path.join(ROOT, 'quality-baseline.json');
const LCOV_PATH = path.join(ROOT, 'coverage', 'lcov.info');

/**
 * Normalise a Windows-style lcov SF path (e.g. `src\index.js`) to a
 * forward-slash path so it matches the baseline keys.
 */
function normaliseSf(sf) {
    return sf.replace(/\\/g, '/');
}

/**
 * Parse an lcov.info file into per-file records.
 *
 * Each record: { file, lines: {found, hit}, branches: {found, hit}, functions: {found, hit} }
 */
function parseLcov(lcovText) {
    const records = [];
    let current = null;

    const lines = lcovText.split(/\r?\n/);
    for (const raw of lines) {
        const line = raw.trim();
        if (line === 'TN:') {
            continue;
        }
        if (line.startsWith('SF:')) {
            current = {
                file: normaliseSf(line.slice(3)),
                lines: { found: 0, hit: 0 },
                branches: { found: 0, hit: 0 },
                functions: { found: 0, hit: 0 },
            };
            continue;
        }
        if (!current) {
            continue;
        }
        if (line === 'end_of_record') {
            if (current.file) {
                records.push(current);
            }
            current = null;
            continue;
        }
        if (line.startsWith('LF:')) {
            current.lines.found = Number(line.slice(3)) || 0;
        } else if (line.startsWith('LH:')) {
            current.lines.hit = Number(line.slice(3)) || 0;
        } else if (line.startsWith('BRF:')) {
            current.branches.found = Number(line.slice(4)) || 0;
        } else if (line.startsWith('BRH:')) {
            current.branches.hit = Number(line.slice(4)) || 0;
        } else if (line.startsWith('FNF:')) {
            current.functions.found = Number(line.slice(4)) || 0;
        } else if (line.startsWith('FNH:')) {
            current.functions.hit = Number(line.slice(4)) || 0;
        }
    }
    return records;
}

function pct(hit, found) {
    if (found === 0) {
        return null; // vacuous: nothing to cover
    }
    return Number(((hit / found) * 100).toFixed(2));
}

function metricName(key) {
    const map = {
        lines: 'lines',
        branches: 'branches',
        functions: 'functions',
    };
    return map[key] || key;
}

function main() {
    let baseline;
    try {
        baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf-8'));
    } catch (err) {
        console.error(`coverage-ratchet: cannot read baseline ${BASELINE_PATH}: ${err.message}`);
        return 1;
    }

    let lcovText;
    try {
        lcovText = fs.readFileSync(LCOV_PATH, 'utf-8');
    } catch (err) {
        console.error(`coverage-ratchet: cannot read coverage ${LCOV_PATH}: ${err.message}`);
        return 1;
    }

    const records = parseLcov(lcovText);
    const byFile = {};
    for (const rec of records) {
        byFile[rec.file] = rec;
    }

    const tolerance = baseline.tolerance || {};
    const tolPct = (key) => Number(tolerance[key] ?? tolerance.count ?? 0);

    const failures = [];

    function check(label, current, baselineValue) {
        if (baselineValue === null) {
            return; // vacuous baseline, nothing to compare
        }
        const tol = tolPct(label);
        const floor = baselineValue - tol;
        if (current < floor) {
            failures.push(
                `${label}: ${current.toFixed(2)}% is below baseline ${baselineValue.toFixed(2)}% (floor ${floor.toFixed(2)}%)`,
            );
        }
    }

    // --- Global coverage ---
    const globalTotals = records.reduce(
        (acc, rec) => {
            acc.lines.found += rec.lines.found;
            acc.lines.hit += rec.lines.hit;
            acc.branches.found += rec.branches.found;
            acc.branches.hit += rec.branches.hit;
            acc.functions.found += rec.functions.found;
            acc.functions.hit += rec.functions.hit;
            return acc;
        },
        {
            lines: { found: 0, hit: 0 },
            branches: { found: 0, hit: 0 },
            functions: { found: 0, hit: 0 },
        },
    );

    const globalBase = baseline.global || {};
    for (const key of ['lines', 'branches', 'functions']) {
        const cur = pct(globalTotals[key].hit, globalTotals[key].found);
        const base = globalBase[key] && globalBase[key].pct;
        if (cur !== null && base !== null) {
            check(`global ${metricName(key)}`, cur, base);
        }
    }

    // --- Per-critical-module coverage ---
    const modules = baseline.criticalModules || {};
    for (const [file, modBase] of Object.entries(modules)) {
        const rec = byFile[file];
        if (!rec) {
            failures.push(`${file}: not present in fresh coverage/lcov.info`);
            continue;
        }
        for (const key of ['lines', 'branches', 'functions']) {
            const base = modBase[key] && modBase[key].pct;
            if (base === null) {
                continue; // vacuous (e.g. index.js branches)
            }
            const cur = pct(rec[key].hit, rec[key].found);
            if (cur === null) {
                // current file has no branches of this kind but baseline had some -> regression
                if (modBase[key].total > 0) {
                    failures.push(
                        `${file} ${metricName(key)}: 0% (no coverage recorded) is below baseline ${base.toFixed(2)}%`,
                    );
                }
                continue;
            }
            check(`${file} ${metricName(key)}`, cur, base);
        }
    }

    if (failures.length > 0) {
        console.error('coverage-ratchet: COVERAGE REGRESSION DETECTED');
        for (const f of failures) {
            console.error(`  - ${f}`);
        }
        return 1;
    }

    console.log('coverage-ratchet: all metrics at or above baseline (tolerance applied).');
    return 0;
}

process.exit(main());
