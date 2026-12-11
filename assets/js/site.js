'use strict';
// Keep company names readable if an external logo is unavailable.
document.querySelectorAll('[data-logo]').forEach(img => {
  const hide = () => { img.hidden = true; };
  img.addEventListener('error', hide);
  if (img.complete && !img.naturalWidth) hide();
  if (window.LogoImages) window.LogoImages.prepare(img);
});
// Project browsing is a local filter; normal links work without JavaScript.
(() => {
  document.querySelectorAll('[data-project-browser]').forEach((browser) => {
    const input = browser.querySelector('[data-project-search]');
    const field = browser.querySelector('[data-project-search-field]');
    const result = browser.querySelector('[data-project-result]');
    const empty = browser.querySelector('[data-project-empty]');
    if (!input || !field || !result || !empty) return;
    const normalize = (value) => String(value).normalize('NFKC').toLocaleLowerCase().replace(/\s+/g, ' ').trim();
    const options = [...browser.querySelectorAll('[data-project-option]')].map((element) => ({
      element,
      text: normalize(element.textContent + ' ' + (element.dataset.tags || '') + ' ' + [...element.querySelectorAll('[data-tags]')].map((child) => child.dataset.tags || '').join(' '))
    }));
    const initialResult = result.textContent;
    field.hidden = false;
    input.addEventListener('input', () => {
      const terms = normalize(input.value).split(' ').filter(Boolean);
      let count = 0;
      for (const option of options) {
        const matches = terms.every((term) => option.text.includes(term));
        option.element.hidden = !matches;
        if (matches) count++;
      }
      empty.hidden = !terms.length || count !== 0;
      result.textContent = terms.length ? `검색 결과 ${count}건` : initialResult;
    });
  });
})();
(() => {
  const search = document.getElementById('post-search');
  if (!search) return;
  const rows = [...document.querySelectorAll('.archive .post-row')];
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const result = document.getElementById('search-result');
  let filter = '';
  function update() {
    const query = search.value.trim().toLocaleLowerCase();
    let count = 0;
    for (const row of rows) {
      const match = row.dataset.search.toLocaleLowerCase().includes(query) && (!filter || row.dataset.tags.split(/\s+/).includes(filter));
      row.hidden = !match; if (match) count++;
    }
    result.textContent = !count ? '찾는 글이 없습니다. 다른 검색어나 주제를 선택해 보세요.' : query || filter ? `${count}개의 글` : '';
  }
  search.addEventListener('input', update);
  buttons.forEach((button) => button.addEventListener('click', () => {
    filter = button.dataset.filter;
    buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    update();
  }));
})();
