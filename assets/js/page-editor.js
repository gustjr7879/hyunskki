/* Small page blocks, career rows and project-group settings. No network access. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PageEditor = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';
  function splitBlocks(markdown) {
    const blocks = []; let current = null, fence = '';
    for (const line of String(markdown || '').replace(/\r\n/g, '\n').split('\n')) {
      const marker = line.match(/^\s*(`{3,}|~{3,})/);
      if (marker) { if (!fence) fence = marker[1][0]; else if (fence === marker[1][0]) fence = ''; }
      const heading = !fence && line.match(/^##\s+(.+?)\s*$/);
      if (heading) { current = { title: heading[1], body: '' }; blocks.push(current); }
      else {
        if (!current && line.trim()) { current = { title: '소개', body: '' }; blocks.push(current); }
        if (current) current.body += line + '\n';
      }
    }
    return blocks.map(block => ({ title: block.title, body: block.body.trim() }));
  }
  function joinBlocks(blocks) {
    if (!blocks.length) throw new Error('소개 섹션을 하나 이상 남겨 주세요.');
    return blocks.map(block => {
      const title = String(block.title || '').trim();
      if (!title || /[\r\n]/.test(title)) throw new Error('각 소개 섹션에 한 줄 제목을 입력해 주세요.');
      return `## ${title}\n\n${String(block.body || '').trim()}`;
    }).join('\n\n') + '\n';
  }
  function moveItem(items, index, direction) {
    const next = index + direction;
    if (next < 0 || next >= items.length) return;
    [items[index], items[next]] = [items[next], items[index]];
  }
  class Editor {
    constructor({ element, onChange, onUpload, baseurl = '', renderMarkdown, assetURL }) {
      Object.assign(this, { element, onChange, onUpload, baseurl, renderMarkdown: renderMarkdown || (body => root.BlogEditor.renderMarkdown(body)), assetURL: assetURL || (url => url.startsWith('/assets/') ? baseurl + url : url), panel: 'blocks', blocks: [], experience: [], groups: [] });
    }
    set({ body, experience = [], portfolio_groups = [] }) {
      this.blocks = splitBlocks(body); this.experience = JSON.parse(JSON.stringify(experience)); this.groups = JSON.parse(JSON.stringify(portfolio_groups)); this.render();
    }
    get() { return { body: joinBlocks(this.blocks), experience: this.experience, portfolio_groups: this.groups }; }
    emit() { this.onChange(); }
    node(tag, className, text) {
      const node = root.document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node;
    }
    button(text, action, label = text) {
      const button = this.node('button', 'page-editor-action', text); button.type = 'button'; button.setAttribute('aria-label', label); button.addEventListener('click', action); return button;
    }
    field(label, value, update, multiline = false) {
      const wrapper = this.node('label', 'page-editor-field'); wrapper.append(this.node('span', 'field-label', label));
      const input = this.node(multiline ? 'textarea' : 'input', 'editor-field'); input.value = value || '';
      if (multiline) input.rows = 3;
      input.addEventListener('input', () => { update(input.value); this.emit(); }); wrapper.append(input); return wrapper;
    }
    logoField(item, key = 'logo_url', label = '로고 주소') {
      const wrapper = this.node('div', 'page-editor-logo');
      if (item[key]) {
        const img = this.node('img'); img.src = this.assetURL(item[key]); img.alt = item.company || item.title || label; this.imagePreviews.push({ img, item, key }); wrapper.append(img);
        if (key === 'logo_url' && root.LogoImages) root.LogoImages.prepare(img);
      }
      wrapper.append(this.field(label, item[key], value => { item[key] = value; }));
      wrapper.append(this.button('이미지 업로드', () => this.onUpload(url => { item[key] = url; this.emit(); this.render(); }, { logo: key === 'logo_url' })));
      return wrapper;
    }
    ordering(items, index, name, removable = true) {
      const bar = this.node('div', 'page-editor-order');
      for (const [text, direction] of [['↑', -1], ['↓', 1]]) {
        const button = this.button(text, () => { moveItem(items, index, direction); this.emit(); this.render(); }, `${name} ${direction < 0 ? '위로' : '아래로'} 이동`);
        button.disabled = index + direction < 0 || index + direction >= items.length; bar.append(button);
      }
      if (removable) bar.append(this.button('삭제', () => { if (!root.confirm || root.confirm(`${name}을 삭제할까요? 사이트에는 저장 후 반영됩니다.`)) { items.splice(index, 1); this.emit(); this.render(); } }));
      return bar;
    }
    renderBlocks(container) {
      this.blockTitles = [];
      this.blocks.forEach((block, index) => {
        const section = this.node('section', 'page-edit-block'); section.id = `page-block-${index}`;
        const header = this.node('div', 'page-edit-block-heading');
        const title = this.node('input', 'page-edit-block-title'); title.value = block.title; title.setAttribute('aria-label', '섹션 제목'); this.blockTitles.push(title);
        title.addEventListener('input', () => { block.title = title.value; this.emit(); }); header.append(title, this.ordering(this.blocks, index, '섹션'));
        const input = this.node('textarea', 'page-edit-block-body'); input.value = block.body; input.rows = Math.min(15, Math.max(4, block.body.split('\n').length + 1)); input.setAttribute('aria-label', `${block.title} 내용`);
        const preview = this.node('div', 'prose page-block-preview'); this.blockPreviews.push({ preview, block });
        const change = () => { block.body = input.value; preview.innerHTML = this.renderMarkdown(input.value); this.emit(); };
        input.addEventListener('input', change);
        const formats = this.node('div', 'page-block-formats');
        for (const [label, before, after, placeholder] of [['굵게', '**', '**', '내용'], ['목록', '\n- ', '', '항목'], ['링크', '[', '](https://example.com)', '링크 이름']]) {
          formats.append(this.button(label, () => { const start = input.selectionStart, end = input.selectionEnd; input.setRangeText(before + (input.value.slice(start, end) || placeholder) + after, start, end, 'end'); input.focus(); change(); }));
        }
        formats.append(this.button('이미지 첨부', () => {
          const start = input.selectionStart, end = input.selectionEnd;
          this.onUpload(url => {
            input.setRangeText(`\n![이미지](${this.baseurl}${url})\n`, start, end, 'end');
            input.focus(); change();
          });
        }));
        input.addEventListener('keydown', event => {
          if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'b') { event.preventDefault(); formats.children[0].click(); }
        });
        const details = this.node('details', 'page-block-preview-toggle'); details.append(this.node('summary', '', '미리보기')); preview.innerHTML = this.renderMarkdown(block.body); details.append(preview);
        section.append(header, formats, input, details); container.append(section);
      });
      container.append(this.button('＋ 소개 섹션 추가', () => { this.blocks.push({ title: '새 섹션', body: '' }); this.emit(); this.render(); this.blockTitles.at(-1)?.focus(); }));
    }
    renderExperience(container) {
      container.append(this.node('p', 'editor-hint', '회사명·직무·기간·로고를 수정하고 순서를 바꿀 수 있습니다. 모르는 기간은 비워두세요.'));
      this.experience.forEach((item, index) => {
        const row = this.node('section', 'page-edit-block'); row.append(this.ordering(this.experience, index, '경력'));
        const fields = this.node('div', 'page-editor-fields');
        for (const [key, label] of [['company', '회사명'], ['role', '소속·직무'], ['period', '재직 기간'], ['website', '회사 홈페이지'], ['description', '설명']]) fields.append(this.field(label, item[key], value => { item[key] = value; }));
        const current = this.node('label', 'page-editor-current'); const checkbox = this.node('input'); checkbox.type = 'checkbox'; checkbox.checked = !!item.current;
        checkbox.addEventListener('change', () => { this.experience.forEach(other => { other.current = other === item && checkbox.checked; }); this.emit(); this.render(); });
        current.append(checkbox, this.node('span', '', '현재 재직 중')); row.append(fields, current, this.logoField(item)); container.append(row);
      });
      container.append(this.button('＋ 경력 추가', () => { this.experience.push({ company: '', role: '', period: '', description: '', current: false, logo_url: '', website: '' }); this.emit(); this.render(); }));
    }
    renderGroups(container) {
      container.append(this.node('p', 'editor-hint', '프로젝트 분류의 이름·설명·로고·순서를 바꿀 수 있습니다. 분류 안의 프로젝트는 왼쪽 목록에서 편집합니다.'));
      this.groups.forEach((group, index) => {
        const row = this.node('section', 'page-edit-block'); row.append(this.ordering(this.groups, index, '분류', false));
        const fields = this.node('div', 'page-editor-fields'); fields.append(this.field('분류 이름', group.title, value => { group.title = value; }), this.field('설명', group.description, value => { group.description = value; }));
        row.append(fields, this.logoField(group), this.logoField(group, 'cover_image', '대표 이미지 · 비우면 분류 내 첫 이미지 사용')); container.append(row);
      });
    }
    render() {
      this.imagePreviews = []; this.blockPreviews = [];
      this.element.replaceChildren(); const tabs = this.node('nav', 'page-editor-tabs'); tabs.setAttribute('aria-label', '페이지 편집 영역');
      for (const [panel, title] of [['blocks', '소개 섹션'], ['experience', '경력·로고'], ['groups', '프로젝트 분류']]) {
        const button = this.button(title, () => { this.panel = panel; this.render(); }); button.setAttribute('aria-pressed', String(this.panel === panel)); tabs.append(button);
      }
      this.element.append(tabs); const container = this.node('div', 'page-editor-panel'); this.element.append(container);
      if (this.panel === 'experience') this.renderExperience(container); else if (this.panel === 'groups') this.renderGroups(container); else this.renderBlocks(container);
    }
    focusPanel(panel, index) {
      this.panel = ['experience', 'groups'].includes(panel) ? panel : 'blocks'; this.render();
      if (Number.isInteger(index) && this.blockTitles?.[index]) this.blockTitles[index].focus();
      this.element.scrollIntoView?.({ block: 'start' });
    }
    refreshPreviews() {
      for (const { img, item, key } of this.imagePreviews || []) img.src = this.assetURL(item[key]);
      for (const { preview, block } of this.blockPreviews || []) preview.innerHTML = this.renderMarkdown(block.body);
    }
  }
  return { splitBlocks, joinBlocks, moveItem, Editor };
});
