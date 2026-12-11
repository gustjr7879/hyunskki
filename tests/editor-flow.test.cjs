'use strict';
// Small DOM harness for actual editor event handlers; no browser or real GitHub calls.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const C = require('../assets/js/editor-core.js');
class Element {
  constructor(id = '', tag = 'input', dataset = {}) { Object.assign(this, { id, tagName: tag.toUpperCase(), dataset, value: '', textContent: '', innerHTML: '', hidden: false, disabled: false, readOnly: false, open: true, children: [], events: {}, validity: { valid: true }, selectionStart: 0, selectionEnd: 0 }); }
  addEventListener(event, fn) { (this.events[event] ||= []).push(fn); }
  async fire(event, extra = {}) { for (const fn of this.events[event] || []) await fn({ preventDefault() {}, target: this, ...extra }); }
  setAttribute(key, value) { this[key] = value; }
  replaceChildren(...children) { this.children = children; }
  append(...children) { this.children.push(...children); }
  get childElementCount() { return this.children.length; }
  focus() { /* The harness does not emulate focus rendering. */ }
  click() { return this.fire('click'); }
  setSelectionRange(start, end) { this.selectionStart = start; this.selectionEnd = end; }
  setRangeText(text, start, end) { this.value = this.value.slice(0, start) + text + this.value.slice(end); this.selectionStart = this.selectionEnd = start + text.length; }
}
function harness(responses, options = {}) {
  const elements = {};
  const html = fs.readFileSync(require.resolve('../admin/index.html'), 'utf8');
  for (const match of html.matchAll(/<(\w+)[^>]*\bid="([^"]+)"[^>]*>/g)) elements[match[2]] = new Element(match[2], match[1]);
  const toolbar = [...html.matchAll(/<button[^>]*data-(format|mode)="([^"]+)"[^>]*>/g)].map((match) => new Element('', 'button', { [match[1]]: match[2] }));
  const root = elements['blog-editor']; root.dataset = { owner: 'owner', repo: 'blog', branch: 'main', baseurl: '/hyunskki', siteurl: 'https://owner.github.io/hyunskki/' };
  root.querySelectorAll = (selector) => selector === '[data-format]' ? toolbar.filter((e) => e.dataset.format) : selector === 'button[data-mode]' ? toolbar.filter((e) => e.dataset.mode) : [...Object.values(elements), ...toolbar].filter((e) => ['INPUT', 'TEXTAREA', 'BUTTON', 'SELECT'].includes(e.tagName));
  const storage = new Map(); const calls = []; let schedule = 0;
  const fetchImpl = async (url, options) => {
    calls.push({ url, ...options }); const next = responses.shift(); assert.ok(next, `Unexpected request: ${url}`);
    if (next instanceof Error) throw next;
    return { status: next[0], ok: next[0] >= 200 && next[0] < 300, json: async () => next[1] };
  };
  const context = {
    document: { getElementById: (id) => elements[id], createElement: (tag) => new Element('', tag), addEventListener() {}, hidden: false },
    location: { search: options.search || '', pathname: '/hyunskki/admin/' }, history: { replaceState() {} },
    fetch: async url => ({ ok: true, json: async () => url.includes('/assets/deployment.json') ? options.deployment || [] : options.catalog || [] }),
    localStorage: { getItem: (key) => storage.get(key) || null, setItem: (key, value) => storage.set(key, value) },
    URL, URLSearchParams, Blob, TextEncoder, Date, AbortController, atob, crypto: globalThis.crypto,
    setTimeout: () => ++schedule, clearTimeout() {}, confirm: () => true
  };
  context.window = { BlogEditor: { ...C, GitHubClient: class extends C.GitHubClient { constructor(opts) { super({ ...opts, fetchImpl }); } } }, LogoImages: { normalizeFile: async file => file }, addEventListener() {}, confirm: () => true };
  context.BlogEditor = context.window.BlogEditor;
  vm.runInNewContext(fs.readFileSync(require.resolve('../assets/js/page-editor.js'), 'utf8'), context);
  context.window.PageEditor = context.PageEditor;
  vm.runInNewContext(fs.readFileSync(require.resolve('../assets/js/editor.js'), 'utf8'), context);
  return { elements, toolbar, calls, storage, window: context.window };
}
test('actual UI handlers format Markdown, authenticate, publish and clear the saved draft', async () => {
  const h = harness([[200, { login: 'owner' }], [200, { permissions: { push: true } }], [200, []], [404, {}], [201, { content: { sha: 'saved' } }], [200, [{ type: 'file', name: '2026-12-03-연구.md', path: '_posts/2026-12-03-연구.md' }]]]);
  const e = h.elements;
  e['post-title'].value = '연구'; await e['post-title'].fire('input');
  assert.equal(e['post-slug'].value, '연구');
  e['post-body'].value = '본문'; e['post-body'].setSelectionRange(0, 2);
  await h.toolbar.find((button) => button.dataset.format === 'bold').click();
  assert.equal(e['post-body'].value, '**본문**'); assert.match(e['markdown-preview'].innerHTML, /<strong>본문/);
  const previewButton = h.toolbar.find((button) => button.dataset.mode === 'preview'); await previewButton.click();
  assert.equal(e['writing-panes'].dataset.mode, 'preview'); assert.equal(previewButton['aria-pressed'], 'true');
  e['github-token'].value = 'fake-token'; await e['login-form'].fire('submit');
  assert.equal(e['github-token'].value, ''); assert.match(e['account-state'].textContent, /owner/);
  await e['publish-post'].click();
  assert.equal(h.calls.filter((call) => call.method === 'PUT').length, 1);
  const content = C.fromBase64(JSON.parse(h.calls.find((call) => call.method === 'PUT').body).content);
  assert.match(content, /title: "연구"/); assert.match(content, /\*\*본문\*\*/);
  assert.equal(e['post-slug'].readOnly, true); assert.equal(e['publish-post'].textContent, '배포 대기에 저장');
  assert.equal(e['publish-post'].disabled, false); assert.match(e['editor-message'].textContent, /저장했습니다/);
  assert.ok([...h.storage.values()].every((text) => !text.includes('fake-token')));
  assert.equal(JSON.parse([...h.storage.values()][0]).new, undefined);
});
test('failed login shows its stage and an anonymous connectivity result without exposing the token', async () => {
  const h = harness([new TypeError('Failed to fetch'), [200, {}]]); const e = h.elements;
  e['github-token'].value = 'fake-token'; await e['login-form'].fire('submit');
  assert.equal(e['editor-workspace'].hidden, true);
  assert.equal(e['connection-result'].hidden, false);
  assert.match(e['connection-result'].textContent, /계정 확인/);
  assert.match(e['connection-result'].textContent, /HTTP 200/);
  assert.match(e['connection-result'].textContent, /20261211-batch-deploy/);
  assert.ok(!e['connection-result'].textContent.includes('fake-token'));
  assert.equal(h.calls.length, 2); assert.ok(h.calls[1].url.endsWith('/zen'));
  assert.equal(h.calls[1].headers, undefined); assert.equal(e['github-token'].value, '');
  assert.equal(e['login-button'].disabled, false);
});
test('logged-out publish is blocked; stale edit keeps the body, draft and original SHA', async () => {
  const original = '---\nlayout: post\ntitle: Existing\ndate: 2022-12-01\n---\nOld body';
  const path = '_posts/2022-12-01-existing.md';
  const h = harness([[200, { login: 'owner' }], [200, { permissions: { push: true } }], [200, [{ type: 'file', name: '2022-12-01-existing.md', path }]], [200, { content: C.toBase64(original), encoding: 'base64', sha: 'stale' }], [409, {}]]);
  const e = h.elements;
  await e['publish-post'].click(); assert.equal(h.calls.length, 0); assert.match(e['login-message'].textContent, /로그인/);
  e['github-token'].value = 'fake-token'; await e['login-form'].fire('submit');
  await e['editor-posts'].children[0].click();
  e['post-body'].value = 'My unsaved revision'; await e['post-body'].fire('input');
  await e['publish-post'].click();
  assert.match(e['editor-message'].textContent, /다른 곳에서/); assert.equal(e['post-body'].value, 'My unsaved revision');
  assert.equal(JSON.parse(h.calls.at(-1).body).sha, 'stale');
  const draft = JSON.parse([...h.storage.values()][0])[path]; assert.equal(draft.body, 'My unsaved revision');
  assert.equal(e['publish-post'].disabled, false);
});
test('delete is hidden for new posts, can be cancelled, and clears the editor only after success', async () => {
  const path = '_posts/2022-12-01-existing.md'; const original = '---\nlayout: post\ntitle: Existing\ndate: 2022-12-01\n---\nBody';
  const h = harness([[200, { login: 'owner' }], [200, { permissions: { push: true } }], [200, [{ type: 'file', name: path.split('/').pop(), path }]], [200, { content: C.toBase64(original), encoding: 'base64', sha: 'sha' }], [200, { commit: { sha: 'deleted' } }], [200, []]]);
  const e = h.elements; assert.equal(e['delete-post'].hidden, true);
  await e['delete-post'].click(); assert.equal(h.calls.length, 0);
  e['github-token'].value = 'fake'; await e['login-form'].fire('submit'); await e['editor-posts'].children[0].click();
  assert.equal(e['delete-post'].hidden, false); h.window.confirm = () => false;
  await e['delete-post'].click(); assert.equal(h.calls.filter(c => c.method === 'DELETE').length, 0);
  h.window.confirm = () => true; await e['delete-post'].click();
  assert.equal(h.calls.filter(c => c.method === 'DELETE').length, 1); assert.equal(e['post-body'].value, '');
  assert.equal(e['delete-post'].hidden, true); assert.match(e['editor-message'].textContent, /삭제를 배포 대기에 저장/); assert.equal(e['delete-post'].disabled, false);
});
test('failed deletion retains the editable document and draft', async () => {
  const path = '_posts/2022-12-01-existing.md'; const original = '---\nlayout: post\ntitle: Existing\ndate: 2022-12-01\n---\nBody';
  const h = harness([[200, { login: 'owner' }], [200, { permissions: { push: true } }], [200, [{ type: 'file', name: path.split('/').pop(), path }]], [200, { content: C.toBase64(original), encoding: 'base64', sha: 'stale' }], [409, {}]]);
  const e = h.elements; e['github-token'].value = 'fake'; await e['login-form'].fire('submit'); await e['editor-posts'].children[0].click();
  e['post-body'].value = 'My revision'; await e['post-body'].fire('input'); await e['delete-post'].click();
  assert.match(e['editor-message'].textContent, /삭제하지 못했습니다/); assert.equal(e['post-body'].value, 'My revision');
  assert.equal(e['delete-post'].hidden, false); assert.equal(e['delete-post'].disabled, false);
  assert.equal(JSON.parse([...h.storage.values()][0])[path].body, 'My revision');
});

