'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const C = require('../assets/js/editor-core.js');
const { once } = require('node:events');
const { createServer } = require('../scripts/preview.cjs');
const root = path.resolve(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'docs/notion-import-manifest.json'), 'utf8'));
const portfolio = JSON.parse(fs.readFileSync(path.join(root, '_data/portfolio.json'), 'utf8'));
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

test('all 117 exported files are preserved, with no unresolved local attachment references', () => {
  assert.equal(manifest.source_files, 117); assert.equal(manifest.markdown_sources.length, 38);
  assert.equal(manifest.detail_pages, 33); assert.equal(manifest.empty_pages.length, 4); assert.equal(manifest.assets.length, 79);
  assert.equal(manifest.missing_links.length, 0);
  for (const source of manifest.markdown_sources) assert.equal(sha(path.join(root, 'docs/notion-source', source.source)), source.sha256, source.source);
  for (const asset of manifest.assets) assert.equal(sha(path.join(root, asset.url)), asset.sha256, asset.name);
  assert.equal(portfolio.entries.length, 33); assert.equal(new Set(portfolio.entries.map(entry => entry.url)).size, 33);
  assert.deepEqual(portfolio.groups.map(group => group.count), [12, 8, 8, 5]);
  assert.equal(portfolio.profile.email, '20151741@kookmin.ac.kr');
});

test('portfolio groups, every imported detail page and their actual local links are reachable', async (t) => {
  const server = createServer(); server.listen(0, '127.0.0.1'); await once(server, 'listening');
  t.after(() => { server.closeAllConnections(); server.close(); });
  const origin = `http://127.0.0.1:${server.address().port}`;
  const woori = fs.readdirSync(path.join(root, 'portfolio/projects')).filter(id => /^[a-f0-9]{32}$/.test(id)).map(id => ({ ...C.parsePortfolioDocument(fs.readFileSync(path.join(root, 'portfolio/projects', id, 'index.md'), 'utf8')), url: `/portfolio/projects/${id}/` })).filter(entry => entry.group_id === 'woori');
  assert.equal(woori.length, 4);
  const pages = ['/portfolio/', '/portfolio/projects/woori/', '/portfolio/files/', ...portfolio.groups.map(group => group.url), ...portfolio.entries.map(entry => entry.url), ...woori.map(entry => entry.url)];
  const checked = new Set();
  for (const route of pages) {
    const response = await fetch(origin + '/hyunskki' + route); const html = await response.text();
    assert.equal(response.status, 200, route); assert.match(html, /<main/); assert.ok(!html.includes('{%'), route);
    if (route === '/portfolio/') {
      assert.equal((html.match(/class="portfolio-group-choice"/g) || []).length, 5);
      assert.match(html, /우리투자증권/); assert.match(html, /class="current-badge">재직 중/);
      assert.match(html, /class="experience-company"/); assert.match(html, /class="group-cover"/);
      assert.match(html, /박현석/); assert.ok(html.indexOf('introduction-contact') < html.indexOf('id="portfolio-groups"'));
      assert.doesNotMatch(html, /data-scene|data-reveal|data-story|사람과 일|이어서 이야기해요/);
      assert.doesNotMatch(html, /현재는.*신한DS.*근무중/);
    }
    if (route === '/portfolio/projects/woori/') {
      assert.doesNotMatch(html, /등록된 항목이 없습니다/); assert.equal((html.match(/class="project-option"/g) || []).length, 4);
      for (const entry of woori) assert.ok(html.includes(entry.title));
    }
    const group = portfolio.groups.find(group => group.url === route);
    if (group) {
      const links = [...html.matchAll(/href="([^"?]+)"/g)].map(match => match[1]);
      for (const entry of portfolio.entries.filter(entry => entry.group === group.id)) assert.ok(links.includes('/hyunskki' + entry.url), 'all details discoverable in group: ' + entry.title);
      if (group.id === 'shinhan') {
        assert.equal((html.match(/class="project-option"/g) || []).length, 3);
        assert.equal((html.match(/class="project-children"/g) || []).length, 1);
        assert.match(html, /세부 프로젝트 · 5/);
      }
    }
    assert.doesNotMatch(html, /[?&](?:amp;)?edit=|페이지 편집|섹션 편집|이 항목 수정/);
    for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const url = new URL(match[1].replace(/&amp;/g, '&'), response.url);
      if (url.origin !== origin || url.hash || url.pathname.endsWith('/feed.xml')) continue;
      if (checked.has(url.href)) continue; checked.add(url.href);
      const resource = await fetch(url); assert.equal(resource.status, 200, route + ': ' + url.pathname);
      if (url.pathname.endsWith('.pdf')) assert.match(resource.headers.get('content-type'), /application\/pdf/);
      await resource.arrayBuffer();
    }
  }
  assert.ok(checked.size >= 79, 'checks emitted attachment links as well as page links');
  const settings = await (await fetch(origin + '/hyunskki/portfolio/settings.json')).json();
  assert.equal(settings.groups.length, 5); assert.equal(settings.groups[0].id, 'woori');
});

test('new, renamed, regrouped and deleted Markdown is reflected in live catalog and public lists', async (t) => {
  const id = 'fedcba9876543210fedcba9876543210';
  const relative = `portfolio/projects/${id}/index.md`; const file = path.join(root, relative);
  assert.equal(fs.existsSync(path.dirname(file)), false, 'fixture may never overwrite existing content');
  fs.mkdirSync(path.dirname(file));
  t.after(() => { if (fs.existsSync(file)) fs.unlinkSync(file); fs.rmdirSync(path.dirname(file)); });
  const write = (title, group_id) => fs.writeFileSync(file, C.serializePortfolioDocument({ path: relative, newEntry: true, title, group_id, excerpt: 'Test', year: '2099', featured: true, body: '## Test' }));
  write('Fixture live title', 'personal');
  const server = createServer(); server.listen(0, '127.0.0.1'); await once(server, 'listening');
  t.after(() => { server.closeAllConnections(); server.close(); });
  const get = async route => (await fetch(`http://127.0.0.1:${server.address().port}/hyunskki${route}`)).text();
  assert.match(await get('/portfolio/projects/personal/'), /Fixture live title/);
  assert.equal((await get('/projects/')).match(/class="portfolio-group-choice"/g).length, 5);
  assert.match(await get('/portfolio/'), /class="group-count">6개/);
  assert.equal(JSON.parse(await get('/portfolio/catalog.json')).find(item => item.path === relative).title, 'Fixture live title');
  write('Fixture changed title', 'research');
  assert.doesNotMatch(await get('/portfolio/projects/personal/'), /Fixture (?:live|changed) title/);
  assert.match(await get('/portfolio/research/'), /Fixture changed title/);
  fs.unlinkSync(file);
  assert.doesNotMatch(await get('/portfolio/research/'), /Fixture changed title/);
  assert.match(await get('/portfolio/'), /class="group-count">5개/);
  assert.ok(!JSON.parse(await get('/portfolio/catalog.json')).some(item => item.path === relative));
});
