// Source: Tasihi89/vibe-learning render.mjs at a3c73c5c16fa22eee403c3c94f89847f91c055e7
// MIT, copyright (c) 2026 Tasihi89; see LICENSE. Copied verbatim helper exports.
export const embed = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
export const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
