/* Shared editor logic. No credentials or network calls run when this file loads. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BlogEditor = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const escape = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function safeURL(value) {
    const url = String(value).trim();
    if (/[\u0000-\u0020\u007f\\]/.test(url)) return '';
    return /^(https?:\/\/|mailto:|#|\/|\.\.?\/)/i.test(url) || !/^[a-z][a-z\d+.-]*:/i.test(url) ? url : '';
  }
  function inline(source) {
    const tokens = [];
    const token = (html) => { tokens.push(html); return `\u0000${tokens.length - 1}\u0000`; };
    let text = String(source).replace(/\u0000/g, '');
    text = text.replace(/`([^`\n]+)`/g, (_, code) => token(`<code>${escape(code)}</code>`));
    text = text.replace(/(!?)\[([^\]\n]*)\]\(([^\s)]+)(?:\s+"[^"]*")?\)/g, (_, image, label, href) => {
      const url = safeURL(href);
      if (!url) return escape(label);
      return token(image ? `<img src="${escape(url)}" alt="${escape(label)}" loading="lazy">` : `<a href="${escape(url)}" rel="noopener noreferrer">${escape(label)}</a>`);
    });
    text = escape(text).replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>').replace(/__([^_\n]+)__/g, '<strong>$1</strong>').replace(/\*([^*\n]+)\*/g, '<em>$1</em>').replace(/~~([^~\n]+)~~/g, '<del>$1</del>');
    return text.replace(/\u0000(\d+)\u0000/g, (_, index) => tokens[Number(index)]);
  }
  function renderMarkdown(source, siteURL = '') {
    // Raw HTML stays text; Liquid is not executed in the editor.
    const lines = String(source).replace(/\{\{\s*site\.url\s*\}\}/g, siteURL)
      .replace(/\{%\s*include\s+toc\.html\s*%\}/g, '')
      .replace(/\{%\s*highlight\s+(\w+)\s*%\}/g, '```$1')
      .replace(/\{%\s*endhighlight\s*%\}/g, '```').replace(/\r\n/g, '\n').split('\n');
    const out = [];
    let i = 0;
    const special = (line) => /^(\s*$|#{1,6}\s|```|~~~|\s*[-*+]\s|\s*\d+\.\s|>\s?|---+$|\*\*\*+$)/.test(line);
    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) { i++; continue; }
      const fence = line.match(/^(`{3,}|~{3,})([\w+-]*)/);
      if (fence) {
        const code = []; i++;
        while (i < lines.length && !lines[i].startsWith(fence[1])) code.push(lines[i++]);
        i++;
        out.push(`<pre><code${fence[2] ? ` class="language-${escape(fence[2])}"` : ''}>${escape(code.join('\n'))}</code></pre>`); continue;
      }
      const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
      if (heading) { out.push(`<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`); i++; continue; }
      if (/^\s*(---+|\*\*\*+)\s*$/.test(line)) { out.push('<hr>'); i++; continue; }
      if (/^>/.test(line)) {
        const quote = [];
        while (i < lines.length && /^>/.test(lines[i])) quote.push(lines[i++].replace(/^>\s?/, ''));
        out.push(`<blockquote>${renderMarkdown(quote.join('\n'), siteURL)}</blockquote>`); continue;
      }
      if (/^\s*(?:[-*+]|\d+\.)\s/.test(line)) {
        const ordered = /^\s*\d+\./.test(line); const items = [];
        const pattern = ordered ? /^\s*\d+\.\s+(.+)/ : /^\s*[-*+]\s+(.+)/;
        while (i < lines.length && pattern.test(lines[i])) items.push(`<li>${inline(lines[i++].replace(pattern, '$1'))}</li>`);
        out.push(`<${ordered ? 'ol' : 'ul'}>${items.join('')}</${ordered ? 'ol' : 'ul'}>`); continue;
      }
      if (line.includes('|') && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
        const cells = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((cell) => inline(cell.trim()));
        const headers = cells(line); i += 2; const rows = [];
        while (i < lines.length && lines[i].includes('|') && lines[i].trim()) rows.push(`<tr>${cells(lines[i++]).map((cell) => `<td>${cell}</td>`).join('')}</tr>`);
        out.push(`<div class="table-scroll"><table><thead><tr>${headers.map((cell) => `<th>${cell}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`); continue;
      }
      const paragraph = [line]; i++;
      while (i < lines.length && !special(lines[i])) paragraph.push(lines[i++]);
      out.push(`<p>${inline(paragraph.join('\n')).replace(/ {2}\n/g, '<br>')}</p>`);
    }
    return out.join('\n');
  }
  function scalar(value) {
    const text = String(value || '').trim();
    if (text.startsWith('"')) { try { return JSON.parse(text); } catch { return text.slice(1, -1); } }
    return text.startsWith("'") ? text.slice(1, -1).replace(/''/g, "'") : text.replace(/\s+#.*$/, '');
  }
  function field(front, key) {
    const match = front.match(new RegExp(`^${key}:[ \\t]*(.*)$`, 'm'));
    return match ? scalar(match[1]) : '';
  }
  function parseDocument(text) {
    const normalized = String(text).replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
    const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
    const front = match ? match[1] : '';
    const tagsMatch = front.match(/^tags:[^\n]*(?:\n(?:[ \t]+[^\n]*|[ \t]*))*/m);
    const tags = tagsMatch ? tagsMatch[0].replace(/^tags:/, '').replace(/[\[\]'"\n]/g, '').replace(/^\s*-\s*/gm, '').split(',').map((s) => s.trim()).filter(Boolean).join(', ') : '';
    return { front, body: match ? normalized.slice(match[0].length) : normalized, title: field(front, 'title'), excerpt: field(front, 'excerpt'), tags, date: field(front, 'date') };
  }
  function setField(front, key, value) {
    const lines = front.split('\n'); const index = lines.findIndex((line) => line.startsWith(`${key}:`));
    const replacement = `${key}: ${value}`;
    if (index < 0) return `${front.trimEnd()}\n${replacement}`.trimStart();
    let end = index + 1;
    while (end < lines.length && (/^[ \t]+\S/.test(lines[end]) || !lines[end].trim())) end++;
    lines.splice(index, end - index, replacement);
    return lines.join('\n');
  }
  function serializeDocument({ original, title, excerpt, tags, date, body, newPost = false }) {
    const previous = parseDocument(original || '');
    let front = previous.front || `layout: post\ndate: ${date}`;
    if (newPost) { front = setField(front, 'date', JSON.stringify(date)); front = setField(front, 'layout', 'post'); }
    for (const [key, value] of Object.entries({ title, excerpt, tags })) {
      if (previous.front && String(value) === String(previous[key])) continue;
      front = setField(front, key, key === 'tags' ? JSON.stringify(String(value).split(',').map((s) => s.trim()).filter(Boolean)) : JSON.stringify(String(value)));
    }
    if (previous.body !== body || previous.title !== title || previous.excerpt !== excerpt || previous.tags !== tags) front = setField(front, 'last_modified_at', JSON.stringify(new Date().toISOString()));
    return `---\n${front}\n---\n${body}`;
  }
  function slugify(title) {
    return String(title).normalize('NFC').toLowerCase().trim().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/[\s-]+/g, '-').replace(/^-|-$/g, '').slice(0, 90);
  }
  const portfolioGroups = {
    woori: { title: '우리투자증권', url: '/portfolio/projects/woori/' },
    research: { title: '연구·논문', url: '/portfolio/research/' },
    hdc: { title: 'HDC랩스 프로젝트', url: '/portfolio/projects/hdc/' },
    shinhan: { title: '신한 금융권 AX', url: '/portfolio/projects/shinhan/' },
    personal: { title: '개인 프로젝트', url: '/portfolio/projects/personal/' }
  };
  const isPortfolioPath = (path) => /^portfolio\/(?:index\.md|(?:projects|research)\/[a-f0-9]{32}\/index\.md)$/.test(String(path));
  const profileKeys = ['display_name', 'english_name', 'professional_role', 'contact_email', 'contact_phone', 'github_url', 'cv_url'];
  function jsonField(front, key, fallback) {
    const match = front.match(new RegExp(`^${key}:[ \\t]*(.*)$`, 'm'));
    if (!match) return fallback;
    try { const value = JSON.parse(match[1]); if (Array.isArray(value)) return value; } catch { /* Validation happens before saving. */ }
    throw new Error(`${key} 형식을 읽지 못했습니다. 원본을 .md로 보관한 뒤 확인해 주세요.`);
  }
  function imageURL(value) {
    const url = String(value || '').trim();
    if (!url) return '';
    if (/^\/assets\/(?:notion|uploads|brands)\/[\w.-]+\.(?:png|jpe?g|webp|gif|svg)$/i.test(url) || (/^https:\/\//.test(url) && safeURL(url))) return url;
    throw new Error('이미지 주소는 HTTPS 또는 /assets/의 이미지 경로를 사용해 주세요.');
  }
  function normalizeExperience(items) {
    if (!Array.isArray(items) || items.length > 30) throw new Error('경력은 최대 30개까지 입력할 수 있습니다.');
    const result = items.map((item) => {
      if (!String(item.company || '').trim()) throw new Error('경력의 회사명을 입력해 주세요.');
      const website = String(item.website || '').trim();
      if (website && (!/^https:\/\//.test(website) || !safeURL(website))) throw new Error('회사 홈페이지는 HTTPS 주소를 사용해 주세요.');
      return { company: String(item.company).trim(), role: String(item.role || ''), period: String(item.period || ''), description: String(item.description || ''), current: !!item.current, logo_url: imageURL(item.logo_url), website };
    });
    if (result.filter((item) => item.current).length > 1) throw new Error('현재 재직 회사는 한 곳만 선택해 주세요.');
    return result;
  }
  function normalizeGroups(items) {
    if (!Array.isArray(items) || items.length !== Object.keys(portfolioGroups).length) throw new Error('프로젝트 분류 5개를 모두 유지해 주세요.');
    const seen = new Set();
    return items.map((item) => {
      const definition = portfolioGroups[item.id];
      if (!definition || seen.has(item.id) || !String(item.title || '').trim()) throw new Error('프로젝트 분류와 이름을 확인해 주세요.');
      seen.add(item.id);
      return { id: item.id, title: String(item.title).trim(), description: String(item.description || ''), url: definition.url, logo_url: imageURL(item.logo_url), cover_image: imageURL(item.cover_image) };
    });
  }
  function parsePortfolioDocument(text) {
    const result = parseDocument(text);
    for (const key of ['year', 'role', 'group_id', 'kind', 'cover_image', ...profileKeys]) result[key] = field(result.front, key);
    result.experience = jsonField(result.front, 'experience', []);
    result.portfolio_groups = jsonField(result.front, 'portfolio_groups', Object.entries(portfolioGroups).map(([id, group]) => ({ id, ...group, description: '', logo_url: '' })));
    result.featured = field(result.front, 'featured') === 'true';
    result.tags = field(result.front, 'tags_text');
    return result;
  }
  function serializePortfolioDocument(data) {
    const previous = parsePortfolioDocument(data.original || '');
    let front = previous.front;
    if (!isPortfolioPath(data.path)) throw new Error('올바른 포트폴리오 경로가 아닙니다.');
    const isProfile = data.path === 'portfolio/index.md';
    if (!front || data.newEntry) {
      if (isProfile) throw new Error('소개 페이지를 먼저 불러와 주세요.');
      if (!isPortfolioPath(data.path)) throw new Error('올바른 포트폴리오 경로가 아닙니다.');
      front = setField(front, 'layout', 'portfolio-entry');
      front = setField(front, 'permalink', JSON.stringify('/' + data.path.replace(/index\.md$/, '')));
      front = setField(front, 'source_id', JSON.stringify(data.path.split('/')[2]));
    }
    const metadata = { title: data.title, excerpt: data.excerpt };
    if (isProfile) {
      for (const key of profileKeys) metadata[key] = data[key] || '';
      if (data.experience !== undefined) front = setField(front, 'experience', JSON.stringify(normalizeExperience(data.experience)));
      if (data.portfolio_groups !== undefined) front = setField(front, 'portfolio_groups', JSON.stringify(normalizeGroups(data.portfolio_groups)));
    }
    else {
      const group = (data.groups || []).find((item) => item.id === data.group_id) || portfolioGroups[data.group_id];
      if (!group) throw new Error('포트폴리오 분류를 선택해 주세요.');
      Object.assign(metadata, { tags_text: data.tags || '', year: data.year || '', role: data.role || '', group_id: data.group_id, category: group.title, kind: data.kind || '', featured: !!data.featured });
      const cover = String(data.body || '').match(/!\[[^\]]*\]\([^\s)]*?(assets\/(?:notion|uploads)\/[\w.-]+\.(?:png|jpe?g|webp|gif))\)/i);
      metadata.cover_image = data.cover_image ? imageURL(data.cover_image) : cover ? '/' + cover[1] : '';
      if (!previous.front || data.newEntry || previous.group_id !== data.group_id) Object.assign(metadata, { parent_url: group.url, parent_title: group.title });
    }
    for (const [key, value] of Object.entries(metadata)) front = setField(front, key, JSON.stringify(typeof value === 'boolean' ? value : String(value ?? '')));
    front = setField(front, 'last_modified_at', JSON.stringify(new Date().toISOString()));
    return `---\n${front}\n---\n${data.body}`;
  }
  function toBase64(text) { return bytesToBase64(new TextEncoder().encode(text)); }
  function bytesToBase64(bytes) {
    let binary = ''; for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(binary);
  }
  function fromBase64(encoded) { return new TextDecoder().decode(Uint8Array.from(atob(encoded.replace(/\s/g, '')), (c) => c.charCodeAt(0))); }
  class GitHubClient {
    constructor({ owner, repo, branch, fetchImpl = globalThis.fetch }) {
      Object.assign(this, { owner, repo, branch });
      // Browser fetch requires its global receiver even when stored on a client.
      this.fetchImpl = fetchImpl.bind(globalThis);
      this.token = ''; this.user = null;
    }
    get prefix() { return `/repos/${encodeURIComponent(this.owner)}/${encodeURIComponent(this.repo)}`; }
    async request(path, options = {}) {
      if (!this.token) throw new Error('먼저 GitHub 계정으로 로그인해 주세요.');
      const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 20000);
      try {
        let response;
        try {
          // Keep browser preflight headers minimal: no optional API-version header.
          response = await this.fetchImpl(`https://api.github.com${path}`, { ...options, mode: 'cors', credentials: 'omit', cache: 'no-store', signal: controller.signal, headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${this.token}`, ...(options.body ? { 'Content-Type': 'application/json' } : {}) } });
        } catch (error) {
          if (error.name === 'AbortError') throw Object.assign(new Error('GitHub 응답 시간이 초과되었습니다. 글은 편집기에 남아 있습니다. 저장소의 반영 여부를 확인한 뒤 다시 시도해 주세요.'), { code: 'GITHUB_TIMEOUT' });
          if (error instanceof TypeError) {
            if (/illegal invocation|incorrect this|incompatible receiver/i.test(error.message)) throw Object.assign(new Error('브라우저 요청 처리 중 오류가 발생했습니다. 페이지를 강력 새로고침한 뒤 다시 로그인해 주세요. 작성 내용은 편집기에 남아 있습니다.'), { code: 'GITHUB_CLIENT_ERROR' });
            throw Object.assign(new Error('GitHub API 요청을 완료하지 못했습니다. 연결 차단 또는 브라우저 오류일 수 있으며, 토큰 인증 결과는 아직 확인되지 않았습니다. 작성 내용은 편집기에 남아 있습니다.'), { code: 'GITHUB_NETWORK_ERROR' });
          }
          throw error;
        }
        if (!response.ok) {
          const messages = { 401: '토큰이 만료되었거나 올바르지 않습니다. 다시 로그인해 주세요.', 403: '저장소 접근이 거부되었습니다. 토큰의 저장소 선택과 Contents: Read and write 권한, API 사용 한도를 확인해 주세요.', 404: '저장소 또는 글을 찾을 수 없습니다. 토큰의 저장소 접근 권한도 확인해 주세요.', 409: '다른 곳에서 글이 변경되었습니다. 현재 글을 .md로 내려받은 뒤 최신 글을 다시 열어 주세요.', 422: '저장할 수 없습니다. 파일 이름, 날짜와 브랜치 보호 규칙을 확인해 주세요.' };
          const error = new Error(messages[response.status] || `GitHub 요청에 실패했습니다 (${response.status}). 잠시 후 다시 시도해 주세요.`); error.status = response.status; throw error;
        }
        try { return response.status === 204 ? null : await response.json(); }
        catch (error) {
          if (error.name === 'AbortError') throw Object.assign(new Error('GitHub 응답 시간이 초과되었습니다. 글은 편집기에 남아 있습니다. 저장소의 반영 여부를 확인한 뒤 다시 시도해 주세요.'), { code: 'GITHUB_TIMEOUT' });
          throw Object.assign(new Error('GitHub 응답을 읽을 수 없습니다. 잠시 후 다시 시도해 주세요. 작성 내용은 편집기에 남아 있습니다.'), { code: 'GITHUB_RESPONSE_ERROR' });
        }
      } finally { clearTimeout(timer); }
    }
    async checkConnection() {
      const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 8000);
      try {
        // Deliberately omit all authentication headers, even when already logged in.
        const response = await this.fetchImpl('https://api.github.com/zen', { mode: 'cors', credentials: 'omit', cache: 'no-store', signal: controller.signal });
        return { reachable: true, status: response.status };
      } catch (error) {
        return { reachable: false, code: error.name === 'AbortError' ? 'GITHUB_TIMEOUT' : 'GITHUB_NETWORK_ERROR' };
      } finally { clearTimeout(timer); }
    }
    async login(token, { onProgress = () => {} } = {}) {
      this.logout();
      const value = String(token || '').trim();
      if (!value || !/^[\x21-\x7e]+$/.test(value)) throw Object.assign(new Error('토큰 안에 공백·줄바꿈·숨은 문자가 있거나 값이 비어 있습니다. 토큰 문자열만 다시 붙여넣어 주세요.'), { code: 'GITHUB_TOKEN_FORMAT', stage: 'input' });
      this.token = value;
      let stage = 'account';
      try {
        onProgress(stage);
        const user = await this.request('/user');
        if (user.login.toLowerCase() !== this.owner.toLowerCase()) throw new Error(`${this.owner} 계정으로만 글을 관리할 수 있습니다.`);
        stage = 'repository'; onProgress(stage);
        const repo = await this.request(this.prefix);
        if (!repo.permissions?.push) throw new Error('이 계정에 저장소 쓰기 권한이 없습니다. 토큰 권한을 확인해 주세요.');
        this.defaultBranch = repo.default_branch || this.branch;
        this.user = user; return user;
      } catch (error) { error.stage = stage; this.logout(); throw error; }
    }
    logout() { this.token = ''; this.user = null; }
    contentPath(path) { return `${this.prefix}/contents/${path.split('/').map(encodeURIComponent).join('/')}`; }
    async read(path) { return this.request(`${this.contentPath(path)}?ref=${encodeURIComponent(this.branch)}`); }
    assertWrite(path) {
      if (!this.user) throw new Error('먼저 GitHub 계정으로 로그인해 주세요.');
      if (!/^_posts\/\d{4}-\d{2}-\d{2}-[^/\\]+\.(md|markdown)$/i.test(path) && !/^assets\/uploads\/[\w.-]+\.(png|jpe?g|gif|webp|pdf)$/i.test(path) && !isPortfolioPath(path)) throw new Error('허용되지 않은 파일 경로입니다.');
    }
    async write(path, content, sha) {
      this.assertWrite(path);
      if (!sha) {
        try { await this.read(path); const error = new Error('같은 이름의 파일이 이미 있습니다. 기존 글을 열거나 다른 파일 이름을 사용해 주세요.'); error.status = 409; throw error; }
        catch (error) { if (error.status !== 404) throw error; }
      }
      return this.request(this.contentPath(path), { method: 'PUT', body: JSON.stringify({ message: `${sha ? 'Update' : 'Add'} ${path}`, content, branch: this.branch, ...(sha ? { sha } : {}) }) });
    }
    async remove(path, sha) {
      this.assertWrite(path);
      if (!/^_posts\/\d{4}-\d{2}-\d{2}-[^/\\]+\.(md|markdown)$/i.test(path) && !(isPortfolioPath(path) && path !== 'portfolio/index.md')) throw new Error('게시글과 포트폴리오 상세 항목만 삭제할 수 있습니다.');
      if (!sha) throw new Error('삭제할 글을 먼저 불러와 주세요.');
      return this.request(this.contentPath(path), { method: 'DELETE', body: JSON.stringify({ message: `Delete ${path}`, sha, branch: this.branch }) });
    }
    async listPortfolio() {
      const result = await this.request(`${this.prefix}/git/trees/${encodeURIComponent(this.branch)}?recursive=1`);
      if (result.truncated) throw new Error('저장소 파일 목록이 너무 큽니다. GitHub에서 포트폴리오 경로를 확인해 주세요.');
      if (!Array.isArray(result.tree)) throw new Error('포트폴리오 목록을 읽지 못했습니다.');
      return result.tree.filter((file) => file.type === 'blob' && isPortfolioPath(file.path));
    }
    async deploymentChanges(publishedCommit) {
      if (!this.user) throw new Error('먼저 관리자 계정으로 로그인해 주세요.');
      if (!/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(publishedCommit)) throw new Error('공개된 사이트의 배포 버전을 확인할 수 없습니다.');
      const head = await this.request(`${this.prefix}/git/ref/heads/${this.branch.split('/').map(encodeURIComponent).join('/')}`);
      const commit = head.object.sha;
      if (commit === publishedCommit) return { commit, files: [], truncated: false };
      const comparison = await this.request(`${this.prefix}/compare/${publishedCommit}...${commit}`);
      if (comparison.status === 'diverged' || comparison.status === 'behind' || !Array.isArray(comparison.files)) throw new Error('공개 버전과 저장소의 변경 목록을 비교할 수 없습니다.');
      return { commit, files: comparison.files.map(file => ({ path: file.filename, status: file.status, sha: file.sha })), truncated: comparison.files.length >= 300 };
    }
    async requestDeployment() {
      if (!this.user) throw new Error('먼저 관리자 계정으로 로그인해 주세요.');
      if (this.defaultBranch && this.branch !== this.defaultBranch) throw new Error('배포 대상은 저장소의 기본 브랜치여야 합니다. 관리자 설정을 확인해 주세요.');
      // repository_dispatch uses the existing Contents: write permission.
      return this.request(`${this.prefix}/dispatches`, { method: 'POST', body: JSON.stringify({ event_type: 'publish-site', client_payload: { branch: this.branch } }) });
    }
  }
  return { escape, safeURL, renderMarkdown, parseDocument, serializeDocument, parsePortfolioDocument, serializePortfolioDocument, isPortfolioPath, profileKeys, portfolioGroups, imageURL, normalizeExperience, normalizeGroups, slugify, toBase64, fromBase64, bytesToBase64, GitHubClient };
});
