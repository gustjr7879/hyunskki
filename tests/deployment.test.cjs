'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

test('content-only saves skip push deployment while code pushes and explicit publish remain enabled', () => {
  const yaml = fs.readFileSync(path.join(__dirname, '../.github/workflows/jekyll-gh-pages.yml'), 'utf8');
  const push = yaml.match(/\n  push:([\s\S]*?)(?=\n  \w)/)[1];
  assert.match(push, /branches: \["main"\]/);
  const ignored = [...push.matchAll(/- '([^']+)\/\*\*'/g)].map(match => match[1] + '/');
  const deploysOnPush = paths => paths.some(file => !ignored.some(prefix => file.startsWith(prefix)));
  const project = 'portfolio/projects/' + 'a'.repeat(32) + '/index.md';
  assert.equal(deploysOnPush(['_posts/2026-12-01-one.md', project, 'portfolio/index.md', 'assets/uploads/image.png', 'assets/uploads/cv.pdf']), false);
  assert.equal(deploysOnPush([project, 'assets/js/editor.js']), true);
  assert.match(yaml, /repository_dispatch:\s+types: \[publish-site\]/); assert.match(yaml, /workflow_dispatch:/);
  assert.ok(yaml.indexOf('write-deployment-state.py') < yaml.indexOf('uses: actions/jekyll-build-pages'));
});

test('build manifest records the deployed revision and invalid input cannot replace it', t => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'hyunskki-deployment-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const output = path.join(directory, 'assets/deployment.json'), sha = 'a'.repeat(40);
  const script = path.join(__dirname, '../scripts/write-deployment-state.py');
  const valid = spawnSync('python', [script, '--sha', sha, '--output', output], { encoding: 'utf8' });
  assert.equal(valid.status, 0, valid.stderr || String(valid.error));
  const state = JSON.parse(fs.readFileSync(output, 'utf8')); assert.equal(state.commit, sha); assert.ok(Number.isFinite(Date.parse(state.built_at)));
  const invalid = spawnSync('python', [script, '--sha', '../bad', '--output', output], { encoding: 'utf8' });
  assert.notEqual(invalid.status, 0); assert.deepEqual(JSON.parse(fs.readFileSync(output, 'utf8')), state);
});
