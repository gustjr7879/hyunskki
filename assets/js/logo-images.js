/* Crop empty image borders so company marks use the same visible logo area. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LogoImages = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function bounds({ data, width, height }) {
    let left = width, top = height, right = -1, bottom = -1;
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      // Only trim white/transparent borders; keep every color inside the mark.
      if (data[i + 3] <= 12 || Math.min(data[i], data[i + 1], data[i + 2]) >= 242) continue;
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
    }
    return right < left ? { x: 0, y: 0, width, height } : { x: Math.max(0, left - 1), y: Math.max(0, top - 1), width: Math.min(width - 1, right + 1) - Math.max(0, left - 1) + 1, height: Math.min(height - 1, bottom + 1) - Math.max(0, top - 1) + 1 };
  }
  function load(url, anonymous = false) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      if (anonymous) img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img); img.onerror = () => reject(new Error('로고 이미지를 읽을 수 없습니다.'));
      img.src = url;
    });
  }
  function crop(img) {
    const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale)); canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(img, 0, 0, canvas.width, canvas.height);
    const box = bounds(context.getImageData(0, 0, canvas.width, canvas.height));
    const output = document.createElement('canvas'); output.width = box.width; output.height = box.height;
    output.getContext('2d').drawImage(canvas, box.x, box.y, box.width, box.height, 0, 0, box.width, box.height);
    return output;
  }
  const cache = new Map();
  async function normalizeURL(url) {
    if (!cache.has(url)) cache.set(url, load(url, new URL(url, location.href).origin !== location.origin).then(img => crop(img).toDataURL('image/png')));
    return cache.get(url);
  }
  async function normalizeFile(file) {
    const url = URL.createObjectURL(file);
    try {
      const canvas = crop(await load(url));
      return await new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('로고 이미지를 변환할 수 없습니다.')), 'image/png'));
    } finally { URL.revokeObjectURL(url); }
  }
  function prepare(img) {
    const url = img.src;
    if (!url || img.dataset.normalizedLogo) return;
    img.dataset.normalizedLogo = 'pending';
    normalizeURL(url).then(normalized => {
      if (img.src !== url) return;
      img.src = normalized; img.hidden = false; img.dataset.normalizedLogo = 'ready';
    }).catch(() => {
      // Third-party servers may disallow canvas reads. Keep the bounded original.
      img.dataset.normalizedLogo = 'original';
    });
  }
  return { bounds, normalizeURL, normalizeFile, prepare };
});
