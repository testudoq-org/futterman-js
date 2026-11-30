#!/usr/bin/env node
/**
 * Verify that all bookmarklet version pins in bookmarklet/index.html match package.json version.
 * Exits with code 0 on match, non-zero on mismatch.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT = path.resolve(__dirname, '..');
const PACKAGE_JSON = path.join(ROOT, 'package.json');
const BOOKMARKLET_HTML = path.join(ROOT, 'bookmarklet', 'index.html');

function main() {
    // Read package.json version
    const pkg = JSON.parse(fs.readFileSync(PACKAGE_JSON, 'utf8'));
    const expectedVersion = pkg.version;

    if (!expectedVersion || !/^\d+\.\d+\.\d+$/.test(expectedVersion)) {
        console.error('Invalid version in package.json:', expectedVersion);
        process.exit(1);
    }

    // Read bookmarklet HTML
    const html = fs.readFileSync(BOOKMARKLET_HTML, 'utf8');

    // Regex to match futterman.js@X.Y.Z pins
    const pinRegex = /futterman\.js@\d+\.\d+\.\d+/g;
    const matches = html.match(pinRegex);

    if (!matches || matches.length === 0) {
        console.error('No version pins found in bookmarklet/index.html');
        process.exit(1);
    }

    // Check for multiple distinct pinned versions
    const distinctPins = [...new Set(matches)];
    if (distinctPins.length > 1) {
        console.error('FAIL: Multiple distinct version pins found:', distinctPins.join(', '));
        process.exit(1);
    }

    const currentPin = distinctPins[0];
    const currentVersion = currentPin.split('@')[1];

    if (currentVersion !== expectedVersion) {
        console.error(
            `FAIL: Bookmarklet pin (${currentVersion}) does not match package.json version (${expectedVersion})`,
        );
        process.exit(1);
    }

    console.log(`OK: All ${matches.length} bookmarklet pin(s) match package.json version ${expectedVersion}`);
    process.exit(0);
}

Promise.resolve()
    .then(main)
    .catch((err) => {
        console.error('Error:', err.message);
        process.exit(1);
    });
