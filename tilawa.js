/* محرك Tilawa: يتابع التلاوة كلمةً كلمة ويكشف الأخطاء على الجهاز نفسه.
   المكتبة @tilawa/core (MIT) في tilawa-engine.js، والنموذج v3 الخفيف (CC BY 4.0، من مشروع Tilawa) مستضاف مع التطبيق في engine-v3/ ويُحفظ في مخزن "tilawa-models".
   لا يُنزَّل المحرك تلقائيًا (كان يُبطئ الجهاز): تظهر للمستخدم رسالة عند أول استعمال للتسميع الذكي ليوافق على تنزيله، ويمكنه تنزيله أو حذفه من «الإعدادات». */
(function (G) {
  "use strict";
  var ORT = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.30.0/dist/ort.all.min.js", ENGINE = "tilawa-engine.js?v=3";
  var inst = null, loading = null;
  /* على الجهاز الضعيف يتولّى tilawa-lite.js إنشاء المحرك والتقاط الصوت (ملف مستقل) */
  function lite() { return weak() && G.MTilawaLite && G.MTilawaLite.supported() ? G.MTilawaLite : null; }
  function supported() { return !!(G.WebAssembly && G.caches && (G.AudioContext || G.webkitAudioContext) && navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }
  function script(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = function () { s.remove(); rej(new Error("تعذّر تحميل " + src)); };
      document.head.appendChild(s);
    });
  }
  /* onP(نسبة من ٠ إلى ١٠٠) أثناء تنزيل النموذج */
  /* آيفون وآيباد: الخيط الخلفي (من رابط blob) لا يمرّ بـ sw.js، فلا تُحفظ ملفات تشغيل المحرك ولا تُقرأ بلا إنترنت.
     لذلك يعمل المحرك عليهما في الخيط الرئيسي */
  function ios() { var n = G.navigator || {}; return /iP(hone|ad|od)/.test(n.userAgent || "") || (/Macintosh/.test(n.userAgent || "") && n.maxTouchPoints > 1); }
  /* ملفا تشغيل ONNX من jsdelivr (نسخة المكتبة نفسها، مثبّتة لا تتغيّر)، لأن tilawa.dev/v2 لم يعد يوفّرهما.
     ننزّلهما بأنفسنا ونحفظهما في المخزن الدائم ونسلّمهما للمحرك من الذاكرة (blob)،
     فلا يعتمد العمل بلا إنترنت على التقاط sw.js لهما. اسم الملف يُقرأ من مكتبة ONNX نفسها */
  var rtp = null;
  function kept(c, url) {
    return c.match(url).then(function (m) {
      if (m && m.type !== "opaque") return m;
      return fetch(url, { mode: "cors", credentials: "omit" }).then(function (r) {
        if (r.status !== 200) throw new Error(r.status + " " + url);
        return c.put(url, r.clone()).then(function () { return r; });
      }, function () { throw new Error("ملفات المحرك لم تُحفظ بعد على هذا الجهاز: اتصل بالإنترنت وشغّل المحرك مرة"); });
    });
  }
  function runtimeFiles() {
    if (!G.caches) return Promise.resolve(null);
    if (rtp) return rtp;
    rtp = G.caches.open("mruntime-v1").then(function (c) {
      return kept(c, ORT).then(function (r) { return r.text(); }).then(function (src) {
        var all = src.match(/ort-wasm-simd-threaded(?:\.[a-z]+)?\.mjs/g) || [];
        var name = all.filter(function (n) { return n.indexOf(".jsep.") > 0; })[0] || all[0];
        if (!name) return null;
        var base = ORT.slice(0, ORT.lastIndexOf("/") + 1) + name.slice(0, -3);
        return Promise.all([["mjs", "text/javascript"], ["wasm", "application/wasm"]].map(function (x) {
          return kept(c, base + x[0]).then(function (r) { return r.arrayBuffer(); }).then(function (b) { return URL.createObjectURL(new Blob([b], { type: x[1] })); });
        })).then(function (u) { return { mjs: u[0], wasm: u[1] }; });
      });
    });
    rtp.catch(function () { rtp = null; });
    return rtp;
  }
  function make(onP, proxy) {
    try { G.ort.env.wasm.proxy = !!proxy && !ios(); } catch (e) {}
    return runtimeFiles().then(function (paths) {
      var o = { assetBase: new URL("engine-v3/", location.href).href, tier: "lite", onProgress: function (p) { if (onP && p.stage === "model") onP(Math.round(p.fraction * 100)); } };
      if (paths) o.wasmPaths = paths;
      return G.TilawaWeb.createTilawa(o);
    });
  }
  /* الحساب في خيط خلفي (worker) فلا تعلق الواجهة؛ وإن تعذّر ذلك رجعنا للوضع العادي تلقائيًا */
  function create(onP) {
    var Lt = lite(); if (Lt) return Lt.create(onP);
    return new Promise(function (res, rej) {
      var settled = false, tk = null;
      function fallback() { if (settled) return; settled = true; clearTimeout(tk); if (weak()) return rej(new Error("worker unavailable")); make(onP, false).then(res, rej); }
      function touch() { clearTimeout(tk); tk = setTimeout(fallback, 25000); }   /* لا يبدأ الرجوع للوضع العادي ما دام التنزيل يتقدّم */
      touch();
      make(function (pc) { touch(); if (onP) onP(pc); }, true).then(function (x) { if (settled) return; settled = true; clearTimeout(tk); res(x); }, fallback);
    });
  }
  /* onP(نسبة من ٠ إلى ١٠٠) أثناء تنزيل النموذج */
  function load(onP) {
    if (inst) return Promise.resolve(inst);
    if (loading) return loading;
    loading = (G.ort ? Promise.resolve() : script(ORT))
      .then(function () { return G.TilawaWeb ? 0 : script(ENGINE); })
      .then(function () { return create(onP); })
      .then(function (x) { inst = x; loading = null; mark(true); return x; }, function (e) { loading = null; throw e; });
    return loading;
  }
  /* يُستدعى داخل نقرة المستخدم (يشترطه آيفون). يبقى الميكروفون مفتوحًا طوال الاختبار، ولا يُمرَّر الصوت إلا حين يُضبط sink */
  function openMic() {
    var Lt = lite(); if (Lt) return Lt.openMic();
    var C = G.AudioContext || G.webkitAudioContext, ctx = new C(), sink = null, closed = false, node = null, buf = [], len = 0, stream = null, src = null, lastChunk = 0, rq = null, tapFn = null, tbuf = [], tlen = 0,
      CON = { audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } };
    ctx.resume().catch(function () {});
    try { ctx.onstatechange = function () { if (!closed && ctx.state !== "running") ctx.resume().catch(function () {}); }; } catch (e) {}
    /* بعد تشغيل صوت الشيخ قد يتجمّد التقاط الميكروفون أو ينقطع (خصوصًا على الجوال): نعيد فتحه تلقائيًا فتصل كلمات القارئ للمحرك */
    function healthy() { var t = stream && stream.getAudioTracks && stream.getAudioTracks()[0]; return !!t && t.readyState === "live" && !t.muted && ctx.state === "running"; }
    function reacquire() {
      if (closed || rq || !node) return rq;
      rq = navigator.mediaDevices.getUserMedia(CON).then(function (s2) {
        rq = null; var old = stream;
        if (closed) { s2.getTracks().forEach(function (t) { t.stop(); }); return; }
        stream = s2; try { if (src) src.disconnect(); } catch (e) {}
        src = ctx.createMediaStreamSource(s2); src.connect(node);
        if (old && old !== s2) old.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
        ctx.resume().catch(function () {});
      }, function () { rq = null; });
      return rq;
    }
    var ready = navigator.mediaDevices.getUserMedia(CON).then(function (s) {
      stream = s;
      if (closed) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
      var url = URL.createObjectURL(new Blob(['registerProcessor("m-tap",class extends AudioWorkletProcessor{process(i){var c=i[0]&&i[0][0];if(c)this.port.postMessage(c.slice(0));return true}})'], { type: "text/javascript" }));
      return ctx.audioWorklet.addModule(url).then(function () {
        URL.revokeObjectURL(url);
        node = new AudioWorkletNode(ctx, "m-tap");
        node.port.onmessage = function (e) {
          lastChunk = Date.now();
          if (tapFn) { tbuf.push(e.data); tlen += e.data.length; if (tlen >= 4096) { var tb = new Float32Array(tlen), to = 0; tbuf.forEach(function (b) { tb.set(b, to); to += b.length; }); tbuf = []; tlen = 0; tapFn(tb, ctx.sampleRate); } }
          if (!sink) { buf = []; len = 0; return; }
          buf.push(e.data); len += e.data.length;
          if (len < ctx.sampleRate / 10) return;                     /* دفعات من ١٠٠ مللي ثانية */
          var all = new Float32Array(len), o = 0; buf.forEach(function (b) { all.set(b, o); o += b.length; }); buf = []; len = 0;
          sink(all, ctx.sampleRate);
        };
        var mute = ctx.createGain(); mute.gain.value = 0;
        src = ctx.createMediaStreamSource(s); src.connect(node); node.connect(mute).connect(ctx.destination);
      });
    });
    ready.catch(function () {});
    return {
      ready: ready,
      /* مستمع ثانٍ على الميكروفون نفسه (فحص التلاوة)، فلا يُفتح ميكروفون آخر */
      tap: function (fn) { tapFn = fn; tbuf = []; tlen = 0; },
      listen: function (fn) {
        buf = []; len = 0; sink = fn;
        if (!fn) return;
        if (ctx.state !== "running") ctx.resume().catch(function () {});
        var t0 = Date.now();
        if (node && !healthy()) reacquire();
        setTimeout(function () { if (!closed && sink === fn && lastChunk < t0) { ctx.resume().catch(function () {}); reacquire(); } }, 1200);   /* لم يصل صوت: أعد فتح الميكروفون */
        setTimeout(function () { if (!closed && sink === fn && lastChunk < t0) reacquire(); }, 3500);
      },
      close: function () { closed = true; sink = null; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); ctx.close().catch(function () {}); }
    };
  }
  /* ===== تنزيل المحرك بموافقة المستخدم =====
     ST.state: idle (غير منزَّل) | downloading | ready | error. الجاهزية تُحفظ في localStorage (mtl_inst) ويُتحقَّق منها من مخزن النموذج،
     لأن المتصفح قد يمسح المخزن عند ضيق المساحة. */
  var FLAG = "mtl_inst3", DECL = "mtl_decl", CACHE = "tilawa-models", ST = { state: "idle", pct: 0, err: "" }, dl = null;

  /* نص القرآن: يُجلب ويُفكّ مرة واحدة ويشاركه المصحف والاختبار، ويُجهَّز في وقت الفراغ حتى لا ينتظره المستخدم عند الضغط على الميكروفون */
  var QT = null;
  function qFetch(left) {
    var net = function () { return fetch("data/quran-text.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }); };
    var first = G.caches ? G.caches.match("data/quran-text.json").then(function (m) { return m ? m.json() : null; }).catch(function () { return null; }) : Promise.resolve(null);
    return first.then(function (j) { return j || net(); }).catch(function (e) {
      if (left <= 0) throw e;
      return new Promise(function (r) { setTimeout(r, 700); }).then(function () { return qFetch(left - 1); });
    });
  }
  G.MQText = { get: function () { return QT || (QT = qFetch(3).catch(function (e) { QT = null; throw e; })); }, warm: function () { try { G.MQText.get().catch(function () {}); } catch (e) {} } };
  (G.requestIdleCallback || function (f) { return setTimeout(f, 1800); })(function () { G.MQText.warm(); }, { timeout: 3000 });
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  /* جهاز ضعيف: ذاكرة ≤٣ جيجا أو ≤٤ أنوية (يمكن تغييره يدويًا من الإعدادات: mtl_weak = 1 أو 0). عليه نخفّف الحمل ولا نشغّل المحرك الثقيل */
  function weak() {
    if (G.MDev) return G.MDev.weak();   /* كاشف الجهاز (device.js): مواصفات + قياس سرعة + اختيار المستخدم */
    var o = ls("mtl_weak"); if (o === "1") return true; if (o === "0") return false;
    try { return (navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || false; } catch (e) { return false; }
  }
  /* هل ملفات تشغيل المحرك (ONNX) محفوظة للعمل بلا إنترنت؟ يحفظها sw.js تلقائيًا في مخزن دائم عند أول تشغيل للمحرك وأنت متصل */
  function offlineReady() {
    if (!G.caches || !installed()) return Promise.resolve(false);
    return G.caches.open("mruntime-v1").then(function (c) { return c.keys(); }).then(function (ks) {
      var u = ks.map(function (k) { return k.url; });
      return [/\/ort\.all\.min\.js$/, /ort-wasm[^\/]*\.mjs$/, /ort-wasm[^\/]*\.wasm$/].every(function (re) { return u.some(function (x) { return x.indexOf("cdn.jsdelivr.net") > 0 && re.test(x); }); });
    }).catch(function () { return false; });
  }
  function warmRuntime() {
    if (!installed() || inst || loading || !supported()) return;
    var Lt = lite(); if (Lt ? Lt.offline() : navigator.onLine === false) return;
    offlineReady().then(function (ok) {
      if (ok) return;
      load().then(function (x) { if (weak()) { try { if (x && x.dispose) x.dispose(); } catch (e) {} if (inst === x) inst = null; } setUI(); }, function () {});
    });
  }
  function installed() { return !!inst || ls(FLAG) === "1"; }
  /* العادي: متى كان مُنزَّلًا. الضعيف: عند انقطاع الإنترنت (أو إن اختار المستخدم «دائمًا») وإلا تعرّف المتصفح الأخف */
  function usable() { if (!supported() || !installed()) return false; if (!weak()) return true; var Lt = lite(); return !!(Lt && Lt.wanted()); }
  /* اختار «المتصفح» حديثًا (٧ أيام): لا نكرّر الرسالة عليه، ويبقى التنزيل متاحًا من الإعدادات */
  function declined() { var t = +ls(DECL) || 0; return t > 0 && Date.now() - t < 7 * 864e5; }
  /* هل يلزم سؤال المستخدم قبل أول استعمال؟ */
  /* داخل تطبيق الأندرويد نعرض تنزيل المحرك المحلي (الخفيف) حتى على الجهاز «الضعيف»، وإلا لن يعمل التسميع بلا إنترنت أبدًا.
     وكذلك إن تعطّل التعرّف الأصلي في التطبيق (G.MNatBad). نعرضه فقط ونحن متصلون ليمكن تنزيله. */
  function isApp() { try { return !!(G.Capacitor && G.Capacitor.isNativePlatform && G.Capacitor.isNativePlatform()); } catch (e) { return false; } }
  function offerWeak() { return (isApp() || !!G.MNatBad) && navigator.onLine !== false; }
  function needs() { return supported() && !installed() && !declined() && (!weak() || offerWeak()); }
  /* من لم ينزّل المحرك يسمّع بمحرك المتصفح مباشرة، مع تنبيه لا يوقفه. يعيد true إن صلح المتصفح */
  var tipEl = null, tipT = null;
  function tipHide() { clearTimeout(tipT); if (tipEl) { tipEl.remove(); tipEl = null; } }
  function tip() {
    if (!supported() || installed() || (weak() && !offerWeak())) return false;
    if (navigator.onLine === false || isApp() || G.MNatBad || !(G.SpeechRecognition || G.webkitSpeechRecognition)) return false;
    tipHide(); css();
    tipEl = document.createElement("div"); tipEl.id = "tlTip"; tipEl.setAttribute("role", "status");
    tipEl.style.cssText = "position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:2147483000;max-width:560px;margin:0 auto;direction:rtl;display:flex;gap:8px;align-items:center;background:#fff1c2;color:#4a3200;border:1px solid #c8870a;border-radius:12px;padding:8px 12px;font:600 13px/1.7 Cairo,Tahoma,sans-serif";
    var t = document.createElement("span"), go = document.createElement("button"), no = document.createElement("button");
    t.style.flex = "1";
    t.textContent = "تسمّع الآن بمحرك المتصفح. " + (ios() ? "نزّل محرك التسميع لتسمّع بلا إنترنت وتشغّل فحص التجويد." : "لأفضل أداء نزّل محرك التسميع (" + SIZE + ").");
    go.type = no.type = "button"; go.textContent = "تنزيل"; no.textContent = "✕"; no.setAttribute("aria-label", "إغلاق التنبيه");
    go.style.cssText = "border:0;border-radius:99px;background:#0f4c43;color:#fff;padding:6px 14px;font:inherit;cursor:pointer";
    no.style.cssText = "border:0;background:transparent;color:inherit;padding:6px;font:inherit;cursor:pointer";
    no.onclick = tipHide;
    go.onclick = function () {
      clearTimeout(tipT); tipHide();
      if (installed()) return;
      build(); cardRes = function () {};
      download().then(onDone, onDone); cardPaint();
    };
    tipEl.appendChild(t); tipEl.appendChild(go); tipEl.appendChild(no); document.body.appendChild(tipEl);
    tipT = setTimeout(tipHide, 12000);
    return true;
  }
  function emit() { try { document.dispatchEvent(new CustomEvent("mtilawa", { detail: { state: ST.state, pct: ST.pct, err: ST.err, installed: installed(), supported: supported() } })); } catch (e) {} }
  function mark(ok) {
    ls(FLAG, ok ? "1" : null); if (ok) ls(DECL, null);
    if (ST.state !== "downloading") { ST.state = ok ? "ready" : "idle"; ST.pct = ok ? 100 : 0; }
    emit();
  }
  /* المحرك القديم (v2): نحذف ملفاته من الجهاز، ومن كان منزِّلًا له تظهر له رسالة تنزيل الجديد */
  var UPG = "mtl_upg", OLD_RE = /spliced|v2/;
  function sweep(name, re) {
    return G.caches.has(name).then(function (has) {
      if (!has) return 0;
      return G.caches.open(name).then(function (c) {
        return c.keys().then(function (ks) {
          var old = ks.filter(function (k) { return re.test(k.url); });
          return Promise.all(old.map(function (k) { return c.delete(k); })).then(function () { return old.length; });
        });
      });
    });
  }
  function dropOld() {
    var had = ls("mtl_inst") === "1";
    if (!G.caches) return Promise.resolve();
    return Promise.all([sweep(CACHE, OLD_RE), sweep("mruntime-v1", /tilawa\.dev\/v[12]\//)]).then(function (n) {
      if (had || n[0]) { ls(UPG, "1"); ls("mtl_inst", null); ls(DECL, null); }
    }).catch(function () {});
  }
  function upgradeNotice() {
    if (ls(UPG) !== "1" || !supported()) return;
    if (installed()) { ls(UPG, null); return; }
    if (cardRes || card || ST.state === "downloading") return;
    build();
    card.querySelector("#tlAskT").textContent = "صدر محرك تسميع جديد";
    card.querySelector("#tlAskP").textContent = "حذفنا المحرك القديم من جهازك لأنه لم يعد يعمل. نزّل الجديد لتعود إلى التسميع الذكي (" + SIZE + ")، ويُفضَّل بشبكة واي فاي.";
    card.querySelector("#tlAskGo").textContent = "نزّل المحرك الجديد";
    var no = card.querySelector("#tlAskNo"); no.textContent = "لاحقًا"; no.dataset.k = "hide";
    cardRes = function () {};
  }
  /* يتأكد أن النموذج ما زال في مخزن المتصفح */
  function check() {
    if (inst) return Promise.resolve(true);
    if (!G.caches) return Promise.resolve(false);
    return G.caches.has(CACHE).then(function (has) { return has ? G.caches.open(CACHE).then(function (c) { return c.keys(); }).then(function (k) { return k.some(function (q) { return !OLD_RE.test(q.url); }); }) : false; })
      .catch(function () { return ls(FLAG) === "1"; })
      .then(function (ok) { if (!inst && ST.state !== "downloading") mark(ok); return ok; });
  }
  function download() {
    if (dl) return dl;
    if (!supported()) return Promise.reject(new Error("unsupported"));
    if (navigator.onLine === false) { ST.state = "error"; ST.err = "offline"; emit(); return Promise.reject(new Error("offline")); }
    ST.state = "downloading"; ST.pct = 0; ST.err = ""; emit();
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
    dl = load(function (pc) { ST.pct = pc; emit(); }).then(function () {
      dl = null; ST.state = "ready"; ST.pct = 100; ls(FLAG, "1"); ls(UPG, null);
      /* نحذف ملفات النموذج القديم لتفريغ المساحة */
      if (G.caches) G.caches.open(CACHE).then(function (c) { return c.keys().then(function (ks) { ks.forEach(function (k) { if (/v2|spliced/.test(k.url)) c.delete(k); }); }); }).catch(function () {}); ls(DECL, null); emit(); return true;
    }, function (e) {
      dl = null; ST.state = "error"; ST.err = String((e && e.message) || e || "error"); emit(); throw e;
    });
    return dl;
  }
  function remove() {
    try { if (inst && inst.dispose) inst.dispose(); } catch (e) {}
    inst = null; loading = null; dl = null;
    return (G.caches ? G.caches.delete(CACHE) : Promise.resolve()).catch(function () {}).then(function () { ST.state = "idle"; ST.pct = 0; ST.err = ""; ls(FLAG, null); emit(); });
  }
  /* حساسية التدقيق (١ متساهل، ٢ متوازن وهو الافتراضي، ٣ صارم). تؤثّر في ثلاثة أمور معًا فيظهر الفرق فعلًا:
       ١) مدة انتظار تأكيد الخطأ بعد سماعه (تتيح للقارئ تصحيح نفسه)،
       ٢) حدّ ثقة المحرك الأدنى لاعتبار الكلمة خطأً،
       ٣) مرشّح لأنواع الأخطاء (accept): الصارم يعلّم الحرف الواحد ما لم تضعف الثقة جدًا؛ المتوازن يتجاوز عن انزلاق حرف واحد حين لا تكون ثقة المحرك عالية؛
          المتساهل يتجاوز عن الفروق الصوتية الطفيفة داخل الكلمة وعن الكلمة الزائدة منخفضة الثقة، لكنه يعلّم تبديل الكلمة أو نسيانها أو القفز دائمًا. */
  var LVMS = { 1: 800, 2: 450, 3: 250 };
  var LVCONF = { 1: .8, 2: .65, 3: .55 };
  function level() { var v = +ls("mtl_lv"); return v >= 1 && v <= 3 ? v : 2; }
  /* في قراءة الورد (lenient): لا يُعلَّم خطأ إلا بثقة أعلى وبعد مهلة أطول تتيح للقارئ تصحيح نفسه، فتقلّ الأخطاء الكاذبة */
  function policy(len) {
    var lv = level();
    return len ? { confirm: { after: "delay", ms: Math.max(1500, LVMS[lv]) }, minConfidence: Math.max(.78, LVCONF[lv]) } : { confirm: { after: "delay", ms: LVMS[lv] }, minConfidence: LVCONF[lv] };
  }
  /* مسافة التحرير بين نصّين (للمقارنة بين المتوقَّع والمسموع) */
  function lev(a, b) {
    var m = a.length, n = b.length, p = [], i, j, c, t;
    for (j = 0; j <= n; j++) p[j] = j;
    for (i = 1; i <= m; i++) { t = p[0]; p[0] = i; for (j = 1; j <= n; j++) { c = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, t + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1)); t = c; } }
    return p[n];
  }
  function flat(x) { return Array.isArray(x) ? x.map(function (y) { return y && y.p != null ? y.p : y; }).join("") : String(x == null ? "" : x); }
  /* هل يُعدّ حدث الخطأ (ev) خطأً بحسب مستوى التدقيق؟ lv اختياري للاختبار */
  function accept(ev, lv) {
    lv = lv || level();
    var cls = ev && ev.errorClass, conf = ev && typeof ev.confidence === "number" ? ev.confidence : 1;
    if (cls === "skipped_passage" || cls === "omitted_word") return true;   /* نسيان كلمة أو قفز: خطأ في كل المستويات */
    var ex = flat(ev && ev.expected), ob = flat(ev && ev.observed), d = ex && ob ? lev(ex, ob) : 99, r = ex && ob ? d / Math.max(ex.length, ob.length) : 1;
    if (cls === "added_word") return conf >= (lv >= 3 ? .6 : lv === 2 ? .75 : .9);
    if (d === 0) return false;                                             /* المسموع يطابق المتوقَّع: ليس خطأً في أي مستوى */
    if (cls === "wrong_word") {
      if (lv >= 3) return !(d <= 1 && conf < .65);                         /* صارم: يعلّم الحرف الواحد إلا إن ضعفت الثقة جدًا */
      if (lv === 2) return !(d <= 1 && conf < .85);                        /* متوازن: يتجاوز عن انزلاق حرف واحد غير مؤكَّد */
      return !((d <= 1 || r <= .25) && conf < .95);                        /* متساهل: يتجاوز عن فرق طفيف داخل الكلمة، لا عن كلمة مبدَّلة */
    }
    return lv >= 3 || conf >= (lv === 2 ? .7 : .85);
  }
  function AR(n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); }
  /* معلومات تشخيص قصيرة تُلحَق برسالة الخطأ: إصدار WebView، دعم SIMD، الخيوط الخلفية */
  function diag() {
    var ua = navigator.userAgent || "", cv = (ua.match(/Chrome\/(\d+)/) || [])[1] || "?", sm = 0;
    try { sm = G.WebAssembly && G.WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])) ? 1 : 0; } catch (x) {}
    return "wv" + cv + " simd" + sm + " worker" + (G.Worker ? 1 : 0) + " app" + (isApp() ? 1 : 0);
  }
  function errText(e) {
    if (e === "offline" || navigator.onLine === false) return "لا يوجد اتصال بالإنترنت. اتصل ثم أعد المحاولة.";
    return "تعذّر تنزيل المحرك. تأكد من اتصالك وأعد المحاولة." + (e ? " [" + String(e).slice(0, 400) + "] {" + diag() + "}" : "");   /* السبب الحقيقي بين قوسين ليسهل تشخيصه */
  }
  var SIZE = "نحو ٣٥ ميجابايت";

  /* ----- الرسالة التي تُعرض عند أول استعمال ----- */
  var card = null, cardRes = null;
  function css() {
    if (document.getElementById("tlCss")) return;
    var st = document.createElement("style"); st.id = "tlCss";
    st.textContent = "#tlAsk{position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);z-index:200;background:var(--card,#fff);color:var(--ink,#111);border:1px solid var(--acc,#2a7);border-radius:14px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.3);max-width:720px;margin:0 auto;direction:rtl;text-align:right}" +
      "#tlAsk b{display:block;margin-bottom:2px}#tlAsk p{margin:0 0 10px;color:var(--mut,#666);font-size:14px;line-height:1.7}#tlAsk .bar{margin:0 0 10px}#tlAsk .bar[hidden]{display:none}" +
      "#tlAsk .row{display:flex;gap:8px;flex-wrap:wrap}#tlAsk .row button{flex:1;min-width:120px}#tlAsk .row button[hidden]{display:none}";
    document.head.appendChild(st);
  }
  function cardHide() { if (card) { card.remove(); card = null; } }
  function cardPaint() {
    if (!card) return;
    var d = ST.state === "downloading", ok = ST.state === "ready", er = ST.state === "error", t = card.querySelector("#tlAskT"), p = card.querySelector("#tlAskP"),
      bw = card.querySelector("#tlAskBarW"), bar = card.querySelector("#tlAskBar"), go = card.querySelector("#tlAskGo"), no = card.querySelector("#tlAskNo");
    bw.hidden = !d; bar.style.width = ST.pct + "%";
    if (d) { t.textContent = "جارٍ تنزيل المحرك… " + AR(ST.pct) + "٪"; p.textContent = "لا تُغلق التطبيق حتى يكتمل التنزيل. يمكنك إخفاء هذه الرسالة وسيتابع التنزيل، وتجد حالته في «الإعدادات»."; go.hidden = true; no.textContent = "إخفاء"; no.dataset.k = "hide"; }
    else if (ok) { t.textContent = "تم تنزيل المحرك ✓"; p.textContent = "المحرك جاهز على جهازك. اضغط زر الميكروفون (أو «ابدأ») مرة أخرى لتبدأ التسميع."; go.hidden = true; no.textContent = "حسنًا"; no.dataset.k = "ok"; }
    else if (er) { t.textContent = "تعذّر تنزيل المحرك"; p.textContent = errText(ST.err); go.hidden = false; go.disabled = false; go.textContent = "أعد المحاولة"; no.textContent = "أكمل بتعرّف المتصفح"; no.dataset.k = "browser"; }
  }
  function settle(v) { var r = cardRes; cardRes = null; cardHide(); if (r) r(v); }
  function build() {
    css(); cardHide();
    card = document.createElement("div"); card.id = "tlAsk"; card.setAttribute("role", "dialog"); card.setAttribute("aria-live", "polite"); card.setAttribute("aria-labelledby", "tlAskT");
    card.innerHTML = '<b id="tlAskT">تنزيل محرك التسميع الذكي</b>' +
      '<p id="tlAskP">يكشف هذا المحرك أخطاء تلاوتك كلمةً كلمة ويعمل على جهازك. يلزم تنزيله مرة واحدة (' + SIZE + ')، ويُفضَّل استخدام شبكة واي فاي. ويمكنك تنزيله لاحقًا من «الإعدادات».</p>' +
      '<div class="bar" id="tlAskBarW" hidden><i id="tlAskBar" style="width:0%"></i></div>' +
      '<div class="row"><button type="button" class="p" id="tlAskGo">نعم، نزّل المحرك</button><button type="button" id="tlAskNo" data-k="browser">أكمل بتعرّف المتصفح</button></div>';
    document.body.appendChild(card);
    card.querySelector("#tlAskGo").onclick = function () {
      this.disabled = true; this.textContent = "جارٍ التنزيل…";
      download().then(onDone, onDone); cardPaint();
    };
    card.querySelector("#tlAskNo").onclick = function () {
      var k = this.dataset.k;
      if (k === "browser") { ls(DECL, String(Date.now())); settle("browser"); }
      else if (k === "hide") settle("hidden");
      else settle("downloaded");
    };
  }
  /* انتهى التنزيل (نجاحًا أو فشلًا): إن كان المستخدم قد أخفى الرسالة نُظهرها من جديد ليعلم بالنتيجة */
  function onDone() {
    if (ST.state !== "ready" && ST.state !== "error") return;
    if (!card) build();
    cardPaint();
    if (ST.state === "ready") setTimeout(function () { if (card && ST.state === "ready") settle("downloaded"); }, 6000);
  }
  /* يعرض الرسالة ويعيد وعدًا: "downloaded" بعد اكتمال التنزيل، أو "browser" إن اختار المتابعة بتعرّف المتصفح، أو "hidden" إن أخفاها */
  function ask() {
    if (!supported()) return Promise.resolve("browser");
    if (installed()) return Promise.resolve("ready");
    if (cardRes) return new Promise(function (res) { var prev = cardRes; cardRes = function (v) { prev(v); res(v); }; });
    build();
    if (ST.state === "downloading") { card.querySelector("#tlAskGo").hidden = true; download().then(onDone, onDone); cardPaint(); }
    return new Promise(function (res) { cardRes = res; });
  }
  /* نقطة الدخول للمزايا: يعيد "ready" إن كان المحرك مُنزَّلًا، وإلا يسأل المستخدم (إلا إن اختار المتصفح حديثًا فيعيد "browser") */
  function ensure() {
    if (!supported()) return Promise.resolve("browser");
    if (installed()) return Promise.resolve("ready");
    if (declined() || (weak() && !offerWeak())) return Promise.resolve("browser");
    return ask();
  }
  function prefetch() { if (inst || loading || !usable()) return; var go = function () { if (!inst && !loading) load().catch(function () {}); }; setTimeout(go, 250); }   /* تسخين المحرك المُنزَّل عند دخول شاشة تسميع فيبدأ الإصغاء فور الضغط */   /* يُستدعى عند الحاجة فقط، ولا يُنزِّل شيئًا لم يوافق عليه المستخدم */

  /* ----- قسم «الإعدادات» ----- */
  function setUI() {
    var sec = document.getElementById("tlSec"); if (!sec) return;
    var $ = function (i) { return document.getElementById(i); }, sup = supported(), ins = installed(), d = ST.state === "downloading", er = ST.state === "error",
      stE = $("tlSt"), bar = $("tlBar"), bw = $("tlBarW"), btn = $("tlBtn"), del = $("tlDel"), msg = $("tlMsg");
    sec.hidden = false;
    if (!sup) { stE.textContent = "غير مدعوم على هذا الجهاز"; bw.hidden = true; btn.hidden = true; del.hidden = true; msg.textContent = "يستخدم التسميع تعرّف المتصفح الصوتي بدلًا منه."; msg.hidden = false; return; }
    stE.textContent = d ? "جارٍ التنزيل… " + AR(ST.pct) + "٪" : (ins ? "مُنزَّل وجاهز ✓" : "غير مُنزَّل");
    bw.hidden = !d; bar.style.width = ST.pct + "%";
    btn.hidden = ins && !d; btn.disabled = d; btn.textContent = d ? "جارٍ التنزيل…" : (er ? "أعد المحاولة" : "تنزيل المحرك");
    del.hidden = !ins || d;
    msg.hidden = !er; if (er) msg.textContent = errText(ST.err);
    var dw = $("devWhy"); if (dw && G.MDev) dw.textContent = G.MDev.text();
    var of = $("tlOff"); if (of) { if (!ins || d) of.hidden = true; else offlineReady().then(function (ok) { of.hidden = false; of.textContent = ok ? "جاهز للتسميع بلا إنترنت ✓" : "سيُجهَّز للعمل بلا إنترنت تلقائيًا عند اتصالك بالإنترنت."; }); }
    var wl = $("tlWl"); if (wl) { var wv = ls("mtl_wl") === "1" ? "1" : "o"; [].forEach.call(wl.children, function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === wv)); }); wl.parentNode.hidden = !(G.MDev && G.MDev.weak()); }
  }
  function wireUI() {
    var $ = function (i) { return document.getElementById(i); }; if (!$("tlSec")) return;
    $("tlBtn").onclick = function () { download().catch(function () {}); };
    var wk = $("tlWk");
    if (wk) {
      var paintWk = function () { var o = ls("mtl_weak") || "a"; [].forEach.call(wk.children, function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === o)); }); };
      wk.onclick = function (e) { var b = e.target.closest && e.target.closest("button"); if (!b) return; ls("mtl_weak", b.dataset.v === "a" ? null : b.dataset.v); if (G.MDev) G.MDev.refresh(); paintWk(); setUI(); };
      paintWk();
    }
    var wl = $("tlWl");
    if (wl) wl.onclick = function (e) { var b = e.target.closest && e.target.closest("button"); if (!b) return; ls("mtl_wl", b.dataset.v === "1" ? "1" : null); setUI(); };
    if (G.MDev) G.MDev.on(setUI);
    var lv = $("tlLv");
    if (lv) {
      var paintLv = function () { [].forEach.call(lv.children, function (b) { b.setAttribute("aria-pressed", String(+b.dataset.v === level())); }); };
      lv.onclick = function (e) { var b = e.target.closest && e.target.closest("button"); if (!b) return; ls("mtl_lv", b.dataset.v); paintLv(); };
      paintLv();
    }
    $("tlDel").onclick = function () {
      if (!confirm("حذف المحرك من جهازك؟ يمكنك تنزيله مرة أخرى متى شئت.")) return;
      remove().then(setUI);
    };
    document.addEventListener("mtilawa", setUI);
    ["setBtn", "setBtn2"].forEach(function (id) { var b = $(id); if (b) b.addEventListener("click", function () { check().then(setUI); }); });
    setUI();
  }
  /* لا تنزيل ولا تجهيز عند الفتح: فحص خفيف فقط لمخزن النموذج (هل ما زال موجودًا؟) */
  function auto() {
    setTimeout(function () { dropOld().then(check).then(wireUI, wireUI).then(upgradeNotice); }, 1500);
    /* المحرك المحلي المُنزَّل يُجهَّز في وقت الفراغ بعد الفتح، فلا ينتظر المستخدم عند أول ضغطة (الإصغاء كان يتأخر بلا إنترنت) */
    setTimeout(function () { try { if (usable()) prefetch(); } catch (e) {} }, 8000);
    setTimeout(warmRuntime, 4000);
  }
  if (document.readyState === "complete") auto(); else G.addEventListener("load", auto);

  /* ===== متتبّع الصفحة: يربط جلسات Tilawa بكلمات صفحة معروضة =====
     items: [{s: سورة، a: آية، o: ترتيب الكلمة من أول الآية (من صفر)}] بترتيب الصفحة.
     cb.pos(ix, first): الكلمة ix نطقها القارئ (موضع مؤكَّد). cb.err(ix): خطأ مؤكَّد في الكلمة ix.
     الصفحة التي تضم سورتين تُفتح لها جلسة لكل سورة حتى يتحدد موضع القارئ، ثم تبقى جلسة سورته وحدها. */
  function track(items, cb) {
    var LEN = !!(cb && cb.lenient);
    var segs = [], sess = [], alive = false, tk = 0, mic = null, til = null, flushing = false, fr = null, fk = "", fn = 0, far = null;
    items.forEach(function (it, ix) {
      var sg = segs[segs.length - 1], g;
      if (!sg || sg.s !== it.s) { sg = { s: it.s, lo: ix, hi: ix, from: it.a, to: it.a, by: {}, n: segs.length }; segs.push(sg); }
      sg.hi = ix; if (it.a < sg.from) sg.from = it.a; if (it.a > sg.to) sg.to = it.a;
      g = sg.by[it.a] || (sg.by[it.a] = { ix: [], o0: it.o || 0 }); g.ix.push(ix);
    });
    function idxOf(sg, ref) {
      var g = ref && ref.surah === sg.s && sg.by[ref.ayah], p;
      if (!g) return -1;
      p = ref.word - 1 - g.o0;
      return g.ix[Math.max(0, Math.min(g.ix.length - 1, p))];
    }
    function kill(o) { o.dead = true; try { o.ses.dispose(); } catch (e) {} }
    function open(sg) {
      var o = { sg: sg, dead: false, ses: null };
      o.pron = !!(cb.note && G.MCheck && G.MCheck.on());
      try { o.ses = til.startMemorization({ surah: sg.s, fromAyah: sg.from, toAyah: sg.to }, o.pron ? Object.assign({}, policy(LEN), { pronunciation: true }) : policy(LEN)); } catch (e) { return null; }
      o.ses.subscribe(function (ev) { onEv(o, ev); });
      sess.push(o); return o;
    }
    function onEv(o, ev) {
      var ix, nx;
      if (o.dead || !alive) return;
      if (ev.type === "position" && ev.state === "lost") { freeOn(); return; }   /* القارئ ترك هذه الصفحة: نبحث عن موضعه */
      if (ev.type === "position" && ev.state === "locked" && ev.observed && ev.observed[0]) {
        ix = idxOf(o.sg, ev.observed[0].word); if (ix < 0) return;
        if (sess.length > 1 && !flushing) sess.slice().forEach(function (x) { if (x !== o) kill(x); });   /* عرفنا سورة القارئ */
        sess = sess.filter(function (x) { return !x.dead; });
        freeOff();   /* عاد القارئ إلى صفحته: نوقف البحث عن موضع آخر */
        cb.pos(ix, o.sg);
        nx = segs[o.sg.n + 1];
        if (nx && ix >= o.sg.hi && !flushing && !sess.some(function (x) { return x.sg === nx; })) open(nx);   /* وصل لآخر السورة: نجهّز التالية */
      } else if (ev.type === "checker" && (ev.state === "confirmed" || ev.state === "resolved")) {
        ix = idxOf(o.sg, ev.location); if (ix < 0) return;
        /* ملاحظات النطق والتجويد منفصلة عن أخطاء الحفظ */
        if (!/^(wrong_word|omitted_word|added_word|skipped_passage)$/.test(ev.errorClass)) { if (cb.note) cb.note(ix, ev.errorClass, ev.state === "resolved"); return; }
        if (ev.state === "confirmed") { if (accept(ev)) cb.err(ix); } else if (cb.fix) cb.fix(ix);   /* resolved: أعاد القارئ الكلمة فصحّحها */
      }
    }
    /* القارئ يقرأ من موضع آخر في المصحف: جلسة تلاوة حرة تكشف السورة والآية فننتقل إليها */
    function freeOn() {
      if (weak() || fr || flushing || !alive || !til || !cb.jump) return;
      try { fr = til.startFreeRecitation({}); fr.subscribe(onFree); fk = ""; fn = 0; far = null; } catch (e) { fr = null; }
    }
    function freeOff() { if (fr) { var x = fr; fr = null; try { x.dispose(); } catch (e) {} } }
    function onPage(w) { return segs.some(function (g) { return g.s === w.surah && w.ayah >= g.from && w.ayah <= g.to; }); }
    function onFree(ev) {
      var w, k, j;
      if (!alive || flushing || !fr || ev.type !== "position" || ev.state !== "locked" || !ev.observed || !ev.observed[0]) return;
      w = ev.observed[0].word; if (!w || !w.surah) return;
      if (onPage(w)) { freeOff(); return; }
      if (!cb.jump) return;
      if (segs.some(function (g) { return g.s === w.surah && w.ayah >= g.from - 7 && w.ayah <= g.to + 7; })) {   /* قريب من الصفحة في السورة نفسها */
        k = w.surah + ":" + w.ayah; if (fk === k) fn++; else { fk = k; fn = 1; }
        if (fn < 2) return;
      } else {
        /* المتشابهات: آية واحدة تشبه موضعًا بعيدًا لا تكفي. ننتقل فقط إن تابع القارئ هناك إلى الآية التالية */
        if (!far || far.s !== w.surah || w.ayah < far.last || w.ayah > far.last + 2) far = { s: w.surah, first: w.ayah, last: w.ayah, seen: {}, n: 0 };
        far.last = w.ayah; k = w.ayah + ":" + w.word; if (!far.seen[k]) { far.seen[k] = 1; far.n++; }
        if (!(far.last >= far.first + 2 || (far.last > far.first && far.n >= 4))) return;
      }
      j = cb.jump; freeOff(); j(w.surah, w.ayah, w.word);
    }
    var pend = null;   /* صوت يُخزَّن مؤقتًا ريثما يجهز المحرك، فلا تضيع كلمة من القارئ */
    function feed(pcm, rate) {
      if (pend) { if (pend.length < 400) pend.push([pcm, rate]); return; }
      sess.forEach(function (o) { if (!o.dead) o.ses.pushAudio(pcm, rate).catch(function () {}); });
      if (fr) fr.pushAudio(pcm, rate).catch(function () {});
    }
    function flush() { var q = pend; pend = null; if (q) q.forEach(function (c) { feed(c[0], c[1]); }); }
    var tr = {
      segs: segs,
      /* at: فهرس الكلمة التي يُتوقع البدء منها (صفحة تالية)، أو -1 إن كان الموضع مجهولًا فتُفتح جلسة لكل سورة في الصفحة */
      begin: function (m, at) {
        var my = ++tk, first = segs.filter(function (g) { return at >= g.lo && at <= g.hi; })[0];
        mic = m; alive = true; flushing = false; pend = [];
        mic.listen(feed);   /* الإصغاء يبدأ الآن؛ ما يُقرأ قبل جاهزية المحرك يُحفظ ثم يُمرَّر كله */
        return load().then(function (t) {
          if (!alive || my !== tk) return;
          til = t; sess = [];
          (at >= 0 && first ? [first] : segs).forEach(open);
          if (!sess.length) throw new Error("no passage");
          if (at < 0 && !ios()) freeOn();   /* آيفون: البحث في المصحف كله من أول لحظة يُثقل الخيط الرئيسي */
          if (cb.checking) cb.checking(sess.every(function (o) { return o.pron; }));
          flush();
        });
      },
      /* ننهي الجلسات ليحسم المحرك الأخطاء المعلّقة، ثم يكتمل الوعد */
      finish: function () {
        var my = tk; flushing = true; freeOff(); if (mic) mic.listen(null);
        return new Promise(function (res) {
          var d = false, t = setTimeout(go, 1000);
          function go() { if (d) return; d = true; clearTimeout(t); res(); }
          Promise.all(sess.map(function (o) { return o.dead ? 0 : o.ses.end().catch(function () {}); })).then(go, go);
        }).then(function () { if (my === tk) tr.drop(); });
      },
      drop: function () { freeOff(); alive = false; tk++; pend = null; if (mic) mic.listen(null); sess.forEach(kill); sess = []; }
    };
    return tr;
  }
  G.MTilawa = { tip: tip, offlineReady: offlineReady, runtimeFiles: runtimeFiles, weak: weak, policy: policy, level: level, accept: accept, supported: supported, installed: installed, usable: usable, needs: needs, declined: declined, ask: ask, ensure: ensure, download: download, remove: remove, check: check, state: function () { return { state: ST.state, pct: ST.pct, err: ST.err }; }, load: load, openMic: openMic, prefetch: prefetch, track: track, ready: function () { return !!inst; }, offlineReady: offlineReady, lite: lite };
})(typeof window !== "undefined" ? window : globalThis);
