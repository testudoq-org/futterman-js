#!/usr/bin/env node
/**
 * Bump the bookmarklet version pins in bookmarklet/index.html to match package.json version.
 * This script is intended to run as an npm `version` lifecycle hook (triggered by standard-version).
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT = path.resolve(__dirname, '..');
const PACKAGE_JSON = path.join(ROOT, 'package.json');
const BOOKMARKLET_HTML = path.join(ROOT, 'bookmarklet', 'index.html');

function main() {
    // Read package.json version
    const pkg = JSON.parse(fs.readFileSync(PACKAGE_JSON, 'utf8'));
    const version = pkg.version;

    if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
        console.error('Invalid version in package.json:', version);
        process.exit(1);
    }

    // Read bookmarklet HTML
    let html = fs.readFileSync(BOOKMARKLET_HTML, 'utf8');

    // Regex to match futterman.js@X.Y.Z pins
    const pinRegex = /futterman\.js@\d+\.\d+\.\d+/g;
    const matches = html.match(pinRegex);

    if (!matches || matches.length === 0) {
        console.error('No version pins found in bookmarklet/index.html');
        process.exit(1);
    }

    // Check for multiple distinct pinned versions (should not happen)
    const distinctPins = [...new Set(matches)];
    if (distinctPins.length > 1) {
        console.error('Multiple distinct version pins found:', distinctPins);
        process.exit(1);
    }

    const currentPin = distinctPins[0];
    const currentVersion = currentPin.split('@')[1];

    if (currentVersion === version) {
        console.log(`Bookmarklet pins already at ${version}; no change needed.`);
        return;
    }

    // Replace all occurrences
    const newHtml = html.replace(pinRegex, `futterman.js@${version}`);

    // Verify the replacement worked
    const newMatches = newHtml.match(pinRegex);
    if (!newMatches || newMatches.some((m) => m !== `futterman.js@${version}`)) {
        console.error('Replacement verification failed');
        process.exit(1);
    }

    // Write the updated HTML
    fs.writeFileSync(BOOKMARKLET_HTML, newHtml, 'utf8');
    console.log(`Updated bookmarklet pins from ${currentVersion} to ${version}`);

    // Stage the change for the release commit
    try {
        execSync('git add bookmarklet/index.html', { cwd: ROOT, stdio: 'ignore' });
        console.log('Staged bookmarklet/index.html');
    } catch {
        // Non-git context or git add failed; warn but continue
        console.warn('Warning: could not stage bookmarklet/index.html (non-git context or git error)');
    }
}

Promise.resolve()
    .then(main)
    .catch((err) => {
        console.error('Error:', err.message);
        process.exit(1);
    });
