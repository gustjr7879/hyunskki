'use strict';
(() => {
  const root = document.getElementById('blog-editor');
  if (!root) return;
  const C = window.BlogEditor;
  const $ = (id) => document.getElementById(id);
  const editorVersion = '20261211-batch-deploy';
  const fields = { title: $('post-title'), excerpt: $('post-excerpt'), tags: $('post-tags'), date: $('post-date'), slug: $('post-slug'), body: $('post-body') };
  const extraFields = { group_id: $('portfolio-group'), year: $('portfolio-year'), role: $('portfolio-role'), kind: $('portfolio-kind'), cover_image: $('portfolio-cover_image'), featured: $('portfolio-featured'), ...Object.fromEntries(C.profileKeys.map((key) => [key, $(`portfolio-${key}`)])) };
  const params = new URLSearchParams(location.search);
  let contentType = params.get('mode') === 'portfolio' || C.isPortfolioPath(params.get('edit')) ? 'portfolio' : 'blog';
  let newPortfolioPath = '', knownTitles = {};
  const isPortfolio = () => contentType === 'portfolio';
  const client = new C.GitHubClient({ owner: root.dataset.owner, repo: root.dataset.repo, branch: root.dataset.branch });
  const storageKey = `hyunskki:drafts:${root.dataset.owner}/${root.dataset.repo}`;
  let state = { path: '', sha: '', original: '' };
  let busy = false, dirty = false, slugEdited = false, posts = [], timer;
  let deploymentRequested = false, deploymentKnown = false, deploymentFiles = [];
  let blockMode = true, imageTarget = null, imageIsLogo = false, groupsFromRepository = false;
  let activeGroups = Object.entries(C.portfolioGroups).map(([id, group]) => ({ id, ...group, description: '', logo_url: '' }));
  let pageModel = { experience: [], portfolio_groups: activeGroups };
  const uploadPreviews = new Map();
  function uploadPath(url) {
    try {
      const resolved = new URL(url, root.dataset.siteurl), site = new URL(root.dataset.siteurl);
      if (resolved.origin !== site.origin) return '';
      const path = resolved.pathname.replace(new RegExp(`^${root.dataset.baseurl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/`), '/');
      return /^\/assets\/uploads\/[^/]+\.(png|jpe?g|gif|webp)$/i.test(path) ? path : '';
    } catch { return ''; }
  }
  function rememberUpload(path, blob) {
    if (!(blob instanceof Blob) || !URL.createObjectURL) return;
    const key = uploadPath('/' + path.replace(/^\//, ''));
    if (!key) return;
    if (uploadPreviews.has(key)) URL.revokeObjectURL(uploadPreviews.get(key));
    uploadPreviews.set(key, URL.createObjectURL(blob));
  }
  function assetURL(url) { return uploadPreviews.get(uploadPath(url)) || (url.startsWith('/assets/') ? root.dataset.baseurl + url : url); }
  function renderMarkdown(body, siteurl = root.dataset.siteurl) {
    return C.renderMarkdown(body, siteurl).replace(/(<img\b[^>]*\bsrc=")([^"]+)(")/g, (match, before, url, after) => {
      const cached = uploadPreviews.get(uploadPath(url));
      return cached ? before + C.escape(cached) + after : match;
    });
  }
  async function warmUploadPreviews() {
    const referenced = new Set([...renderMarkdown(fields.body.value).matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)].map(match => uploadPath(match[1])));
    for (const item of [...pageModel.experience, ...pageModel.portfolio_groups]) for (const key of ['logo_url', 'cover_image']) if (item[key]) referenced.add(uploadPath(item[key]));
    for (const file of deploymentFiles) {
      const key = '/' + file.path;
      if (!referenced.has(key) || uploadPreviews.has(key) || file.status === 'removed' || !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(file.sha)) continue;
      try {
        const data = await client.request(`${client.prefix}/git/blobs/${file.sha}`);
        if (data.encoding !== 'base64' || !data.content) continue;
        const bytes = Uint8Array.from(atob(data.content.replace(/\s/g, '')), char => char.charCodeAt(0));
        const extension = file.path.split('.').pop().toLowerCase();
        rememberUpload(file.path, new Blob([bytes], { type: `image/${extension === 'jpg' ? 'jpeg' : extension}` }));
      } catch { /* A missing preview must not block editing or deployment. */ }
    }
    preview(); pageEditor.refreshPreviews();
  }
  const pageEditor = new window.PageEditor.Editor({ element: $('profile-page-editor'), baseurl: root.dataset.baseurl, renderMarkdown, assetURL, onUpload: requestImage, onChange: () => {
    try { const data = pageEditor.get(); pageModel = { experience: data.experience, portfolio_groups: data.portfolio_groups }; fields.body.value = data.body; activeGroups = data.portfolio_groups; changed(); }
    catch (error) { dirty = true; message(error.message, 'error'); }
  } });
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  function message(text, kind = 'info', target = 'editor-message') { $(target).textContent = text; $(target).dataset.kind = kind; }
  function values() { return { ...Object.fromEntries(Object.entries({ ...fields, ...extraFields }).map(([key, input]) => [key, key === 'featured' ? input.checked : input.value])), portfolio_path: newPortfolioPath, ...pageModel, groups: activeGroups }; }
  function currentPath() { return state.path || (isPortfolio() ? newPortfolioPath : `_posts/${fields.date.value}-${fields.slug.value || C.slugify(fields.title.value) || 'untitled'}.md`); }
  function documentText() {
    const data = values();
    if (state.path === 'portfolio/index.md' && blockMode) Object.assign(data, pageEditor.get());
    return isPortfolio() ? C.serializePortfolioDocument({ ...data, original: state.original, path: currentPath(), newEntry: !state.sha }) : C.serializeDocument({ ...data, original: state.original, newPost: !state.path });
  }
  function draftID() { return state.path || (isPortfolio() ? 'portfolio:new' : 'new'); }
  function updateAccess() {
    const authenticated = !!client.user;
    $('editor-workspace').hidden = !authenticated;
    $('editor-workspace').inert = !authenticated;
    $('login-required').hidden = authenticated;
    $('logout').hidden = !authenticated;
    $('reload-posts').hidden = !authenticated;
    updateDeployButton();
  }
  function updateContext() {
    updateAccess();
    const profile = isPortfolio() && state.path === 'portfolio/index.md';
    $('content-type').value = contentType;
    $('blog-date-field').hidden = isPortfolio(); $('blog-slug-field').hidden = isPortfolio();
    $('portfolio-fields').hidden = !isPortfolio() || profile; $('profile-fields').hidden = !profile;
    $('post-tags-field').hidden = profile;
    $('profile-edit-controls').hidden = !profile;
    $('profile-page-editor').hidden = !profile || !blockMode;
    $('writing-panes').hidden = profile && blockMode; $('writing-toolbar').hidden = profile && blockMode;
    $('profile-edit-mode').textContent = blockMode ? 'Markdown으로 편집' : '블록으로 편집';
    $('new-post').textContent = isPortfolio() ? '새 포트폴리오 항목' : '새 글 쓰기';
    $('delete-post').textContent = isPortfolio() ? '항목 삭제' : '글 삭제';
    $('editor-search').placeholder = isPortfolio() ? '소개·프로젝트 찾기' : '글 찾기';
    $('publish-post').textContent = '배포 대기에 저장';
    $('delete-post').hidden = !state.sha || !client.user || profile;
  }
  function drafts() { try { return JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch { return {}; } }
  function recovery() { $('draft-recovery').hidden = !drafts()[draftID()]; }
  function saveDraft() {
    clearTimeout(timer);
    if (!dirty) return true;
    try {
      const all = drafts(); all[draftID()] = { ...state, ...values(), updated: Date.now() };
      localStorage.setItem(storageKey, JSON.stringify(all));
      $('draft-status').textContent = `${new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })} · 이 기기에 임시저장됨`;
      return true;
    } catch { $('draft-status').textContent = '기기에 임시저장할 수 없습니다. .md로 내려받아 보관해 주세요.'; return false; }
  }
  function removeDraft(id = draftID()) {
    try { const all = drafts(); delete all[id]; localStorage.setItem(storageKey, JSON.stringify(all)); } catch { /* Export remains available. */ }
    recovery();
  }
  function setBusy(value) {
    busy = value;
    root.querySelectorAll('button,input,textarea,select').forEach((input) => { input.disabled = value; });
    fields.date.readOnly = !!state.path; fields.slug.readOnly = !!state.path;
    updateDeployButton();
  }
  function updateDeployButton() {
    $('deploy-site').disabled = busy || !client.user || deploymentRequested || (deploymentKnown && deploymentFiles.length === 0);
    $('deploy-site').textContent = deploymentRequested ? '배포 요청됨' : '배포하기';
  }
  async function refreshDeployment({ recheck = false } = {}) {
    if (!client.user) return;
    if (recheck) deploymentRequested = false;
    $('deployment-status').textContent = '배포 대기 변경 사항을 확인하는 중…';
    const controller = new AbortController(), timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(`${root.dataset.baseurl}/assets/deployment.json`, { credentials: 'omit', cache: 'no-store', signal: controller.signal });
      const published = response.ok ? await response.json() : null;
      if (!published || !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(published.commit)) throw new Error('공개 사이트의 배포 버전 정보가 없습니다.');
      const pending = await client.deploymentChanges(published.commit);
      deploymentFiles = pending.files; deploymentKnown = true;
      $('deployment-files').replaceChildren();
      const labels = { added: '추가', modified: '수정', removed: '삭제', renamed: '이름 변경' };
      for (const file of pending.files) {
        const row = document.createElement('li'); row.textContent = `${labels[file.status] || '변경'} · ${file.path}`; $('deployment-files').append(row);
      }
      $('deployment-files-panel').hidden = pending.files.length === 0;
      if (!pending.files.length) { deploymentRequested = false; message('', 'info', 'deployment-message'); }
      $('deployment-status').textContent = pending.files.length ? `배포 대기 ${pending.files.length}${pending.truncated ? '개 이상' : '개'} · 공개 사이트에는 아직 반영되지 않았습니다.` : '저장된 변경 사항이 모두 공개 사이트에 반영되어 있습니다.';
      await warmUploadPreviews();
    } catch (error) {
      deploymentKnown = false; deploymentFiles = [];
      $('deployment-files-panel').hidden = true;
      $('deployment-status').textContent = '배포 대기 목록을 확인하지 못했습니다. 저장된 변경 사항은 보관되며 배포하기로 전체 반영할 수 있습니다.';
    } finally { clearTimeout(timeout); }
    updateDeployButton();
  }
  $('refresh-deployment').addEventListener('click', async () => {
    if (busy || !client.user) return;
    setBusy(true); try { await refreshDeployment({ recheck: true }); } finally { setBusy(false); }
  });
  $('deploy-site').addEventListener('click', async () => {
    if (busy || !client.user || deploymentRequested || (deploymentKnown && !deploymentFiles.length)) return;
    if (dirty) { message('현재 편집 내용을 먼저 배포 대기에 저장해 주세요. 저장된 내용만 배포할 수 있습니다.', 'error', 'deployment-message'); return; }
    setBusy(true); message('저장된 변경 사항의 배포를 요청하는 중…', 'info', 'deployment-message');
    try {
      await client.requestDeployment(); deploymentRequested = true;
      message('배포를 요청했습니다. 완료 여부는 GitHub의 배포 진행 화면에서 확인해 주세요. 아직 공개 반영이 완료된 것은 아닙니다.', 'info', 'deployment-message');
    } catch (error) { message(`배포 요청에 실패했습니다. 저장한 변경 사항은 유지됩니다. ${error.message}`, 'error', 'deployment-message'); }
    finally { setBusy(false); }
  });
  function preview() {
    // The shared renderer escapes raw HTML and allows only safe URL protocols.
    $('markdown-preview').innerHTML = renderMarkdown(fields.body.value);
    $('file-path').textContent = currentPath();
  }
  function changed() {
    dirty = true; preview(); clearTimeout(timer); timer = setTimeout(saveDraft, 500);
  }
  function allowSwitch() {
    if (busy) return false;
    if (!dirty) return true;
    if (!saveDraft()) return window.confirm('이 기기에 임시저장하지 못했습니다. 이동하면 현재 편집 내용이 사라집니다. 그래도 이동할까요?');
    return window.confirm('현재 글은 이 기기에 임시저장됩니다. 다른 글로 이동할까요?');
  }
  function loadFields(data, nextState = { path: '', sha: '', original: '' }, isDraft = false) {
    clearTimeout(timer); state = nextState;
    Object.entries(fields).forEach(([key, input]) => { input.value = data[key] || (key === 'date' ? today() : ''); });
    Object.entries(extraFields).forEach(([key, input]) => { input.value = data[key] || (key === 'group_id' ? 'personal' : ''); });
    extraFields.featured.checked = !!data.featured;
    if (state.path === 'portfolio/index.md') {
      pageModel = { experience: data.experience || [], portfolio_groups: data.portfolio_groups || activeGroups };
      activeGroups = pageModel.portfolio_groups;
      groupsFromRepository = true;
      pageEditor.set({ body: data.body || '', ...pageModel });
    } else pageModel = { experience: [], portfolio_groups: activeGroups };
    populateGroups(extraFields.group_id.value);
    newPortfolioPath = C.isPortfolioPath(data.portfolio_path) ? data.portfolio_path : `portfolio/${extraFields.group_id.value === 'research' ? 'research' : 'projects'}/${crypto.randomUUID().replace(/-/g, '')}/index.md`;
    fields.date.readOnly = !!state.path; fields.slug.readOnly = !!state.path;
    dirty = isDraft; slugEdited = !!data.slug;
    updateContext();
    $('draft-status').textContent = isDraft ? '임시 글을 복원했습니다.' : '이 기기에 자동 임시저장';
    preview(); recovery(); renderPosts();
  }
  function populateGroups(selected) {
    extraFields.group_id.replaceChildren();
    activeGroups.forEach(group => { const option = document.createElement('option'); option.value = group.id; option.textContent = group.title; extraFields.group_id.append(option); });
    extraFields.group_id.value = activeGroups.some(group => group.id === selected) ? selected : 'personal';
  }
  function renderPosts() {
    const query = $('editor-search').value.trim().toLowerCase(); const list = $('editor-posts'); list.replaceChildren();
    for (const post of posts.filter((post) => `${post.name} ${post.path}`.toLowerCase().includes(query))) {
      const button = document.createElement('button'); button.type = 'button';
      button.textContent = post.name.replace(/\.(md|markdown)$/i, '').replace(/^(\d{4}-\d{2}-\d{2})-/, '$1 · ');
      button.setAttribute('aria-current', String(state.path === post.path));
      button.addEventListener('click', () => { if (allowSwitch()) return openPost(post.path); }); list.append(button);
    }
    if (client.user && !list.childElementCount) {
      const p = document.createElement('p'); p.className = 'sidebar-hint'; p.textContent = query ? '일치하는 글이 없습니다.' : '아직 글이 없습니다.'; list.append(p);
    }
  }
  async function refreshPosts() {
    try {
      let list;
      if (isPortfolio()) {
        const [tree, catalog, settings] = await Promise.all([client.listPortfolio(), fetch(`${root.dataset.baseurl}/portfolio/catalog.json`, { credentials: 'omit', cache: 'no-store' }).then((r) => r.ok ? r.json() : []).catch(() => []), fetch(`${root.dataset.baseurl}/portfolio/settings.json`, { credentials: 'omit', cache: 'no-store' }).then(r => r.ok ? r.json() : {}).catch(() => ({}))]);
        if (!groupsFromRepository && Array.isArray(settings.groups) && settings.groups.length) { activeGroups = C.normalizeGroups(settings.groups); populateGroups(extraFields.group_id.value); }
        const labels = Object.fromEntries((Array.isArray(catalog) ? catalog : []).map((item) => [item.path, item.title]));
        list = tree.map((item) => ({ ...item, type: 'file', name: knownTitles[item.path] || labels[item.path] || (item.path === 'portfolio/index.md' ? '소개 · 프로필' : item.path.split('/')[2]) }));
      } else list = await client.read('_posts');
      if (!Array.isArray(list)) throw new Error('글 목록을 읽을 수 없습니다. 저장소의 _posts 폴더를 확인해 주세요.');
      posts = list.filter((file) => file.type === 'file' && (isPortfolio() ? C.isPortfolioPath(file.path) : /\.(md|markdown)$/i.test(file.name))).sort((a, b) => a.path === 'portfolio/index.md' ? -1 : b.path === 'portfolio/index.md' ? 1 : b.name.localeCompare(a.name));
      $('posts-hint').textContent = isPortfolio() ? `${posts.length}개 · 소개 / 프로젝트 / 논문` : `${posts.length}개의 글 · 최신순`;
      if (list.length >= 1000) $('posts-hint').textContent += ' · GitHub 목록 제한으로 일부 글이 생략될 수 있습니다.';
      renderPosts(); return true;
    } catch (error) { message(`글 목록을 불러오지 못했습니다. ${error.message}`, 'error'); return false; }
  }
  async function openPost(path) {
    if (!/^_posts\/[^/\\]+\.(md|markdown)$/i.test(path) && !C.isPortfolioPath(path)) { message('올바른 글 경로가 아닙니다.', 'error'); return; }
    setBusy(true); message('글을 불러오는 중…');
    try {
      const file = await client.read(path);
      if (!file.content || file.encoding !== 'base64') throw new Error('이 글은 편집기에서 읽을 수 없습니다. GitHub에서 파일 크기와 형식을 확인해 주세요.');
      const original = C.fromBase64(file.content); const parsed = isPortfolio() ? C.parsePortfolioDocument(original) : C.parseDocument(original);
      if (isPortfolio()) knownTitles[path] = parsed.title;
      loadFields({ ...parsed, date: parsed.date.slice(0, 10) || path.slice(7, 17), slug: path.replace(/^_posts\/\d{4}-\d{2}-\d{2}-/, '').replace(/\.(md|markdown)$/i, '') }, { path, sha: file.sha, original });
      if (path === 'portfolio/index.md') pageEditor.focusPanel(params.get('panel'), params.has('block') ? Number(params.get('block')) - 2 : undefined);
      message('글을 불러왔습니다. 수정한 뒤 저장해 주세요.'); fields.title.focus();
      await warmUploadPreviews();
    } catch (error) { message(error.message, 'error'); }
    finally { setBusy(false); }
  }
  function insert(before, after = '', placeholder = '내용') {
    const input = fields.body; const start = input.selectionStart; const end = input.selectionEnd;
    const selected = input.value.slice(start, end) || placeholder;
    input.setRangeText(before + selected + after, start, end, 'end'); input.focus();
    input.setSelectionRange(start + before.length, start + before.length + selected.length); changed();
  }
  const formats = {
    heading: () => insert((fields.body.selectionStart && fields.body.value[fields.body.selectionStart - 1] !== '\n' ? '\n' : '') + '## ', '', '소제목'),
    bold: () => insert('**', '**'), italic: () => insert('*', '*'),
    quote: () => insert('\n> ', '\n', '인용문'), list: () => insert('\n- ', '\n', '목록 항목'),
    link: () => insert('[', '](https://example.com)', '링크 이름'), code: () => insert('\n```python\n', '\n```\n', '# 코드를 입력하세요')
  };
  async function showConnectionCheck(failure = null) {
    const result = $('connection-result'); result.hidden = false;
    result.textContent = '이 페이지에서 GitHub API에 연결할 수 있는지 확인하는 중…';
    const check = await client.checkConnection();
    const lines = [`관리자 버전: ${editorVersion}`];
    if (failure) lines.push(`실패 단계: ${failure.stage === 'repository' ? '저장소 권한 확인' : '계정 확인'} · ${failure.code || 'UNKNOWN'}`);
    if (check.reachable) {
      lines.push(`토큰 없는 API 요청: 응답 수신 (HTTP ${check.status})`);
      if (failure) lines.push('기본 API는 응답하지만 로그인 요청은 완료되지 않았습니다. 브라우저 Console의 api.github.com 관련 오류를 확인해 주세요. 토큰과 요청 헤더는 공유하지 마세요.');
    } else {
      lines.push(`토큰 없는 API 요청: 응답 미수신 (${check.code})`);
      lines.push('API 직접 열기는 되는데 이 검사가 실패하면, 관리자 페이지에서 보내는 요청이 차단되는지 브라우저 Console에서 확인해야 합니다.');
    }
    result.textContent = lines.join('\n');
  }
  $('check-connection').addEventListener('click', async () => {
    if (busy) return;
    setBusy(true);
    try { await showConnectionCheck(); } finally { setBusy(false); }
  });
  $('login-form').addEventListener('submit', async (event) => {
    event.preventDefault(); if (busy) return;
    const token = $('github-token').value; $('github-token').value = '';
    $('connection-result').hidden = true;
    setBusy(true); message('계정과 저장소 권한을 확인하는 중…', 'info', 'login-message');
    try {
      const user = await client.login(token, { onProgress: stage => message(stage === 'account' ? '1/2 · GitHub 계정을 확인하는 중…' : '2/2 · 저장소 쓰기 권한을 확인하는 중…', 'info', 'login-message') });
      $('account-state').textContent = `${user.login} · 연결됨`;
      $('logout').hidden = false; $('reload-posts').hidden = false;
      updateContext();
      $('auth-summary').textContent = `${user.login} 계정 연결됨`;
      message('로그인되었습니다.', 'info', 'login-message'); $('auth-panel').open = false;
      await refreshPosts();
      const edit = new URLSearchParams(location.search).get('edit');
      if (edit && !state.path && !dirty) await openPost(edit);
      await refreshDeployment();
    } catch (error) {
      client.logout(); updateAccess();
      $('account-state').textContent = '관리자 로그인 필요';
      $('delete-post').hidden = true;
      $('auth-summary').textContent = 'GitHub 계정으로 연결'; posts = []; renderPosts();
      $('posts-hint').textContent = '로그인하면 기존 글을 불러옵니다.';
      message(error.message, 'error', 'login-message');
      if (['GITHUB_NETWORK_ERROR', 'GITHUB_TIMEOUT', 'GITHUB_CLIENT_ERROR'].includes(error.code)) await showConnectionCheck(error);
    }
    finally { setBusy(false); }
  });
  $('logout').addEventListener('click', () => {
    saveDraft();
    client.logout(); posts = []; renderPosts();
    deploymentRequested = false; deploymentKnown = false; deploymentFiles = []; updateDeployButton();
    for (const url of uploadPreviews.values()) URL.revokeObjectURL(url);
    uploadPreviews.clear();
    updateAccess();
    $('account-state').textContent = '관리자 로그인 필요';
    $('delete-post').hidden = true;
    $('posts-hint').textContent = '로그인하면 기존 글을 불러옵니다.';
    $('auth-summary').textContent = 'GitHub 계정으로 연결'; $('auth-panel').open = true;
    message('로그아웃했습니다. 편집기는 다시 로그인하면 표시됩니다.', 'info', 'login-message');
  });
  $('new-post').addEventListener('click', () => { if (allowSwitch()) { loadFields({}); message(''); history.replaceState(null, '', `${location.pathname}?mode=${contentType}`); fields.title.focus(); } });
  $('content-type').addEventListener('change', async () => {
    const desired = $('content-type').value;
    if (busy || !allowSwitch()) { $('content-type').value = contentType; return; }
    contentType = desired === 'portfolio' ? 'portfolio' : 'blog'; posts = []; loadFields({}); message('');
    history.replaceState(null, '', `${location.pathname}?mode=${contentType}`);
    if (client.user) { setBusy(true); try { await refreshPosts(); } finally { setBusy(false); } }
  });
  $('profile-edit-mode').addEventListener('click', () => {
    try {
      if (blockMode) { const data = pageEditor.get(); fields.body.value = data.body; pageModel = { experience: data.experience, portfolio_groups: data.portfolio_groups }; }
      else pageEditor.set({ body: fields.body.value, ...pageModel });
      blockMode = !blockMode; updateContext();
    } catch (error) { message(error.message, 'error'); }
  });
  $('reload-posts').addEventListener('click', async () => { if (busy) return; setBusy(true); try { await refreshPosts(); } finally { setBusy(false); } });
  $('editor-search').addEventListener('input', renderPosts);
  fields.title.addEventListener('input', () => { if (!state.path && !slugEdited) fields.slug.value = C.slugify(fields.title.value); });
  fields.slug.addEventListener('input', () => { slugEdited = true; });
  Object.values({ ...fields, ...extraFields }).forEach((input) => input.addEventListener('input', changed));
  extraFields.group_id.addEventListener('change', () => { if (!state.path) newPortfolioPath = newPortfolioPath.replace(/\/(research|projects)\//, extraFields.group_id.value === 'research' ? '/research/' : '/projects/'); changed(); });
  root.querySelectorAll('[data-format]').forEach((button) => button.addEventListener('click', () => formats[button.dataset.format]()));
  root.querySelectorAll('button[data-mode]').forEach((button) => button.addEventListener('click', () => {
    $('writing-panes').dataset.mode = button.dataset.mode;
    root.querySelectorAll('button[data-mode]').forEach((item) => item.setAttribute('aria-pressed', String(item === button))); preview();
  }));
  document.addEventListener('keydown', (event) => {
    if (!client.user) return;
    if (!(event.ctrlKey || event.metaKey) || busy) return;
    const key = event.key.toLowerCase();
    if (key === 's') { event.preventDefault(); saveDraft(); }
    if (document.activeElement === fields.body && ['b', 'i'].includes(key)) { event.preventDefault(); formats[key === 'b' ? 'bold' : 'italic'](); }
  });
  fields.body.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') { event.preventDefault(); insert('  ', '', ''); }
    if (event.key === 'Enter' && !event.shiftKey && !event.ctrlKey && !event.metaKey) {
      const cursor = fields.body.selectionStart;
      if (cursor !== fields.body.selectionEnd) return;
      const line = fields.body.value.slice(0, cursor).split('\n').pop();
      const list = line.match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
      if (!list) return;
      event.preventDefault();
      if (!list[3].trim()) fields.body.setRangeText('\n', cursor - line.length, cursor, 'end');
      else fields.body.setRangeText(`\n${list[1]}${/\d/.test(list[2]) ? `${parseInt(list[2], 10) + 1}.` : list[2]} `, cursor, cursor, 'end');
      changed();
    }
  });
  $('restore-draft').addEventListener('click', () => {
    const data = drafts()[draftID()]; if (!data) return;
    if (dirty && !confirm('현재 편집 내용 대신 임시 글을 불러올까요?')) return;
    const path = typeof data.path === 'string' && (/^_posts\/[^/\\]+\.(md|markdown)$/i.test(data.path) || C.isPortfolioPath(data.path)) ? data.path : '';
    if (path && C.isPortfolioPath(path) !== isPortfolio()) { message('현재 선택한 공간의 임시 글이 아닙니다.', 'error'); return; }
    loadFields(data, { path, sha: typeof data.sha === 'string' ? data.sha : '', original: typeof data.original === 'string' ? data.original : '' }, true);
    $('draft-recovery').hidden = true;
  });
  $('discard-draft').addEventListener('click', () => { if (confirm('이 기기에 저장된 임시 글을 지울까요? 현재 편집 내용은 그대로 남습니다.')) removeDraft(); });
  $('download-markdown').addEventListener('click', () => {
    try {
      const url = URL.createObjectURL(new Blob([documentText()], { type: 'text/markdown;charset=utf-8' }));
      const anchor = document.createElement('a'); anchor.href = url; anchor.download = currentPath().split('/').pop(); anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) { message(error.message, 'error'); }
  });
  $('import-markdown').addEventListener('click', () => { if (allowSwitch()) $('markdown-file').click(); });
  $('markdown-file').addEventListener('change', async (event) => {
    const file = event.target.files[0]; event.target.value = ''; if (!file) return;
    if (file.size > 900000) { message('마크다운은 900KB 이하 파일을 가져올 수 있습니다.', 'error'); return; }
    try {
      const original = await file.text(); const parsed = isPortfolio() ? C.parsePortfolioDocument(original) : C.parseDocument(original);
      // Imports are always a new post; they never silently overwrite an open post.
      loadFields({ ...parsed, title: parsed.title || file.name.replace(/\.(md|markdown)$/i, ''), date: today(), slug: '' }, { path: '', sha: '', original }, true);
      fields.slug.value = C.slugify(fields.title.value);
      // New publication uses the selected date, while custom metadata stays intact.
      changed(); message('새 글로 가져왔습니다. 제목과 발행일을 확인한 뒤 발행해 주세요.');
    } catch { message('파일을 읽지 못했습니다. UTF-8 마크다운 파일인지 확인해 주세요.', 'error'); }
  });
  function requestImage(target = null, { logo = false } = {}) {
    if (!client.user) { message('이미지를 업로드하려면 먼저 GitHub 계정으로 로그인해 주세요.', 'error'); $('auth-panel').open = true; return; }
    imageTarget = target; imageIsLogo = logo;
    $('image-file').click();
  }
  $('upload-image').addEventListener('click', () => requestImage());
  $('upload-cover').addEventListener('click', () => requestImage(url => { extraFields.cover_image.value = url; changed(); }));
  $('image-file').addEventListener('change', async (event) => {
    const file = event.target.files[0]; event.target.value = ''; const target = imageTarget, logo = imageIsLogo; imageTarget = null; imageIsLogo = false; if (!file) return;
    if (!client.user || busy) return;
    const extensions = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp' };
    if (!extensions[file.type] || file.size > 5 * 1024 * 1024 || !file.size) { message('PNG, JPG, GIF, WebP 파일을 선택해 주세요. 최대 크기는 5MB입니다.', 'error'); return; }
    const path = `assets/uploads/${Date.now()}-${crypto.randomUUID()}.${logo ? 'png' : extensions[file.type]}`;
    setBusy(true); message('이미지를 업로드하는 중…');
    try {
      const upload = logo ? await window.LogoImages.normalizeFile(file) : file;
      await client.write(path, C.bytesToBase64(new Uint8Array(await upload.arrayBuffer())));
      rememberUpload(path, upload);
      if (target) target('/' + path);
      else insert(`\n![`, `](${root.dataset.baseurl}/${path})\n`, file.name.replace(/[\[\]\n]/g, ''));
      deploymentRequested = false;
      message('이미지를 배포 대기에 업로드했습니다. 페이지도 저장한 뒤 배포하기를 눌러 주세요.');
      await refreshDeployment();
    } catch (error) { message(error.message, 'error'); }
    finally { setBusy(false); }
  });
  $('upload-cv').addEventListener('click', () => {
    if (!client.user) { message('PDF를 업로드하려면 먼저 로그인해 주세요.', 'error'); return; }
    $('cv-file').click();
  });
  $('cv-file').addEventListener('change', async event => {
    const file = event.target.files[0]; event.target.value = ''; if (!file) return;
    if (!/\.pdf$/i.test(file.name) || (file.type && file.type !== 'application/pdf') || !file.size || file.size > 10 * 1024 * 1024) { message('10MB 이하 PDF 파일을 선택해 주세요.', 'error'); return; }
    const path = `assets/uploads/${Date.now()}-${crypto.randomUUID()}.pdf`;
    setBusy(true);
    try {
      await client.write(path, C.bytesToBase64(new Uint8Array(await file.arrayBuffer())));
      extraFields.cv_url.value = '/' + path; changed(); deploymentRequested = false;
      message('PDF를 배포 대기에 업로드했습니다. 페이지도 저장한 뒤 배포하기를 눌러 주세요.');
      await refreshDeployment();
    } catch (error) { message(error.message, 'error'); } finally { setBusy(false); }
  });
  $('publish-post').addEventListener('click', async () => {
    if (busy) return;
    if (!client.user) { message('편집하려면 먼저 관리자 계정으로 로그인해 주세요.', 'error', 'login-message'); $('auth-panel').open = true; $('github-token').focus(); return; }
    if (!fields.title.value.trim() || !fields.body.value.trim()) { message('제목과 본문을 입력해 주세요.', 'error'); return; }
    if (!isPortfolio() && (!/^\d{4}-\d{2}-\d{2}$/.test(fields.date.value) || !fields.date.validity.valid || fields.date.value > today())) { message('발행일을 오늘 또는 이전 날짜로 지정해 주세요.', 'error'); return; }
    if (!isPortfolio() && !state.path && (!fields.slug.value || C.slugify(fields.slug.value) !== fields.slug.value)) { message('파일 이름에는 한글·영문·숫자·하이픈을 사용할 수 있습니다.', 'error'); return; }
    if (state.path === 'portfolio/index.md' && (!extraFields.display_name.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(extraFields.contact_email.value) || !/^https:\/\//.test(extraFields.github_url.value) || !/^\/assets\/(notion|uploads)\/[\w.-]+\.pdf$/.test(extraFields.cv_url.value))) { message('이름, 이메일, HTTPS GitHub 주소와 /assets/의 PDF 주소를 확인해 주세요.', 'error'); return; }
    let text; try { text = documentText(); } catch (error) { message(error.message, 'error'); return; }
    const path = currentPath();
    if (new TextEncoder().encode(text).length > 900000) { message('글이 너무 큽니다. 본문을 900KB 이하로 줄여 주세요.', 'error'); return; }
    saveDraft(); setBusy(true); message('GitHub에 저장하는 중…');
    try {
      const oldID = draftID(); const result = await client.write(path, C.toBase64(text), state.sha);
      state = { path, sha: result.content.sha, original: text }; dirty = false; clearTimeout(timer); removeDraft(oldID);
      if (isPortfolio()) knownTitles[path] = fields.title.value;
      fields.date.readOnly = true; fields.slug.readOnly = true; deploymentRequested = false;
      updateContext();
      $('draft-status').textContent = '배포 대기에 저장됨';
      message('배포 대기에 저장했습니다. 여러 항목을 수정한 뒤 상단의 배포하기로 한 번에 공개할 수 있습니다.');
      await refreshPosts();
      await refreshDeployment();
    } catch (error) { message(error.message, 'error'); }
    finally { setBusy(false); }
  });
  $('delete-post').addEventListener('click', async () => {
    if (busy) return;
    if (!client.user || !state.path || !state.sha || state.path === 'portfolio/index.md') { message('로그인한 뒤 삭제할 기존 상세 항목을 먼저 열어 주세요.', 'error'); return; }
    if (!window.confirm(`“${fields.title.value || state.path}” 항목의 삭제를 저장할까요?\n\n필요한 내용은 취소 후 .md로 내려받아 주세요. 공개 사이트에는 배포하기를 누른 뒤 반영됩니다.\n이미지는 그대로 남으며, GitHub 커밋 기록에서 이전 내용을 복구할 수 있습니다.`)) return;
    saveDraft(); setBusy(true); message('글을 삭제하는 중…');
    try {
      const oldID = draftID(); await client.remove(state.path, state.sha);
      dirty = false; clearTimeout(timer); removeDraft(oldID); loadFields({});
      history.replaceState(null, '', `${location.pathname}?mode=${contentType}`);
      deploymentRequested = false;
      message('삭제를 배포 대기에 저장했습니다. 상단의 배포하기를 눌러야 공개 사이트에서도 제거됩니다.');
      await refreshPosts();
      await refreshDeployment();
    } catch (error) { message(`삭제하지 못했습니다. ${error.message}`, 'error'); }
    finally { setBusy(false); }
  });
  window.addEventListener('beforeunload', (event) => { if (dirty || busy) { saveDraft(); event.preventDefault(); event.returnValue = ''; } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveDraft(); });
  loadFields({});
})();
