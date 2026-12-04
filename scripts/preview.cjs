/* Dependency-free preview for environments without Ruby.
 * This supports this theme's Liquid subset and the editor's basic Markdown.
 * It is a visual development aid, NOT a Jekyll build or deployment validator.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const C = require('../assets/js/editor-core.js');
const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
function metadata(source) {
  const parsed = C.parseDocument(source); const data = {};
  for (const match of parsed.front.matchAll(/^([\w-]+):[ \t]*(.+)$/gm)) {
    let value = match[2].trim();
    if (/^['"\[{]/.test(value)) { try { value = JSON.parse(value); } catch { if (/^['"]/.test(value)) value = value.slice(1, -1); } }
    data[match[1]] = value === 'true' ? true : value === 'false' ? false : value;
  }
  return { ...data, ...parsed };
}
const config = read('_config.yml');
const site = { ...metadata(`---\n${config}\n---\n`), url: 'http://127.0.0.1:4173', baseurl: '/hyunskki', time: new Date().toISOString(), editor: {} };
for (const key of ['owner', 'repo', 'branch']) site.editor[key] = config.match(new RegExp(`^  ${key}:\\s*(.+)$`, 'm'))?.[1].trim();
site.data = { navigation: [] };
if (fs.existsSync(path.join(root, '_data/portfolio.json'))) site.data.portfolio = JSON.parse(read('_data/portfolio.json'));
for (const match of read('_data/navigation.yml').matchAll(/- title:\s*(.+)\r?\n\s+url:\s*(.+)/g)) site.data.navigation.push({ title: match[1].trim(), url: match[2].trim() });
site.posts = fs.readdirSync(path.join(root, '_posts')).filter((file) => /\.(md|markdown)$/.test(file)).map((file) => {
  const post = metadata(read(`_posts/${file}`));
  return { ...post, date: post.date || file.slice(0, 10), path: `_posts/${file}`, url: post.permalink || `/${file.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.(md|markdown)$/, '')}/`, tags: post.tags.split(',').map((tag) => tag.trim()).filter(Boolean) };
}).sort((a, b) => String(b.date).localeCompare(String(a.date)));
site.posts.forEach((post, i) => { post.previous = site.posts[i + 1]; });
function readPages() {
  const files = ['index.html', 'about/index.md', 'blog/index.md', 'projects/index.md', 'admin/index.html'];
  function visit(folder) {
    for (const file of fs.readdirSync(path.join(root, folder), { withFileTypes: true })) {
      const relative = folder + '/' + file.name;
      if (file.isDirectory()) visit(relative);
      else if (file.name === 'index.md') files.push(relative);
    }
  }
  visit('portfolio');
  return files.map((file) => {
    const data = metadata(read(file));
    return { ...data, path: file, url: data.permalink || '/' + file.replace(/index\.(html|md)$/, ''), content: data.body };
  });
}
function value(source, ctx) {
  const text = source.trim();
  if (/^(['"])[\s\S]*\1$/.test(text)) return text.slice(1, -1);
  if (text === 'nil' || text === 'null') return undefined;
  if (text === 'true') return true; if (text === 'false') return false;
  if (/^\d+$/.test(text)) return Number(text);
  return text.split('.').reduce((obj, key) => key === 'size' ? obj?.length : obj?.[key], ctx);
}
function condition(source, ctx) {
  if (source.includes(' and ')) return source.split(' and ').every((part) => condition(part, ctx));
  const parts = source.match(/^(.+?)\s+(==|!=|contains)\s+(.+)$/);
  if (!parts) { const v = value(source, ctx); return v !== false && v != null; }
  const a = value(parts[1], ctx), b = value(parts[3], ctx);
  return parts[2] === '==' ? a == b : parts[2] === '!=' ? a != b : String(a).includes(String(b));
}
function expression(source, ctx) {
  const parts = source.trim().split(/\s+\|\s+/); let result = value(parts.shift(), ctx);
  for (const part of parts) {
    const match = part.trim().match(/^(\w+)(?::\s*(.*))?$/);
    if (!match) throw new Error(`Malformed preview Liquid filter: ${part}`);
    const name = match[1]; const args = (match[2]?.match(/'[^']*'|"[^"]*"|[^,]+/g) || []).map((arg) => value(arg.trim(), ctx));
    const text = String(result ?? '');
    switch (name) {
      case 'escape': result = C.escape(text); break;
      case 'relative_url': result = site.baseurl + '/' + text.replace(/^\//, ''); break;
      case 'absolute_url': result = site.url + site.baseurl + '/' + text.replace(/^\//, ''); break;
      case 'replace': result = text.split(args[0]).join(args[1]); break;
      case 'default': result = result || args[0]; break;
      case 'append': result = text + (args[0] ?? ''); break;
      case 'markdownify': result = C.renderMarkdown(text, site.url); break;
      case 'strip_html': result = text.replace(/<[^>]*>/g, ''); break;
      case 'strip_newlines': result = text.replace(/\n/g, ''); break;
      case 'downcase': result = text.toLowerCase(); break;
      case 'upcase': result = text.toUpperCase(); break;
      case 'url_encode': result = encodeURIComponent(text); break;
      case 'join': result = Array.isArray(result) ? result.flat().join(args[0]) : text; break;
      case 'split': result = text.split(args[0]); break;
      case 'truncate': result = text.length > args[0] ? text.slice(0, args[0] - 3) + '...' : text; break;
      case 'where_exp': result = result.filter((item) => condition(args[1], { ...ctx, [args[0]]: item })); break;
      case 'where': result = result.filter((item) => item[args[0]] === args[1]); break;
      case 'first': result = result?.[0]; break;
      case 'sort': result = [...result].sort((a, b) => String(a[args[0]] ?? '').localeCompare(String(b[args[0]] ?? ''))); break;
      case 'reverse': result = [...result].reverse(); break;
      case 'jsonify': result = JSON.stringify(result); break;
      case 'date': {
        const d = text.slice(0, 10).split('-');
        result = String(args[0]).replace('%Y', d[0]).replace('%m', d[1]).replace('%d', d[2]); break;
      }
      default: throw new Error(`Preview does not support Liquid filter: ${name}`);
    }
  }
  return result;
}
function render(source, ctx) {
  const tokens = source.split(/({%[\s\S]*?%}|{{[\s\S]*?}})/g); let out = '';
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.startsWith('{{')) { out += expression(token.slice(2, -2), ctx) ?? ''; continue; }
    if (!token.startsWith('{%')) { out += token; continue; }
    const tag = token.slice(2, -2).trim();
    if (tag === 'comment') { while (i < tokens.length && !/^{%\s*endcomment\s*%}$/.test(tokens[i])) i++; continue; }
    if (tag.startsWith('include ')) { const file = tag.slice(8).trim(); if (file !== 'toc.html') out += render(read(`_includes/${file}`), { ...ctx }); continue; }
    if (tag.startsWith('assign ')) { const match = tag.match(/^assign\s+(\w+)\s*=\s*([\s\S]*)$/); ctx[match[1]] = expression(match[2], ctx); continue; }
    if (/^(if|for)\s/.test(tag)) {
      const type = tag.split(' ')[0]; let depth = 1, end = i + 1, alternate = -1;
      for (; end < tokens.length; end++) {
        if (/^{%\s*(if|for)\s/.test(tokens[end])) depth++;
        if (/^{%\s*end(if|for)\s*%}$/.test(tokens[end])) depth--;
        if (depth === 1 && /^{%\s*else\s*%}$/.test(tokens[end])) alternate = end;
        if (!depth) break;
      }
      const body = tokens.slice(i + 1, alternate >= 0 ? alternate : end).join('');
      if (type === 'if') out += condition(tag.slice(3), ctx) ? render(body, { ...ctx }) : alternate >= 0 ? render(tokens.slice(alternate + 1, end).join(''), { ...ctx }) : '';
      else {
        const match = tag.match(/^for\s+(\w+)\s+in\s+([\w.]+)(?:\s+limit:\s*(\d+))?$/);
        if (!match) throw new Error(`Unsupported preview loop: ${tag}`);
        const items = (value(match[2], ctx) || []).slice(0, match[3] ? Number(match[3]) : undefined);
        items.forEach((item, index) => { out += render(body, { ...ctx, [match[1]]: item, forloop: { first: index === 0, last: index === items.length - 1, index: index + 1, index0: index } }); });
      }
      i = end; continue;
    }
    throw new Error(`Preview does not support Liquid tag: ${tag}`);
  }
  return out;
}
function layout(name, content, page) {
  const file = metadata(read(`_layouts/${name}.html`));
  const result = render(file.body, { site, page, content });
  return file.layout ? layout(file.layout, result, page) : result;
}
const types = { '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.csv': 'text/csv; charset=utf-8', '.doc': 'application/msword', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
function createServer() { return http.createServer((req, res) => {
  try {
    let route = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (route === '/') { res.writeHead(302, { Location: '/hyunskki/' }); return res.end(); }
    if (!route.startsWith('/hyunskki/')) { res.writeHead(404); return res.end(); }
    route = route.slice('/hyunskki'.length);
    if (route.startsWith('/assets/')) {
      const absolute = path.resolve(root, '.' + route);
      if (!absolute.startsWith(root + path.sep) || !fs.statSync(absolute).isFile()) throw new Error('Not found');
      res.writeHead(200, { 'Content-Type': types[path.extname(absolute)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); return res.end(fs.readFileSync(absolute));
    }
    site.pages = readPages();
    if (route === '/portfolio/settings.json') {
      const profile = site.pages.find((page) => page.url === '/portfolio/');
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(JSON.stringify({ groups: profile?.portfolio_groups || [] }));
    }
    if (route === '/portfolio/catalog.json') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(JSON.stringify(site.pages.filter((page) => C.isPortfolioPath(page.path)).map((page) => ({ path: page.path, title: page.path === 'portfolio/index.md' ? '소개 · 프로필' : page.title }))));
    }
    let page = site.posts.find((post) => post.url === route), content;
    if (page) content = C.renderMarkdown(page.body, site.url);
    else {
      let file = { '/': 'index.html', '/blog/': 'blog/index.md', '/about/': 'about/index.md', '/projects/': 'projects/index.md', '/admin/': 'admin/index.html' }[route];
      if (!file && /^\/portfolio\/(?:[a-z0-9-]+\/)*$/.test(route)) {
        const candidate = route.slice(1) + 'index.md';
        if (fs.existsSync(path.join(root, candidate))) file = candidate;
      }
      if (!file || !fs.existsSync(path.join(root, file))) throw new Error('Not found');
      page = { ...metadata(read(file)), path: file, url: route }; content = render(page.body, { site, page });
      if (file.endsWith('.md')) content = C.renderMarkdown(content, site.url);
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(layout(page.layout, content, page));
  } catch (error) { res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end(error.stack); }
}); }
if (require.main === module) {
  createServer().listen(4173, '127.0.0.1', () => console.log('Visual preview: http://127.0.0.1:4173/hyunskki/ (not a Jekyll build)'));
}
module.exports = { expression, render, createServer };