test('portfolio UI edits metadata and Markdown with one SHA-protected save, then deletes the detail', async () => {
  const path = 'portfolio/projects/' + 'a'.repeat(32) + '/index.md';
  const tree = { tree: [{ type: 'blob', path }] };
  const original = '---\nlayout: portfolio-entry\ntitle: 기존 작업\ngroup_id: shinhan\npermalink: /stable/\nsource_id: notion-id\nfeatured: true\n---\nOriginal';
  const h = harness([[200, { login: 'owner' }], [200, { permissions: { push: true } }], [200, tree], [200, { content: C.toBase64(original), encoding: 'base64', sha: 'original' }], [200, { content: { sha: 'updated' } }], [200, tree], [200, {}], [200, { tree: [] }]], { search: '?mode=portfolio', catalog: [{ path, title: '기존 작업' }] });
  const e = h.elements; assert.equal(e['content-type'].value, 'portfolio'); assert.equal(e['blog-date-field'].hidden, true);
  e['github-token'].value = 'fake'; await e['login-form'].fire('submit');
  assert.match(e['editor-posts'].children[0].textContent, /기존 작업/); await e['editor-posts'].children[0].click();
  e['post-title'].value = '수정한 작업'; e['portfolio-role'].value = '개발';
  e['post-body'].value = '## 바뀐 본문'; await e['post-body'].fire('input'); await e['publish-post'].click();
  const put = h.calls.find(call => call.method === 'PUT'); assert.equal(JSON.parse(put.body).sha, 'original');
  const saved = C.fromBase64(JSON.parse(put.body).content);
  assert.match(saved, /title: "수정한 작업"/); assert.match(saved, /featured: true/); assert.match(saved, /permalink: \/stable\//);
  assert.match(saved, /## 바뀐 본문/); assert.equal(h.calls.filter(call => call.method === 'PUT').length, 1);
  assert.equal(e['content-type'].disabled, false); assert.equal(e['delete-post'].hidden, false);
  await e['delete-post'].click(); assert.equal(JSON.parse(h.calls.find(call => call.method === 'DELETE').body).sha, 'updated');
  assert.equal(e['post-body'].value, ''); assert.equal(e['delete-post'].hidden, true);
});
test('introduction editing updates profile fields and cannot trigger deletion', async () => {
  const original = '---\nlayout: portfolio\ntitle: 소개\ndisplay_name: 박현석\ncontact_email: me@example.com\ngithub_url: https://github.com/owner\ncv_url: /assets/notion/cv.pdf\n---\n## 소개\nOriginal';
  const tree = { tree: [{ type: 'blob', path: 'portfolio/index.md' }] };
  const h = harness([[200, { login: 'owner' }], [200, { permissions: { push: true } }], [200, tree], [200, { content: C.toBase64(original), encoding: 'base64', sha: 'profile' }], [200, { content: { sha: 'updated' } }], [200, tree]], { search: '?mode=portfolio' });
  const e = h.elements; e['github-token'].value = 'fake'; await e['login-form'].fire('submit'); await e['editor-posts'].children[0].click();
  assert.equal(e['profile-fields'].hidden, false); assert.equal(e['portfolio-fields'].hidden, true); assert.equal(e['delete-post'].hidden, true);
  e['portfolio-display_name'].value = '새 이름'; await e['portfolio-display_name'].fire('input'); await e['publish-post'].click();
  assert.match(C.fromBase64(JSON.parse(h.calls.find(call => call.method === 'PUT').body).content), /display_name: "새 이름"/);
  await e['delete-post'].click(); assert.equal(h.calls.filter(call => call.method === 'DELETE').length, 0);
});

function walk(node) { return [node, ...(node.children || []).flatMap(child => typeof child === 'object' ? walk(child) : [])]; }
function control(node, text) { const found = walk(node).find(item => item.tagName === 'BUTTON' && item.textContent === text); assert.ok(found, text); return found; }
function labeled(node, text) { const found = walk(node).find(item => item.tagName === 'LABEL' && item.children[0]?.textContent === text); assert.ok(found, text); return found.children[1]; }
function profileResponses(extra) {
  const original = fs.readFileSync(require.resolve('../portfolio/index.md'), 'utf8');
  const tree = { tree: [{ type: 'blob', path: 'portfolio/index.md' }] };
  return { original, tree, responses: [[200, { login: 'owner' }], [200, { permissions: { push: true } }], [200, tree], [200, { content: C.toBase64(original), encoding: 'base64', sha: 'profile' }], ...extra, [200, tree]] };
}
test('page blocks, career rows and group labels save atomically through actual profile controls', async () => {
  const fixture = profileResponses([[200, { content: { sha: 'updated' } }]]);
  const h = harness(fixture.responses, { search: '?mode=portfolio&edit=portfolio/index.md' }); const e = h.elements;
  e['github-token'].value = 'fake'; await e['login-form'].fire('submit');
  assert.equal(e['profile-page-editor'].hidden, false); assert.equal(e['writing-panes'].hidden, true);
  const title = walk(e['profile-page-editor']).find(item => item.className === 'page-edit-block-title'); title.value = '나의 소개'; await title.fire('input');
  await control(e['profile-page-editor'], '경력·로고').click();
  const role = labeled(e['profile-page-editor'], '소속·직무'); role.value = '테스트에서 입력한 역할'; await role.fire('input');
  const logo = labeled(e['profile-page-editor'], '로고 주소'); logo.value = '/assets/uploads/new-logo.png'; await logo.fire('input');
  await control(e['profile-page-editor'], '프로젝트 분류').click();
  const group = labeled(e['profile-page-editor'], '분류 이름'); group.value = '우리 프로젝트'; await group.fire('input');
  await e['publish-post'].click();
  const puts = h.calls.filter(call => call.method === 'PUT'); assert.equal(puts.length, 1);
  const saved = C.parsePortfolioDocument(C.fromBase64(JSON.parse(puts[0].body).content));
  assert.equal(JSON.parse(puts[0].body).sha, 'profile'); assert.match(saved.body, /## 나의 소개/);
  assert.equal(saved.experience[0].role, '테스트에서 입력한 역할'); assert.equal(saved.experience[0].logo_url, '/assets/uploads/new-logo.png');
  assert.equal(saved.portfolio_groups[0].title, '우리 프로젝트'); assert.equal(e['delete-post'].hidden, true);
});
test('logo and PDF uploads update their fields without inserting Markdown or publishing the profile early', async () => {
  const fixture = profileResponses([[404, {}], [201, { content: { sha: 'image' } }], [404, {}], [201, { content: { sha: 'pdf' } }], [200, { content: { sha: 'saved' } }]]);
  const h = harness(fixture.responses, { search: '?mode=portfolio&edit=portfolio/index.md' }); const e = h.elements;
  e['github-token'].value = 'fake'; await e['login-form'].fire('submit');
  await control(e['profile-page-editor'], '경력·로고').click(); await control(e['profile-page-editor'], '이미지 업로드').click();
  const file = { name: 'logo.png', type: 'image/png', size: 3, arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer };
  let normalized = 0; h.window.LogoImages.normalizeFile = async image => { normalized++; return image; };
  await e['image-file'].fire('change', { target: { files: [file], value: '' } });
  assert.equal(normalized, 1);
  assert.match(labeled(e['profile-page-editor'], '로고 주소').value, /^\/assets\/uploads\/.*\.png$/);
  await e['upload-cv'].click(); await e['cv-file'].fire('change', { target: { files: [{ ...file, name: 'cv.pdf', type: 'application/pdf' }], value: '' } });
  assert.match(e['portfolio-cv_url'].value, /^\/assets\/uploads\/.*\.pdf$/);
  assert.equal(h.calls.filter(call => call.method === 'PUT').length, 2); assert.ok(!e['post-body'].value.includes('![logo.png]'));
  await e['publish-post'].click();
  const saved = C.parsePortfolioDocument(C.fromBase64(JSON.parse(h.calls.filter(call => call.method === 'PUT').at(-1).body).content));
  assert.match(saved.experience[0].logo_url, /\.png$/); assert.match(saved.cv_url, /\.pdf$/);
});

test('editor is hidden until owner and write permission checks succeed, then hides again on logout', async () => {
  const h = harness([[200, { login: 'someone-else' }], [200, { login: 'owner' }], [200, { permissions: { push: false } }], [200, { login: 'owner' }], [200, { permissions: { push: true } }], [200, []]]);
  const e = h.elements;
  assert.equal(e['editor-workspace'].hidden, true); assert.equal(e['editor-workspace'].inert, true);
  for (let attempt = 0; attempt < 2; attempt++) {
    e['github-token'].value = 'fake'; await e['login-form'].fire('submit');
    assert.equal(e['editor-workspace'].hidden, true); assert.equal(e['login-required'].hidden, false);
  }
  e['github-token'].value = 'fake'; await e['login-form'].fire('submit');
  assert.equal(e['editor-workspace'].hidden, false); assert.equal(e['editor-workspace'].inert, false);
  e['post-body'].value = 'Keep my draft'; await e['post-body'].fire('input');
  await e['logout'].click();
  assert.equal(e['editor-workspace'].hidden, true); assert.equal(e['editor-workspace'].inert, true);
  assert.equal(e['github-token'].value, ''); assert.match([...h.storage.values()][0], /Keep my draft/);
  const calls = h.calls.length; await e['publish-post'].click(); assert.equal(h.calls.length, calls);
});

test('section image upload inserts Markdown at the selection and persists only on page save', async () => {
  const fixture = profileResponses([[404, {}], [201, { content: { sha: 'image' } }], [200, { content: { sha: 'saved' } }]]);
  const h = harness(fixture.responses, { search: '?mode=portfolio&edit=portfolio/index.md' }); const e = h.elements;
  e['github-token'].value = 'fake'; await e['login-form'].fire('submit');
  const input = walk(e['profile-page-editor']).find(item => item.className === 'page-edit-block-body');
  input.setSelectionRange(input.value.length, input.value.length);
  await control(e['profile-page-editor'], '이미지 첨부').click();
  const file = Object.assign(new Blob([new Uint8Array([1, 2, 3])], { type: 'image/png' }), { name: 'project.png' });
  await e['image-file'].fire('change', { target: { files: [file], value: '' } });
  assert.equal(h.calls.filter(call => call.method === 'PUT').length, 1);
  assert.match(e['post-body'].value, /!\[이미지\]\(\/hyunskki\/assets\/uploads\/[^)]+\.png\)/);
  const preview = walk(e['profile-page-editor']).find(item => item.className === 'prose page-block-preview');
  assert.match(preview.innerHTML, /<img src="blob:/);
  await e['publish-post'].click();
  const saved = C.parsePortfolioDocument(C.fromBase64(JSON.parse(h.calls.filter(call => call.method === 'PUT').at(-1).body).content));
  assert.match(saved.body, /!\[이미지\]/);
  assert.doesNotMatch(saved.body, /blob:/);
  await e['logout'].click();
});

test('multiple saved posts wait for one explicit deployment; failures retain saves and refresh detects completion', async () => {
  const published = 'a'.repeat(40), first = 'b'.repeat(40), second = 'c'.repeat(40);
  const paths = ['_posts/2026-12-01-one.md', '_posts/2026-12-01-two.md'];
  const listing = count => paths.slice(0, count).map(path => ({ type: 'file', name: path.split('/').pop(), path }));
  const comparison = count => ({ status: 'ahead', files: paths.slice(0, count).map(filename => ({ filename, status: 'added' })) });
  const options = { deployment: { commit: published } };
  const h = harness([
    [200, { login: 'owner' }], [200, { permissions: { push: true }, default_branch: 'main' }], [200, []], [200, { object: { sha: published } }],
    [404, {}], [201, { content: { sha: 'saved-one' } }], [200, listing(1)], [200, { object: { sha: first } }], [200, comparison(1)],
    [404, {}], [201, { content: { sha: 'saved-two' } }], [200, listing(2)], [200, { object: { sha: second } }], [200, comparison(2)],
    [403, {}], [204, null], [200, { object: { sha: second } }]
  ], options);
  const e = h.elements;
  await e['deploy-site'].click(); assert.equal(h.calls.length, 0);
  e['github-token'].value = 'fake'; await e['login-form'].fire('submit');
  assert.equal(e['deploy-site'].disabled, true);
  for (const slug of ['one', 'two']) {
    await e['new-post'].click();
    e['post-title'].value = slug; e['post-date'].value = '2026-12-01'; e['post-slug'].value = slug;
    e['post-body'].value = `Body ${slug}`; await e['post-body'].fire('input');
    if (slug === 'two') { await e['deploy-site'].click(); assert.match(e['deployment-message'].textContent, /먼저 배포 대기에 저장/); }
    await e['publish-post'].click();
  }
  assert.equal(h.calls.filter(call => call.method === 'PUT').length, 2);
  assert.equal(h.calls.filter(call => call.method === 'POST').length, 0);
  assert.equal(e['deployment-files'].children.length, 2); assert.match(e['deployment-status'].textContent, /배포 대기 2개/);
  await e['deploy-site'].click();
  assert.match(e['deployment-message'].textContent, /배포 요청에 실패/); assert.equal(e['post-body'].value, 'Body two');
  assert.equal(e['deploy-site'].disabled, false);
  await e['deploy-site'].click(); await e['deploy-site'].click();
  const dispatches = h.calls.filter(call => call.method === 'POST'); assert.equal(dispatches.length, 2); // One rejection, one accepted; double click suppressed.
  assert.equal(JSON.parse(dispatches[1].body).event_type, 'publish-site');
  assert.equal(e['deploy-site'].disabled, true); assert.match(e['deployment-message'].textContent, /아직 공개 반영이 완료된 것은 아닙니다/);
  options.deployment.commit = second;
  await e['refresh-deployment'].click();
  assert.match(e['deployment-status'].textContent, /모두 공개 사이트에 반영/); assert.equal(e['deployment-files-panel'].hidden, true);
  assert.equal(e['deploy-site'].disabled, true);
});

test('a fresh login recovers pending images through authenticated blobs without changing saved Markdown', async () => {
  const path = '_posts/2026-12-01-image.md', image = 'assets/uploads/pending.png', sha = 'c'.repeat(40);
  const original = `---\nlayout: post\ntitle: Image\ndate: 2026-12-01\n---\n![Image](/hyunskki/${image})`;
  const h = harness([
    [200, { login: 'owner' }], [200, { permissions: { push: true } }], [200, [{ type: 'file', name: path.split('/').pop(), path }]],
    [200, { content: C.toBase64(original), encoding: 'base64', sha: 'saved' }],
    [200, { object: { sha: 'b'.repeat(40) } }], [200, { status: 'ahead', files: [{ filename: image, status: 'added', sha }, { filename: path, status: 'added' }] }],
    [200, { encoding: 'base64', content: 'AQID' }]
  ], { search: `?edit=${path}`, deployment: { commit: 'a'.repeat(40) } });
  const e = h.elements; e['github-token'].value = 'fake'; await e['login-form'].fire('submit');
  assert.match(e['markdown-preview'].innerHTML, /<img src="blob:/); assert.match(e['post-body'].value, /\/hyunskki\/assets\/uploads\/pending.png/);
  const blob = h.calls.at(-1); assert.ok(blob.url.endsWith(`/git/blobs/${sha}`)); assert.equal(blob.headers.Authorization, 'Bearer fake');
  assert.ok(h.calls.every(call => !call.url.includes('fake')));
  assert.equal(h.calls.filter(call => call.method === 'POST' || call.method === 'PUT').length, 0);
  await e['logout'].click();
});
