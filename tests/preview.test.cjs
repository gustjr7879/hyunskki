'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { expression, render, createServer } = require('../scripts/preview.cjs');

test('Liquid filters execute with template whitespace, including the final filter', () => {
  assert.equal(expression(" '/assets/css/notebook.css' | relative_url ", {}), '/hyunskki/assets/css/notebook.css');
  assert.equal(render('{{ title | escape }}', { title: '<title>' }), '&lt;title&gt;');
  assert.equal(expression(" '/admin/' | absolute_url | escape ", {}), 'http://127.0.0.1:4173/hyunskki/admin/');
  assert.equal(expression(" 'ABC' | downcase ", {}), 'abc');
  assert.equal(render("{% assign parent = items | first %}{% if parent == nil %}root{% endif %}{{ parent }}", { items: [] }), 'root');
});

test('rendered pages load their actual stylesheet, scripts, profile and navigation URLs', async (t) => {
  const server = createServer(); server.listen(0, '127.0.0.1'); await once(server, 'listening');
  t.after(() => { server.closeAllConnections(); server.close(); });
  const origin = `http://127.0.0.1:${server.address().port}`;
  for (const route of ['/hyunskki/', '/hyunskki/portfolio/', '/hyunskki/about/', '/hyunskki/projects/', '/hyunskki/blog/', '/hyunskki/admin/', '/hyunskki/data_analysis/']) {
    const page = await fetch(origin + route); const html = await page.text(); assert.equal(page.status, 200, route);
    const css = html.match(/<link rel="stylesheet" href="([^"]+)"/); assert.ok(css, route);
    // Follow the URL the page emitted. Never prefilter away a broken root URL.
    const sheet = await fetch(new URL(css[1], page.url));
    assert.equal(sheet.status, 200, css[1]); assert.match(sheet.headers.get('content-type'), /^text\/css/);
    assert.match(await sheet.text(), /\.site-header\s*\{/);
    for (const match of html.matchAll(/<script src="([^"]+)"/g)) {
      const script = await fetch(new URL(match[1], page.url)); assert.equal(script.status, 200, match[1]);
      assert.match(script.headers.get('content-type'), /^text\/javascript/);
    }
    const nav = html.match(/<nav aria-label="주 메뉴">([\s\S]*?)<\/nav>/);
    if (route === '/hyunskki/about/') {
      assert.match(html, /http-equiv="refresh" content="0; url=\/hyunskki\/portfolio\/"/);
      continue;
    }
    assert.ok(nav);
    for (const match of nav[1].matchAll(/href="([^"]+)"/g)) assert.equal((await fetch(new URL(match[1], page.url))).status, 200, match[1]);
    if (route === '/hyunskki/') {
      assert.equal((html.match(/class="destination"/g) || []).length, 2);
      assert.match(html, /class="destination" href="\/hyunskki\/portfolio\/"/);
      assert.match(html, /class="destination" href="\/hyunskki\/blog\/"/);
    }
    if (route === '/hyunskki/portfolio/') {
      assert.match(html, /<section class="profile-details"/); assert.doesNotMatch(html, /<details|자세히 보기/);
      assert.doesNotMatch(html, /<h2>연구와 프로젝트|<h2>논문 목록/);
      assert.match(html, /010\.9428\.9468/); assert.match(html, /<h2>소개<\/h2>/);
      assert.match(html, /<table>/); assert.match(html, /<th>기간<\/th>/);
    }
  }
});
