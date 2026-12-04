/* محرك Tilawa: يتابع التلاوة كلمةً كلمة ويكشف الأخطاء على الجهاز نفسه.
   المكتبة @tilawa/core (MIT) في tilawa-engine.js، والنموذج v2 (CC BY 4.0) يُنزَّل من tilawa.dev أول مرة ويُحفظ في مخزن "tilawa-models". */
(function (G) {
  "use strict";
  var ORT = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.30.0/dist/ort.all.min.js", ENGINE = "tilawa-engine.js?v=2";
  var inst = null, loading = null;
  function supported() { return !!(G.WebAssembly && G.caches && (G.AudioContext || G.webkitAudioContext) && navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }
  function script(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = function () { s.remove(); rej(new Error("تعذّر تحميل " + src)); };
      document.head.appendChild(s);
    });
  }
  /* onP(نسبة من ٠ إلى ١٠٠) أثناء تنزيل النموذج */
  function make(onP, proxy) {
    try { G.ort.env.wasm.proxy = !!proxy; } catch (e) {}
    return G.TilawaWeb.createTilawa({ onProgress: function (p) { if (onP && p.stage === "model") onP(Math.round(p.fraction * 100)); } });
  }
  /* الحساب في خيط خلفي (worker) فلا تعلق الواجهة؛ وإن تعذّر ذلك رجعنا للوضع العادي تلقائيًا */
  function create(onP) {
    return new Promise(function (res, rej) {
      var settled = false, tk = null;
      function fallback() { if (settled) return; settled = true; clearTimeout(tk); make(onP, false).then(res, rej); }
      function touch() { clearTimeout(tk); tk = setTimeout(fallback, 45000); }   /* لا يبدأ الرجوع للوضع العادي ما دام التنزيل يتقدّم */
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
      .then(function (x) { inst = x; loading = null; return x; }, function (e) { loading = null; throw e; });
    return loading;
  }
  /* يُستدعى داخل نقرة المستخدم (يشترطه آيفون). يبقى الميكروفون مفتوحًا طوال الاختبار، ولا يُمرَّر الصوت إلا حين يُضبط sink */
  function openMic() {
    var C = G.AudioContext || G.webkitAudioContext, ctx = new C(), sink = null, closed = false, node = null, buf = [], len = 0, stream = null;
    ctx.resume().catch(function () {});
    var ready = navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (s) {
      stream = s;
      if (closed) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
      var url = URL.createObjectURL(new Blob(['registerProcessor("m-tap",class extends AudioWorkletProcessor{process(i){var c=i[0]&&i[0][0];if(c)this.port.postMessage(c.slice(0));return true}})'], { type: "text/javascript" }));
      return ctx.audioWorklet.addModule(url).then(function () {
        URL.revokeObjectURL(url);
        node = new AudioWorkletNode(ctx, "m-tap");
        node.port.onmessage = function (e) {
          if (!sink) { buf = []; len = 0; return; }
          buf.push(e.data); len += e.data.length;
          if (len < ctx.sampleRate / 10) return;                     /* دفعات من ١٠٠ مللي ثانية */
          var all = new Float32Array(len), o = 0; buf.forEach(function (b) { all.set(b, o); o += b.length; }); buf = []; len = 0;
          sink(all, ctx.sampleRate);
        };
        var mute = ctx.createGain(); mute.gain.value = 0;
        ctx.createMediaStreamSource(s).connect(node); node.connect(mute).connect(ctx.destination);
      });
    });
    ready.catch(function () {});
    return {
      ready: ready,
      listen: function (fn) { buf = []; len = 0; sink = fn; if (fn && ctx.state !== "running") ctx.resume().catch(function () {}); },
      close: function () { closed = true; sink = null; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); ctx.close().catch(function () {}); }
    };
  }
  /* تنزيل المحرك وتجهيزه تلقائيًا في الخلفية فور فتح التطبيق، دون أي ظهور للمستخدم. */
  function prefetch() {
    if (inst || loading || !supported() || navigator.onLine === false) return;
    load().catch(function () {});
  }
  function auto() { setTimeout(prefetch, 800); }
  if (document.readyState === "complete") auto(); else G.addEventListener("load", auto);
  G.addEventListener("online", function () { setTimeout(prefetch, 500); });

  /* ===== متتبّع الصفحة: يربط جلسات Tilawa بكلمات صفحة معروضة =====
     items: [{s: سورة، a: آية، o: ترتيب الكلمة من أول الآية (من صفر)}] بترتيب الصفحة.
     cb.pos(ix, first): الكلمة ix نطقها القارئ (موضع مؤكَّد). cb.err(ix): خطأ مؤكَّد في الكلمة ix.
     الصفحة التي تضم سورتين تُفتح لها جلسة لكل سورة حتى يتحدد موضع القارئ، ثم تبقى جلسة سورته وحدها. */
  function track(items, cb) {
    var segs = [], sess = [], alive = false, tk = 0, mic = null, til = null, flushing = false;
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
      try { o.ses = til.startMemorization({ surah: sg.s, fromAyah: sg.from, toAyah: sg.to }, { confirm: { after: "delay", ms: 1800 } }); } catch (e) { return null; }
      o.ses.subscribe(function (ev) { onEv(o, ev); });
      sess.push(o); return o;
    }
    function onEv(o, ev) {
      var ix, nx;
      if (o.dead || !alive) return;
      if (ev.type === "position" && ev.state === "locked" && ev.observed && ev.observed[0]) {
        ix = idxOf(o.sg, ev.observed[0].word); if (ix < 0) return;
        if (sess.length > 1 && !flushing) sess.slice().forEach(function (x) { if (x !== o) kill(x); });   /* عرفنا سورة القارئ */
        sess = sess.filter(function (x) { return !x.dead; });
        cb.pos(ix, o.sg);
        nx = segs[o.sg.n + 1];
        if (nx && ix >= o.sg.hi && !flushing && !sess.some(function (x) { return x.sg === nx; })) open(nx);   /* وصل لآخر السورة: نجهّز التالية */
      } else if (ev.type === "checker" && (ev.state === "confirmed" || ev.state === "resolved")) {
        ix = idxOf(o.sg, ev.location); if (ix < 0) return;
        if (ev.state === "confirmed") cb.err(ix); else if (cb.fix) cb.fix(ix);   /* resolved: أعاد القارئ الكلمة فصحّحها */
      }
    }
    function feed(pcm, rate) { sess.forEach(function (o) { if (!o.dead) o.ses.pushAudio(pcm, rate).catch(function () {}); }); }
    var tr = {
      segs: segs,
      /* at: فهرس الكلمة التي يُتوقع البدء منها (صفحة تالية)، أو -1 إن كان الموضع مجهولًا فتُفتح جلسة لكل سورة في الصفحة */
      begin: function (m, at) {
        var my = ++tk, first = segs.filter(function (g) { return at >= g.lo && at <= g.hi; })[0];
        mic = m; alive = true; flushing = false;
        return load().then(function (t) {
          if (!alive || my !== tk) return;
          til = t; sess = [];
          (at >= 0 && first ? [first] : segs).forEach(open);
          if (!sess.length) throw new Error("no passage");
          mic.listen(feed);
        });
      },
      /* ننهي الجلسات ليحسم المحرك الأخطاء المعلّقة، ثم يكتمل الوعد */
      finish: function () {
        var my = tk; flushing = true; if (mic) mic.listen(null);
        return new Promise(function (res) {
          var d = false, t = setTimeout(go, 4000);
          function go() { if (d) return; d = true; clearTimeout(t); res(); }
          Promise.all(sess.map(function (o) { return o.dead ? 0 : o.ses.end().catch(function () {}); })).then(go, go);
        }).then(function () { if (my === tk) tr.drop(); });
      },
      drop: function () { alive = false; tk++; if (mic) mic.listen(null); sess.forEach(kill); sess = []; }
    };
    return tr;
  }
  G.MTilawa = { supported: supported, load: load, openMic: openMic, prefetch: prefetch, track: track, ready: function () { return !!inst; } };
})(typeof window !== "undefined" ? window : globalThis);
