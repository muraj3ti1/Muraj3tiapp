/* فحص الحروف والحركات والمد كما في توثيق Quran Lab «Your feedback engine».
   طوبق على ملف الاختبار الرسمي للمعايرة 747b7b4c. لا يشمل القلقلة ولا الشدة ولا فحص الكلمة. */
(function (G) {
  "use strict";
  /* محاذاة Viterbi: فراغ، وحدات الكلمة، فراغ، ... فراغ */
  function spans(head, units, words) {
    var T = head.frames, C = head.classes, v = head.values, st = [], at = [], i, s, t;
    for (i = 0; i < units.length; i++) {
      if (!i || words[i] !== words[i - 1]) st.push(0);
      at[i] = st.length; st.push(units[i]);
    }
    st.push(0);
    var N = st.length, prev = new Float64Array(N).fill(-Infinity), back = new Int32Array(T * N);
    prev[0] = v[st[0]]; prev[1] = v[st[1]];
    for (t = 1; t < T; t++) {
      var next = new Float64Array(N);
      for (s = 0; s < N; s++) {
        var best = prev[s], from = s;                                        /* البقاء أولًا */
        if (s > 0 && prev[s - 1] > best) { best = prev[s - 1]; from = s - 1; }  /* ثم التقدّم */
        if (s > 1 && st[s - 1] === 0 && st[s] !== 0 && prev[s - 2] > best) { best = prev[s - 2]; from = s - 2; } /* ثم القفز */
        next[s] = best + v[t * C + st[s]]; back[t * N + s] = from;
      }
      prev = next;
    }
    s = prev[N - 2] > prev[N - 1] ? N - 2 : N - 1;
    var first = new Array(N), end = new Array(N);
    for (t = T - 1; t >= 0; t--) { if (end[s] === undefined) end[s] = t + 1; first[s] = t; s = back[t * N + s]; }
    return units.map(function (u, k) { return [k, first[at[k]], end[at[k]]]; });
  }
  /* input: { units, words, lengthening: [{unit, class, scoring}] } بلا فواصل الكلمات */
  function madd(input, timing, cal, context, preset) {
    preset = preset || "strict";
    var m = cal.contexts[context].madd, u = input.units, w = input.words, sp = spans(timing, u, w);
    function len(i) { return sp[i][2] - sp[i][1]; }
    var short = u.map(function (x, i) { return x >= 31 && x <= 33 ? len(i) : null; }).filter(function (x) { return x !== null; }).sort(function (a, b) { return a - b; });
    var n = short.length, med = n >= m.min_short_vowels ? (short[(n - 1) >> 1] + short[n >> 1]) / 2 : null;
    var entry = {}; input.lengthening.forEach(function (e) { entry[e.unit] = e; });
    var last = w[w.length - 1], out = [];
    u.forEach(function (x, i) {
      if (x < 34 || x > 36) return;
      var e = entry[i], cls = e && e.class, ok = e && e.scoring;
      var stop = w[i] === last && i === u.length - 2 && u[i + 1] >= 2 && u[i + 1] <= 29 && (!e || cls === "fixed2");
      if (stop) { cls = "free"; ok = [2, 4, 6]; }
      if (!cls) return;
      var item = { i: i, class: cls, aared_at_stop: stop, ratio: null, count: null, flagged: false };
      if (med) {
        var set = (m.preset_cuts[preset] || {})[cls] || m.cuts[cls] || m.cuts.free;
        item.ratio = len(i) / med;
        item.count = item.ratio < set["2|4"] ? 2 : item.ratio < Math.max(set["2|4"], set["4|6"]) ? 4 : 6;
        /* ما حالته off أو غير معتمدة (ومنها المد اللازم حاليًا) لا يظهر */
        var shown = m.status === "validated" && (cls !== "lazim" || m.cuts.lazim.status === "validated");
        item.flagged = shown && ok.indexOf(item.count) < 0;
      }
      out.push(item);
    });
    return out;
  }
  /* احتمال CTC الكامل للتسلسل S على الرأس H */
  function lse(a, b) { if (a < b) { var x = a; a = b; b = x; } return b === -Infinity ? a : a + Math.log1p(Math.exp(b - a)); }
  function ll(H, S) {
    var C = H.classes, v = H.values, N = 2 * S.length + 1, p = new Float64Array(N).fill(-Infinity), q = new Float64Array(N), t, s, x, tmp;
    p[0] = v[0]; if (S.length) p[1] = v[S[0]];
    for (t = 1; t < H.frames; t++) {
      for (s = 0; s < N; s++) {
        x = p[s];
        if (s > 0) x = lse(x, p[s - 1]);
        if (s > 2 && s & 1 && S[s >> 1] !== S[(s >> 1) - 1]) x = lse(x, p[s - 2]);
        q[s] = x + v[t * C + (s & 1 ? S[s >> 1] : 0)];
      }
      tmp = p; p = q; q = tmp;
    }
    return N > 1 ? lse(p[N - 1], p[N - 2]) : p[0];
  }
  function fold(H) {
    var C = H.classes, v = Float64Array.from(H.values);
    for (var t = 0; t < H.frames; t++) { v[t * C] = lse(v[t * C], v[t * C + 1]); v[t * C + 1] = -Infinity; }
    return { frames: H.frames, classes: C, values: v };
  }
  function vowel(x) { return x >= 31 && x <= 36; }
  function alternatives(win) {
    var out = [];
    win.forEach(function (x, k) {
      function put(rep, cls) { out.push({ cls: cls, win: win.slice(0, k).concat(rep, win.slice(k + 1)) }); }
      var lo = vowel(x) ? 31 : 2, hi = vowel(x) ? 36 : 30, y;
      for (y = lo; y <= hi; y++) if (y !== x) put([y], !vowel(x) ? "cons_sub" : Math.abs(y - x) === 3 ? (x < 34 ? "short_to_long" : "long_to_short") : "vowel_sub");
      put([], vowel(x) ? "vowel_del" : "cons_del");
      if (!vowel(x) && !(k + 1 < win.length && vowel(win[k + 1]))) for (y = 31; y <= 36; y++) put([x, y], "vowel_ins");
    });
    return out;
  }
  /* الخطوات ١–٩: يعيد لكل موضع أعلى قيمة لكل صنف، وما تجاوز العتبة */
  function sites(P, heads, cal, context, preset, chosen) {
    preset = preset || "strict";
    var c = cal.contexts[context], f = c.fusion, A = heads.log_probs, B = fold(heads.inter1_log_probs), baseA = ll(A, P), baseB = ll(B, P), out = [];
    function shows(cls) { var st = c.sites[cls].status; return st === "validated" || (st !== "off" && (chosen || []).indexOf(cls) >= 0); }
    P.forEach(function (x, i) {
      if (x < 2 || x > 29) return;
      var win = i + 1 < P.length && vowel(P[i + 1]) ? [x, P[i + 1]] : [x], best = {}, flagged = [];
      alternatives(win).forEach(function (alt) {
        var S = P.slice(0, i).concat(alt.win, P.slice(i + win.length)), a = f.a[alt.cls] !== undefined ? f.a[alt.cls] : f.a["default"];
        var val = a * (ll(A, S) - baseA) + (1 - a) * (ll(B, S) - baseB);
        val = isNaN(val) ? -30 : Math.max(f.clip[0], Math.min(f.clip[1], val));
        if (!best[alt.cls] || val > best[alt.cls].fused) best[alt.cls] = { fused: val, alternative: alt.win };
      });
      var top = null;
      cal.classes.forEach(function (cls) {
        var b = best[cls]; if (!b || !shows(cls) || !(b.fused > c.sites[cls].thresholds[preset])) return;
        flagged.push(cls); if (!top || b.fused > best[top].fused) top = cls;
      });
      out.push({ i: i, window: win, best: best, flagged: flagged, site_class: top });
    });
    return out;
  }
  var API = { spans: spans, madd: madd, sites: sites };
  if (typeof module !== "undefined") module.exports = API; else G.TjEngine = API;
})(typeof window !== "undefined" ? window : globalThis);
