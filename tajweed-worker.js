/* الفحص في خيط مستقل حتى لا تتجمّد الشاشة */
importScripts("tajweed-engine.js?v=1");
function greedy(h) {
  var out = [], last = -1, t, c, best;
  for (t = 0; t < h.frames; t++) {
    for (best = 0, c = 1; c < h.classes; c++) if (h.values[t * h.classes + c] > h.values[t * h.classes + best]) best = c;
    if (best !== last && best > 1) out.push(best);
    last = best;
  }
  return out;
}
function dist(a, b) {
  var p = [], i, j, d, t;
  for (j = 0; j <= b.length; j++) p[j] = j;
  for (i = 1; i <= a.length; i++) for (d = p[0], p[0] = i, j = 1; j <= b.length; j++) { t = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, d + (a[i - 1] === b[j - 1] ? 0 : 1)); d = t; }
  return p[b.length];
}
onmessage = function (e) {
  var m = e.data, said = greedy(m.heads.log_probs), best = null, score = 1;
  /* لا نفحص إلا مقطعًا يطابق آية كاملة من الصفحة؛ وإلا تُترك بلا حكم */
  m.cands.forEach(function (c) { var r = dist(said, c.P) / c.P.length; if (r < score) { score = r; best = c; } });
  if (!best || score > 0.2) return postMessage({ key: null });
  var out = [];
  TjEngine.sites(best.P, m.heads, m.cal, "c16_l64", "strict").forEach(function (x) {
    if (x.site_class) out.push({ w: best.W[x.i], t: /long|short|vowel/.test(x.site_class) ? "الحركة أو طولها" : "الحرف" });
  });
  TjEngine.madd({ units: best.P, words: best.W, lengthening: best.len }, m.heads.timing_log_probs, m.cal, "c16_l64", "strict").forEach(function (x) {
    if (x.flagged && x.class !== "muttasil") out.push({ w: best.W[x.i], t: "طول المد" });
  });
  var seen = {};
  postMessage({ key: best.key, flags: out.filter(function (f) { var k = f.w + f.t; return !seen[k] && (seen[k] = 1); }) });
};
