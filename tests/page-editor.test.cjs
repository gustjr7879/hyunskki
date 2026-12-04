'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const C = require('../assets/js/editor-core.js');
const P = require('../assets/js/page-editor.js');
test('page sections can move without losing Markdown, code headings or imported profile content', () => {
  const body = '## 소개\n\nHello\n\n```md\n## code heading\n```\n\n## 기술\n\n- Python\n';
  const blocks = P.splitBlocks(body); assert.equal(blocks.length, 2); assert.match(blocks[0].body, /## code heading/);
  P.moveItem(blocks, 1, -1); assert.equal(P.splitBlocks(P.joinBlocks(blocks))[0].title, '기술');
  assert.throws(() => P.joinBlocks([]), /하나 이상/);
  assert.match(P.splitBlocks('## Section\n\nText\n\n---\n')[0].body, /---$/);
  const profile = C.parsePortfolioDocument(fs.readFileSync(require.resolve('../portfolio/index.md'), 'utf8'));
  assert.equal(profile.experience[0].company, '우리투자증권'); assert.equal(profile.experience[0].current, true);
  assert.equal(profile.experience[0].period, ''); assert.equal(profile.experience[0].role, '');
  const roundtrip = P.joinBlocks(P.splitBlocks(profile.body));
  for (const heading of ['소개', '기술', '수상', '학력과 교육', '대외 활동']) assert.ok(roundtrip.includes('## ' + heading));
});
test('one profile document stores career, logos, group order and contacts while rejecting executable asset URLs', () => {
  const original = fs.readFileSync(require.resolve('../portfolio/index.md'), 'utf8');
  const data = C.parsePortfolioDocument(original);
  data.experience[0].logo_url = '/assets/uploads/woori.png'; data.experience[0].period = '직접 입력한 기간';
  P.moveItem(data.portfolio_groups, 1, -1); data.contact_phone = '010-0000-0000';
  const saved = C.parsePortfolioDocument(C.serializePortfolioDocument({ ...data, original, path: 'portfolio/index.md' }));
  assert.equal(saved.experience[0].logo_url, '/assets/uploads/woori.png'); assert.equal(saved.experience[0].period, '직접 입력한 기간');
  assert.equal(saved.portfolio_groups[0].id, 'shinhan'); assert.equal(saved.contact_phone, '010-0000-0000'); assert.equal(saved.body, data.body);
  assert.throws(() => C.normalizeExperience([{ company: 'Company', logo_url: 'javascript:alert(1)' }]), /이미지 주소/);
  assert.throws(() => C.normalizeGroups([{ id: 'other', title: 'Other' }]), /분류 5개/);
});
