/* كشف قوة الجهاز (قوي / ضعيف) ووضع «الجهاز الضعيف».
   يُحمَّل أول شيء في <head> فيُطبَّق الوضع قبل رسم الصفحة.
   القرار من ثلاثة مصادر معًا بدل الاعتماد على عدد الأنوية وحده (فهو مضلّل: كثير من الهواتف الرخيصة ٨ أنوية وبطيئة):
     ١) المواصفات: الذاكرة، الأنوية، إصدار أندرويد/آيفون، إصدار WebView، توفير البيانات، دعم WebAssembly SIMD.
     ٢) قياس فعلي لسرعة المعالج (مرة واحدة ثم يُحفظ ٣٠ يومًا).
     ٣) اختيار المستخدم: تلقائي / مفعّل / معطّل (المفتاح mtl_weak كما كان).
   النتيجة: جهاز ضعيف إذا بلغ مجموع النقاط ٣ فأكثر. */
(function (G) {
  "use strict";
  var KEY = "mtl_weak", BK = "mdev_v2", TH = 3, DAY = 864e5;
  var D = G.document, R = D && D.documentElement;
  function ls(k, v) { try { if (v === undefined) return G.localStorage.getItem(k); if (v === null) G.localStorage.removeItem(k); else G.localStorage.setItem(k, v); } catch (e) {} return null; }
  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); };

  /* ----- ١) المواصفات ----- */
  function simd() {
    try { return !!(G.WebAssembly && G.WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]))); } catch (e) { return false; }
  }
  function specs() {
    var n = G.navigator || {}, ua = n.userAgent || "", why = [], s = 0, add = function (p, t) { s += p; if (p > 0) why.push(t); };
    var cores = n.hardwareConcurrency || 0, mem = n.deviceMemory || 0;
    var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && (n.maxTouchPoints || 0) > 1);
    var android = /Android/i.test(ua), mobile = ios || android || /Mobile/i.test(ua);
    var av = android ? parseFloat((ua.match(/Android[\s/]([\d.]+)/) || [])[1]) || 0 : 0;
    var iv = ios ? parseInt((ua.match(/OS (\d+)[_\d]*/) || [])[1], 10) || 0 : 0;
    var cv = parseInt((ua.match(/Chrome\/(\d+)/) || [])[1], 10) || 0;
    if (mem) { if (mem <= 1) add(4, "ذاكرة " + AR(mem) + " جيجا أو أقل"); else if (mem <= 2) add(3, "ذاكرة نحو " + AR(mem) + " جيجا"); }
    if (cores) { if (cores <= 2) add(3, AR(cores) + " نواة"); else if (cores <= 4) add(mobile ? 2 : 1, AR(cores) + " أنوية"); }
    if (android && av) { if (av <= 8) add(2, "أندرويد " + AR(av)); else if (av <= 10) add(1, "أندرويد " + AR(av)); }
    if (ios && iv && iv <= 12) add(2, "iOS " + AR(iv));
    if (cv) { if (cv < 80) add(2, "متصفّح قديم"); else if (cv < 90) add(1, "متصفّح قديم"); }
    if (n.connection && n.connection.saveData) add(1, "وضع توفير البيانات");
    if (!simd()) add(1, "بلا دعم SIMD");
    return { score: s, why: why, mem: mem, cores: cores, sig: ua.length + ":" + cores + ":" + mem + ":" + (G.screen ? G.screen.width : 0) };
  }

  /* ----- ٢) قياس السرعة: عمل حسابي ثابت (أعداد صحيحة + فاصلة عائمة + ذاكرة). المرجع: حاسوب مكتبي ≈ ٢٫٣ مللي ثانية ----- */
  function work() {
    var a = new Int32Array(4096), f = new Float64Array(2048), s = 0, i, j;
    for (i = 0; i < 4096; i++) a[i] = (i * 2654435761) | 0;
    for (j = 0; j < 260; j++) {
      for (i = 0; i < 4096; i++) { s = (s + Math.imul(a[i] ^ s, 2246822519)) | 0; a[i] = (a[i] + s) | 0; }
      for (i = 0; i < 2048; i++) f[i] = Math.sqrt((i + s) & 1023) + f[(i + 7) & 2047] * 0.5;
    }
    return s + f[5];
  }
  function measure() {
    var best = 1e9, k, t; work();
    for (k = 0; k < 5; k++) { t = G.performance.now(); work(); t = G.performance.now() - t; if (t < best) best = t; }
    return best;
  }
  function benchPts(ms) { return ms >= 20 ? 3 : ms >= 13 ? 2 : ms >= 9 ? 1 : ms <= 5.5 ? -1 : 0; }

  /* ----- ٣) القرار ----- */
  var SP = specs(), BN = null, listeners = [], cur = null;
  (function () { try { var o = JSON.parse(ls(BK) || "null"); if (o && o.k === SP.sig && Date.now() - o.t < 30 * DAY && o.ms > 0) BN = o; } catch (e) {} })();
  function mode() { var o = ls(KEY); return o === "1" || o === "0" ? o : "a"; }
  function info() {
    var m = mode(), sc = SP.score, why = SP.why.slice(), bp = BN ? Math.max(0, benchPts(BN.ms)) : 0;   /* السرعة العالية لا تُسقط دليل المواصفات (ذاكرة/أنوية قليلة) */
    if (BN && bp > 0) { sc += bp; why.push("سرعة المعالج بطيئة: " + AR(Math.round(BN.ms)) + " مللي ثانية في الاختبار"); }
    var auto = sc >= TH;
    return { mode: m, weak: m === "1" ? true : m === "0" ? false : auto, auto: auto, score: sc, why: why, bench: BN ? BN.ms : 0, cores: SP.cores, mem: SP.mem };
  }
  function weak() { return info().weak; }
  var CSS = "html.lite *:not(:where(#intro,#intro *,.sf-intro,.sf-intro *)),html.lite *:not(:where(#intro,#intro *,.sf-intro,.sf-intro *))::before,html.lite *:not(:where(#intro,#intro *,.sf-intro,.sf-intro *))::after{animation-duration:.001ms!important;animation-delay:0s!important;animation-iteration-count:1!important;animation-fill-mode:forwards!important;transition-duration:.001ms!important;transition-delay:0s!important;scroll-behavior:auto!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;text-shadow:none!important}" +
    /* آيفون (WebKit): الحركات القصيرة جدًا مع fill-mode:both كانت تُبقي كلمات المصحف عند أول إطار (شفّافة/مصغّرة)، فيبدو المصحف مخرَّبًا.
       لذلك في الوضع الضعيف تُلغى حركات المصحف وتأثيراته كليًا ويُثبَّت شكل الكلمة النهائي. */
    "html.lite .mq-pg,html.lite .mq-pg *,html.lite .mq-pg *::before,html.lite .mq-pg *::after,html.lite .mushaf-text *,html.lite .mushaf-text *::before{animation:none!important;transition:none!important;filter:none!important}" +
    "html.lite .mq-pg.ld{opacity:1!important}" +
    "html.lite .mq-pg .qw,html.lite .mushaf-text .qw{opacity:1!important;transform:none!important}" +
    "html.lite .mq-bar,html.lite .mq-sh,html.lite .mq-mnl{transition:none!important}" +
    "html.lite *:not(:focus-visible){box-shadow:none!important}" +
    "html.lite header,html.lite nav{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}";
  function apply() {
    var w = weak(), st;
    if (!R) return w;
    if (w && !D.getElementById("mdevCss")) { st = D.createElement("style"); st.id = "mdevCss"; st.textContent = CSS; (D.head || R).appendChild(st); }
    R.classList.toggle("lite", w);
    if (cur !== w) { cur = w; try { G.dispatchEvent(new CustomEvent("mdev", { detail: info() })); } catch (e) {} listeners.forEach(function (f) { try { f(info()); } catch (e) {} }); }
    return w;
  }
  /* كل الشيفرات تسأل «هل يُفضَّل تقليل الحركة؟» عبر matchMedia: في الوضع الضعيف نجيب بنعم فتتوقف كل الحركات البرمجية معًا */
  try {
    var mm = G.matchMedia && G.matchMedia.bind(G);
    if (mm) G.matchMedia = function (q) {
      var m = mm(q);
      if (typeof q === "string" && /prefers-reduced-motion/.test(q) && weak()) {
        var r = /reduce/.test(q) && !/no-preference/.test(q);
        return { matches: r, media: q, onchange: null, addListener: function () {}, removeListener: function () {}, addEventListener: function () {}, removeEventListener: function () {}, dispatchEvent: function () { return false; } };
      }
      return m;
    };
  } catch (e) {}

  /* القياس مرة واحدة في وقت الفراغ بعد الفتح، والصفحة ظاهرة، ثم يُحفظ. إن تغيّر القرار طُبّق فورًا */
  function runBench() {
    if (BN || !G.performance) return;
    if (D.hidden) { D.addEventListener("visibilitychange", function f() { if (!D.hidden) { D.removeEventListener("visibilitychange", f); runBench(); } }); return; }
    var ms = measure();
    if (D.hidden) return;
    BN = { ms: ms, t: Date.now(), k: SP.sig }; ls(BK, JSON.stringify(BN)); apply();
  }
  function schedule() { setTimeout(function () { (G.requestIdleCallback || function (f) { f(); })(runBench, { timeout: 5000 }); }, 3000); }
  if (D) { if (D.readyState === "complete") schedule(); else G.addEventListener("load", schedule); }

  G.MDev = {
    weak: weak, info: info, mode: mode,
    setMode: function (m) { ls(KEY, m === "1" || m === "0" ? m : null); return apply(); },
    refresh: apply,
    on: function (f) { listeners.push(f); },
    rebench: function () { BN = null; ls(BK, null); runBench(); },
    /* وصف مفهوم للمستخدم يُعرض في الإعدادات */
    text: function () {
      var i = info(), w = i.why.length ? " (" + i.why.join("، ") + ")" : "";
      if (i.mode === "1") return "الوضع مفعّل يدويًا.";
      if (i.mode === "0") return "الوضع معطّل يدويًا.";
      return i.auto ? "كشف جهازك تلقائيًا: ضعيف" + w + "." : "كشف جهازك تلقائيًا: جيد" + (BN ? " (اختبار السرعة " + AR(Math.round(BN.ms)) + " مللي ثانية)" : "") + ".";
    }
  };
  apply();
})(typeof window !== "undefined" ? window : globalThis);
