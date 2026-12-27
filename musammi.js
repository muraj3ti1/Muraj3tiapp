/* المسمّع الآلي — مطابقة صارمة للتلاوة، ويعمل عبر الإنترنت فقط (تعرّف المتصفح الصوتي).
   النص: data/quran-text.json */
(function (G) {
  "use strict";
  /* ===== 1) التطبيع والمطابقة (لا يعتمد على المتصفح) ===== */
  function norm(s) {
    return String(s || "").replace(/\u0649\u0670/g, "\u0649").replace(/\u0648\u0670/g, "ا").replace(/\u0670/g, "ا").replace(/[\u0640\u064B-\u065F\u06D6-\u06ED]/g, "")
      .replace(/[\u0671\u0622\u0623\u0625]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/[^\u0621-\u064A ]/g, " ").replace(/\s+/g, " ").replace(/(^| )ء(?=ا)/g, "$1").trim();   /* ءامنوا، ءايات (مدّ أول الكلمة) = آمنوا، آيات */
  }
  /* هيكل الكلمة: بلا ألف، فلا يضرّ اختلاف رسم الألف الخنجرية (مٰلك/مالك) */
  function sk(w) { w = w.replace(/^ال(?=..)/, ""); return w.replace(/ا/g, ""); }
  function sk0(w) { return w.replace(/ا/g, ""); }
  function same(a, b) { return sk(a) === sk(b) || sk0(a) === sk0(b); }
  function lev(a, b) {
    var m = a.length, n = b.length, p = [], i, j, c, t;
    for (j = 0; j <= n; j++) p[j] = j;
    for (i = 1; i <= m; i++) {
      t = p[0]; p[0] = i;
      for (j = 1; j <= n; j++) { c = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, t + (a[i - 1] === b[j - 1] ? 0 : 1)); t = c; }
    }
    return p[n];
  }
  function sim(a, b) {
    if (same(a, b)) return 1;
    a = sk(a); b = sk(b);
    if (Math.max(a.length, b.length) <= 4) return 0; /* الكلمات القصيرة (حتى ٤ حروف): تطابق تام، فلا يمرّ حرف ناقص */
    return 1 - lev(a, b) / Math.max(a.length, b.length);
  }
  /* تقارب الأصوات التي يخلط فيها التعرّف الصوتي كثيرًا (ظ/ض، ذ/ز، ث/س/ص، ط/ت، ح/ه، ع/ء/ا). لا نضمّ ق/ك ولا غ/خ كي لا نقبل كلمة قرآنية أخرى */
  var PHM = { "ء": "ا", "ع": "ا", "ظ": "ض", "ذ": "ز", "ث": "س", "ص": "س", "ط": "ت", "ح": "ه", "ق": "ك" };
  function pk(w) { return w.replace(/[ءعظذثصطحق]/g, function (c) { return PHM[c]; }).replace(/ا/g, "").replace(/(.)\1+/g, "$1"); }
  function wsim(a, b) {
    if (same(a, b)) return 1;
    var sa = sk(a), sb = sk(b);
    if (/اء$/.test(a) !== /اء$/.test(b) && same(a.replace(/اء$/, "ا"), b.replace(/اء$/, "ا"))) return .95;
    if (Math.min(a.length, b.length) < 2) return 0;
    var pa = pk(sa), pb = pk(sb);
    if (pk(sk0(a)) === pk(sk0(b)) && pk(sk0(a)).length >= 1) return .92;   /* ظن/ضن، اذ/از */
    if (Math.min(a.length, b.length) < 3) return 0;
    if (pa === pb) return .92;
    if (Math.min(sa.length, sb.length) < 2) return 0;
    var L = Math.max(pa.length, pb.length);
    if (L <= 3) return 0;
    return 1 - lev(pa, pb) / L;
  }
  var LN = { ا: "الف", ل: "لام", م: "ميم", ص: "صاد", ر: "را", ك: "كاف", ه: "ها", ي: "يا", ع: "عين", ط: "طا", س: "سين", ح: "حا", ق: "قاف", ن: "نون" };
  /* صيغ نطق كل حرف مقطّع كما يكتبها التعرّف الصوتي (ر: را/راء، ه: ها/هاء ...) */
  var NV = { "ا": ["الف", "ا"], "ل": ["لام", "ل"], "م": ["ميم", "م"], "ص": ["صاد", "ص"], "ر": ["را", "راء", "ر"], "ك": ["كاف", "ك"], "ه": ["ها", "هاء", "ه"], "ي": ["يا", "ياء", "ي"], "ع": ["عين", "ع"], "ط": ["طا", "طاء", "ط"], "س": ["سين", "س"], "ح": ["حا", "حاء", "ح"], "ق": ["قاف", "ق"], "ن": ["نون", "ن"] };
  function nameOk(c, t) {
    var v = NV[c]; if (!v || !t) return false;
    if (v.indexOf(t) >= 0) return true;
    return sk(v[0]).length >= 3 && wsim(v[0], t) >= .85;
  }
  var MUQ = /^(الم|المص|الر|المر|كهيعص|طه|طسم|طس|يس|ص|حم|عسق|ق|ن)$/;
  /* الحروف المقطّعة تُنطق أسماءً: الم ← «ألف لام ميم» (ويُقبل نطقها كما كُتبت) */
  function expectedWords(txt) {
    var n = norm(txt);
    if (MUQ.test(n.replace(/ /g, ""))) return { w: n.replace(/ /g, "").split("").map(function (c) { return LN[c]; }), alt: n.replace(/ /g, "") };
    return { w: n.split(" ") };
  }
  var BSM = "بسم الله الرحمن الرحيم", BW = ["بسم", "الله", "الرحمن", "الرحيم"];
  function isBsm(t) { return t.length >= 4 && BW.every(function (w, i) { return sk(t[i]) === sk(w); }); }
  /* مطابقة تقابلية بالبرمجة الديناميكية: كل كلمة متوقعة لا بد أن تُقابَل بالترتيب.
     النتيجة تنجح فقط إذا: لا كلمة محذوفة، والتشابه فوق العتبة، والزيادات قليلة. */
  function alignOk(exp, hyp) {
    var n = exp.length, m = hyp.length, D = [], i, j, S;
    var maxIns = Math.max(1, Math.ceil(n / 10));
    if (m < n || m > n + maxIns) return false;
    for (i = 0; i <= n; i++) { D[i] = []; for (j = 0; j <= m; j++) D[i][j] = i === 0 ? j : Infinity; }
    for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) {
      S = sim(exp[i - 1], hyp[j - 1]);
      D[i][j] = Math.min(D[i][j - 1] + 1, S >= .75 ? D[i - 1][j - 1] + (1 - S) : Infinity);
    }
    return D[n][m] <= maxIns + 0.6 * n * .25 && D[n][m] < Infinity;
  }
  /* يُرجع عدد كلمات الكلام المستهلكة إن طابقت الآية، وإلا 0. تُقبل بسملة قبل أول آية، وزيادة بعد الآية تُترك للتالية */
  function matchAyah(txt, said, allowBsm) {
    var ex = expectedWords(txt), h = norm(said).split(" ").filter(Boolean), off = 0, cand, k, hl;
    if (allowBsm && h.length > 4 && isBsm(h)) { off = 4; }
    h = h.slice(off);
    var n = ex.w.length;
    var tries = [ex.w]; if (ex.alt) tries.push([ex.alt]);
    for (var t = 0; t < tries.length; t++) {
      cand = tries[t]; hl = cand.length;
      for (k = hl; k <= Math.min(h.length, t ? hl : hl + Math.max(1, Math.ceil(hl / 10))); k++) {
        if (alignOk(cand, h.slice(0, k)) && (norm(cand.join("")).length < 6 || lev(sk(cand.join("")), sk(h.slice(0, k).join(""))) / sk(cand.join("")).length <= .12))
          return { used: off + k, n: hl };
      }
    }
    /* ملاذ لأخطاء الفصل/الدمج في التعرّف (يوم الدين ↔ يومالدين): مقارنة النص كاملًا بتسامح ضيق جدًّا، فلا تمرّ كلمة ناقصة */
    var js = sk(ex.w.join("")), hl2 = ex.w.length;
    if (!ex.alt && js.length >= 8) for (k = Math.max(1, hl2 - 3); k <= Math.min(h.length, hl2 + 2); k++) {
      var jh = sk(h.slice(0, k).join(""));
      if (Math.abs(jh.length - js.length) <= 1 && lev(js, jh) / js.length <= (js.length >= 12 ? .04 : 0)) return { used: off + k, n: hl2 };
    }
    return null;
  }
  var API = { nameOk: nameOk, norm: norm, matchAyah: matchAyah, expectedWords: expectedWords, BSM: BSM, isBsm: isBsm, sim: sim, wsim: wsim };
  if (typeof module !== "undefined" && module.exports) { module.exports = API; return; }
  G.Musammi = API;


  /* ===== 2) الواجهة والمحرك: تسميع كلمةً كلمة، من أي موضع في الصفحة ===== */
  var $ = function (i) { return document.getElementById(i); };
  var Q = null, W = [];
  var st = { wait: false, wt: null, fc: [], sus: "", max: 0, rr: false, erred: false, on: false, rec: null, pos: -1, fin: [], itx: [], j: 0, tm: null, tt: null, errs: 0, s0: -1, beepT: 0, ac: null, g: "" };
  function gN(m, f) { var w = G.MRobot && G.MRobot.who(); return w && w.g === "f" ? f : m; }

  function css() {
    var s = document.createElement("style");
    s.textContent =
      "#msFab{position:fixed;left:12px;bottom:calc(var(--vvb,0px) + env(safe-area-inset-bottom,0px) + var(--ms-fin,64px) + 24px);z-index:44;display:none;flex-direction:column;align-items:center;gap:0}#msFab.on{display:flex}" +
      "#msRobot{filter:drop-shadow(0 3px 5px rgba(0,0,0,.28))}" +
      "#msName{position:relative;margin:-7px 0 4px;font-size:11px;font-weight:800;line-height:18px;padding:0 9px;border-radius:99px;background:var(--card);color:var(--ink);border:1px solid var(--line)}" +
      "#msBtn{width:64px;height:64px;padding:0;border-radius:50%;border:3px solid #d93025;background:var(--card);display:grid;place-items:center;box-shadow:0 6px 18px rgba(0,0,0,.3);-webkit-tap-highlight-color:transparent}" +
      "#msBtn::after{content:'';width:28px;height:28px;border-radius:50%;background:#d93025;transition:width .18s,height .18s,border-radius .18s}" +
      "#msBtn.live{animation:msRing 1.3s ease-out infinite}#msBtn.live::after{width:24px;height:24px;border-radius:6px}" +
      "@keyframes msRing{0%{box-shadow:0 0 0 0 rgba(217,48,37,.55),0 6px 18px rgba(0,0,0,.3)}100%{box-shadow:0 0 0 18px rgba(217,48,37,0),0 6px 18px rgba(0,0,0,.3)}}" +
      "#msToast{position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);left:50%;transform:translateX(-50%);width:min(520px,calc(100% - 24px));z-index:46;display:none;background:var(--card);color:var(--ink);border:2px solid var(--warn);border-radius:14px;padding:10px 14px;font-size:14px;line-height:1.7;box-shadow:0 8px 24px rgba(0,0,0,.3)}" +
      "#msToast.on{display:block}#msToast.ok{border-color:var(--ok);font-weight:800}" +
      /* الكشف كلمةً كلمة: الآية مخفية كلها، وتُظهَر الكلمات المقروءة صحيحًا فقط */
      ".tj-hideaya .aya-t:not(.rev) .qw.wrev{visibility:visible!important}" +
      ".tj-hideaya .aya-t .qw.wrev,.tj-hideaya .aya-t .qw.wrev *{color:var(--ms-ink,#0b1a33)!important}" +
      ".tj-hideaya:not(.tj-hidden) .aya-t .qw.wrev .tj-c-lazim{color:var(--tj-lazim)!important}.tj-hideaya:not(.tj-hidden) .aya-t .qw.wrev .tj-c-wajib{color:var(--tj-wajib)!important}" +
      ".tj-hideaya:not(.tj-hidden) .aya-t .qw.wrev .tj-c-jawaz{color:var(--tj-jawaz)!important}.tj-hideaya:not(.tj-hidden) .aya-t .qw.wrev .tj-c-madd2{color:var(--tj-madd2)!important}" +
      ".tj-hideaya:not(.tj-hidden) .aya-t .qw.wrev .tj-c-ghunna{color:var(--tj-ghunna)!important}.tj-hideaya:not(.tj-hidden) .aya-t .qw.wrev .tj-c-gray{color:var(--tj-gray)!important}" +
      ".tj-hideaya:not(.tj-hidden) .aya-t .qw.wrev .tj-c-tafkhim{color:var(--tj-tafkhim)!important}.tj-hideaya:not(.tj-hidden) .aya-t .qw.wrev .tj-c-qalqala{color:var(--tj-qalqala)!important}" +
      ".tj-hideaya .aya-t .qw.wrev.werr,.tj-hideaya .aya-t .qw.wrev.werr *,.tj-hideaya:not(.tj-hidden) .aya-t .qw.wrev.werr [class*=tj-c-]{color:#d93025!important}" +
      ".qw.werr{background:rgba(217,48,37,.16);box-shadow:0 0 0 1.5px rgba(217,48,37,.6);border-radius:.3em}" +
      ".qw.wre{animation:msRe 1.3s ease-out forwards;border-radius:.3em}.qw.wcur{animation:msCur 1.1s ease-out forwards;border-radius:.3em}" +
      "@keyframes msRe{0%{background:rgba(212,160,23,.32);box-shadow:0 0 0 1.5px rgba(212,160,23,.75)}100%{background:rgba(212,160,23,0);box-shadow:0 0 0 1.5px rgba(212,160,23,0)}}" +
      "@keyframes msCur{0%{background:rgba(212,160,23,.55);box-shadow:0 0 0 2px rgba(212,160,23,1)}100%{background:rgba(212,160,23,0);box-shadow:0 0 0 2px rgba(212,160,23,0)}}" +
      ".ms-lock .qw.wrev{animation:msIn .6s cubic-bezier(.22,1.25,.36,1) both}" +
      "@keyframes msIn{0%{opacity:0;transform:translateY(7px) scale(.82);filter:blur(3px) drop-shadow(0 0 0 rgba(212,160,23,0))}55%{opacity:1;filter:blur(0) drop-shadow(0 0 7px rgba(212,160,23,.75))}100%{opacity:1;transform:none;filter:none}}.tj-hideaya.ms-lock .aya-num{pointer-events:none}" +
      "@media(prefers-reduced-motion:reduce){#msBtn.live,.ms-lock .qw.wrev{animation:none}}";
    document.head.appendChild(s);
  }

  function toast(html, cls, ms) {
    var e = $("msToast"); if (!e) return; clearTimeout(st.tt);
    if (!html) { e.className = ""; e.innerHTML = ""; return; }
    e.className = "on " + (cls || ""); e.innerHTML = html;
    /* كل الإشعارات تختفي تلقائيًا: القصيرة بعد ٤٫٥ ثوانٍ، وما فيه خيار أو تحميل أطول قليلًا */
    if (!ms) ms = /<label|جارٍ/.test(html) ? 7000 : 3500;
    st.tt = setTimeout(function () { toast(""); }, ms);
  }

  /* ===== الصوت: صافرة قصيرة عند الخطأ فقط ===== */
  function ac() {
    try {
      if (!st.ac) { var C = G.AudioContext || G.webkitAudioContext; if (C) st.ac = new C(); }
      if (st.ac && st.ac.state === "suspended") st.ac.resume();
    } catch (e) {}
    return st.ac;
  }
  G.MusammiAC = function () { return ac(); };
  G.MusammiDbg = function () { return st; };
  G.MusammiDbgW = function () { return W.map(function (w) { return w.t; }); };   /* للاختبار فقط */
  /* مستوى التدقيق (١ متساهل، ٢ متوازن، ٣ صارم) كما يختاره المستخدم في الإعدادات.
     tol: حدّ التشابه لقبول الكلمة. soft: قبول كلمة مشوّهة إن صحّت التي بعدها. conf: ما دون هذه الثقة لا يُحكم عليه بالخطأ.
     حتى الصارم يتجاوز عن تقارب الأصوات الذي يخلط فيه التعرّف (wsim)، فلا تُعلَّم القراءة الصحيحة خطأً */
  var LVS = { 1: { tol: .66, soft: .34, conf: .7 }, 2: { tol: .74, soft: .42, conf: .6 }, 3: { tol: .8, soft: .55, conf: .5 } };
  function lvs() { var v = G.MTilawa && G.MTilawa.level ? G.MTilawa.level() : 2; return LVS[v] || LVS[2]; }
  function beep() {
    var n = Date.now(); if (n - st.beepT < 600) return; st.beepT = n;
    var r = $("msRobot"); if (r) { r.classList.remove("rb-err"); void r.offsetWidth; r.classList.add("rb-err"); }
    var a = ac(); if (!a) return;
    try {
      var t = a.currentTime, o = a.createOscillator(), g = a.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(230, t); o.frequency.linearRampToValueAtTime(140, t + .3);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.28, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + .34);
      o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + .36);
    } catch (e) {}
  }

  /* ===== النص وكلمات الصفحة ===== */
  function loadText(cb) {
    if (Q) return cb(true);
    fetch("data/quran-text.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      Q = {}; Object.keys(j).forEach(function (k) {
        var t = j[k]; if (/:1$/.test(k) && k !== "1:1" && k !== "9:1") { var w = norm(t).split(" "); if (isBsm(w) && w.length > 4) t = t.trim().split(/\s+/).slice(4).join(" "); }
        Q[k] = t;
      }); cb(true);
    }).catch(function () { cb(false); });
  }
  /* كلمات الصفحة بالترتيب. كل عنصر: t = الكلمة المتوقعة، els = شكل الكلمة (أو الكلمات) في الصفحة لإظهاره */
  function muqOf(t) { if (MUQ.test(t)) return t; var u = t.replace(/ا$/, ""); return u !== t && MUQ.test(u) ? u : null; }
  function buildWords() {
    var groups = {}, order = [], out = [];
    [].forEach.call(document.querySelectorAll("#mushafText .aya-t"), function (a) {
      var k = a.dataset.a; if (!groups[k]) { groups[k] = []; order.push(k); }
      [].forEach.call(a.querySelectorAll(".qw"), function (q) { groups[k].push(q); });
    });
    order.forEach(function (k) {
      var els = groups[k], txt = Q && Q[k], n = els.length;
      if (!txt) return els.forEach(function (e) { out.push({ k: k, i: 0, t: "", els: [e], loose: true }); });
      var tk = norm(txt).split(" ").filter(Boolean), comp = tk.join("");
      tk.forEach(function (t, i) {
        var a = Math.floor(i * n / tk.length), b = Math.max(a + 1, Math.floor((i + 1) * n / tk.length));
        var e = tk.length === n ? [els[i]] : els.slice(a, Math.min(n, b));
        /* الحروف المقطّعة في أول السورة (الر، الم، حم، كهيعص ...) تُنطق أسماءً، سواء كانت الآية كلها أو تتبعها كلمات (يوسف: الر تلك آيات...) */
        var mq = i === 0 && (/:1$/.test(k) || k === "42:2") ? muqOf(t) : null;
        out.push(mq ? { k: k, i: i, t: mq, els: e, names: mq.split("") } : { k: k, i: i, t: t, els: e });
      });
    });
    return out;
  }
  function reveal(i) { var w = W[i]; fixWord(i); if (w) w.els.forEach(function (e) { e.classList.add("wrev"); e.classList.remove("werr"); }); }
  /* تتبّع الأخطاء كلمةً كلمة (تعرّف المتصفح): خطأ كل كلمة يُعدّ وحده، وإعادتها صحيحة تزيل خطأها وحده ويُنقص العدّ */
  function errW(a, b) { var n = 0, i; if (!st.we) st.we = {}; for (i = a; i < b; i++) if (W[i] && !st.we[i]) { st.we[i] = 1; st.errs++; n++; } markErr(a, b); return n; }
  function fixWord(i) { if (st.we && st.we[i]) { st.we[i] = 0; if (st.errs > 0) st.errs--; } }
  /* كلمات أخطأ فيها القارئ أو تخطّاها: تُكشف بالأحمر ليراها */
  function markErr(a, b) { for (var i = a; i < b; i++) if (W[i]) W[i].els.forEach(function (e) { e.classList.add("wrev", "werr"); }); }
  function clearRev() { [].forEach.call(document.querySelectorAll("#mushafText .wrev,#mushafText .wre,#mushafText .wcur"), function (e) { e.classList.remove("wrev", "wre", "wcur", "werr"); }); }
  function lock() {
    var sh = $("mushafSheet"); sh.classList.add("tj-hideaya", "ms-lock");
    try { sh.style.setProperty("--ms-ink", getComputedStyle($("mushafText")).color); } catch (e) {}
    [].forEach.call(document.querySelectorAll("#mushafText .aya-t.rev"), function (e) { e.classList.remove("rev"); });
    clearRev();
    var h = $("tjHideAya"); if (h) h.disabled = true;
  }
  function unlock() { var sh = $("mushafSheet"); if (sh) sh.classList.remove("ms-lock"); var h = $("tjHideAya"); if (h) h.disabled = false; }
  /* لا كشف يدوي للآيات أثناء المسمّع الآلي */
  document.addEventListener("click", function (e) { if (st.on && e.target.closest && e.target.closest("#mushafText .aya-num")) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);

  /* ===== المطابقة كلمةً كلمة ===== */
  function toks(s) { var n = norm(s); return n ? n.split(" ") : []; }
  function wm(a, b) { return !!a && !!b && wsim(a, b) >= lvs().tol; }
  function soft(a, b) { return !!a && !!b && a.length >= 3 && b.length >= 2 && (wsim(a, b) >= lvs().soft || sim(a, b) >= lvs().soft); }
  /* كلمة قصيرة (من، ما، لا، ثم، إن، أو ...) كثيرًا ما يُسقطها التعرّف الصوتي */
  function shortW(w) { return w && !w.loose && !w.names && (w.t.length <= 3 || sk0(w.t).length <= 2); }
  /* هل تُطابق الكلمة المتوقعة في الموضع p الكلمات المنطوقة من T[j]؟ تُرجع {tok: كلمات منطوقة مستهلكة، adv: كلمات صفحة متقدَّم بها} أو null */
  function tryAt(p, T, j) {
    var w = W[p]; if (!w || j >= T.length) return null;
    if (w.loose) return { tok: 1, adv: 1 };
    if (w.names) {
      if (wm(w.t, T[j])) return { tok: 1, adv: 1 };
      var n = w.names.length; if (T.length - j < n) return null;
      for (var i = 0; i < n; i++) if (!nameOk(w.names[i], T[j + i])) return null;
      return { tok: n, adv: 1 };
    }
    if (wm(w.t, T[j])) return { tok: 1, adv: 1 };
    /* دمج أو فصل في التعرّف: «يوم الدين» ↔ «يومالدين» */
    if (T[j + 1]) {
      var c = T[j] + T[j + 1]; if (c.length >= 4 && wsim(w.t, c) >= .85) return { tok: 2, adv: 1 };
      if (T[j + 2]) { c += T[j + 2]; if (c.length >= 7 && wsim(w.t, c) >= .88) return { tok: 3, adv: 1 }; }
    }
    /* التعرّف دمج كلمتين أو ثلاثًا في كلمة واحدة: «بينهم قد» ← «بينهمقد» */
    var nx = W[p + 1], nn = W[p + 2];
    if (nx && !nx.loose && !nx.names) {
      if ((w.t + nx.t).length >= 4 && wsim(w.t + nx.t, T[j]) >= .85) return { tok: 1, adv: 2 };
      if (nn && !nn.loose && !nn.names && (w.t + nx.t + nn.t).length >= 7 && wsim(w.t + nx.t + nn.t, T[j]) >= .88) return { tok: 1, adv: 3 };
    }
    return null;
  }
  /* بعد خطأ: إن نطق القارئ كلمة صحيحة من الكلمات التالية (حتى ٦) وتلتها الكلمة التي بعدها صحيحة، فالكلمات بينهما أخطأ فيها أو لم يعرفها */
  function resync(T, j, final) {
    for (var k = 1; k <= 6; k++) {
      var p = st.pos + k, x = W[p]; if (!x) break;
      if (x.loose || x.names || sk(x.t).length < 3) continue;
      var r = tryAt(p, T, j); if (!r) continue;
      if (T[j + r.tok] !== undefined) { if (p + r.adv < W.length && !tryAt(p + r.adv, T, j + r.tok)) continue; }
      else if (!final || sk(x.t).length < 4) continue;
      return { p: p, r: r };
    }
    return null;
  }
  /* هل يثبت التطابق بالكلمة التي بعده؟ (أو كانت آخر الصفحة، أو انتهى الكلام وكانت الكلمة غير قصيرة) */
  function confirm(np, T, nj, final, w) {
    if (np >= W.length) return true;
    if (T[nj] !== undefined) return !!tryAt(np, T, nj);
    return final && !!w && !w.loose && w.t.length >= 3;
  }
  /* كلمات زائدة في التعرّف قبل الكلمة المتوقعة: يُرجع عددها (١ أو ٢)، أو ٠، أو -١ = ننتظر كلامًا أكثر */
  function insAt(T, final) {
    var wait = false;
    for (var k = 1; k <= 2; k++) {
      if (T[st.j + k] === undefined) { if (!final) wait = true; break; }
      var r = tryAt(st.pos, T, st.j + k); if (!r) continue;
      var nj = st.j + k + r.tok, np = st.pos + r.adv;
      if (confirm(np, T, nj, final, W[st.pos])) return k;
      if (T[nj] === undefined && !final) wait = true;
    }
    return wait ? -1 : 0;
  }
  function seq(p, T, s, lim) {
    var m = 0, j = s, q = p, r;
    while (q < W.length && j < T.length && m < lim && (r = tryAt(q, T, j))) { j += r.tok; q += r.adv; m++; }
    return { m: m, q: q, j: j };
  }
  function bsmAt(T, j) { return T.length - j >= 4 && BW.every(function (w, i) { return sk(T[j + i]) === sk(w); }); }
  function pageHasBsm() { return W.some(function (w) { return w.k === "1:1"; }); }

  /* ===== البحث في المصحف كله =====
     إن قرأ القارئ من صفحة بعيدة عن الصفحة المفتوحة (لا تطابقها كلماته) نبحث عنه في المصحف كله وننتقل إلى صفحته تلقائيًا.
     لا يعمل إلا حين يفشل التحديد داخل الصفحة الحالية، فلا يمسّ سرعة التعرّف ولا دقته في الحالة العادية. */
  var GX = null;
  var ARD = function (n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); };
  function buildIndex() {
    if (GX) return GX;
    var V = G.QV4; if (!Q || !V || !V.AY || !V.L || !V.SU) return null;
    var pst = [0], i, s, a, k = 0, c = 0, p = 1, Wd = [], Pg = [], Ay = [], idx = {}, as, g, tx, tk, n, j, gw, t, key;
    for (i = 0; i < V.L.length; i++) pst.push(pst[i] + V.L[i].reduce(function (x, y) { return x + (y > 0 ? y : 0); }, 0));
    for (s = 1; s <= V.SU.length; s++) for (a = 1; a <= V.SU[s - 1]; a++, k++) {
      as = c; g = V.AY[k] - 1; c += V.AY[k];                 /* كلمات الآية في خط الصفحة (آخرها علامة الرقم) */
      tx = Q[s + ":" + a]; if (!tx) continue;
      tk = norm(tx).split(" ").filter(Boolean); n = tk.length;
      for (j = 0; j < n; j++) {
        gw = as + (g <= 0 ? 0 : (n === g ? j : Math.min(g - 1, Math.floor((j + .5) * g / n))));
        while (p < V.L.length && gw >= pst[p]) p++;
        t = tk[j]; key = sk(t);
        Wd.push(t); Pg.push(p); Ay.push(k); (idx[key] || (idx[key] = [])).push(Wd.length - 1);
      }
    }
    return (GX = { W: Wd, P: Pg, A: Ay, idx: idx });
  }
  /* المتشابهات: هل يشترك الموضع البعيد (وما حوله من آيته) مع الصفحة المفتوحة في ثلاث كلمات متتالية؟ */
  function likePage(X, a, run) {
    var here = {}, i, lo = a, hi = a + run - 1;
    var P = W.filter(function (w) { return w.t; }).map(function (w) { return sk(norm(w.t)); });
    for (i = 0; i + 2 < P.length; i++) here[P[i] + " " + P[i + 1] + " " + P[i + 2]] = 1;
    while (lo > 0 && X.A[lo - 1] === X.A[a]) lo--;
    while (hi + 1 < X.W.length && X.A[hi + 1] === X.A[a + run - 1]) hi++;
    for (i = lo; i + 2 <= hi; i++) if (here[sk(X.W[i]) + " " + sk(X.W[i + 1]) + " " + sk(X.W[i + 2])]) return true;
    return false;
  }
  /* يُرجع {pg, j}: صفحة الموضع المطابق لأول كلماتٍ نطقها القارئ، وj موضع أول كلمة منها في الكلام. وإلا null */
  function farFind(T, stable, final) {
    if (stable < 3) return null;
    var X = buildIndex(); if (!X) return null;
    var cur = (G.tjState && G.tjState.pg) || 0, hits = [], s, d, H, len, t, ord, ci, cand, m, a0, run, mx = 0, top, pages = {}, np = 0, pick = null, bd = 1e9;
    for (s = st.j; s <= st.j + 2 && s + 3 <= st.j + stable; s++) {
      if (bsmAt(T, s)) continue;                              /* البسملة تتكرر في المصحف، لا تُحدّد موضعًا */
      H = T.slice(s, Math.min(st.j + stable, s + 8));
      ord = []; for (t = 0; t < H.length; t++) if (sk(H[t]).length >= 2 && X.idx[sk(H[t])]) ord.push(t);
      ord.sort(function (x, y) { return X.idx[sk(H[x])].length - X.idx[sk(H[y])].length; });   /* نبدأ بأندر كلمة في المصحف: أقلّ المواضع المحتملة */
      for (ci = 0; ci < 3 && ci < ord.length; ci++) {
        d = ord[ci]; cand = X.idx[sk(H[d])];
        if (cand.length > 400) continue;
        for (m = 0; m < cand.length; m++) {
          a0 = cand[m] - d; if (a0 < 0) continue;
          run = 0; len = 0;
          while (run < H.length && a0 + run < X.W.length && wm(X.W[a0 + run], H[run])) { len += sk(H[run]).length; run++; }
          if (run >= 3 && len >= 9) hits.push({ a: a0, run: run, s: s });   /* ثلاث كلمات متتالية على الأقل وبحروف كافية */
        }
        if (hits.length) break;
      }
      if (hits.length) break;
    }
    if (!hits.length) return null;
    hits.forEach(function (h) { if (h.run > mx) mx = h.run; });
    top = hits.filter(function (h) { return h.run === mx; });
    for (m = 0; m < top.length; m++) {
      top[m].pg = X.P[top[m].a]; top[m].pe = X.P[Math.min(X.P.length - 1, top[m].a + top[m].run - 1)];
      if (cur && top[m].pg <= cur && cur <= top[m].pe) return null;   /* الموضع في الصفحة الحالية: يتولاه التحديد المحلي */
      if (!pages[top[m].pg]) { pages[top[m].pg] = 1; np++; }
    }
    if (np > 1 || top.some(function (h) { return likePage(X, h.a, h.run); })) { st.sim = true; return null; }   /* متشابه: لا ننقل القارئ أبدًا */
    top.forEach(function (h) { var dd = Math.abs(h.pg - cur); if (dd < bd) { bd = dd; pick = h; } });
    return pick ? { pg: pick.pg, j: pick.s } : null;
  }
  function farJump(T, stable, final) {
    if (!st.on || st.wait || !G.tjFetchPage) return false;
    var now = Date.now(); if (now - (st.farT || 0) < 1500) return false;
    st.sim = false;
    var f = farFind(T, stable, final), cur = (G.tjState && G.tjState.pg) || 0;
    if (!f || !f.pg || f.pg === cur) return false;
    st.farT = now; st.j = f.j; st.wait = true; st.far = true; st.peek = null; st.pos = -1;   /* نحتفظ بالكلام المنطوق ونحدّد الموضع في الصفحة الجديدة */
    toast("↪ " + gN("انتقلتُ بك", "انتقلتُ بكِ") + " إلى صفحة " + ARD(f.pg) + " حيث " + gN("تقرأ", "تقرئين"), "ok", 2200);
    clearTimeout(st.wt);
    st.wt = setTimeout(function () { if (st.wait && st.on) { st.wait = false; st.far = false; toast("تعذّر فتح الصفحة. تأكد من الاتصال ثم اضغط الزر للمتابعة.", "", 6000); stop(true); } }, 15000);
    try { G.tjFetchPage(f.pg, f.pg > cur ? 1 : -1); } catch (e) { st.wait = false; st.far = false; stop(true); }
    return true;
  }

  /* القفل: كلمتان متتاليتان صحيحتان على الأقل تحدّدان موضع القارئ في الصفحة، أيًّا كان.
     لا نثبّت على كلمة واحدة تشبه كلمة في الصفحة (كانت تُثبَّت في موضع خاطئ فتُكشف الآيات الأولى وتأتي الصافرة)،
     وإن تطابق الكلام مع موضعين في الصفحة ننتظر كلامًا أكثر ليتبيّن الصحيح. */
  function tryLock(T, stable, final) {
    var Ts = T.slice(0, st.j + stable), best = null, s, p, r, all, mx, tops;
    for (s = st.j; s < Math.min(Ts.length, st.j + 3); s++) {
      all = []; mx = 0;
      for (p = 0; p < W.length; p++) {
        r = seq(p, Ts, s, 4); if (r.m < 2) continue;
        all.push({ m: r.m, p: p, q: r.q, j: r.j }); if (r.m > mx) mx = r.m;
      }
      if (all.length) {
        tops = all.filter(function (x) { return x.m === mx; });
        if (tops.length > 1 && mx < 4 && !final) return false;   /* موضعان محتملان: نتريّث */
        best = tops[0]; break;
      }
      /* كلمة واحدة: تُقبل فقط عند انتهاء الكلام، إن كانت طويلة وتطابق موضعًا واحدًا بدقة */
      if (final && sk(Ts[s]).length >= 4) {
        var one = [];
        for (p = 0; p < W.length; p++) { r = seq(p, Ts, s, 1); if (r.m === 1 && W[p].t && sk(W[p].t) === sk(Ts[s])) one.push({ m: 1, p: p, q: r.q, j: r.j }); }
        if (one.length === 1) { best = one[0]; break; }
      }
    }
    if (!best) return false;
    for (p = 0; p < best.q; p++) reveal(p);   /* الكلمة المقروءة وكل ما قبلها */
    st.pos = best.q; st.j = best.j; st.s0 = best.p; return true;
  }
  /* قفزة صامتة: إن أعاد القارئ من موضع آخر (كلمتان متتاليتان صحيحتان) ننتقل إليه دون صافرة، وأقرب موضع للحالي أولًا */
  function findJump(T, avail) {
    if (avail < 2) return null;
    var best = null, p, r;
    for (p = 0; p < W.length; p++) {
      if (p === st.pos) continue;
      r = seq(p, T, st.j, 2);
      if (r.m >= 2 && sk(T[st.j] + T[st.j + 1]).length >= 6 && (!best || Math.abs(p - st.pos) < Math.abs(best.p - st.pos))) best = { p: p, q: r.q, j: r.j };
    }
    return best;
  }
  /* إعادة القراءة: إطار شفاف على الكلمات المُعادة، ومؤشر أقوى على الكلمة التي وصل إليها الآن */
  function setCur(i) {
    [].forEach.call(document.querySelectorAll("#mushafText .wcur"), function (e) { e.classList.remove("wcur"); });
    var w = W[i]; if (w) w.els.forEach(function (e) { flash(e, "wcur"); });
  }
  function flash(e, c) { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); }   /* يعيد تشغيل الوميض */
  function markRe(a, b) { for (var i = a; i < b; i++) if (W[i]) W[i].els.forEach(function (e) { flash(e, "wre"); }); if (b > a) setCur(b - 1); }
  function finishRest() {
    if (!st.on || st.ending || st.pos < 0 || st.pos >= W.length) return;
    var i;
    if (st.tr) {
      for (i = st.pos; i < W.length; i++) if (W[i] && !st.terr[i]) { st.terr[i] = 1; st.errs++; markErr(i, i + 1); }
      st.pos = W.length; tEnd(st.tr, true);
    } else { errW(st.pos, W.length); st.pos = W.length; end(); }
  }
  /* سكت القارئ قرب آخر الصفحة (آخر ٦ كلمات): نعدّها منتهية وننتقل للتالية، وما لم يُسمع منها يُعلَّم */
  function armEnd() {
    clearTimeout(st.ft);
    if (!st.on || st.pos < 0 || st.pos >= W.length || st.pos < W.length - 6) return;
    var pp = st.pos;
    st.ft = setTimeout(function () { if (st.on && st.pos === pp) finishRest(); }, 4000);
  }
  function adv() {   /* بعد كل تقدّم: إن بلغ القارئ أبعد نقطة وصل إليها سابقًا انتهت الإعادة */
    if (st.pos > st.max) st.max = st.pos;
    if (st.rr && st.pos >= st.max) { st.rr = false; [].forEach.call(document.querySelectorAll("#mushafText .wcur"), function (e) { e.classList.remove("wcur"); }); }
    armEnd();
  }
  /* كشف فوري (مثل ترتيل): الكلمة التي ينطقها القارئ الآن تظهر قبل أن يثبّتها التعرّف، ثم تُؤكَّد أو تُخفى */
  function unpeek() {
    if (!st.peek) return;
    for (var i = Math.max(st.peek[0], st.pos); i < st.peek[1]; i++) if (W[i]) W[i].els.forEach(function (e) { if (!e.classList.contains("werr")) e.classList.remove("wrev"); });
    st.peek = null;
  }
  function peek(T) {
    if (!st.on || st.wait || st.pos < 0 || st.pos >= W.length || st.pos < st.max || st.j >= T.length) return;
    var r = tryAt(st.pos, T, st.j);
    /* الكلمة لم تكتمل بعد في التعرّف (العالمي… ← العالمين): نُظهرها مبكرًا إن كان ما سُمع بدايتها */
    if (!r && st.j === T.length - 1) {
      var w = W[st.pos], e = w && !w.loose && !w.names ? sk0(w.t) : "", h = sk0(T[st.j]);
      if (e && h.length >= 2 && h.length < e.length && e.indexOf(h) === 0 && h.length >= Math.ceil(e.length * .6)) { reveal(st.pos); st.peek = [st.pos, st.pos + 1]; }
      return;
    }
    if (!r || st.j + r.tok > T.length) return;
    if (st.pos + r.adv >= W.length) {   /* آخر كلمة في الصفحة: لا ننتظر، ننتقل فورًا */
      for (var a = 0; a < r.adv; a++) reveal(st.pos + a);
      st.pos += r.adv; st.j += r.tok; adv(); return end();
    }
    for (var b = 0; b < r.adv; b++) reveal(st.pos + b);
    st.peek = [st.pos, st.pos + r.adv];
  }
  function step(final, quiet) {
    if (!st.on || st.wait) return;
    unpeek();
    var T = st.fin.concat(st.itx), avail, stable, r, jp, a;
    if (st.j > T.length) st.j = T.length;
    var guard = 400;
    while (st.on && guard--) {
      avail = T.length - st.j; stable = final ? avail : avail - 1;   /* آخر كلمة في النتيجة المؤقتة قد تتغيّر، فلا نحكم عليها بعد */
      if (stable <= 0) { if (!final) peek(T); break; }
      if (st.pos < 0) {
        if (stable >= 4 && bsmAt(T, st.j) && !pageHasBsm()) { st.j += 4; continue; }
        if (!tryLock(T, stable, final)) { if (farJump(T, stable, final)) return; if (st.sim && final && stable >= 4) { st.sim = false; st.j++; continue; } break; }   /* ليس في هذه الصفحة: نبحث في المصحف كله */
        if (st.pos >= W.length) return end();
        continue;
      }
      if (st.pos >= W.length) {   /* بلغ القارئ الآخر وفيه أخطاء: إن أعاد من موضع أقدم صحّح ما أعاده */
        jp = findJump(T, avail);
        if (!jp) { if (avail >= 3) { clearTimeout(st.gt); return done(); } break; }   /* واصل القارئ كلامًا ليس إعادة (الصفحة التالية): ننتقل فورًا */
        for (a = jp.p; a < jp.q; a++) reveal(a);
        st.rr = true; markRe(jp.p, jp.q); st.pos = jp.q; st.j = jp.j; st.erred = false; adv();
        if (st.pos >= W.length) return end();
        continue;
      }
      var w = W[st.pos];
      /* بسملة قبل أول آية من السورة */
      if (w.i === 0 && /:1$/.test(w.k) && w.k !== "1:1" && sk(T[st.j]) === "بسم") {
        if (bsmAt(T, st.j)) { st.j += 4; continue; }
        if (!final && avail < 4) break;
      }
      r = tryAt(st.pos, T, st.j);
      if (r) {
        for (a = 0; a < r.adv; a++) reveal(st.pos + a);
        if (st.rr) markRe(st.pos, st.pos + r.adv);
        st.pos += r.adv; st.j += r.tok; st.erred = false; adv();
        if (st.pos >= W.length) return end();
        continue;
      }
      /* الحروف المقطّعة: إن نُطق بعضها فقط وما نُطق صحيح بالترتيب فننتظر الباقي ولا نحكم بالخطأ */
      if (w.names && T.length - st.j < w.names.length) {
        var pre = true; for (var q = 0; q < T.length - st.j; q++) if (!nameOk(w.names[q], T[st.j + q])) { pre = false; break; }
        if (pre) break;
      }
      /* أعاد القارئ كلمة مخطوءة سبقت (ولو بعد كلمات) صحيحة: يزول خطؤها ونتابع دون عدّها تراجعًا */
      var fx = -1;
      if (st.we) for (var dd = 1; dd <= 8 && st.pos - dd >= 0; dd++) { var ii = st.pos - dd; if (st.we[ii] && W[ii].t && wm(W[ii].t, T[st.j])) { fx = ii; break; } }
      if (fx >= 0) { reveal(fx); st.erred = false; st.j++; continue; }
      /* تكرار الكلمة السابقة (تردّد) لا يُعدّ خطأً */
      if (st.pos > 0 && W[st.pos - 1].t && wm(W[st.pos - 1].t, T[st.j])) {
        if (st.we && st.we[st.pos - 1]) { reveal(st.pos - 1); st.erred = false; }   /* أعاد القارئ الكلمة المخطوءة صحيحة: يزول خطؤها ونتابع */
        st.j++; continue;
      }
      /* تساهل: كلمة تشبه المتوقعة (التعرّف شوّهها) وتليها الكلمة التالية الصحيحة ← نقبلها */
      if (!w.loose && !w.names && soft(w.t, T[st.j])) {
        if (T[st.j + 1] === undefined && !final) break;
        var r2 = tryAt(st.pos + 1, T, st.j + 1);
        if (r2) { reveal(st.pos); if (st.rr) markRe(st.pos, st.pos + 1); st.pos++; st.j++; st.erred = false; adv(); continue; }
      }
      /* حرف منفرد زائد في التعرّف (و، ه ...) والكلمة التالية له صحيحة ← نتجاوزه بصمت */
      if (T[st.j].length === 1) {
        if (T[st.j + 1] === undefined) break;   /* قد يكون بداية كلمة فصلها التعرّف، ننتظر ما بعده */
        if (tryAt(st.pos, T, st.j + 1)) { st.j++; continue; }
      }
      /* كلمة زائدة أدخلها التعرّف (يا، الله، آه ...) أو كلمتان، والكلمة المتوقعة بعدها صحيحة ← نتجاوز الزائد بصمت */
      if (!w.names) {
        var ins = insAt(T, final);
        if (ins === -1) break;
        if (ins > 0) { st.j += ins; continue; }
      }
      /* كلمة قصيرة سمعها التعرّف كلمة قصيرة أخرى (إنّ ← يا)، وما بعدها صحيح ← نقبلها */
      if (shortW(w) && T[st.j].length <= 3) {
        if (T[st.j + 1] === undefined) { if (!final) break; }
        else { var r4 = tryAt(st.pos + 1, T, st.j + 1); if (r4 && confirm(st.pos + 1 + r4.adv, T, st.j + 1 + r4.tok, final, W[st.pos + 1])) { reveal(st.pos); if (st.rr) markRe(st.pos, st.pos + 1); st.pos++; st.j++; st.erred = false; adv(); continue; } }
      }
      /* كلمة قصيرة أسقطها التعرّف الصوتي، وما بعدها صحيح ← نكشفها دون صافرة */
      if (shortW(w)) {
        var g3, r3 = null, waited = false;
        for (g3 = 1; g3 <= 2 && !r3; g3++) {
          if (g3 === 2 && !shortW(W[st.pos + 1])) break;
          var c3 = tryAt(st.pos + g3, T, st.j); if (!c3) continue;
          var nj = st.j + c3.tok, np = st.pos + g3 + c3.adv;
          var ok3 = np >= W.length || (T[nj] !== undefined ? !!tryAt(np, T, nj) : (final && W[st.pos + g3].t.length >= 3));
          if (ok3) r3 = { nj: nj, np: np }; else if (T[nj] === undefined && !final) waited = true;
        }
        if (r3) { for (a = st.pos; a < r3.np; a++) reveal(a); if (st.rr) markRe(st.pos, r3.np); st.pos = r3.np; st.j = r3.nj; st.erred = false; adv(); if (st.pos >= W.length) return end(); continue; }
        if (waited) break;
      }
      jp = findJump(T, avail);
      if (!jp && farJump(T, stable, final)) return;   /* انتقل القارئ إلى صفحة بعيدة */
      if (jp) {
        for (a = jp.p; a < jp.q; a++) reveal(a);
        if (st.pos > st.max) st.max = st.pos;
        if (jp.p > st.pos && jp.p - st.pos <= 12) {   /* قفزة قصيرة للأمام: كلمات تخطّاها القارئ */
          if (errW(st.pos, jp.p) && !st.erred) beep();
        }
        st.rr = jp.p < st.pos;   /* قفزة للخلف = إعادة قراءة */
        if (st.rr) markRe(jp.p, jp.q);
        st.pos = jp.q; st.j = jp.j; st.erred = false; adv();
        if (st.pos >= W.length) return end();
        continue;
      }
      /* آخر كلمة في الصفحة تشبه المتوقعة وانتهى الكلام ← نقبلها (لا كلمة بعدها نتأكد بها) */
      if (final && st.pos === W.length - 1 && !w.loose && !w.names && soft(w.t, T[st.j])) { reveal(st.pos); st.pos++; st.j++; adv(); return end(); }
      /* مسار سريع: أخطأ في كلمة وأكمل، وسُمعت الكلمة التالية لها صحيحة ← نعلّم الخطأ فورًا ونجاريه دون انتظار تحديث آخر */
      if (!w.loose && !w.names && T[st.j + 1] !== undefined && (st.j >= st.fin.length || (st.fc[st.j] || 1) >= lvs().conf)) {
        var nw = W[st.pos + 1];
        if (nw && !nw.loose && !nw.names && sk(nw.t).length >= 3 && tryAt(st.pos + 1, T, st.j + 1)) {
          if (errW(st.pos, st.pos + 1) && !st.erred) beep();
          st.pos++; st.j++; st.erred = false; adv(); continue;
        }
      }
      /* كلمة واحدة غير مطابقة في آخر الكلام: قد تكون زائدة من التعرّف، فلا نحكم حتى نسمع ما بعدها */
      if (T[st.j + 1] === undefined && !resync(T, st.j, final)) break;
      /* آخر كلمة في الصفحة خاطئة والقارئ أكمل: نعلّمها خطأً وننتقل للصفحة التالية بدل التوقف عندها */
      if (st.pos === W.length - 1 && final) { if (errW(st.pos, st.pos + 1) && !st.erred) beep(); st.pos++; st.j++; return end(); }
      /* الخطأ لا يُحكم به إلا بعد ثلاث كلمات (أو سكوت)، لأن التعرّف قد يصحّح نفسه */
      if (!final && avail < 2) break;
      /* وقفة قصيرة وسط القراءة: آخر كلمة قد يكون التعرّف ناقصًا فيها، فننتظر النتيجة النهائية قبل الحكم */
      if (quiet && avail < 2) break;
      /* كلام لم يتأكد منه التعرّف (ثقة منخفضة) لا نحكم عليه بالخطأ، نتجاوزه بصمت */
      if ((st.j < st.fin.length ? (st.fc[st.j] || 1) : 1) < lvs().conf) { st.j++; continue; }
      /* في النتائج المؤقتة: لا بد أن يثبت الاختلاف نفسه في تحديثين متتاليين، فقد يصحّح التعرّف نفسه */
      if (!final) { var key = st.pos + "|" + T[st.j]; if (st.sus !== key) { st.sus = key; break; } }
      var rs = resync(T, st.j, final);
      if (rs) {
        if (errW(st.pos, rs.p) && !st.erred) beep();
        for (a = 0; a < rs.r.adv; a++) reveal(rs.p + a);
        if (st.rr) markRe(rs.p, rs.p + rs.r.adv);
        st.pos = rs.p + rs.r.adv; st.j += rs.r.tok; st.erred = false; adv();
        if (st.pos >= W.length) return end();
        continue;
      }
      /* صافرة واحدة فقط لكل خطأ: لا تتكرر حتى تُقرأ كلمة صحيحة أو يعيد القارئ من موضع آخر */
      if (!st.erred) {
        st.erred = true; errW(st.pos, st.pos + 1); beep();
        st.pos++; adv();   /* نتجاوز الكلمة المخطوءة فورًا ونتابع ما بعدها دون انتظار */
        if (st.pos >= W.length) { st.j++; return end(); }
      }
      st.j++;
    }
    /* تنظيف المخزن بعد استهلاك كل الكلمات */
    if (!st.itx.length && st.j >= st.fin.length && st.fin.length) { st.fin = []; st.fc = []; st.j = 0; }
  }
  function onSpeech(t, fin, conf) {
    if (!st.on) return;
    var tk = toks(t), c = conf > 0 ? conf : 1;
    remapJ(tk);
    if (fin) { tk.forEach(function () { st.fc.push(c); }); st.fin = st.fin.concat(tk); st.itx = []; } else st.itx = tk;
    step(fin);
    clearTimeout(st.tm); st.tm = setTimeout(function () { step(true, true); }, st.tmo || 500);
  }
  /* التعرّف يعدّل كلماته المؤقتة (يدمج أو يفصل أو يصحّح). نعيد ضبط موضعنا في الكلام حسب عدد الحروف المستهلكة، حتى لا نتخطّى كلمة فنحكم بخطأ كاذب */
  function remapJ(tk) {
    var F = st.fin.length, c = st.j - F; if (c <= 0) return;
    var old = st.itx, i, same = c <= tk.length;
    for (i = 0; same && i < c; i++) if (old[i] !== tk[i]) same = false;
    if (same) return;
    var target = old.slice(0, c).join("").length, cum = 0, best = 0, bd = target;
    for (i = 1; i <= tk.length; i++) { cum += tk[i - 1].length; var d = Math.abs(cum - target); if (d <= bd) { bd = d; best = i; } if (cum > target + 3) break; }
    st.j = F + best;
  }
  function altScore(tk) {
    var T = st.fin.concat(tk), s = Math.min(st.j, st.fin.length), p, best = 0, r;
    if (st.pos >= 0) return seq(st.pos, T, s, 99).m;
    for (p = 0; p < W.length; p++) { r = seq(p, T, s, 3); if (r.m > best) best = r.m; }
    return best;
  }
  /* من بين بدائل التعرّف نختار الأوفق لموضع القارئ (بدائل الصياغة تقلّل الصافرات الكاذبة) */
  function bestAlt(alts) {
    var b = alts[0], bs = -1, i, s;
    for (i = 0; i < alts.length; i++) { s = altScore(toks(alts[i].t)); if (s > bs) { bs = s; b = alts[i]; } }
    return b;
  }

  /* بلغ القارئ آخر الصفحة: إن بقيت أخطاء أمهلناه ليعيد القراءة ويصحّح (فإن زالت أو سكت أنهينا)، وإلا أنهينا فورًا */
  function end() {
    clearTimeout(st.gt);
    if (st.errs > 0 && st.on) { st.gt = setTimeout(function () { if (st.on && st.pos >= W.length) done(); }, 700); return; }
    done();
  }
  /* انتهت الصفحة: نسجّل تسميعها ونقلب للتالية ونكمل دون توقف. لا يتوقف المسمّع إلا بضغط الزر (أو آخر صفحة في المصحف) */
  function done() {
    clearTimeout(st.gt);
    var m = st.errs, full = st.s0 === 0, pg = G.tjState && G.tjState.pg;
    try { if (full && G.S) { G.S.tas = G.S.tas || {}; G.S.tas[pg] = { d: G.dkey(new Date()), ok: m ? 0 : 1 }; G.save(); } } catch (e) {}
    var msg = "✓ " + gN("أتممتَ", "أتممتِ") + " الصفحة" + (m ? " — " + gN("تعثّرتَ", "تعثّرتِ") + " " + (m === 1 ? "مرة واحدة" : m + " مرات") : " بلا أي تعثّر");
    if (pg && pg < 604 && G.tjFlip) {
      st.wait = true;            /* نحتفظ بما نُطق من الكلمات إلى أن تُرسم الصفحة التالية */
      st.peek = null;
      toast(msg, "ok", 2500);
      clearTimeout(st.wt);
      st.wt = setTimeout(function () { if (st.wait && st.on) { st.wait = false; toast("تعذّر فتح الصفحة التالية. تأكد من الاتصال ثم اضغط الزر للمتابعة.", "", 6000); stop(true); } }, 15000);
      try { G.tjFlip(1); } catch (e) { st.wait = false; stop(true); }
      return;
    }
    toast(msg + ". انتهى المصحف.", "ok", 5000);
    stop(true);
  }

  /* المحرك: تعرّف المتصفح الصوتي عبر الإنترنت فقط */
  var NOSR = "هذا المتصفح لا يدعم التعرّف الصوتي. استخدم Chrome أو Edge أو Safari.";
  var NONET = "للتسميع بلا إنترنت نزّل محرك التسميع الذكي من «الإعدادات» وأنت متصل (مرة واحدة)، أو اتصل بالإنترنت ثم أعد المحاولة.";
  /* تطبيق الأندرويد (Capacitor): واجهة الويب للتعرّف الصوتي لا تعمل داخل WebView، فنستخدم مكوّن التعرّف الأصلي */
  function nativeSR() {
    try {
      var C = G.Capacitor;
      if (!(C && C.isNativePlatform && C.isNativePlatform())) return null;
      var p = C.Plugins && C.Plugins.SpeechRecognition;
      /* الصفحة تُحمَّل من الموقع (server.url) فقد لا يُنشئ الجسر كائن Plugins لكل إضافة: نطلب وكيل الإضافة صراحةً */
      if (!p && C.registerPlugin) { try { p = C.registerPlugin("SpeechRecognition"); } catch (e) {} }
      return p || null;
    } catch (e) { return null; }
  }
  function isApp() { try { return !!(G.Capacitor && G.Capacitor.isNativePlatform && G.Capacitor.isNativePlatform()); } catch (e) { return false; } }
  var NONATIVE = "نسخة التطبيق المثبّتة لا تتضمن مكوّن التعرّف الصوتي. ثبّت أحدث نسخة من التطبيق، أو نزّل محرك التسميع المحلي من «الإعدادات».";
  function nativeEngine(P) {
    var hs = [], last = "", alive = false, wd = null, sd = null, fast = 0, t0 = 0, lastErr = "";
    function clean() { clearTimeout(wd); clearTimeout(sd); hs.forEach(function (h) { try { h.remove(); } catch (e) {} }); hs = []; }
    return {
      start: function (cb, onEnd) {
        var ended = false; alive = true; last = ""; t0 = Date.now();
        function fin(err) {
          if (ended) return; ended = true; clean();
          if (!err && last && alive) { var t = last; last = ""; cb(t, true); }
          if (Date.now() - t0 < 1500) fast++; else fast = 0;
          if (!err && fast >= 4) { err = "native-fail"; G.MNatBad = true; G.MNatErr = lastErr || "no-result"; }   /* فشل متكرر فوري: لا نعيد المحاولة إلى ما لا نهاية، ونعرض سببه الحقيقي بدل رسالة الميكروفون */
          onEnd(err);
        }
        function arm() { clearTimeout(wd); wd = setTimeout(function () { try { P.stop(); } catch (e) {} fin(); }, 9000); }
        Promise.resolve(P.checkPermissions()).then(function (p) {
          if (p && p.speechRecognition === "granted") return p;
          return P.requestPermissions();
        }).then(function (p) {
          if (!p || p.speechRecognition !== "granted") throw new Error("not-allowed");
          return Promise.all([
            P.addListener("partialResults", function (d) {
              var m = d && d.matches; if (!m || !m[0] || !alive) return;
              last = m.length > 1 ? bestAlt(m.filter(Boolean).map(function (x) { return { t: x }; })).t : m[0]; cb(last, false); arm();
            }),
            /* «توقّف» يصل قبل النتيجة النهائية: ننتظر قليلًا حتى لا نبدأ جلسة جديدة والمعرّف السابق ما زال يسلّم نتيجته (فتضيع الكلمات أو يرفض النظام الجلسة) */
            P.addListener("listeningState", function (d) { if (!d) return; if (d.status === "stopped") { clearTimeout(sd); sd = setTimeout(fin, 700); } else if (d.status === "started") clearTimeout(sd); })
          ]);
        }).then(function (h) {
          hs = h; arm();
          return P.start({ language: "ar-SA", maxResults: 3, partialResults: true, popup: false });
        }).then(function (r) {
          if (r && r.matches && r.matches[0]) { last = r.matches.length > 1 ? bestAlt(r.matches.filter(Boolean).map(function (x) { return { t: x }; })).t : r.matches[0]; fin(); }
        }).catch(function (e) {
          var m = String((e && e.message) || e); lastErr = m;
          fin(/permission|not-allowed|denied/i.test(m) ? "not-allowed" : (/network|connect/i.test(m) ? "network" : "aborted"));
        });
      },
      stop: function () { alive = false; clean(); try { P.stop(); } catch (e) {} }
    };
  }
  function engine() {
    var NP = nativeSR(); if (NP) return nativeEngine(NP);
    var SR = G.SpeechRecognition || G.webkitSpeechRecognition; if (!SR) return null;
    var r = new SR(); r.lang = "ar-SA"; r.continuous = true; r.interimResults = true; r.maxAlternatives = 3;
    try { if ("processLocally" in r) r.processLocally = false; } catch (e) {}
    return { start: function (cb, onEnd) {
      r.onresult = function (e) { for (var i = e.resultIndex; i < e.results.length; i++) {
        var res = e.results[i];
        var a = bestAlt([].map.call(res, function (x) { return { t: x.transcript, c: x.confidence }; }));
        if (res.isFinal) cb(a.t, true, a.c); else cb(a.t, false);
      } };
      r.onerror = function (e) { onEnd(e.error); }; r.onend = function () { onEnd(); };
      r.start();
    }, stop: function () { try { r.abort(); } catch (e) {} } };
  }

  /* ===== المحرك الأساسي: Tilawa (يتتبّع الكلمات ويكشف الأخطاء على الجهاز). يرجع المحرك القديم تلقائيًا إن تعذّر ===== */
  function tOK() { return !st.noT && !!G.MTilawa && !!G.MTilawa.track && (G.MTilawa.usable ? G.MTilawa.usable() : G.MTilawa.supported()); }
  /* المحرك مدعوم لكنه لم يُنزَّل بعد ولم يرفضه المستخدم: نسأله أولًا بدل تنزيله خفية */
  function tNeed() { return !st.noT && !!G.MTilawa && !!G.MTilawa.track && !!G.MTilawa.needs && G.MTilawa.needs(); }
  /* مازن ينبّه المستخدم إلى الإعدادات المناسبة لهاتفه حين يتعذّر المسمّع (مرة كل ٢٤ ساعة على الأكثر) */
  function weakTip() { try { if (G.MGuide && G.MGuide.weak) setTimeout(function () { try { G.MGuide.weak(); } catch (e) {} }, 1500); } catch (e) {} }
  function tClose() { if (st.mic) { try { st.mic.close(); } catch (e) {} st.mic = null; } }
  function tDrop() { clearTimeout(st.te); clearTimeout(st.tg); st.ending = false; if (st.tr) { var t = st.tr; st.tr = null; t.drop(); } }
  function tFail(e) {
    if (e && (e.name === "NotAllowedError" || e.name === "SecurityError")) { toast("اسمح للموقع باستخدام الميكروفون.", "", 7000); return stop(true); }
    st.noT = true; stop(true); start();   /* نكمل بتعرّف المتصفح */
  }
  function tBegin() {
    var tr, cnt = {}, seq = st.pos === 0, items;
    tDrop(); st.terr = {};
    if (!W.length || !st.mic) return;
    items = W.map(function (w) { var q = w.k.split(":"), c = cnt[w.k] || 0; cnt[w.k] = c + 1; return { s: +q[0], a: +q[1], o: w.loose ? c : w.i }; });
    st.rr0 = -1; st.hold = null; st.ao = null;
    tr = st.tr = G.MTilawa.track(items, { pos: function (ix) { tPos(tr, ix); }, err: function (ix) { tErr(tr, ix); }, fix: function (ix) { tFix(tr, ix); } });
    if (!G.MTilawa.ready()) toast("جارٍ تجهيز محرك التسميع…", "", 20000);
    st.mic.ready.then(function () { return tr.begin(st.mic, seq ? 0 : -1); })
      .then(function () { if (st.tr === tr) toast(""); })
      .catch(function (e) { if (st.tr === tr) tFail(e); });
  }
  /* بعد أن يبدأ القارئ: إن قفز أكثر من آية لا نُقدّم المؤشّر؛ يظهر الخطأ ويبقى الانتظار عند أول موضع لم يُقرأ، فيقرأ منه أو يكبس الآية لتظهر ثم يكمل */
  function ayOrd() { var o = [], n = 0, k = "", i; for (i = 0; i < W.length; i++) { if (W[i].k !== k) { k = W[i].k; n++; } o.push(n); } return o; }
  function mGap(ix) {
    if (st.pos < 0 || st.pos >= W.length || ix <= st.pos) return false;
    if (!st.ao || st.ao.length !== W.length) st.ao = ayOrd();
    return st.ao[ix] - st.ao[st.pos] >= 2;
  }
  function mHold() {
    var p = st.pos;
    if (st.hold && st.hold.p === p) return;
    st.hold = { p: p };
    if (!st.terr[p]) { st.terr[p] = 1; st.errs++; markErr(p, p + 1); }
    beep();
  }
  function mHoldReveal(key) {
    if (!st.hold || !st.on || st.pos < 0 || st.pos >= W.length) return;
    var p = st.pos, i, q = -1;
    if (!st.ao || st.ao.length !== W.length) st.ao = ayOrd();
    for (i = p; i < W.length; i++) if (W[i].k === key) q = i;
    if (q < p) return;
    for (i = p; i <= q; i++) if (W[i] && !st.terr[i]) reveal(i);
    st.pos = q + 1; st.hold = null; st.rr0 = -1; adv();
    if (st.pos >= W.length && st.tr) tEnd(st.tr);
  }
  function tPos(tr, ix) {
    var i, p = ix + 1;
    if (st.tr !== tr || !st.on || st.ending) return;
    if (mGap(ix)) { mHold(); return; }
    if (st.pos < 0) { st.s0 = ix <= 4 ? 0 : ix; for (i = 0; i < p; i++) if (!st.terr[i]) reveal(i); }   /* بداية حرّة: تظهر الكلمات التي قبل موضع القارئ بلا خطأ */
    else if (p > st.pos) { if (st.hold && st.hold.p >= st.pos && st.hold.p < p) { var hp = st.hold.p; st.hold = null; tFix(tr, hp); } for (i = st.pos; i < p; i++) if (!st.terr[i]) reveal(i); }
    else if (ix < st.pos - 1) { st.rr0 = st.rr0 < 0 ? ix : Math.min(st.rr0, ix); }   /* أعاد القارئ من موضع أقدم */
    else if (st.rr0 < 0) return;
    if (st.rr0 >= 0) { for (i = st.rr0; i < p; i++) if (st.terr[i]) tFix(tr, i); if (p >= st.pos) st.rr0 = -1; }   /* ما أعاده صحيحًا يزول خطؤه */
    if (p > st.pos) st.pos = p;
    adv();
    if (st.pos >= W.length) tEnd(tr);
  }
  function tFix(tr, ix) {
    if (st.tr !== tr || !st.terr[ix]) return;
    st.terr[ix] = 0; if (st.errs > 0) st.errs--; reveal(ix);
  }
  function tErr(tr, ix) {
    if (st.tr !== tr || !st.on || st.pos < 0 || st.terr[ix] || ix < Math.max(0, st.s0)) return;
    if (mGap(ix)) { mHold(); return; }
    st.terr[ix] = 1; st.errs++; markErr(ix, ix + 1); beep();
    /* لا ننتظر أن يصحّح القارئ: نتجاوز الكلمة المخطوءة فورًا ونتابع ما بعدها. وإن أعادها صحيحة زال خطؤها (tFix) */
    if (st.pos <= ix) {
      for (var i = Math.max(0, st.pos); i < ix; i++) if (W[i] && !st.terr[i]) reveal(i);
      st.pos = ix + 1; adv();
      if (st.pos >= W.length) tEnd(tr);
    }
  }
  /* بلغ القارئ آخر الصفحة: مهلة قصيرة لتأكيد خطأ في آخر الكلمات ثم نحسم الجلسات وننتقل */
  function tEnd(tr, now) {
    if (st.ending) return;
    if (st.errs > 0 && !now) {   /* بقيت أخطاء: نمهل القارئ ليعيد القراءة ويصحّح، فإن زالت أو انتهت المهلة أنهينا */
      clearTimeout(st.tg); st.tg = setTimeout(function () { if (st.tr === tr && st.on && st.pos >= W.length) tEnd(tr, true); }, 700); return;
    }
    clearTimeout(st.tg); st.ending = true;
    st.te = setTimeout(function () {
      tr.finish().then(function () { if (st.tr !== tr || !st.on) return; st.tr = null; st.ending = false; done(); });
    }, 700);
  }

  function resetPage() {
    var carry = st.wait, far = st.far; st.far = false;   /* انتقال تلقائي: لا نمسح الكلام المنطوق، فقد يكون القارئ بدأ الصفحة التالية */
    if (!carry) { st.fin = []; st.fc = []; st.itx = []; st.j = 0; }
    st.sus = ""; st.we = {}; clearTimeout(st.gt); clearTimeout(st.ft); st.pos = -1; st.s0 = -1; st.errs = 0; st.erred = false; st.max = 0; st.rr = false; st.wait = false; st.peek = null; st.hold = null; st.ao = null;
    clearTimeout(st.tm); clearTimeout(st.wt);
    W = buildWords();
    if (st.on) lock();
    /* بعد الانتقال التلقائي: القارئ يكمل من أول الصفحة الجديدة، فلا حاجة لتحديد موضعه من جديد */
    if (carry && st.on && W.length && !far) { st.pos = 0; st.s0 = 0; }   /* بعد القفز لصفحة بعيدة نحدّد الموضع من كلام القارئ */
    if (st.on) prefetchNext();
    if (carry && st.on && !st.useT) { step(false); st.tm = setTimeout(function () { step(true, true); }, st.tmo || 500); }
    if (st.on && st.useT) tBegin();
  }
  /* تحميل خط الصفحة التالية مسبقًا، فيكون الانتقال إليها فوريًّا */
  function prefetchNext() {
    try { var pg = G.tjState && G.tjState.pg; if (pg && pg < 604 && G.tjFont) G.tjFont(pg + 1, function () {}); } catch (e) {}
  }
  function setLive(on) {
    if (G.TjAlert) G.TjAlert[on ? "start" : "finish"]();
    var b = $("msBtn"), r = $("msRobot");
    if (b) { b.classList.toggle("live", on); b.setAttribute("aria-pressed", on ? "true" : "false"); b.setAttribute("aria-label", on ? "إيقاف التسميع الآلي" : "بدء التسميع الآلي"); }
    if (r) r.classList.toggle("rb-live", on);
  }
  function start() {
    ac();
    if (tNeed()) {
      G.MTilawa.ensure().then(function (r) {
        if (r === "browser" || r === "ready") start();
        else if (r === "downloaded") toast("المحرك جاهز. اضغط الزر للبدء.", "ok", 5000);
      });
      return;
    }
    var useT = tOK();
    if (useT) { try { st.mic = G.MTilawa.openMic(); } catch (e) { st.mic = null; useT = false; } }   /* داخل النقرة (يشترطه آيفون) */
    if (!useT && !navigator.onLine) return toast(NONET, "", 6000);
    loadText(function (ok) {
      if (!ok) { tClose(); return toast("ملف النص غير موجود: ضع data/quran-text.json.", "", 6000); }
      if (useT && st.mic) {
        toast(""); st.useT = true; st.rec = null; st.on = true; setLive(true);
        resetPage(); lock();
        return;
      }
      st.useT = false;
      var en = engine(); if (!en) { tClose(); toast(isApp() ? NONATIVE : NOSR, "", 8000); weakTip(); return; }
      toast("");
      st.tmo = 500; st.rec = en; st.on = true; setLive(true);
      resetPage(); lock();
      setTimeout(buildIndex, 600);   /* فهرس المصحف للبحث عن الصفحة البعيدة، يُبنى بعد بدء الإصغاء فلا يؤخّره */
      var run = function () {
        if (st.itx.length) { st.itx = []; if (st.j > st.fin.length) st.j = st.fin.length; }
        en.start(onSpeech, function (e2) {
          if (!st.on) return;
          if (e2 === "not-allowed" || e2 === "service-not-allowed") { toast("اسمح للموقع باستخدام الميكروفون.", "", 7000); return stop(true); }
          if (e2 === "network" || e2 === "language-not-supported") { if (isApp()) G.MNatBad = true; toast(NONET, "", 6000); stop(true); if (navigator.onLine) weakTip(); return; }
          if (e2 === "native-fail") {   /* التعرّف الأصلي لا يعمل: نبيّن السبب، وإن كان المحرك المحلي مُنزَّلًا استُعمل في الضغطة التالية، وإلا عُرض تنزيله */
            toast("تعذّر التعرّف الصوتي الأصلي (" + String(G.MNatErr || "").slice(0, 80) + "). تأكد من تطبيق Google والإنترنت، أو نزّل محرك التسميع المحلي ثم اضغط الزر مرة أخرى.", "", 9000);
            stop(true); weakTip(); return;
          }
          setTimeout(run, 30);   /* إعادة تشغيل فورية حتى لا تضيع كلمات بين الجلسات */
        });
      };
      run();
    });
  }
  function stop(keep) {
    st.on = false; st.wait = false; clearTimeout(st.ft); clearTimeout(st.tm); clearTimeout(st.wt); clearTimeout(st.gt); if (st.rec) st.rec.stop();
    tDrop(); tClose();
    setLive(false); unlock(); if (!keep) toast("");
  }
  function revealAll() { for (var i = 0; i < W.length; i++) if (W[i]) W[i].els.forEach(function (e) { e.classList.add("wrev"); }); }   /* تبقى علامة الأخطاء ظاهرة للمراجعة */

  /* ===== الزر العائم ===== */
  function fabInit() {
    var f = document.createElement("div"); f.id = "msFab";
    f.innerHTML = '<div id="msRobot"></div><div id="msName"></div><button id="msBtn" type="button" aria-pressed="false" aria-label="بدء التسميع الآلي"></button>';
    document.body.appendChild(f);
    if (G.TjAlert) { var lg = document.createElement("button"); lg.type = "button"; lg.textContent = "سجلّ التجويد"; lg.onclick = G.TjAlert.show; f.appendChild(lg); }
    var t = document.createElement("div"); t.id = "msToast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); document.body.appendChild(t);
    t.addEventListener("click", function () { toast(""); });
    $("msBtn").onclick = function () { if (st.on) { stop(); revealAll(); } else start(); };   /* عند ضغط الإيقاف تظهر الآيات كلها */
  }
  /* اسم الروبوت: يضعه المستخدم، والافتراضي «المسمّع الآلي» */
  var DEF_NAME = "المسمّع الآلي";
  function rname() { try { return G.MRobot ? G.MRobot.name() : DEF_NAME; } catch (e) { return DEF_NAME; } }
  function paintRobot() {
    var w = G.MRobot ? G.MRobot.who() : { g: "m" };
    if (st.g === w.g) return; st.g = w.g;
    var r = $("msRobot"), n = $("msName");
    if (r && G.MRobot) r.innerHTML = G.MRobot.svg(w.g, 56, "");
    if (n) n.textContent = rname();
    if (r) r.classList.toggle("rb-live", st.on);
  }
  function syncBar() {
    var f = $("msFab"), m = G.tjState && G.tjState.mode, q = $("t-qurani"), vis = q && !q.classList.contains("hide") && (m === "review" || m === "tasmee");
    if (f) f.classList.toggle("on", !!vis);
    if (vis) paintRobot();
    /* تسخين المحرك المحلي مسبقًا بمجرد ظهور زر المسمّع، فيبدأ الإصغاء فور الضغط (خصوصًا بلا إنترنت) */
    if (vis) { try { if (G.MTilawa && G.MTilawa.usable && G.MTilawa.usable()) G.MTilawa.prefetch(); } catch (e) {} }
    if (st.on && (!vis)) stop();
  }
  function init() {
    if (!$("tjModes") || $("msBtn")) return;
    if (G.MRobot) G.MRobot.css();
    css(); fabInit();
    /* زر إخفاء/إظهار الآيات: الكلمات المكشوفة بالمسمّع تُمسح أولًا، وإلا بقيت ظاهرة رغم الإخفاء */
    var hb = $("tjHideAya"); if (hb) hb.addEventListener("click", function () { clearRev(); });
    /* كبس رقم آية أثناء توقف «التخطّي»: تظهر الآية ثم يكمل القارئ بعدها */
    var mtx = $("mushafText"); if (mtx) mtx.addEventListener("click", function (e) {
      var n = e.target.closest && e.target.closest(".aya-num"); if (!n || !st.hold) return;
      var k = n.dataset.a; setTimeout(function () { var t = mtx.querySelector('.aya-t[data-a="' + k + '"]'); if (t && t.classList.contains("rev")) mHoldReveal(k); }, 0);
    });
    document.addEventListener("mrobot", function () { st.g = ""; paintRobot(); });
    $("tjModes").addEventListener("click", function () { setTimeout(syncBar, 0); });
    var fin = $("tjFin"); if (fin && G.ResizeObserver) new ResizeObserver(function () { document.documentElement.style.setProperty("--ms-fin", fin.offsetHeight + "px"); }).observe(fin);
    var q = $("t-qurani"); if (q && G.MutationObserver) new MutationObserver(syncBar).observe(q, { attributes: true, attributeFilter: ["class"] });
    var o = G.tjRenderPage; G.tjRenderPage = function () { var r = o.apply(this, arguments); if (st.on) resetPage(); return r; };
    var s0 = G.tjSetMode; G.tjSetMode = function () { clearRev(); var r = s0.apply(this, arguments); syncBar(); return r; };
    syncBar();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})(typeof window !== "undefined" ? window : globalThis);
