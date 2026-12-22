/* مشهد «لذّة القرآن»: شيخ متحرك (2D) يتحرك فمه مع صوته، وكلمات تظهر بتوقيت الصوت، ومؤثرات وإيموجي تعبّر عن كل جملة.
   التوقيت والمؤثرات من data/zad. */
(function () {
  "use strict";
  /* الصور مضمّنة هنا كي تظهر حتى لو لم يُرفع مجلد img/safwa */
  var IMG = {body: "img/zad/sh-body.webp",
    bird: "img/zad/logo-quran.webp", aca: "img/zad/logo-fahem.webp"};
  var W = typeof window !== "undefined" ? window : globalThis, D = W.document;
  var RM = false;   /* المؤثرات تعمل على كل الهواتف */

  function el(t, c, h) { var e = D.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function verse(s) { return s.replace(/\{/g, "﴿").replace(/\}/g, "﴾"); }
  var TASH = /[\u0640\u064B-\u065F\u0670\u06D6-\u06ED]/g, AR = /[\u0621-\u064A]/g;
  function norm(s) { return s.replace(TASH, "").replace(/[«»{}﴿﴾*،؛:.؟!"“”()\-]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").trim(); }

  /* ========== تحليل النص ========== */
  function analyze(text) {
    var toks = text.split(/\s+/).filter(Boolean), vf = [], qf = [], iv = false, iq = false;
    toks.forEach(function (t) {
      if (t.indexOf("{") > -1) iv = true; if (t.indexOf("«") > -1) iq = true;
      vf.push(iv); qf.push(iq && !iv);
      if (t.indexOf("}") > -1) iv = false; if (t.indexOf("»") > -1) iq = false;
    });
    return { toks: toks, vf: vf, qf: qf, nm: toks.map(norm) };
  }
  /* احتياطي إن لم يوجد ملف التوقيت: توزيع بالتناسب على طول الكلمات */
  function fallbackTimes(a, s, e) {
    var w = a.toks.map(function (t) { return t === "*" ? 0 : (t.match(AR) || []).length + 1; }), tot = w.reduce(function (x, y) { return x + y; }, 0), acc = 0;
    return w.map(function (x) { var t0 = s + acc / tot * (e - s); acc += x; return [t0, s + acc / tot * (e - s)]; });
  }
  function makePages(a, T) {
    var P = [], s = 0, ch = 0, n = a.toks.length;
    for (var k = 0; k < n; k++) {
      var t = a.toks[k], cnt = k - s + 1; ch += t.length + 1;
      var strong = /[.؟!]["»}]*$/.test(t), weak = /[،؛:]["»}]*$/.test(t) || t === "*";
      var flip = k + 1 < n && (a.vf[k + 1] !== a.vf[k] || a.qf[k + 1] !== a.qf[k]);
      var gap = k + 1 < n && T[k + 1][0] - T[k][1] > 0.55;
      if (k === n - 1 || flip || (strong && cnt >= 2) || (weak && (cnt >= 5 || ch > 40)) || (gap && cnt >= 3) || cnt >= 12 || ch > 85) {
        P.push({ a: s, b: k, v: a.vf[s], q: a.qf[s], t0: T[s][0] }); s = k + 1; ch = 0;
      }
    }
    return P;
  }
  /* تحديد موضع كل مؤثر داخل النص من أول كلماته */
  function resolveCues(a, cues) {
    var out = [], from = 0;
    function find(ph, s) {
      for (var i = s; i + ph.length <= a.nm.length; i++) {
        var ok = true; for (var j = 0; j < ph.length; j++) if (a.nm[i + j] !== ph[j]) { ok = false; break; }
        if (ok) return i;
      }
      return -1;
    }
    (cues || []).forEach(function (c) {
      if (c.length > 4) { out.push({ i: c[4], e: c[1], l: c[2], g: c[3] }); return; }
      var ph = norm(c[0]).split(/\s+/), f = find(ph, from);
      if (f < 0) f = find(ph, 0);
      if (f < 0) { if (W.console) console.warn("cue not found:", c[0]); return; }
      from = f; out.push({ i: f, e: c[1], l: c[2], g: c[3] });
    });
    return out;
  }

  /* ========== أيقونات متدرّجة بنمط شعار الطائر (طبقات + أوجه مضيئة) ========== */
  var GR = {
    gG: ["#b9e35c", "#1f9e78"], gT: ["#63f2e4", "#3b7fd0"], gB: ["#52a8ff", "#1b338b"], gP: ["#cf72f2", "#5a2aa8"],
    gM: ["#ff86b4", "#b24ad9"], gO: ["#ffd84f", "#ff7f8a"], gY: ["#ffe9a0", "#e3a52b"], gW: ["#ffffff", "#ffffff"]
  };
  function defsSVG() {
    var s = '<svg id="sfDefs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>';
    for (var k in GR) s += '<linearGradient id="' + k + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + GR[k][0] + '"' + (k === "gW" ? ' stop-opacity=".9"' : "") + '/><stop offset="1" stop-color="' + GR[k][1] + '"' + (k === "gW" ? ' stop-opacity=".15"' : "") + "/></linearGradient>";
    return s + "</defs></svg>";
  }
  function p(d, g, o) { return '<path d="' + d + '" fill="url(#' + g + ')"' + (o != null ? ' opacity="' + o + '"' : "") + "/>"; }
  function c(x, y, r, g, o) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#' + g + ')"' + (o != null ? ' opacity="' + o + '"' : "") + "/>"; }
  function s(d, g, w, o) { return '<path d="' + d + '" fill="none" stroke="url(#' + g + ')" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (o != null ? ' opacity="' + o + '"' : "") + "/>"; }
  var SPK = "M32 5c2 15 6 21 20 27-14 6-18 12-20 27-2-15-6-21-20-27C26 26 30 20 32 5z";
  var IC = {
    spark: function () { return p(SPK, "gO") + p("M32 5c2 15 6 21 20 27-14 6-18 12-20 27z", "gM", .55) + c(51, 13, 4.5, "gT") + c(13, 51, 3.5, "gG") + c(52, 50, 2.5, "gY"); },
    heart: function (a, b) { return p("M32 57C14 45 5 34 5 22 5 14 11 8 20 8c5 0 9 3 12 7 3-4 7-7 12-7 9 0 15 6 15 14 0 12-9 23-27 35z", a || "gM") + p("M11 21c0-5 3-9 9-9 4 0 7 2 9 5-7 0-14 2-18 4z", "gO", .85) + p("M32 57c18-12 27-23 27-35 0-3-1-6-3-8 2 13-9 29-24 43z", b || "gP", .6) + c(48, 20, 3.5, "gW", .7); },
    heartG: function () { return IC.heart("gG", "gT"); },
    heartT: function () { return IC.heart("gT", "gB"); },
    book: function () { return p("M32 19C25 12 13 11 5 14v36c8-2 20-1 27 6z", "gT") + p("M32 19c7-7 19-8 27-5v36c-8-2-20-1-27 6z", "gG") + p("M5 50c8-2 20-1 27 6 7-7 19-8 27-6v4c-8-2-20-1-27 6-7-7-19-8-27-6z", "gB") + s("M12 24c5-1 10 0 15 2M12 32c5-1 10 0 15 2M37 26c5-2 10-3 15-2M37 34c5-2 10-3 15-2", "gW", 2.4, .7) + c(32, 10, 4, "gO"); },
    scroll: function () { return p("M14 10h34c4 0 7 3 7 7v31c0 4-3 7-7 7H20c-4 0-7-3-7-7V17c0-4-3-7 1-7z", "gY") + p("M14 10h34c4 0 7 3 7 7v6H18c0-6-2-10-4-13z", "gO", .85) + s("M24 28h22M24 36h22M24 44h14", "gB", 3, .75) + c(14, 51, 7, "gM"); },
    dua: function () { return p("M32 59C17 57 9 42 11 24 12 16 16 10 21 5 31 14 35 36 32 59z", "gO") + p("M32 59C47 57 55 42 53 24 52 16 48 10 43 5 33 14 29 36 32 59z", "gM") + p("M32 59C24 52 22 30 21 5 31 14 35 36 32 59z", "gY", .55) + c(32, 12, 5, "gT") + c(22, 5, 3, "gG") + c(42, 5, 3, "gG") + s("M18 28c3 8 8 14 14 18", "gW", 2.4, .6) },
    drop: function () { return p("M32 5C21 22 13 31 13 42a19 19 0 0 0 38 0C51 31 43 22 32 5z", "gT") + p("M32 5C43 22 51 31 51 42a19 19 0 0 1-19 19z", "gB", .55) + '<ellipse cx="24" cy="40" rx="4" ry="8" transform="rotate(20 24 40)" fill="url(#gW)"/>'; },
    bulb: function () { return c(32, 26, 19, "gO") + p("M32 7a19 19 0 0 1 14 32c-3 3-4 6-4 9H32z", "gM", .5) + p("M22 48h20v5a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4z", "gB") + s("M27 34l5-7 5 7", "gW", 2.6, .85) + s("M32 0v0M8 8l4 4M56 8l-4 4M2 28h5M57 28h5", "gY", 3); },
    eye: function () { return p("M3 32C11 18 21 12 32 12s21 6 29 20c-8 14-18 20-29 20S11 46 3 32z", "gT") + p("M32 12c11 0 21 6 29 20-8 14-18 20-29 20z", "gB", .45) + c(32, 32, 12, "gP") + c(32, 32, 6, "gB") + c(28, 28, 3, "gW", .9); },
    ear: function () { return p("M32 6C19 6 12 16 13 28c1 8 5 10 7 15 2 6-1 15 9 15 8 0 11-6 11-11 0-8 12-10 12-24C52 14 44 6 32 6z", "gO") + p("M32 6c12 0 20 8 20 19 0 14-12 16-12 24 0 5-3 9-11 9z", "gM", .45) + s("M26 20c5-4 12-2 12 5 0 6-6 7-6 12", "gW", 3.2, .85); },
    lips: function () { return p("M4 30c8-8 16-12 28-8 12-4 20 0 28 8-8 16-18 22-28 22S12 46 4 30z", "gM") + p("M4 30c10 4 18 4 28 4s18 0 28-4c-8 16-18 22-28 22S12 46 4 30z", "gP", .6) + s("M8 31c8 3 16 4 24 4s16-1 24-4", "gW", 2.4, .8); },
    feet: function () { return '<ellipse cx="22" cy="36" rx="10" ry="15" transform="rotate(-12 22 36)" fill="url(#gG)"/>' + c(14, 16, 4, "gG") + c(21, 13, 4, "gG") + c(28, 14, 3.6, "gG") + '<ellipse cx="44" cy="30" rx="10" ry="15" transform="rotate(12 44 30)" fill="url(#gT)"/>' + c(36, 10, 4, "gT") + c(43, 7, 4, "gT") + c(50, 8, 3.6, "gT"); },
    cap: function () { return p("M32 8L3 22l29 14 29-14z", "gB") + p("M32 8l29 14-29 14z", "gP", .6) + p("M14 33v13c5 6 13 9 18 9s13-3 18-9V33L32 41z", "gT") + s("M58 24v18", "gY", 3) + c(58, 45, 4, "gO"); },
    bag: function () { return s("M22 18c0-9 4-13 10-13s10 4 10 13", "gY", 4.5) + p("M12 18h40c4 0 7 3 7 7v25c0 5-4 9-9 9H14c-5 0-9-4-9-9V25c0-4 3-7 7-7z", "gG") + p("M32 18h20c4 0 7 3 7 7v25c0 5-4 9-9 9H32z", "gT", .55) + p("M16 38h32v12c0 3-2 5-5 5H21c-3 0-5-2-5-5z", "gB", .8) + s("M26 46h12", "gY", 3); },
    target: function () { return c(32, 32, 28, "gB") + c(32, 32, 21, "gW", .9) + c(32, 32, 15, "gM") + c(32, 32, 8, "gW", .9) + c(32, 32, 4.5, "gO") + p("M58 6L36 28l3 3 22-22z", "gY") + p("M52 4l8 0 0 8z", "gO"); },
    trophy: function () { return p("M16 6h32v18c0 10-7 18-16 18S16 34 16 24z", "gO") + p("M32 6h16v18c0 10-7 18-16 18z", "gM", .5) + s("M16 12H7c0 12 4 18 11 19M48 12h9c0 12-4 18-11 19", "gY", 3.5) + p("M28 42h8v8h-8z", "gY") + p("M18 50h28c2 0 3 1 3 3v5H15v-5c0-2 1-3 3-3z", "gB") + c(32, 20, 5, "gW", .85); },
    jar: function () { return p("M20 6h24v8c10 4 15 12 15 22 0 14-11 24-27 24S5 50 5 36c0-10 5-18 15-22z", "gO") + p("M32 6h12v8c10 4 15 12 15 22 0 14-11 24-27 24z", "gM", .5) + p("M18 4h28c2 0 3 1 3 3s-1 3-3 3H18c-2 0-3-1-3-3s1-3 3-3z", "gY") + s("M16 34c4-8 12-10 20-8", "gW", 3.4, .8) + s("M18 44h30", "gY", 3, .8); },
    gem: function () { return p("M14 8h36l12 16-30 36L2 24z", "gT") + p("M14 8l-2 16h40L50 8z", "gG", .8) + p("M32 60L12 24h40z", "gB", .6) + p("M32 60L52 24h10z", "gP", .6) + s("M12 24l20 36 20-36M24 8l8 16 8-16", "gW", 1.8, .7); },
    bolt: function () { return p("M38 2L10 36h18l-4 26 30-38H36z", "gO") + p("M38 2L28 36h8l-12 26 30-38H36z", "gM", .6); },
    speech: function () { return p("M10 8h44c4 0 7 3 7 7v26c0 4-3 7-7 7H30L16 58V48h-6c-4 0-7-3-7-7V15c0-4 3-7 7-7z", "gT") + p("M32 8h22c4 0 7 3 7 7v26c0 4-3 7-7 7H30L16 58V48h16z", "gB", .5) + c(20, 28, 4, "gW", .95) + c(32, 28, 4, "gW", .95) + c(44, 28, 4, "gW", .95); },
    coin: function () { return c(32, 32, 28, "gY") + c(32, 32, 28, "gO", .35) + c(32, 32, 20, "gW", .35) + p(SPK.replace(/(\d+)/g, function (m) { return m; }), "gO", .0) + '<g transform="translate(32 32) scale(.42) translate(-32 -32)">' + p(SPK, "gO") + "</g>"; },
    chart: function () { return p("M6 38h12v20H6z", "gT") + p("M24 26h12v32H24z", "gG") + p("M42 12h12v46H42z", "gP") + p("M42 12h12v10H42z", "gM") + s("M8 24l16-10 12 6 22-14", "gO", 3.6) + p("M52 2l10 2-4 10z", "gO"); },
    pin: function () { return p("M32 3c-11 0-19 8-19 19 0 14 19 31 19 31s19-17 19-31C51 11 43 3 32 3z", "gM") + p("M32 3c11 0 19 8 19 19 0 14-19 31-19 31z", "gP", .55) + c(32, 22, 8, "gW", .9) + p("M30 52h4l1 10h-6z", "gB"); },
    magnifier: function () { return c(26, 26, 20, "gT") + c(26, 26, 14, "gW", .5) + s("M41 41l18 18", "gO", 8) + s("M16 20c2-4 5-6 9-6", "gW", 3, .9); },
    key: function () { return c(20, 22, 15, "gY") + c(20, 22, 6, "gB", .85) + p("M28 30l28 28 6-6-8-8 4-4-6-6-4 4-6-6z", "gO") + p("M34 36l22 22 6-6-8-8z", "gM", .45); },
    unlock: function () { return s("M20 28V18c0-8 5-12 12-12s12 4 12 12", "gY", 5) + p("M10 28h44c3 0 5 2 5 5v22c0 3-2 5-5 5H10c-3 0-5-2-5-5V33c0-3 2-5 5-5z", "gG") + p("M32 28h22c3 0 5 2 5 5v22c0 3-2 5-5 5H32z", "gT", .55) + c(32, 42, 5, "gB") + p("M30 44h4l1 8h-6z", "gB"); },
    flame: function () { return p("M32 3c4 12 20 18 20 36 0 13-9 22-20 22S12 52 12 39c0-8 4-13 8-17 0 6 3 9 6 10-3-13 1-22 6-29z", "gO") + p("M32 3c4 12 20 18 20 36 0 13-9 22-20 22z", "gM", .55) + p("M32 30c3 7 10 10 10 18 0 7-5 11-10 11s-10-4-10-11c0-8 7-11 10-18z", "gY"); },
    bird: function () { return p("M33 34C23 26 12 22 2 24c8 7 19 11 31 17z", "gG") + p("M35 30C28 19 20 11 11 7c5 11 12 19 22 28z", "gT") + p("M38 28C35 17 32 9 27 2c1 11 3 21 8 31z", "gG", .9) + p("M34 30C42 20 54 21 59 30c-2 10-8 18-17 24-6 4-13 0-12-7z", "gB") + p("M44 22c6-3 12 1 15 8-6-3-10-3-15 0z", "gP") + p("M59 30l5 2-5 3z", "gO") + p("M36 50l-9 12 7-2 4 3 1-13z", "gO") + p("M40 52l-3 10 6-3z", "gM") },
    smile: function () { return c(32, 32, 28, "gY") + c(32, 32, 28, "gO", .4) + c(22, 26, 3.6, "gB") + c(42, 26, 3.6, "gB") + s("M18 38c6 10 22 10 28 0", "gB", 4) + c(16, 38, 4, "gM", .5) + c(48, 38, 4, "gM", .5); },
    rocket: function () { return p("M32 3c11 8 16 20 14 34H18C16 23 21 11 32 3z", "gT") + p("M32 3c11 8 16 20 14 34H32z", "gB", .55) + c(32, 22, 6.5, "gW", .95) + p("M18 30L6 44l4 8 10-6zM46 30l12 14-4 8-10-6z", "gM") + p("M24 40h16l-2 8H26z", "gP") + p("M32 46c5 6 6 11 0 17-6-6-5-11 0-17z", "gO"); },
    door: function () { return p("M12 6h40c3 0 5 2 5 5v47H7V11c0-3 2-5 5-5z", "gB") + p("M16 11h32v47H16z", "gO") + p("M32 11h16v47H32z", "gM", .5) + c(42, 36, 3.4, "gY") + p("M4 58h56v4H4z", "gT"); },
    gear: function () { return c(32, 32, 20, "gT") + p("M26 2h12l2 8h-16zM26 62h12l2-8h-16zM2 26v12l8 2V24zM62 26v12l-8 2V24zM10 10l8-2 4 8-8 6zM54 10l-8-2-4 8 8 6zM10 54l8 2 4-8-8-6zM54 54l-8 2-4-8 8-6z", "gB", .85) + c(32, 32, 20, "gT") + c(32, 32, 9, "gB") + c(32, 32, 4, "gW", .8); },
    virus: function () { return [[32, 6], [32, 58], [6, 32], [58, 32], [14, 14], [50, 14], [14, 50], [50, 50]].map(function (q) { return s("M32 32L" + q[0] + " " + q[1], "gM", 3) + c(q[0], q[1], 4.6, "gM"); }).join("") + c(32, 32, 17, "gG") + c(32, 32, 17, "gP", .3) + c(26, 27, 3, "gW", .8) },
    brain: function () { return p("M32 8C26 3 14 5 12 15 5 17 3 27 8 32 4 40 9 49 18 49c3 8 11 9 14 4z", "gM") + p("M32 8c6-5 18-3 20 7 7 2 9 12 4 17 4 8-1 17-10 17-3 8-11 9-14 4z", "gP") + s("M32 12v38M20 22c4 0 6 2 6 6M44 22c-4 0-6 2-6 6M18 38c4 0 7 2 8 6M46 38c-4 0-7 2-8 6", "gW", 2.4, .75); },
    broom: function () { return s("M50 6L30 34", "gY", 6) + p("M22 30l14 6 12 24H6c2-12 6-22 16-30z", "gG") + p("M30 33l6 3 12 24H30z", "gT", .55) + s("M16 54l4-14M24 56l3-16M32 56l2-12", "gW", 2.2, .75); },
    warn: function () { return p("M32 4c2 0 4 1 5 3l24 42c2 4-1 9-5 9H8c-4 0-7-5-5-9L27 7c1-2 3-3 5-3z", "gO") + p("M32 4c2 0 4 1 5 3l24 42c2 4-1 9-5 9H32z", "gM", .5) + p("M29 20h6l-1 20h-4z", "gB") + c(32, 47, 3.6, "gB"); },
    nosign: function () { return s("M32 7a25 25 0 1 0 .1 0z", "gM", 8) + s("M14 14l36 36", "gP", 8) },
    question: function () { return c(32, 32, 28, "gB") + c(32, 32, 28, "gP", .35) + s("M22 25c0-7 5-10 10-10s10 3 10 9c0 8-10 8-10 16", "gW", 5.4, .97) + c(32, 50, 3.8, "gW", .97); },
    mail: function () { return p("M6 14h52c2 0 4 2 4 4v30c0 2-2 4-4 4H6c-2 0-4-2-4-4V18c0-2 2-4 4-4z", "gT") + p("M32 14h26c2 0 4 2 4 4v30c0 2-2 4-4 4H32z", "gB", .5) + p("M4 17l28 21 28-21", "gW", .0) + s("M5 18l27 21 27-21", "gW", 3.4, .85) + c(32, 40, 4, "gO"); },
    arrowup: function () { return p("M32 4L8 32h14v26h20V32h14z", "gG") + p("M32 4l24 28H42v26H32z", "gT", .6); },
    ret: function () { return s("M50 44c0-14-8-22-22-22H14", "gT", 8) + p("M26 8L6 22l20 14z", "gP") + p("M26 8L6 22h20z", "gM", .45); },
    loop: function () { return s("M12 30c0-10 8-18 20-18 6 0 11 2 15 6M52 34c0 10-8 18-20 18-6 0-11-2-15-6", "gT", 7) + p("M54 6v20H34z", "gG") + p("M10 58V38h20z", "gP"); },
    hourglass: function () { return p("M12 4h40v6c0 10-8 16-14 22 6 6 14 12 14 22v6H12v-6c0-10 8-16 14-22-6-6-14-12-14-22z", "gY") + p("M32 4h20v6c0 10-8 16-14 22 6 6 14 12 14 22v6H32z", "gO", .5) + p("M20 10h24c-1 6-6 10-12 14-6-4-11-8-12-14z", "gT") + p("M32 40l12 16H20z", "gM"); },
    finger: function () { return p("M26 4c4 0 6 2 6 6v22l4-4c3-3 7-2 9 1l3-1c3-1 6 1 6 4l2-1c3-1 6 1 6 5v12c0 10-8 18-18 18H34c-6 0-10-3-14-8L10 40c-2-3-1-6 2-8s6-1 8 1l0-24c0-3 2-5 6-5z", "gO") + p("M32 4c4 0 6 2 6 6v22l4-4c3-3 7-2 9 1l3-1c3-1 6 1 6 4l2-1c3-1 6 1 6 5v12c0 10-8 18-18 18H34z", "gM", .45) + s("M26 18v10", "gW", 2.6, .7); },
    sunrise: function () { return p("M6 46a26 26 0 0 1 52 0z", "gO") + p("M32 20a26 26 0 0 1 26 26H32z", "gM", .5) + s("M32 4v8M8 16l6 6M56 16l-6 6M2 34h8M54 34h8", "gY", 4) + p("M4 50h56v6H4z", "gT") + p("M12 58h40v4H12z", "gB"); },
    rainbow: function () { return s("M8 52a24 24 0 0 1 48 0", "gM", 7) + s("M16 52a16 16 0 0 1 32 0", "gO", 7) + s("M24 52a8 8 0 0 1 16 0", "gT", 7) + c(10, 56, 6, "gW", .8) + c(54, 56, 6, "gW", .8); },
    moon: function () { return p("M42 4C22 6 10 20 12 38c2 16 16 24 30 22C30 54 24 44 26 32 28 20 34 10 42 4z", "gY") + p("M42 4C30 10 26 24 26 32c-2 12 4 22 16 28C26 62 14 54 12 38", "gO", .5) + c(48, 16, 4, "gT") + c(54, 36, 2.6, "gG") + c(44, 46, 3, "gM"); },
    cloudrain: function () { return p("M18 38c-8 0-14-5-14-12 0-6 4-11 11-12 2-7 8-11 15-11 9 0 15 6 16 13 6 0 12 4 12 11 0 7-6 11-13 11z", "gT") + p("M34 18c9 0 15 6 16 13 6 0 12 4 12 11 0 7-6 11-13 11H34z", "gB", .5) + s("M20 46l-3 8M32 46l-3 10M44 46l-3 8", "gG", 4) ; },
    sprout: function () { return s("M32 60V30", "gG", 5) + p("M32 32C14 32 6 22 6 8c16 0 26 6 26 24z", "gG") + p("M32 28C32 14 42 6 58 6c0 14-8 24-26 24z", "gT") + p("M32 28C32 14 42 6 58 6c0 14-8 24-26 24z", "gB", .25) + p("M20 60h24l-4-10H24z", "gO"); },
    gift: function () { return p("M6 24h52v12H6z", "gM") + p("M10 36h44v24H10z", "gP") + p("M28 24h8v36h-8z", "gO") + p("M32 24c-6-14-20-14-20-6s12 6 20 6zM32 24c6-14 20-14 20-6s-12 6-20 6z", "gY") + p("M10 36h44v6H10z", "gB", .35); }
  };
  var EMO = {
    "❤️": "heart", "🤍": "heartT", "💚": "heartG", "✨": "spark", "🌟": "spark", "💫": "spark", "👏": "spark", "🎉": "spark", "⭐": "spark",
    "📖": "book", "📚": "book", "📜": "scroll", "🤲": "dua", "💧": "drop", "💡": "bulb", "🤔": "question", "❓": "question", "👁️": "eye", "👂": "ear", "👄": "lips",
    "👣": "feet", "🎓": "cap", "🎒": "bag", "🎯": "target", "🏆": "trophy", "🏺": "jar", "💎": "gem", "💪": "bolt", "💬": "speech", "🗣️": "speech",
    "💰": "coin", "📈": "chart", "📌": "pin", "🔍": "magnifier", "🔑": "key", "🔓": "unlock", "🔥": "flame", "🕊️": "bird", "🦚": "bird",
    "😊": "smile", "😅": "smile", "🚀": "rocket", "🚪": "door", "🛠️": "gear", "🦠": "virus", "🧠": "brain", "🧹": "broom", "⚠️": "warn", "😈": "warn",
    "⛔": "nosign", "🚫": "nosign", "✉️": "mail", "⬆️": "arrowup", "↩️": "ret", "🔁": "loop", "⏳": "hourglass", "☝️": "finger",
    "🌅": "sunrise", "🌈": "rainbow", "🌙": "moon", "🌧️": "cloudrain", "🌱": "sprout", "🎁": "gift"
  };
  function glyph(e, cls) { var f = IC[EMO[e] || e] || IC.spark; return '<svg class="' + (cls || "") + '" viewBox="0 0 64 64" aria-hidden="true">' + f() + "</svg>"; }
  /* أيقونات الأقسام (تظهر في المقدمة والخلفية) */
  var SECG = { heart: "heart", eye: "eye", spark: "spark", sun: "sunrise", door: "door" };

  /* ========== الشيخ: رسم مطابق للصورة المرجعية (بدون ملامح، نظارة، لحية مهذبة، قميص كحلي، كرسي بيج) ========== */
  var VB = "290 60 770 700", OL = "#151a20", SKIN = "#ebb28f", SKD = "#d39c7a", SKO = "#b27656", HAIR = "#332b28";
  var SH = { L: { x: 505, y: 380 }, R: { x: 860, y: 376 } }, UA = 240, FA = 200;
  function f1(x) { return Math.round(x * 10) / 10; }
  function chairBack() {
    return '<g class="sh-chair">' +
      '<path d="M372 340H958V760H372Z" fill="#6f6359"/>' +
      '<path d="M388 352Q430 334 476 356L474 474Q430 486 390 472Z" fill="#8c7f72" stroke="#dbcfba" stroke-width="9" stroke-linejoin="round"/>' +
      '<path d="M404 380q22-12 50-4M404 404q24-10 52-2M404 428q22-8 50-2" stroke="#c9bca6" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M886 346Q925 332 956 372L934 438Q908 430 890 420Z" fill="#8c7f72" stroke="#dbcfba" stroke-width="9" stroke-linejoin="round"/>' +
      '<path d="M900 372q20-8 40 4M900 394q18-8 36 2" stroke="#c9bca6" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>' +
      '<rect x="372" y="440" width="26" height="320" fill="#4c372e"/><rect x="936" y="440" width="26" height="320" fill="#4c372e"/></g>';
  }
  function chairFront() {
    return '<g class="sh-chairf">' +
      '<path d="M276 650q0-14 14-14h78q14 0 14 14v56q0 12-12 12H288q-12 0-12-12z" fill="#cfc4b3" stroke="#a89c8a" stroke-width="3"/><path d="M282 648q4-8 14-8h66" stroke="#e8dfce" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M936 650q0-14 14-14h96q14 0 14 14v56q0 12-12 12H948q-12 0-12-12z" fill="#cfc4b3" stroke="#a89c8a" stroke-width="3"/><path d="M944 648q4-8 14-8h84" stroke="#e8dfce" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<rect x="318" y="718" width="58" height="50" rx="6" fill="#4c372e"/><rect x="932" y="718" width="86" height="50" rx="6" fill="#4c372e"/></g>';
  }
  function torso() {
    return '<g class="sh-torso">' +
      '<path d="M607 298L520 326C470 344 430 384 402 452C362 540 326 594 322 684L330 770H1002L1010 684C1012 600 992 540 962 480C932 410 900 360 852 330L752 284Z" fill="#303740" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M440 480C420 540 400 600 396 700M930 470C950 540 962 610 960 700M520 640C560 700 600 730 640 760M870 650C840 700 800 740 760 760" stroke="#262d35" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M500 420C470 450 450 490 440 540M860 420C890 450 910 490 918 540" stroke="#3d4651" stroke-width="6" fill="none" stroke-linecap="round" opacity=".6"/>' +
      '<path d="M628 290C632 334 652 372 674 380C702 362 724 322 730 280Z" fill="#d39c7a"/>' +
      '<path d="M607 300L641 414L670 374L652 330Z" fill="#2a313a" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M752 285L708 402L674 374L700 322Z" fill="#2a313a" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M672 378C676 480 684 600 690 770" stroke="' + OL + '" stroke-width="3" fill="none"/>' +
      '<circle cx="682" cy="425" r="6" fill="#1b2026"/><circle cx="686" cy="485" r="6" fill="#1b2026"/><rect x="679" y="440" width="12" height="17" rx="4" fill="#cfe1ee" transform="rotate(25 685 448)"/>' +
      '<path d="M727 505H833V548" stroke="' + OL + '" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M727 505V560" stroke="' + OL + '" stroke-width="3" fill="none"/></g>';
  }
  function headSVG() {
    return '<g class="sh-head"><g transform="translate(-670 -320)">' +
      '<ellipse cx="740" cy="202" rx="14" ry="30" fill="' + SKIN + '" stroke="' + SKO + '" stroke-width="3"/><path d="M736 186q10 8 2 28" stroke="' + SKD + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M575 188C571 128 600 108 650 108C702 108 731 132 731 182C734 242 716 292 682 322L664 330C620 300 580 250 575 188Z" fill="' + SKIN + '"/>' +
      '<path d="M586 232C592 262 612 296 646 318C676 336 700 322 712 296" stroke="' + SKD + '" stroke-width="6" fill="none" opacity=".35" stroke-linecap="round"/>' +
      '<path d="M575 214C574 280 604 320 646 338C664 346 686 342 702 324C722 298 731 262 731 200C726 246 712 280 690 296C670 306 652 296 640 288C628 280 612 268 600 248C592 238 586 226 580 214Z" fill="' + HAIR + '"/>' +
      '<path d="M570 192C560 120 590 78 650 75C706 75 737 112 731 178C726 160 712 150 700 140C670 126 620 126 600 140C584 152 575 172 570 192Z" fill="' + HAIR + '"/>' +
      '<path d="M590 112C610 96 640 90 668 92" stroke="#4a403c" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>' +
      '<g class="sh-gl"><ellipse cx="593" cy="185" rx="30" ry="24" transform="rotate(-8 593 185)" fill="#fff" fill-opacity=".1" stroke="#857a74" stroke-width="5"/>' +
      '<ellipse cx="667" cy="178" rx="31" ry="23" transform="rotate(-6 667 178)" fill="#fff" fill-opacity=".1" stroke="#857a74" stroke-width="5"/>' +
      '<path d="M622 182Q632 174 639 177" stroke="#857a74" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M697 173L722 166L737 182" stroke="#857a74" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path class="sh-glint" d="M668 160l12-4-16 36-8 0z" fill="#fff" opacity="0"/></g>' +
      '<ellipse class="sh-mo" cx="650" cy="274" rx="9" ry="2" fill="#2a1612"/><path class="sh-mt" d="M640 276h16" stroke="#f6ece4" stroke-width="3" stroke-linecap="round" opacity="0"/>' +
      '</g></g>';
  }
  /* يد: بدايتها المعصم (0,0) وأصابعها نحو الأعلى (−y)، الإبهام في جهة +x */
  var FINGERS = [ /* قاعدة x,y، طول1، طول2، عرض */
    { x: 22, y: -58, a: 34, b: 28, w: 17 }, { x: 7, y: -61, a: 38, b: 30, w: 17 }, { x: -8, y: -59, a: 34, b: 28, w: 16 }, { x: -22, y: -53, a: 28, b: 22, w: 14 }
  ];
  function handSVG() {
    var g = '<g class="hd"><g class="hd-in">';
    g += '<g class="hd-fg">';
    for (var i = 0; i < 4; i++) g += '<g class="fg"><line class="fo" stroke="' + SKO + '" stroke-width="' + (FINGERS[i].w + 3.5) + '" stroke-linecap="round"/><line class="fo2" stroke="' + SKO + '" stroke-width="' + (FINGERS[i].w + 3.5) + '" stroke-linecap="round"/><line class="ff" stroke="' + SKIN + '" stroke-width="' + FINGERS[i].w + '" stroke-linecap="round"/><line class="ff2" stroke="' + SKIN + '" stroke-width="' + FINGERS[i].w + '" stroke-linecap="round"/></g>';
    g += '</g>';
    g += '<path d="M-30 4C-36 -18 -35 -42 -31 -60C-12 -68 14 -68 31 -60C37 -40 36 -14 28 4Z" fill="' + SKIN + '" stroke="' + SKO + '" stroke-width="3" stroke-linejoin="round"/>';
    g += '<path d="M-24 -28q10 6 22 2M-6 -22q8 4 18 0" stroke="' + SKD + '" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>';
    g += '<g class="fg th"><line class="fo" stroke="' + SKO + '" stroke-width="22" stroke-linecap="round"/><line class="fo2" stroke="' + SKO + '" stroke-width="22" stroke-linecap="round"/><line class="ff" stroke="' + SKIN + '" stroke-width="18.5" stroke-linecap="round"/><line class="ff2" stroke="' + SKIN + '" stroke-width="18.5" stroke-linecap="round"/></g>';
    return g + "</g></g>";
  }
  function armSVG(side) {
    return '<g class="ar ' + side + '"><path class="ua-o" fill="none" stroke="' + OL + '" stroke-linecap="round"/><path class="ua" fill="none" stroke="#303740" stroke-linecap="round"/><path class="ua-h" fill="none" stroke="#3b444f" stroke-linecap="round" opacity=".8"/>' +
      '<path class="fa-o" fill="none" stroke="' + OL + '" stroke-linecap="round"/><path class="fa" fill="none" stroke="#303740" stroke-linecap="round"/><path class="fa-h" fill="none" stroke="#3b444f" stroke-linecap="round" opacity=".8"/>' +
      '<path class="cf-o" fill="none" stroke="' + OL + '" stroke-linecap="butt"/><path class="cf" fill="none" stroke="#262d35" stroke-linecap="butt"/><circle class="cb" r="4.5" fill="#12161b"/>' + handSVG() + "</g>";
  }
  function sheikhSVG() {
    return '<svg class="sf-sheikh" viewBox="' + VB + '" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' +
      '<defs><radialGradient id="shHalo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".5"/><stop offset=".55" stop-color="#ffd27a" stop-opacity=".16"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="shShadow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>' +
      '<circle class="sh-halo" cx="662" cy="230" r="250" fill="url(#shHalo)"/>' +
      '<ellipse cx="680" cy="752" rx="400" ry="30" fill="url(#shShadow)"/>' +
      '<g class="sh-all">' + chairBack() + '<g class="sh-body">' + torso() + armSVG("l") + armSVG("r") + "</g>" + '<g class="sh-headwrap">' + headSVG() + "</g>" + chairFront() + "</g>" +
      '<g class="sf-cards"></g></svg>';
  }

  /* ---- أوضاع اليد: [انتشار السبابة، انحناؤها، الوسطى، الخنصر..]، تُدمج بنعومة ---- */
  /* لكل إصبع [زاوية الانتشار، الانحناء 0..1]؛ آخر عنصر الإبهام [زاوية، انحناء] */
  var HS = {
    open:  [[9, 0], [2, 0], [-5, 0], [-12, 0.02], [62, 0]],
    relax: [[5, 0.28], [0, 0.32], [-4, 0.36], [-9, 0.4], [40, 0.2]],
    clasp: [[12, 0.42], [7, 0.48], [2, 0.52], [-4, 0.56], [22, 0.5]],
    point: [[2, 0], [0, 1], [-3, 1], [-8, 1], [38, 0.7]],
    cup:   [[6, 0.22], [2, 0.26], [-2, 0.3], [-7, 0.34], [30, 0.22]],
    fist:  [[2, 1], [0, 1], [-2, 1], [-5, 1], [10, 0.8]],
    flat:  [[3, 0.05], [0, 0.05], [-2, 0.05], [-5, 0.08], [44, 0.1]]
  };
  /* أوضاع الجسم: لكل ذراع المرفق (ex,ey) وزاوية الساعد phi بالدرجات (0 = نحو اليمين، -90 = للأعلى)، واتجاه الأصابع d، وشكل اليد.
     المرفقان يبقيان قرب مسندي الكرسي كما في الصورة، والساعد هو الذي يدور من المرفق كما يفعل المتحدث الجالس. */
  var MID = 682.5;
  function A(ex, ey, ph, d, s) { return { x: ex, y: ey, p: ph, d: d, s: s }; }
  function M(a) { return { x: 2 * MID - a.x, y: a.y, p: 180 - a.p, d: -180 - a.d, s: a.s }; }
  function pose(l, r) { return { L: l, R: r || M(l) }; }
  var RELAXL = A(372, 632, 0, -10, "relax");
  var POSES = {
    rest:   pose(A(368, 628, -8, -38, "clasp")),
    settle: pose(A(362, 634, -4, -28, "relax")),
    openL:  pose(A(396, 606, -50, -78, "open"), M(RELAXL)),
    openR:  pose(RELAXL, M(A(396, 606, -50, -78, "open"))),
    openB:  pose(A(400, 604, -46, -74, "open")),
    pointR: pose(RELAXL, M(A(404, 594, -56, -98, "point"))),
    upR:    pose(RELAXL, M(A(396, 578, -72, -92, "point"))),
    chest:  pose(A(404, 612, -38, -22, "flat"), M(RELAXL)),
    dua:    pose(A(396, 614, -34, -62, "cup")),
    verse:  pose(A(386, 624, -20, -52, "cup")),
    count:  pose(A(392, 600, -62, -84, "point"), M(RELAXL))
  };
  var AUTO = ["openL", "rest", "openR", "chest", "openB", "settle", "pointR", "rest", "openL", "openB"];

  /* ========== الأنماط ========== */
  function css() {
    if (D.getElementById("sfStCss")) return;
    var s = el("style"); s.id = "sfStCss";
    s.textContent = [
      ".sf-stage{position:relative;z-index:2;flex:1 1 0;min-height:0;display:flex;align-items:flex-end;justify-content:center;overflow:hidden}",
      ".sf-amb{position:absolute;top:0;right:0;bottom:0;left:0;z-index:0;pointer-events:none;overflow:hidden}.sf-amb i{position:absolute;border-radius:50%;filter:blur(2px);opacity:.13;animation:sfDrift 14s ease-in-out infinite alternate}",
      "@keyframes sfDrift{from{transform:translate(0,0) scale(1)}to{transform:translate(14px,-22px) scale(1.12)}}",
      ".sf-motif{position:absolute;left:50%;top:3%;width:min(30vw,130px);margin-left:calc(min(30vw,130px)/-2);opacity:.14;will-change:transform;pointer-events:none}.sf-motif svg{width:100%;display:block;filter:drop-shadow(0 0 24px rgba(255,214,120,.5))}",
      ".sf-sheikh{position:relative;z-index:2;height:100%;width:100%;max-width:560px;overflow:visible;filter:drop-shadow(0 10px 20px rgba(0,0,0,.4));transition:opacity .8s ease,transform .9s cubic-bezier(.2,.9,.25,1)}",
      ".sf-stage.pre .sf-sheikh{opacity:0;transform:translateY(46px) scale(.96)}.sf-stage.pre .sf-motif{opacity:0}.sf-motif{transition:opacity 1s .2s}",
      ".sf-capwrap{position:relative;z-index:3;flex:0 0 auto;margin:6px 12px 2px;min-height:136px;padding:12px 14px;border-radius:24px;background:rgba(14,33,69,.8);border:1px solid #223a68;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);display:grid;place-items:center;text-align:center;transition:background .4s,box-shadow .4s,border-color .4s,opacity .6s .35s ease,transform .6s .35s ease}",
      ".sf-capwrap.pre{opacity:0;transform:translateY(12px)}",
      ".sf-capwrap.v{background:rgba(44,32,6,.66);border-color:rgba(211,177,93,.75);box-shadow:0 0 28px rgba(211,177,93,.22)}.sf-capwrap.q{background:rgba(10,36,70,.74);border-color:rgba(91,155,255,.6)}",
      ".sf-cap{font-size:clamp(21px,5.4vw,29px);line-height:2;font-weight:700;max-width:640px}.sf-cap.in{animation:sfCapIn .35s ease both}@keyframes sfCapIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}",
      ".sf-w{display:inline-block;margin:0 .13em;transition:opacity .2s,color .2s,transform .2s,text-shadow .2s}.sf-w.fu{opacity:.34}.sf-w.sp{opacity:1}.sf-w.on{opacity:1;color:#ffe7a0;transform:scale(1.1);text-shadow:0 0 16px rgba(255,208,90,.85)}",
      ".sf-cap.v .sf-w.sp{color:#f7e4a4}.sf-cap.v{line-height:2.15}.sf-cap.q .sf-w.sp{color:#d4ebff}",
      ".sf-card{transform-box:fill-box;transform-origin:50% 50%;animation:cdIn .62s cubic-bezier(.2,1.45,.35,1) both}.sf-card.out{animation:cdOut .45s ease forwards}",
      ".sf-card .fl{transform-box:fill-box;transform-origin:50% 50%;animation:cdFl 3s ease-in-out .7s infinite}",
      "@keyframes cdIn{from{opacity:0;transform:translateY(22px) scale(.4) rotate(-6deg)}to{opacity:1;transform:none}}@keyframes cdOut{to{opacity:0;transform:translateY(-14px) scale(.75)}}@keyframes cdFl{50%{transform:translateY(-6px)}}",
      ".sf-mini{transform-box:fill-box;transform-origin:50% 50%;animation:cdMini 1.7s ease-out both}",
      "@keyframes cdMini{0%{opacity:0;transform:translateY(18px) scale(.3)}25%{opacity:1}100%{opacity:0;transform:translateY(-34px) scale(1.05) rotate(var(--r,0deg))}}",
      ".sf-vsp{transform-box:fill-box;transform-origin:50% 50%;animation:cdVs 2.2s ease-out both}@keyframes cdVs{0%{opacity:0;transform:scale(.2)}30%{opacity:.95}100%{opacity:0;transform:translateY(-26px) scale(1.1) rotate(40deg)}}",
      ".sf-flash{position:absolute;top:0;right:0;bottom:0;left:0;z-index:3;pointer-events:none;background:radial-gradient(circle at 50% 38%,rgba(255,226,140,.5),transparent 62%);animation:sfFlash .9s ease-out forwards}@keyframes sfFlash{from{opacity:1}to{opacity:0}}",
      /* مقدمة */
      ".sf-intro{--k:1;position:absolute;top:0;right:0;bottom:0;left:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(8px,2.2vh,16px);text-align:center;overflow:hidden;background:radial-gradient(120% 90% at 50% 30%,#10285a 0%,#07122a 62%,#040a1b 100%);transition:opacity .7s ease,transform .7s ease;cursor:pointer}",
      ".sf-intro.out{opacity:0;transform:scale(1.06);pointer-events:none}",
      ".sf-in-ring{position:absolute;left:50%;top:44%;width:150vmin;height:150vmin;margin:-75vmin 0 0 -75vmin;border-radius:50%;background:conic-gradient(from 0deg,rgba(99,242,228,.0),rgba(99,242,228,.34),rgba(185,227,92,.28),rgba(255,216,79,.3),rgba(255,134,180,.3),rgba(207,114,242,.3),rgba(82,168,255,.3),rgba(99,242,228,0));-webkit-mask:radial-gradient(closest-side,transparent 56%,#000 57%,#000 58%,transparent 60%);mask:radial-gradient(closest-side,transparent 56%,#000 57%,#000 58%,transparent 60%);opacity:0;animation:inRing calc(var(--k)*3.4s) ease-out both,sfSpin2 18s linear infinite}",
      "@keyframes inRing{0%{opacity:0;transform:scale(.4)}35%{opacity:1}100%{opacity:.55;transform:scale(1)}}@keyframes sfSpin2{to{rotate:360deg}}",
      ".sf-in-glow{position:absolute;left:50%;top:40%;width:80vmin;height:80vmin;margin:-40vmin 0 0 -40vmin;border-radius:50%;background:radial-gradient(circle,rgba(255,200,90,.34),rgba(255,200,90,0) 66%);animation:inGlow calc(var(--k)*3s) ease-in-out both}@keyframes inGlow{0%{opacity:0;transform:scale(.5)}40%{opacity:1}100%{opacity:.7;transform:scale(1.05)}}",
      ".sf-in-orb{position:absolute;opacity:0;width:var(--s);animation:inOrb calc(var(--k)*3.2s) ease-out both;animation-delay:calc(var(--k)*var(--d))}.sf-in-orb svg{width:100%;display:block;filter:drop-shadow(0 4px 10px rgba(0,0,0,.3))}",
      "@keyframes inOrb{0%{opacity:0;transform:translateY(20px) scale(.3) rotate(-20deg)}30%{opacity:.95;transform:none}100%{opacity:.5;transform:translateY(-12px) rotate(8deg)}}",
      ".sf-in-row{position:relative;display:flex;align-items:center;justify-content:center;gap:clamp(12px,4vw,22px)}",
      ".sf-in-app,.sf-in-aca{position:relative;width:clamp(78px,22vw,104px);height:clamp(78px,22vw,104px);border-radius:26px;overflow:hidden;box-shadow:0 10px 34px rgba(0,0,0,.45),0 0 0 1.5px rgba(255,255,255,.18),0 0 40px rgba(255,200,90,.35);opacity:0;animation:inPop calc(var(--k)*.8s) cubic-bezier(.2,1.5,.35,1) both}",
      ".sf-in-app{animation-delay:calc(var(--k)*.35s)}.sf-in-app img,.sf-in-aca img{width:100%;height:100%;display:block;object-fit:cover}",
      ".sf-in-aca{border-radius:50%;background:#fff;box-shadow:0 10px 34px rgba(0,0,0,.45),0 0 0 3px rgba(31,158,120,.9),0 0 40px rgba(99,242,228,.3);animation-delay:calc(var(--k)*1.55s)}",
      "@keyframes inPop{0%{opacity:0;transform:scale(.45) translateY(18px)}100%{opacity:1;transform:none}}",
      ".sf-in-x{width:34px;display:grid;place-items:center;opacity:0;animation:inUp calc(var(--k)*.6s) ease both;animation-delay:calc(var(--k)*1.25s)}.sf-in-x i{display:block;width:2px;height:46px;background:linear-gradient(#63f2e4,#cf72f2,#ffd84f);border-radius:2px;box-shadow:0 0 12px rgba(207,114,242,.7)}",
      ".sf-in-nm{display:flex;gap:clamp(30px,10vw,60px);font-size:13px;font-weight:700;color:#cfe0ff;opacity:0;animation:inUp calc(var(--k)*.6s) ease both;animation-delay:calc(var(--k)*.95s)}.sf-in-nm b:last-child{animation:none}",
      ".sf-in-t1{font-size:clamp(16px,4.6vw,20px);font-weight:800;opacity:0;margin-top:6px;background:linear-gradient(90deg,#63f2e4,#ffe9a0 45%,#ff86b4);-webkit-background-clip:text;background-clip:text;color:transparent;animation:inUp calc(var(--k)*.7s) ease both;animation-delay:calc(var(--k)*2s)}",
      ".sf-in-t2{font-size:clamp(25px,7.4vw,36px);font-weight:800;line-height:1.5;padding:0 18px;opacity:0;animation:inUp calc(var(--k)*.8s) cubic-bezier(.2,.9,.3,1) both;animation-delay:calc(var(--k)*2.3s);text-shadow:0 4px 24px rgba(0,0,0,.5)}",
      ".sf-in-t3{font-size:14px;font-weight:600;color:#ffe3a0;opacity:0;animation:inUp calc(var(--k)*.7s) ease both;animation-delay:calc(var(--k)*2.7s)}",
      ".sf-in-bar{position:relative;width:min(60vw,240px);height:4px;border-radius:4px;background:rgba(255,255,255,.14);overflow:hidden;margin-top:10px;opacity:0;animation:inUp calc(var(--k)*.5s) ease both;animation-delay:calc(var(--k)*2.9s)}.sf-in-bar i{position:absolute;top:0;right:0;bottom:0;left:0;transform-origin:100% 50%;transform:scaleX(0);background:linear-gradient(90deg,#63f2e4,#ffd84f,#ff86b4,#cf72f2);animation:inBar calc(var(--k)*.9s) linear both;animation-delay:calc(var(--k)*3s)}",
      "@keyframes inUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@keyframes inBar{to{transform:scaleX(1)}}",
      ".sf-in-skip{position:absolute;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);left:0;right:0;font-size:12px;color:#9db0d0;opacity:.0;animation:inUp .5s ease 1.2s both}",
      /* ===== الشيخ (صورة) + التخطيط الكامل ===== */
      ".sf-pl{height:100vh;height:100dvh}",
      ".sf-stage{position:relative;flex:1 1 0;min-height:0;overflow:hidden}",
      ".sf-fig{position:absolute;left:50%;bottom:0;transform:translateX(-50%);z-index:2;transition:opacity .8s ease,transform .9s cubic-bezier(.2,.9,.25,1)}",
      ".sf-stage.pre .sf-fig{opacity:0;transform:translate(-50%,40px) scale(.97)}",
      ".sf-halo{position:absolute;left:50%;top:6%;width:84%;height:84%;margin-left:-42%;border-radius:50%;background:radial-gradient(circle,rgba(255,226,150,.34),rgba(255,210,120,0) 66%);opacity:.6;pointer-events:none}",
      ".sf-shk{position:absolute;top:0;right:0;bottom:0;left:0;transform-origin:50% 95%;will-change:transform;filter:drop-shadow(0 12px 22px rgba(0,0,0,.42))}",
      ".sf-hnd{position:absolute;top:0;right:0;bottom:0;left:0;pointer-events:none}.sf-hl{transform-origin:20% 84%}.sf-hr{transform-origin:80% 84%}.sf-head{position:absolute;top:0;right:0;bottom:0;left:0;transform-origin:50% 39%;will-change:transform}.sf-fgr{will-change:transform}",
      ".sf-shimg{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;object-fit:contain;user-select:none;-webkit-user-drag:none;pointer-events:none}",
      ".sf-mouth{display:none;position:absolute;left:47.6%;top:27.3%;width:5%;height:4.37%;pointer-events:none}.sf-mouth svg{display:block;width:100%;height:100%;overflow:visible}.sf-hnd{filter:drop-shadow(0 2px 2px rgba(20,12,6,.38))}.sf-pl.sf-lite .sf-hnd{filter:none}",
      ".sf-cards{position:absolute;top:0;right:0;bottom:0;left:0;z-index:4;pointer-events:none}",
      ".sf-ec{position:absolute;top:var(--ty);width:var(--cs);padding:calc(var(--cs)*.09) calc(var(--cs)*.06) calc(var(--cs)*.08);border-radius:calc(var(--cs)*.24);background:linear-gradient(160deg,rgba(18,40,84,.82),rgba(8,20,48,.78));border:1.5px solid rgba(255,255,255,.26);box-shadow:0 10px 30px rgba(0,0,0,.4),0 0 24px rgba(255,214,120,.18);text-align:center;animation:ecIn .6s cubic-bezier(.2,1.4,.35,1) both,ecFl 3.2s ease-in-out .7s infinite;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}",
      ".sf-ec.l{left:var(--lx)}.sf-ec.r{right:var(--rx)}",
      ".sf-ec.out{animation:ecOut .45s ease forwards}",
      ".sf-ec-i{width:62%;margin:0 auto}.sf-ec-i svg{width:100%;display:block;filter:drop-shadow(0 4px 8px rgba(0,0,0,.3))}",
      ".sf-ec-t{margin-top:calc(var(--cs)*.05);font-size:clamp(11px,calc(var(--cs)*.15),17px);font-weight:800;line-height:1.35;color:#fff}",
      "@keyframes ecIn{from{opacity:0;transform:translateY(18px) scale(.5) rotate(-5deg)}to{opacity:1;transform:none}}@keyframes ecOut{to{opacity:0;transform:translateY(-12px) scale(.8)}}@keyframes ecFl{50%{translate:0 -5px}}",
      ".sf-capwrap{width:min(calc(100% - 24px),900px);align-self:center;box-sizing:border-box}",
      ".sf-fs{background:#0e2145;border:1px solid #223a68;color:#eaf1ff;width:44px;height:44px;min-width:44px;min-height:44px;padding:0;flex:none;box-sizing:border-box;border-radius:50%;font-size:20px;line-height:1}",
      /* ===== مقدمة احترافية ===== */
      ".sf-ix{position:absolute;top:0;right:0;bottom:0;left:0;z-index:20;overflow:hidden;cursor:pointer;direction:rtl;font-family:inherit;color:#fff;background:#040a1b}",
            ".sf-ix.out{animation:ixOut .95s cubic-bezier(.65,0,.25,1) forwards;pointer-events:none}",
      "@keyframes ixOut{0%{clip-path:circle(150% at 50% 62%)}100%{clip-path:circle(0% at 50% 62%)}}",
      ".sf-ix-bg{position:absolute;top:0;right:0;bottom:0;left:0;background:radial-gradient(90% 70% at 50% 40%,#0f3d3a 0%,#0a1f40 48%,#040a1b 100%);animation:ixBg 4s ease-out both}@keyframes ixBg{from{opacity:0;transform:scale(1.25)}to{opacity:1;transform:scale(1)}}",
      ".sf-ix-rays{position:absolute;left:50%;top:40%;width:190vmax;height:190vmax;margin:-95vmax 0 0 -95vmax;background:repeating-conic-gradient(from 0deg,rgba(255,214,120,.0) 0 9deg,rgba(255,214,120,.075) 9deg 12deg);-webkit-mask:radial-gradient(closest-side,#000 6%,transparent 62%);mask:radial-gradient(closest-side,#000 6%,transparent 62%);opacity:0;animation:ixRays 4s linear both}@keyframes ixRays{0%{opacity:0;transform:rotate(0)}25%{opacity:1}100%{opacity:.8;transform:rotate(40deg)}}",
      ".sf-ix-dust i{position:absolute;border-radius:50%;background:#ffe6a3;box-shadow:0 0 8px 2px rgba(255,214,120,.7);opacity:0;animation:ixDust 3.4s ease-in-out infinite}@keyframes ixDust{0%{opacity:0;transform:translateY(16px)}30%{opacity:.9}100%{opacity:0;transform:translateY(-70px)}}",
      ".sf-ix-core{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(8px,1.8vh,16px);text-align:center;padding:0 16px;transition:transform .9s}",
      ".sf-ix.out .sf-ix-core{transform:scale(1.25)}",
      ".sf-ix-stack{position:relative;display:flex;align-items:center;justify-content:center;--L:clamp(84px,25vw,132px);--G:clamp(30px,8vw,52px);padding:calc(var(--L)*.28)}",
      ".sf-ix-ring{position:absolute;left:50%;top:50%;width:calc(var(--L)*2 + var(--G)*1 + var(--L)*.9);height:calc(var(--L)*2 + var(--G)*1 + var(--L)*.9);transform:translate(-50%,-50%) rotate(-90deg);overflow:visible}",
      ".sf-ix-ring circle{fill:none;stroke:url(#ixg);stroke:#e9c977;stroke-width:.55;stroke-linecap:round;stroke-dasharray:305;stroke-dashoffset:305;opacity:.0;animation:ixRing 1.6s cubic-bezier(.4,0,.2,1) .15s both}@keyframes ixRing{0%{stroke-dashoffset:305;opacity:1}60%{opacity:1}100%{stroke-dashoffset:0;opacity:.35}}",
      ".sf-ix-row{position:relative;display:flex;direction:ltr;align-items:center;justify-content:center;gap:var(--G)}",
      ".sf-ix-lg{position:relative;width:var(--L);height:var(--L);flex:0 0 auto}.sf-ix-lg img{width:100%;height:100%;display:block;object-fit:contain}",
      ".sf-ix-lg.aca{border-radius:50%;overflow:hidden;box-shadow:0 0 0 3px rgba(233,201,119,.85),0 12px 40px rgba(0,0,0,.5),0 0 60px rgba(233,201,119,.35);animation:ixAca 2.6s cubic-bezier(.2,.8,.2,1) .35s both}",
      "@keyframes ixAca{0%{opacity:0;filter:blur(12px);transform:translateX(calc((var(--L) + var(--G))/-2)) scale(.55)}30%{opacity:1;filter:blur(0);transform:translateX(calc((var(--L) + var(--G))/-2)) scale(1.06)}55%{transform:translateX(calc((var(--L) + var(--G))/-2)) scale(1)}100%{opacity:1;filter:blur(0);transform:none}}",
      ".sf-ix-lg.bird{filter:drop-shadow(0 10px 22px rgba(0,0,0,.5)) drop-shadow(0 0 22px rgba(99,242,228,.35));animation:ixBird 2.2s cubic-bezier(.2,.8,.2,1) 1.2s both}",
      "@keyframes ixBird{0%{opacity:0;transform:translateX(calc((var(--L) + var(--G))/2)) scale(.4) rotate(-200deg)}70%{opacity:1}100%{opacity:1;transform:none}}",
      ".sf-ix-sheen{position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.75) 50%,transparent 65%);transform:translateX(-120%);animation:ixSheen 1.1s ease-in-out 1s both}@keyframes ixSheen{to{transform:translateX(120%)}}",
      ".sf-ix-sep{width:2px;height:calc(var(--L)*.75);position:absolute;left:50%;top:50%;margin:calc(var(--L)*-.375) 0 0 -1px}.sf-ix-sep i{display:block;width:100%;height:100%;background:linear-gradient(transparent,#e9c977,transparent);transform:scaleY(0);transform-origin:50% 50%;animation:ixSep .8s ease 2s both}@keyframes ixSep{to{transform:scaleY(1)}}",
      ".sf-ix-names{display:flex;direction:ltr;gap:var(--G,40px);justify-content:center;width:100%;font-size:clamp(13px,3.6vw,17px);font-weight:800;color:#cfe0ff;opacity:0;animation:ixUp .7s ease 2.3s both}.sf-ix-names b{min-width:calc(clamp(84px,25vw,132px) + 10px);text-align:center}",
      ".sf-ix-line{width:0;height:2px;background:linear-gradient(90deg,transparent,#e9c977,transparent);animation:ixLine 1s ease 2.4s both}@keyframes ixLine{to{width:min(70vw,320px)}}",
      ".sf-ix-t1{font-size:clamp(26px,8vw,46px);font-weight:800;line-height:1.5;background:linear-gradient(90deg,#63f2e4,#ffe9a0 50%,#ffb0cf);-webkit-background-clip:text;background-clip:text;color:transparent;opacity:0;animation:ixTitle 1s cubic-bezier(.2,.9,.3,1) 2.5s both}",
      "@keyframes ixTitle{from{opacity:0;transform:translateY(22px) scale(.92);letter-spacing:.14em}to{opacity:1;transform:none;letter-spacing:0}}",
      ".sf-ix-t2{font-size:clamp(14px,4vw,19px);font-weight:700;color:#ffe3a0;opacity:0;animation:ixUp .8s ease 2.85s both}",
      '.sf-ix .sf-ix-stack{--L:calc(var(--D)*.21);--G:calc(var(--D)*.1);--D:min(94vw,80vh,480px);width:var(--D);height:var(--D);padding:0;flex:0 0 auto;flex-direction:column;gap:calc(var(--D)*.022);border-radius:50%;background:radial-gradient(circle,rgba(20,52,96,.85),rgba(6,16,38,.92) 70%);box-shadow:inset 0 0 0 7px rgba(233,201,119,.1),0 0 60px rgba(233,201,119,.22)}',
      '.sf-ix .sf-ix-ring{width:100%;height:100%}',
      '.sf-ix .sf-ix-sep{top:50%}.sf-ix .sf-ix-row .sf-ix-sep{height:calc(var(--L)*.75)}',
      '.sf-ix .sf-ix-lg.bird{border-radius:50%;overflow:hidden;box-shadow:0 0 0 2px #e9c977}',
      '.sf-ix .sf-ix-names{width:auto;font-size:calc(var(--D)*.034)}.sf-ix .sf-ix-names b{min-width:var(--L)}',
      '.sf-ix .sf-ix-t1{font-size:calc(var(--D)*.064);white-space:nowrap}.sf-ix .sf-ix-t2{font-size:calc(var(--D)*.038)}',
      '.sf-ix .sf-ix-line{max-width:calc(var(--D)*.6)}',
      "@keyframes ixUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}",
      ".sf-ix-flash{position:absolute;top:0;right:0;bottom:0;left:0;background:radial-gradient(circle at 50% 55%,rgba(255,236,170,.55),transparent 60%);opacity:0;animation:ixFl .9s ease-out 3.25s both}@keyframes ixFl{0%{opacity:0}30%{opacity:1}100%{opacity:0}}",
      '@keyframes ixAcaL{0%{opacity:0;transform:translateX(calc((var(--L) + var(--G))/-2)) scale(.55)}30%{opacity:1;transform:translateX(calc((var(--L) + var(--G))/-2)) scale(1.06)}55%{transform:translateX(calc((var(--L) + var(--G))/-2)) scale(1)}100%{opacity:1;transform:none}}',
      '.sf-pl.sf-lite .sf-shk,.sf-pl.sf-lite .sf-sheikh,.sf-pl.sf-lite .sf-ec-i svg,.sf-pl.sf-lite .sf-ix-lg.bird,.sf-pl.sf-lite .sf-motif svg,.sf-pl.sf-lite .bx>svg{filter:none}',
      '.sf-pl.sf-lite .sf-capwrap,.sf-pl.sf-lite .sf-ec{-webkit-backdrop-filter:none;backdrop-filter:none}',
      '.sf-pl.sf-lite .sf-ix-lg.aca{animation-name:ixAcaL;box-shadow:0 0 0 3px rgba(233,201,119,.85)}',
      '@supports not (width:min(1px,2px)){.sf-ix .sf-ix-stack{--D:88vw}}'
    ].join("\n");
    D.head.appendChild(s);
  }

  /* ========== المحرّك ========== */
  var syncCache = {};
  function load(ep, url) {
    if (syncCache[ep.id]) return syncCache[ep.id];
    return (syncCache[ep.id] = fetch(url).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }));
  }
  function spring(o, tg, dt, k, z) { /* نابض مخمّد قليلًا لحركة طبيعية */
    var a = k * (tg - o.x) - 2 * z * Math.sqrt(k) * o.v; o.v += a * dt; o.x += o.v * dt; return o.x;
  }
  function S0(x) { return { x: x, v: 0 }; }
  function ease(x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); }


  function create(node, o) {
    css();
    if (!D.getElementById("sfDefs")) D.body.appendChild(el("div", "", defsSVG()).firstChild);
    var sec = o.sec, a = analyze(sec.text), sy = o.sync, env = o.env, fps = o.fps || 20;
    var T = sy && sy.w && sy.w.length === a.toks.length ? sy.w : fallbackTimes(a, sec.voice || sec.start, sec.end);
    var P = makePages(a, T), pageOf = [];
    P.forEach(function (p, i) { for (var k = p.a; k <= p.b; k++) pageOf[k] = i; });
    var CU = resolveCues(a, sec.cues || (W.ZadStage.CUES[o.ep.id] || [])[o.idx]);
    var stage = node.querySelector(".sf-stage"), wrap = node.querySelector(".sf-capwrap"), cap = node.querySelector(".sf-cap");
    var amb = [["8%", "12%", 90, "gT"], ["80%", "8%", 120, "gM"], ["70%", "62%", 70, "gG"], ["4%", "58%", 100, "gP"], ["46%", "4%", 60, "gO"]].map(function (b) {
      return '<i style="left:' + b[0] + ";top:" + b[1] + ";width:" + b[2] + "px;height:" + b[2] + 'px;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.45),rgba(255,255,255,0) 60%),' + "linear-gradient(135deg,rgba(" + 0 + ",0,0,0)," + 'rgba(0,0,0,0));opacity:.0"></i>';
    }).join("");
    stage.innerHTML = '<div class="sf-amb"></div><div class="sf-fig"><div class="sf-halo"></div><div class="sf-shk"><img class="sf-shimg " alt="" draggable="false" src="img/zad/sh-body.webp"><div class="sf-head"><img class="sf-shimg " alt="" draggable="false" src="img/zad/sh-head.webp"><img class="sf-shimg sf-mf" alt="" draggable="false" src="img/zad/sh-m0.webp"><img class="sf-shimg sf-mf" alt="" draggable="false" src="img/zad/sh-m1.webp"><img class="sf-shimg sf-mf" alt="" draggable="false" src="img/zad/sh-m2.webp"><img class="sf-shimg sf-mf" alt="" draggable="false" src="img/zad/sh-m3.webp"></div><div class="sf-hnd sf-hl"><img class="sf-shimg " alt="" draggable="false" src="img/zad/sh-hand-l.webp"></div><div class="sf-hnd sf-hr"><img class="sf-shimg " alt="" draggable="false" src="img/zad/sh-hand-r.webp"></div></div></div><div class="sf-cards"></div>';
    var fig = stage.querySelector(".sf-fig"), shk = stage.querySelector(".sf-shk"), halo = stage.querySelector(".sf-halo"), mouth = stage.querySelector(".sf-mouth"), cards = stage.querySelector(".sf-cards");
    stage.classList.add("pre");

    /* زر ملء الشاشة */
    var bot = node.querySelector(".sf-bot");
    if (bot && !bot.querySelector(".sf-fs")) {
      var fsb = el("button", "sf-fs", "⛶"); fsb.type = "button"; fsb.setAttribute("aria-label", "ملء الشاشة");
      var relay = function () { setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 60); };
      var wasFull = false;
      var onFs = function () {
        var full = D.fullscreenElement || D.webkitFullscreenElement;
        if (!node.isConnected) { D.removeEventListener("fullscreenchange", onFs); D.removeEventListener("webkitfullscreenchange", onFs); return; }
        if (wasFull && !full) { node.classList.remove("sf-max", "sf-big"); relay(); }   /* خروج بزر الرجوع أو Esc */
        wasFull = !!full;
      };
      D.addEventListener("fullscreenchange", onFs); D.addEventListener("webkitfullscreenchange", onFs);
      fsb.addEventListener("click", function (e) {
        e.stopPropagation();
        var req = node.requestFullscreen || node.webkitRequestFullscreen;
        var phone = window.matchMedia && window.matchMedia("(pointer:coarse)").matches;
        var full = D.fullscreenElement || D.webkitFullscreenElement, big = full || node.classList.contains("sf-big");
        try {
          if (big) { node.classList.remove("sf-max", "sf-big"); if (full) (D.exitFullscreen || D.webkitExitFullscreen).call(D); }
          else {
            node.classList.add("sf-big"); if (phone) node.classList.add("sf-max");
            if (req) { var p = req.call(node); if (p && p.catch) p.catch(function () {}); }
          }
        } catch (x) {}
        relay();
      });
      bot.appendChild(fsb);
    }

    /* ---- التخطيط: الشيخ في الأسفل بحجم كامل، والبطاقات بعيدة عنه في الأعلى أو على الجانبين ---- */
    var AR = 668 / 706, lay = { cs: 110 };
    function layout() {
      var Wd = stage.clientWidth, Hd = stage.clientHeight; if (!Wd || !Hd) return;
      var land = Wd > Hd * 1.2, figH, figW, cs, lx, rx, ty;
      if (land) {
        figH = Hd * 0.97; figW = figH * AR; if (figW > Wd * 0.6) { figW = Wd * 0.6; figH = figW / AR; }
        var sideW = (Wd - figW) / 2; cs = Math.max(70, Math.min(sideW * 0.8, Hd * 0.4, 190));
        lx = (sideW - cs) / 2; rx = lx; ty = Hd * 0.3;
      } else {
        var cs0 = Math.min(Wd * 0.36, 150);
        figW = Math.min(Wd * 1.0, (Hd - cs0 * 1.2 - 14) * AR); figH = figW / AR;
        if (figH < Hd * 0.46) { figH = Hd * 0.46; figW = figH * AR; }
        var topH = Math.max(0, Hd - figH); cs = Math.max(64, Math.min(cs0, topH - 10));
        lx = Math.max(6, Wd * 0.05); rx = lx; ty = Math.max(4, (topH - cs * 1.18) / 2);
      }
      fig.style.width = figW + "px"; fig.style.height = figH + "px";
      stage.style.setProperty("--cs", cs.toFixed(0) + "px"); stage.style.setProperty("--lx", lx.toFixed(0) + "px"); stage.style.setProperty("--rx", rx.toFixed(0) + "px"); stage.style.setProperty("--ty", ty.toFixed(0) + "px");
    }
    layout();
    var ro = null; try { ro = new ResizeObserver(layout); ro.observe(stage); } catch (e) { W.addEventListener("resize", layout); }

    /* ---- بطاقات الإيموجي ---- */
    var side = 0, shown = null, hideT = 0;
    function addCard(e, label) {
      var s = side++ % 2 ? "r" : "l", g = el("div", "sf-ec " + s);
      g.innerHTML = '<div class="sf-ec-i">' + glyph(e) + '</div><div class="sf-ec-t">' + esc(label || "") + "</div>";
      cards.appendChild(g); return g;
    }
    function hideCard(g) {
      if (!g) return; g.classList.add("out");
      setTimeout(function () { if (g.parentNode) g.parentNode.removeChild(g); }, 480);
    }
    function clearCards() { while (cards.firstChild) cards.removeChild(cards.firstChild); shown = null; }
    function flash() { if (RM) return; var f = el("div", "sf-flash"); stage.appendChild(f); f.addEventListener("animationend", function () { if (f.parentNode) f.parentNode.removeChild(f); }); }

    /* ---- أحداث المؤثرات: تظهر مع الكلمة وتغيب عند نهاية العبارة ---- */
    var EV = CU.map(function (c) {
      var i0 = c.i, k = i0, lim = Math.min(a.toks.length - 1, i0 + 10);
      while (k < lim && !(/[.؟!،؛:]["»}]*$/.test(a.toks[k]) || a.toks[k] === "*")) k++;
      var tc = T[i0][0] - 0.04, endT = T[k][1] + 0.35;
      return { c: c, tc: tc, te: Math.max(tc + 1.7, Math.min(tc + 4.2, endT)) };
    });
    EV.forEach(function (v, i) { var nx = EV[i + 1]; if (nx) v.te = Math.max(v.tc + 1.0, Math.min(v.te, nx.tc - 0.2)); });
    var ec_ = 0;

    /* ---- مقدمة احترافية داخل الفيديو: تبدأ مع بداية الصوت، ولا تظهر الكلمات إلا بعد انتهائها ---- */
    var hasIntro = !o.quick, IN_OUT = 3.5, IN_END = 4.5, introEl = null, introStarted = !hasIntro, introDone = !hasIntro, introT0 = 0, timers = [];
    function later(fn, ms) { var h = setTimeout(fn, ms); timers.push(h); return h; }
    if (hasIntro) {
      var dust = ""; for (var q = 0; q < 26; q++) { var r1 = (q * 37 % 100), r2 = (q * 61 % 100), sz = 2 + (q * 7 % 4); dust += '<i style="left:' + r1 + "%;top:" + (40 + r2 * 0.6) + "%;width:" + sz + "px;height:" + sz + "px;animation-delay:" + ((q % 9) * 0.28).toFixed(2) + "s;animation-duration:" + (2.6 + (q % 5) * 0.5).toFixed(1) + 's"></i>'; }
      introEl = el("div", "sf-ix", '<div class="sf-ix-bg"></div><div class="sf-ix-rays"></div><div class="sf-ix-dust">' + dust + "</div>" +
        '<div class="sf-ix-core"><div class="sf-ix-stack"><svg class="sf-ix-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48.5"/></svg>' +
        '<div class="sf-ix-row"><div class="sf-ix-lg bird"><img alt="مراجعتي" src="' + (o.logoApp || IMG.bird) + '"></div><div class="sf-ix-sep"><i></i></div><div class="sf-ix-lg aca"><img alt="بودكاست فاهم" src="' + (o.logoAca || IMG.aca) + '"><span class="sf-ix-sheen"></span></div></div>' +
        '<div class="sf-ix-names"><b>مراجعتي</b><b>بودكاست فاهم</b></div>' +
        '<div class="sf-ix-line"></div><div class="sf-ix-t1">لذّة القرآن</div><div class="sf-ix-t2">' + esc(o.ep.title) + " · الحلقة " + num2(o.ep.no || 1) + '</div></div></div><div class="sf-ix-flash"></div>');
      node.appendChild(introEl);
      introStarted = true; later(function () { finishIntro(); }, o.introMs || 3500);
      introEl.addEventListener("click", function (ev) { ev.stopPropagation(); finishIntro(true); });
    }
    function num2(n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); }
    function finishIntro(byTap) {
      if (introDone) return; introDone = true; if (o.onIntroEnd) later(function () { o.onIntroEnd(byTap === true); }, 0); stage.classList.remove("pre");
      if (introEl) { introEl.classList.add("out"); var ie = introEl; later(function () { if (ie.parentNode) ie.parentNode.removeChild(ie); }, 1000); }
    }
    if (!hasIntro) later(function () { stage.classList.remove("pre"); }, 30);
    later(function () { if (o.onReady) o.onReady(); }, 0);

    /* ---- الحالة ---- */
    var wi = -1, pi = -1, spans = [], st = [], sm = 0, moo = 0, beatP = 9, lastBeat = -9, lookUp = 0, vAt = -9, capOn = false, lastT = -1, bump = 0;
    function setCap(on) { if (on === capOn) return; capOn = on; wrap.classList.toggle("pre", !on); }
    function showPage(i) {
      pi = i; var p = P[i]; cap.innerHTML = ""; spans = []; st = [];
      cap.className = "sf-cap" + (p.v ? " v" : "") + (p.q ? " q" : ""); wrap.className = "sf-capwrap" + (p.v ? " v" : "") + (p.q ? " q" : "") + (capOn ? "" : " pre");
      for (var k = p.a; k <= p.b; k++) { var s = el("span", "sf-w fu"); s.textContent = a.toks[k] === "*" ? "•" : verse(a.toks[k]); spans.push(s); cap.appendChild(s); cap.appendChild(D.createTextNode(" ")); }
      void cap.offsetWidth; cap.classList.add("in");
    }
    /* الفم: أربعة أشكال من صورة الفم نفسها، يظهر واحد فقط في كل لحظة */
    var MF = [].slice.call(stage.querySelectorAll(".sf-mf")), mk = -1;
    function drawMouth(k) { if (k === mk) return; mk = k; MF.forEach(function (m, i) { m.style.visibility = i === k ? "visible" : "hidden"; }); }
    drawMouth(0);
    /* اليدان: لكل يد إيماءة مستقلة تدور حول المعصم، ثم تهدأ عند السكوت */
    var head = stage.querySelector(".sf-head"), quiet = 0;
    function mkHand(s, dir) { return { el: stage.querySelector(".sf-h" + s), dir: dir, x: { x: 0, v: 0 }, y: { x: 0, v: 0 }, r: { x: 0, v: 0 }, g: [0, 0, 0], t: dir > 0 ? 1.4 : 0.4 }; }
    var HD = [mkHand("l", -1), mkHand("r", 1)];
    function spring(o, goal, k, d, dt) { var h = Math.min(dt, 0.04); o.v += (k * (goal - o.x) - d * o.v) * h; o.x += o.v * h; }
    function hands(t, e, dt) {
      quiet = e > 0.22 ? 0 : quiet + dt;
      var still = quiet > 0.7 || RM, unit = fig.clientWidth / 668 || 0.5;
      HD.forEach(function (h) {
        h.t -= dt;
        if (h.t <= 0) {
          var up = Math.random() < 0.6;
          h.g = up ? [h.dir * (2 + Math.random() * 6), -(4 + Math.random() * 8), h.dir * (2 + Math.random() * 4)] : [0, 0, 0];
          h.t = 1.2 + Math.random() * 2;
        }
        var g = still ? [0, 0, 0] : h.g;
        spring(h.x, g[0], 22, 9, dt); spring(h.y, g[1] + (still ? 0 : e * 3 * Math.sin(t * 4.6 + h.dir)), 22, 9, dt); spring(h.r, g[2], 18, 8, dt);
        h.el.style.transform = "translate(" + (h.x.x * unit).toFixed(2) + "px," + (h.y.x * unit).toFixed(2) + "px) rotate(" + h.r.x.toFixed(2) + "deg)";
      });
    }
    function seek(t) { wi = -2; pi = -1; ec_ = 0; while (ec_ < EV.length && EV[ec_].tc <= t) ec_++; clearCards(); }
    var tFirst = T[0][0], tLast = T[T.length - 1][1];

    function tick(t, playing, dt) {
      dt = dt || 0.016;
      var e = 0;
      if (env && playing) { var f = t * fps, i0 = Math.floor(f), A = env[i0] || 0, B = env[i0 + 1] != null ? env[i0 + 1] : A; e = (A + (B - A) * (f - i0)) / 99; }
      sm += (e - sm) * (1 - Math.exp(-dt * 22));
      if (lastT >= 0 && Math.abs(t - lastT) > 1.2) seek(t);
      lastT = t;

      var n = T.length, real = t; t -= 0.15; if (wi === -2) { wi = -1; while (wi + 1 < n && T[wi + 1][0] <= t) wi++; }
      while (wi + 1 < n && T[wi + 1][0] <= t) wi++;
      while (wi >= 0 && T[wi][0] > t + 0.02) wi--;
      /* الكلمات لا تظهر إلا مع كلام الشيخ */
      setCap(introDone && t >= Math.max(tFirst, sec.voice || 0) && t <= tLast + 1.4);
      var np = pageOf[Math.max(wi, 0)];
      if (np + 1 < P.length && t >= P[np + 1].t0 - 0.08 && wi < P[np + 1].a) np++;
      if (np !== pi) showPage(np);
      var p = P[pi];
      for (var k = 0; k < spans.length; k++) {
        var tk = p.a + k, c = wi < 0 ? "fu" : tk < wi ? "sp" : tk === wi ? (t <= T[tk][1] + 0.4 ? "on" : "sp") : "fu";
        if (st[k] !== c) { st[k] = c; spans[k].className = "sf-w " + c; }
      }

      t = real;
      /* بطاقات الإيموجي: تظهر عند الكلمة وتغيب بنهاية العبارة، بطاقة واحدة في كل وقت */
      if (introDone && playing) {
        while (ec_ < EV.length && EV[ec_].tc <= t) {
          var v = EV[ec_++];
          if (t - v.tc < 1.0) { if (shown) hideCard(shown.card); shown = { ev: v, card: addCard(v.c.e, v.c.l) }; bump = 1; if (p && p.v) flash(); }
        }
        if (shown && t >= shown.ev.te) { hideCard(shown.card); shown = null; }
      }

      /* ضربات التأكيد مع ذروة الصوت */
      if (e > 0.74 && t - lastBeat > 0.5 && beatP > 0.7) { beatP = 0; lastBeat = t; }
      if (beatP < 1.6) beatP += dt * 3.4;
      bump += (0 - bump) * (1 - Math.exp(-dt * 3));

      hands(t, sm, dt);

      /* الفم يتبع شدة الصوت: يفتح سريعًا ويُغلق بنعومة */
      var target = playing ? clamp((sm - 0.12) / 0.55, 0, 1) * (0.65 + 0.35 * Math.abs(Math.sin(t * 8.5))) : 0;
      moo += (target - moo) * (1 - Math.exp(-dt * (target > moo ? 28 : 18)));
      drawMouth(moo > 0.62 ? 3 : moo > 0.34 ? 2 : moo > 0.1 ? 1 : 0);

      /* حركة الجسم الهادئة: تنفّس وميل خفيف وتأكيد */
      lookUp += ((p && p.v ? 1 : 0) - lookUp) * (1 - Math.exp(-dt * 2.2));
      var br = Math.sin(t * 1.5), hr = Math.sin(t * 0.55) * 0.35 + Math.sin(t * 0.23 + 1) * 0.25 - lookUp * 0.5;
      var beat = beatP < 1 ? Math.sin(Math.PI * beatP) : 0;
      /* تنفّس خفيف للجسم، وللرأس إيماءة وميل مستقلان */
      shk.style.transform = "translateY(" + (br * 0.8).toFixed(2) + "px) scale(" + (1 + br * 0.0018).toFixed(4) + ")";
      head.style.transform = "translate(" + (hr * 1.6).toFixed(2) + "px," + (beat * 3 + sm * 1.2 - lookUp * 2.5).toFixed(2) + "px) rotate(" + (hr * 1.7 + Math.sin(t * 1.15) * sm * 0.9).toFixed(3) + "deg)";
      halo.style.opacity = (0.5 + sm * 0.5 + (p && p.v ? 0.25 : 0)).toFixed(2);
    }
    return { tick: tick, seek: seek, setPose: function () {}, introDone: function () { return introDone; }, skipIntro: function (byTap) { finishIntro(byTap); }, destroy: function () { timers.forEach(clearTimeout); try { if (ro) ro.disconnect(); } catch (e) {} W.removeEventListener("resize", layout); if (introEl && introEl.parentNode) introEl.parentNode.removeChild(introEl); } };
  }

  W.ZadStage = { create: create, load: load, CUES: {}, _resolve: function (text, cues) { return resolveCues(analyze(text), cues); }, _svg: sheikhSVG, _icons: IC, _emo: EMO, _glyph: glyph, _defs: defsSVG };


  /* ========== المؤثرات: [أول كلمات الجملة، إيموجي، عنوان قصير، وضع اليدين] ========== */
  if (typeof module !== "undefined") module.exports = W.ZadStage;
})();
