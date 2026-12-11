'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { bounds } = require('../assets/js/logo-images.js');
test('logo bounds trim white and transparent margins while preserving the colored mark and edges', () => {
  const width = 12, height = 10, data = new Uint8ClampedArray(width * height * 4).fill(255);
  for (let y = 3; y < 7; y++) for (let x = 4; x < 8; x++) data.set([24, 94, 233, 255], (y * width + x) * 4);
  data.set([0, 0, 0, 0], 0);
  assert.deepEqual(bounds({ data, width, height }), { x: 3, y: 2, width: 6, height: 6 });
  data.fill(0); assert.deepEqual(bounds({ data, width, height }), { x: 0, y: 0, width, height });
  data.set([10, 10, 10, 255], 0);
  assert.deepEqual(bounds({ data, width, height }), { x: 0, y: 0, width: 2, height: 2 });
});
