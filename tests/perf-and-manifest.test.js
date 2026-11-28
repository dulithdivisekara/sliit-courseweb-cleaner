const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const byteSize = (rel) => fs.statSync(path.join(ROOT, rel)).size;

test('MV3 manifests enforce v7.5.1, HTTPS-only scoping, and course-only shared-core.js', () => {
    const pkg = JSON.parse(readText('package.json'));
    for (const rel of ['extension/manifest.json', 'extension/manifest.firefox.json']) {
        const manifest = JSON.parse(readText(rel));
        assert.equal(manifest.manifest_version, 3);
        assert.equal(manifest.version, pkg.version);
        assert.deepEqual(manifest.permissions, ['storage', 'alarms']);
        assert.ok(Array.isArray(manifest.host_permissions) && manifest.host_permissions.every(p => p.startsWith('https://')));

        const coreEntry = manifest.content_scripts.find(cs => cs.js && cs.js.includes('shared-core.js'));
        assert.ok(coreEntry, `${rel} must register shared-core.js`);
        assert.deepEqual(coreEntry.matches, [
            'https://courseweb.sliit.lk/course/view.php*',
            'https://courseweb.sliit.lk/course/section.php*'
        ]);
        assert.equal(coreEntry.run_at, 'document_end');

        const startEntry = manifest.content_scripts.find(cs => cs.run_at === 'document_start');
        assert.ok(startEntry, `${rel} must have a lightweight document_start preloader`);
        assert.deepEqual(startEntry.js, ['anti-flash.js']);
    }
});

test('Extension bundle budgets stay under MV3 performance thresholds', () => {
    assert.ok(byteSize('extension/anti-flash.js') <= 1536, 'anti-flash.js should stay <= 1.5 KB');
    assert.ok(byteSize('extension/service-worker.js') <= 8192, 'service-worker.js should stay <= 8 KB');
    assert.ok(byteSize('extension/styles.css') <= 25600, 'styles.css should stay <= 25 KB');
    assert.ok(byteSize('extension/shared-core.js') <= 51200, 'shared-core.js should stay <= 50 KB');
    assert.ok(byteSize('extension/extension-main.js') <= 56320, 'extension-main.js should stay <= 55 KB');
});

test('bfcache & service worker ephemerality invariants hold', () => {
    const sw = readText('extension/service-worker.js');
    assert.equal(/\bsetInterval\b/.test(sw), false, 'service-worker.js must not use setInterval');
    assert.ok(sw.includes('AbortController'), 'service-worker.js must timeout network fetches');

    for (const rel of ['src/extension-main.js', 'src/userscript-main.js']) {
        const src = readText(rel);
        assert.equal(/addEventListener\(\s*['"]unload['"]/.test(src), false, `${rel} must not use unload`);
        assert.ok(/addEventListener\(\s*['"]pagehide['"]/.test(src), `${rel} must clean up on pagehide`);
    }

    const core = readText('src/shared-core.js');
    assert.ok(core.includes('pendingWrites'), 'shared-core.js must batch DOM writes');
});

test('Zero literal em dashes across source, extension, tests, and rules', () => {
    const dirs = ['src', 'extension', 'tests'];
    const files = ['rules.json'];
    for (const dir of dirs) {
        for (const entry of fs.readdirSync(path.join(ROOT, dir))) {
            if (entry === 'darkreader.js' || entry === 'icons') continue;
            const full = path.join(dir, entry);
            if (fs.statSync(path.join(ROOT, full)).isFile()) files.push(full);
        }
    }
    for (const rel of files) {
        assert.equal(readText(rel).includes('\u2014'), false, `Literal em dash found in ${rel}`);
    }
});
