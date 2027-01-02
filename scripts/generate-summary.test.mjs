import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./generate-summary.ps1', import.meta.url));
const repo = path.dirname(path.dirname(script));

test('groups recursive proposals by lifecycle, status and topic', () => {
    const root = mkdtempSync(path.join(tmpdir(), 'socordia-summary-'));
    try {
        for (const [name, title, status] of [
            ['planned/mixins/alpha.md', 'Alpha', 'Draft'],
            ['planned/types/beta.md', 'Beta', 'In Progress'],
            ['experimental/mixins/gamma.md', 'Gamma', 'Implemented'],
            ['draft/types/delta.md', 'Delta', 'Draft'],
            ['Rejected/tooling/epsilon.md', 'Epsilon', 'Rejected'],
            ['1.0/mixins/zeta.md', 'Zeta', 'Implemented'],
            ['planned/plain.md', 'Plain', 'Draft'],
        ]) {
            const file = path.join(root, ...name.split('/'));
            mkdirSync(path.dirname(file), { recursive: true });
            writeFileSync(file, `# ${title}\n\nStatus: ${status}\\\n`);
        }
        const result = execFileSync('pwsh', ['-NoProfile', '-File', script, '-Root', root], { encoding: 'utf8' });
        const summary = readFileSync(path.join(root, 'SUMMARY.md'), 'utf8');
        assert.match(result, /with 7 proposals/);
        assert.match(summary, /- \[Planned\]\(\)[\s\S]*?  - \[In Progress\]\(\)\s+    - \[Types\]\(\)\s+      - \[Beta\]\(planned\/types\/beta\.md\)/);
        assert.match(summary, /  - \[Draft\]\(\)[\s\S]*?    - \[General\]\(\)\s+      - \[Plain\]\(planned\/plain\.md\)/);
        assert.match(summary, /    - \[Mixins\]\(\)\s+      - \[Alpha\]\(planned\/mixins\/alpha\.md\)/);
        assert.match(summary, /- \[Drafts\]\(\)[\s\S]*?draft\/types\/delta\.md/);
        assert.match(summary, /- \[Rejected\]\(\)[\s\S]*?Rejected\/tooling\/epsilon\.md/);
        assert.equal((summary.match(/      - \[/g) || []).length, 7);
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
});

test('generated summary includes each actual proposal exactly once', () => {
    const temp = mkdtempSync(path.join(tmpdir(), 'socordia-summary-repo-'));
    try {
        // Copy the source tree into a temporary root so the ignored SUMMARY.md is never modified by a test.
        const folders = ['experimental', 'planned', 'draft', 'Rejected', '1.0'];
        const files = [];
        function collect(directory, relative) {
            for (const entry of readdirSync(directory, { withFileTypes: true })) {
                const next = path.join(relative, entry.name);
                if (entry.isDirectory()) collect(path.join(directory, entry.name), next);
                else if (entry.isFile() && entry.name.endsWith('.md')) files.push(next);
            }
        }
        for (const folder of folders) collect(path.join(repo, folder), folder);
        for (const file of files) {
            const destination = path.join(temp, file);
            mkdirSync(path.dirname(destination), { recursive: true });
            writeFileSync(destination, readFileSync(path.join(repo, file)));
        }
        execFileSync('pwsh', ['-NoProfile', '-File', script, '-Root', temp], { encoding: 'utf8' });
        const summary = readFileSync(path.join(temp, 'SUMMARY.md'), 'utf8');
        const links = [...summary.matchAll(/^      - \[.*\]\(([^)]+)\)$/gm)].map(match => match[1]);
        assert.equal(links.length, files.length);
        assert.equal(new Set(links).size, files.length);
        assert.deepEqual(links.toSorted(), files.map(file => file.split(path.sep).join('/')).toSorted());
        assert.ok(links.every(link => existsSync(path.join(repo, ...link.split('/')))));
    } finally {
        rmSync(temp, { recursive: true, force: true });
    }
});
