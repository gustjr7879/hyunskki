'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
function browser() {
  const make = (textContent = '', tags = '', children = []) => ({ textContent, dataset: { tags }, hidden: false, querySelectorAll: () => children });
  const options = [make('신한 금융 지주 AX M365 감사팀 Agent 준법팀 Agent', 'AX', [make('', 'LLM SQL')]), make('신한캐피탈 Vertical AI Agent', '금융'), make('Redteam Agent', 'LLM')];
  const controls = { '[data-project-search]': { value: '', addEventListener(event, fn) { this.input = fn; } }, '[data-project-search-field]': { hidden: true }, '[data-project-result]': { textContent: '8개 항목' }, '[data-project-empty]': { hidden: true } };
  const root = { querySelector: selector => controls[selector], querySelectorAll: () => options };
  // Deliberately no window, scroll or observer APIs: browsing never needs them.
  vm.runInNewContext(fs.readFileSync(require.resolve('../assets/js/site.js'), 'utf8'), { document: { querySelectorAll: selector => selector === '[data-project-browser]' ? [root] : [], getElementById: () => null } });
  return { options, controls, search(value) { const input = controls['[data-project-search]']; input.value = value; input.input(); } };
}
test('compact project search normalizes titles and technology tags and resets the full list', () => {
  const h = browser(); assert.equal(h.controls['[data-project-search-field]'].hidden, false);
  h.search('  ｌｌｍ   ｓｑｌ '); assert.deepEqual(h.options.map(item => item.hidden), [false, true, true]);
  assert.equal(h.controls['[data-project-result]'].textContent, '검색 결과 1건');
  h.search(''); assert.ok(h.options.every(item => !item.hidden)); assert.equal(h.controls['[data-project-result]'].textContent, '8개 항목');
});
test('matching a child keeps its project context, and empty search results are announced', () => {
  const h = browser(); h.search('감사팀'); assert.deepEqual(h.options.map(item => item.hidden), [false, true, true]);
  assert.ok(h.options[0].textContent.includes('M365'));
  h.search('없는 프로젝트'); assert.ok(h.options.every(item => item.hidden)); assert.equal(h.controls['[data-project-empty]'].hidden, false);
  assert.equal(h.controls['[data-project-result]'].textContent, '검색 결과 0건');
  h.search(' '); assert.equal(h.controls['[data-project-empty]'].hidden, true);
});
