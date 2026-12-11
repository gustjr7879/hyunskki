'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const C = require('../assets/js/editor-core.js');
const response = (status, value) => ({ ok: status >= 200 && status < 300, status, json: async () => value });
function clientFor(responses) {
  const calls = [];
  const client = new C.GitHubClient({ owner: 'owner', repo: 'blog', branch: 'main', fetchImpl: async (url, options) => {
    calls.push({ url, ...options }); const next = responses.shift(); assert.ok(next, `Unexpected request: ${url}`); return response(...next);
  } });
  return { client, calls };
}
test('Korean markdown serializes to a dated Jekyll post and survives UTF-8 transport', () => {
  const text = C.serializeDocument({ title: '연구: "메모"', excerpt: '한 줄\n설명', tags: 'Python, 연구', date: '2026-12-03', body: '## 시작\n**내용**', newPost: true });
  const parsed = C.parseDocument(text);
  assert.equal(parsed.title, '연구: "메모"'); assert.equal(parsed.date, '2026-12-03');
  assert.equal(parsed.tags, 'Python, 연구'); assert.equal(C.fromBase64(C.toBase64(text)), text);
  assert.equal(C.slugify('한글 / 연구? 제목'), '한글-연구-제목');
});
test('all 47 incumbent documents round-trip without changing front matter or body', () => {
  const folder = path.join(__dirname, '../_posts'); const files = fs.readdirSync(folder).filter((file) => /\.md$/.test(file));
  assert.ok(files.length >= 47);
  for (const file of files) {
    const original = fs.readFileSync(path.join(folder, file), 'utf8').replace(/\r\n/g, '\n');
    const parsed = C.parseDocument(original);
    assert.equal(C.serializeDocument({ ...parsed, original }), original, file);
  }
});
test('editing metadata preserves custom fields, permalink, date, Liquid and nested YAML', () => {
  const original = '---\nlayout: post\ntitle: "Old"\npermalink: /stable/\ndate: 2022-12-01 09:00:00 +0900\ntags:\n  - [Blog, Python]\ncustom:\n  nested: true\n---\n{% include toc.html %}\nText';
  const parsed = C.parseDocument(original);
  const text = C.serializeDocument({ ...parsed, original, title: '새 제목', tags: '연구, Python', body: parsed.body + '\n새 문단' });
  assert.match(text, /permalink: \/stable\//); assert.match(text, /custom:\n  nested: true/);
  assert.match(text, /date: 2022-12-01 09:00:00 \+0900/); assert.match(text, /tags: \["연구","Python"\]/);
  assert.match(text, /{% include toc.html %}/); assert.equal(C.parseDocument(text).title, '새 제목');
});
test('imported metadata uses the selected date for a new publication', () => {
  const original = '---\nlayout: post\ntitle: Imported\ndate: 2099-01-01\n---\nHello';
  const parsed = C.parseDocument(original);
  const text = C.serializeDocument({ ...parsed, original, date: '2026-12-03', newPost: true });
  assert.equal(C.parseDocument(text).date, '2026-12-03');
});
test('preview supports core Markdown and escapes HTML and executable URLs', () => {
  const html = C.renderMarkdown('## 제목\n\n**굵게** `code`\n\n- 항목\n\n```js\n<script>alert(1)</script>\n```\n\n<img src=x onerror=alert(1)>\n\n[attack](javascript:alert)\n\n![x](data:text/html,evil)\n\n[good](https://example.com)\n\n|a|b|\n|---|---|\n|1|2|');
  assert.match(html, /<h2>제목<\/h2>/); assert.match(html, /<strong>굵게<\/strong>/); assert.match(html, /<ul>/); assert.match(html, /<table>/);
  assert.doesNotMatch(html, /<script|<img|href="javascript:|src="data:/i); assert.match(html, /&lt;script&gt;/); assert.match(html, /href="https:\/\/example.com"/);
});
test('only the configured owner with repository push permission can connect', async () => {
  const wrong = clientFor([[200, { login: 'intruder' }]]); await assert.rejects(wrong.client.login('secret'), /owner/);
  assert.equal(wrong.client.token, ''); assert.equal(wrong.calls.length, 1);
  const readOnly = clientFor([[200, { login: 'owner' }], [200, { permissions: { push: false } }]]);
  await assert.rejects(readOnly.client.login('secret'), /쓰기 권한/); assert.equal(readOnly.client.token, '');
});
test('browser default fetch receives the global object during owner login', async () => {
  const context = vm.createContext({ AbortController, setTimeout, clearTimeout });
  vm.runInContext(`
    globalThis.requests = [];
    globalThis.fetch = async function (url, options) {
      if (this !== globalThis) throw new TypeError("Failed to execute 'fetch' on 'Window': Illegal invocation");
      requests.push({ url, authorization: options.headers.Authorization });
      return { ok: true, status: 200, json: async () => url.endsWith('/user') ? { login: 'owner' } : { permissions: { push: true } } };
    };
  `, context);
  vm.runInContext(fs.readFileSync(require.resolve('../assets/js/editor-core.js'), 'utf8'), context);
  const user = await vm.runInContext(`new BlogEditor.GitHubClient({ owner: 'owner', repo: 'blog', branch: 'main' }).login('fake-token')`, context);
  assert.equal(user.login, 'owner');
  assert.equal(context.requests.length, 2);
  assert.equal(context.requests[0].url, 'https://api.github.com/user');
  assert.equal(context.requests[1].url, 'https://api.github.com/repos/owner/blog');
  assert.ok(context.requests.every(request => request.authorization === 'Bearer fake-token'));
});
test('authentication, request and response failures remain distinct and clear the token', async () => {
  const unauthorized = clientFor([[401, {}]]).client;
  await assert.rejects(unauthorized.login('fake-token'), error => error.status === 401 && /토큰/.test(error.message));
  assert.equal(unauthorized.token, '');
  for (const [fetchImpl, code] of [
    [async () => { throw new TypeError('Failed to fetch'); }, 'GITHUB_NETWORK_ERROR'],
    [async () => { throw new TypeError('Illegal invocation'); }, 'GITHUB_CLIENT_ERROR'],
    [async () => ({ ok: true, status: 200, json: async () => { throw new TypeError('Response decode failed'); } }), 'GITHUB_RESPONSE_ERROR']
  ]) {
    const client = new C.GitHubClient({ owner: 'owner', repo: 'blog', branch: 'main', fetchImpl });
    await assert.rejects(client.login('fake-token'), error => error.code === code && !error.message.includes('fake-token'));
    assert.equal(client.token, ''); assert.equal(client.user, null);
  }
});
test('browser requests keep preflight headers minimal and anonymous checks never send the token', async () => {
  const calls = [], stages = [];
  const client = new C.GitHubClient({ owner: 'owner', repo: 'blog', branch: 'main', fetchImpl: async (url, options) => {
    calls.push({ url, options });
    for (const name of Object.keys(options.headers || {})) assert.ok(['Accept', 'Authorization', 'Content-Type'].includes(name));
    return response(200, url.endsWith('/user') ? { login: 'owner' } : { permissions: { push: true } });
  } });
  await client.login('fake-token', { onProgress: stage => stages.push(stage) });
  assert.deepEqual(stages, ['account', 'repository']);
  assert.equal(calls[0].options.credentials, 'omit'); assert.equal(calls[0].options.mode, 'cors');
  assert.deepEqual(await client.checkConnection(), { reachable: true, status: 200 });
  assert.equal(calls.at(-1).url, 'https://api.github.com/zen');
  assert.equal(calls.at(-1).options.headers, undefined);
  assert.equal(client.token, 'fake-token'); assert.equal(client.user.login, 'owner');
});
test('hidden characters in a pasted token are rejected before sending a request', async () => {
  const { client, calls } = clientFor([]);
  for (const token of ['fake token', 'fake\ntoken', 'fake\u200btoken']) {
    await assert.rejects(client.login(token), error => error.code === 'GITHUB_TOKEN_FORMAT' && error.stage === 'input' && !error.message.includes(token));
    assert.equal(client.token, '');
  }
  assert.equal(calls.length, 0);
});
test('create and edit use the selected branch, base64 and SHA; logout clears credentials', async () => {
  const { client, calls } = clientFor([[200, { login: 'OWNER' }], [200, { permissions: { push: true } }], [404, {}], [201, { content: { sha: 'new' } }], [200, { content: { sha: 'updated' } }]]);
  await client.login('secret'); await client.write('_posts/2026-12-03-연구.md', C.toBase64('본문'));
  await client.write('_posts/2026-12-03-연구.md', C.toBase64('수정'), 'new');
  const creates = calls.filter((call) => call.method === 'PUT');
  assert.equal(JSON.parse(creates[0].body).branch, 'main'); assert.equal(C.fromBase64(JSON.parse(creates[0].body).content), '본문');
  assert.equal(JSON.parse(creates[1].body).sha, 'new'); assert.match(calls[2].url, /ref=main$/);
  assert.ok(calls.every((call) => call.url.startsWith('https://api.github.com/')));
  client.logout(); assert.equal(client.token, ''); await assert.rejects(client.write('_posts/2026-12-03-x.md', ''), /로그인/);
});
test('duplicate creation and stale SHA conflicts never trigger an overwrite retry', async () => {
  const duplicate = clientFor([[200, { sha: 'existing' }]]); duplicate.client.token = 'secret'; duplicate.client.user = { login: 'owner' };
  await assert.rejects(duplicate.client.write('_posts/2026-12-03-x.md', ''), /이미 있습니다/); assert.equal(duplicate.calls.length, 1);
  const conflict = clientFor([[409, {}]]); conflict.client.token = 'secret'; conflict.client.user = { login: 'owner' };
  await assert.rejects(conflict.client.write('_posts/2026-12-03-x.md', '', 'stale'), /다른 곳에서/); assert.equal(conflict.calls.length, 1);
  await assert.rejects(conflict.client.write('../_config.yml', ''), /허용되지/);
});
test('delete requires owner authentication, a post path and SHA, and never retries a conflict', async () => {
  const { client, calls } = clientFor([[200, { commit: { sha: 'deleted' } }], [409, {}]]);
  await assert.rejects(client.remove('_posts/2022-12-01-x.md', 'sha'), /로그인/);
  client.token = 'fake'; client.user = { login: 'owner' };
  await assert.rejects(client.remove('assets/uploads/test.png', 'sha'), /상세 항목만/);
  await assert.rejects(client.remove('_posts/2022-12-01-x.md', ''), /먼저 불러/);
  assert.equal(calls.length, 0);
  await client.remove('_posts/2022-12-01-x.md', 'sha');
  assert.equal(calls[0].method, 'DELETE'); assert.deepEqual(JSON.parse(calls[0].body), { message: 'Delete _posts/2022-12-01-x.md', sha: 'sha', branch: 'main' });
  await assert.rejects(client.remove('_posts/2022-12-01-x.md', 'stale'), /다른 곳에서/); assert.equal(calls.length, 2);
});

test('portfolio documents preserve stable routes and custom metadata while updating display fields', () => {
  const path = 'portfolio/projects/' + 'a'.repeat(32) + '/index.md';
  const original = '---\nlayout: portfolio-entry\ntitle: Old\npermalink: /stable/\nsource_id: original-id\ngroup_id: shinhan\nparent_url: /parent/\ncustom:\n  retained: true\n---\nOriginal';
  const data = { ...C.parsePortfolioDocument(original), original, path, title: '새 작업', group_id: 'shinhan', year: '2026', role: '개발', tags: 'AI, 연구', featured: true, body: '![화면](/hyunskki/assets/notion/screen.png)\n## 내용' };
  const saved = C.serializePortfolioDocument(data); const parsed = C.parsePortfolioDocument(saved);
  assert.equal(parsed.title, '새 작업'); assert.equal(parsed.featured, true); assert.equal(parsed.tags, 'AI, 연구');
  assert.match(saved, /permalink: \/stable\//); assert.match(saved, /source_id: original-id/);
  assert.match(saved, /parent_url: \/parent\//); assert.match(saved, /custom:\n  retained: true/);
  assert.match(saved, /cover_image: "\/assets\/notion\/screen.png"/);
  const created = C.serializePortfolioDocument({ ...data, newEntry: true, group_id: 'personal' });
  assert.match(created, /layout: portfolio-entry/); assert.match(created, new RegExp('source_id: "' + 'a'.repeat(32) + '"'));
  assert.match(created, /parent_url: "\/portfolio\/projects\/personal\/"/); assert.ok(!created.includes('/stable/'));
  assert.throws(() => C.serializePortfolioDocument({ ...data, path: '../_config.yml' }), /경로/);
});
test('portfolio API allows only managed Markdown; the introduction cannot be deleted', async () => {
  const path = 'portfolio/projects/' + 'b'.repeat(32) + '/index.md';
  const { client, calls } = clientFor([[200, { tree: [{ type: 'blob', path }, { type: 'blob', path: 'portfolio/index.md' }, { type: 'blob', path: '_config.yml' }] }], [201, { content: { sha: 'new' } }], [200, {}]]);
  client.user = { login: 'owner' }; client.token = 'fake';
  assert.deepEqual((await client.listPortfolio()).map(file => file.path), [path, 'portfolio/index.md']);
  await client.write(path, C.toBase64('Body'), 'old'); await client.remove(path, 'new');
  assert.equal(calls[1].method, 'PUT'); assert.equal(JSON.parse(calls[1].body).sha, 'old');
  assert.equal(calls[2].method, 'DELETE');
  await assert.rejects(client.remove('portfolio/index.md', 'sha'), /상세 항목만/);
  for (const invalid of ['_data/portfolio.json', 'about/index.md', 'portfolio/projects/../index.md']) await assert.rejects(client.write(invalid, ''), /허용되지/);
  assert.equal(calls.length, 3);
});

test('deployment uses the existing repository permission and only the configured default branch', async () => {
  const { client, calls } = clientFor([[204, null]]);
  await assert.rejects(client.requestDeployment(), /로그인/);
  client.token = 'fake'; client.user = { login: 'owner' }; client.defaultBranch = 'other';
  await assert.rejects(client.requestDeployment(), /기본 브랜치/); assert.equal(calls.length, 0);
  client.defaultBranch = 'main'; await client.requestDeployment();
  assert.equal(calls.length, 1); assert.equal(calls[0].method, 'POST'); assert.ok(calls[0].url.endsWith('/repos/owner/blog/dispatches'));
  assert.deepEqual(JSON.parse(calls[0].body), { event_type: 'publish-site', client_payload: { branch: 'main' } });
});

test('pending changes compare the published revision with a fixed head, including deletions', async () => {
  const published = 'a'.repeat(40), head = 'b'.repeat(40);
  const files = [{ filename: '_posts/new.md', status: 'added', sha: 'c'.repeat(40) }, { filename: 'portfolio/index.md', status: 'modified' }, { filename: '_posts/old.md', status: 'removed' }];
  const { client, calls } = clientFor([[200, { object: { sha: head } }], [200, { status: 'ahead', files }], [200, { object: { sha: published } }]]);
  client.user = { login: 'owner' }; client.token = 'fake';
  const pending = await client.deploymentChanges(published);
  assert.deepEqual(pending.files, files.map(file => ({ path: file.filename, status: file.status, sha: file.sha })));
  assert.ok(calls[1].url.endsWith(`/compare/${published}...${head}`));
  assert.deepEqual(await client.deploymentChanges(published), { commit: published, files: [], truncated: false });
  await assert.rejects(client.deploymentChanges('invalid'), /배포 버전/); assert.equal(calls.length, 3);
});
