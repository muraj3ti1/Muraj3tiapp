/* محرك التسميع للأجهزة الضعيفة. يعمل مع tilawa.js ويُفعَّل وحده عندما يكون «وضع الجهاز الضعيف» مفعّلًا (تلقائيًا أو يدويًا).
   الفروق عن المحرك العادي:
   ١) النموذج الخفيف (lite ≈ ٢٥ ميجا) دائمًا، وخيط حساب واحد، مع الرجوع للحساب العادي إن تعذّر الخيط الخلفي (لا نرفض أبدًا).
   ٢) التقاط الصوت بدقة ١٦ كيلوهرتز داخل خيط الصوت نفسه (تصغير العيّنات هناك)، فلا يُرهَق الخيط الرئيسي بإعادة العيّنات،
      وتُرسَل دفعات أكبر (٢٠٠ مللي ثانية) فتقلّ الرسائل.
   ٣) العمل بلا إنترنت: فحص اتصال حقيقي (لا يُوثَق بـ navigator.onLine داخل أندرويد)، فإن انقطع الإنترنت وكان المحرك مُنزَّلًا
      استُعمل المحرك المحلي تلقائيًا. وإن وُجد الإنترنت استُعمل تعرّف المتصفح الأخف، إلا إن اختار المستخدم «دائمًا».
   الملفات التي يحتاجها (النموذج + مكتبة التشغيل) تُحفظ على الجهاز ويقدّمها sw.js من المخزن عند انقطاع الإنترنت. */
(function (G) {
  "use strict";
  var L = G.MTilawaLite = {};
  function ls(k) { try { return G.localStorage.getItem(k); } catch (e) { return null; } }

  /* ----- الاتصال ----- */
  var off = false, last = 0, busy = false;
  function probe() {
    if (busy) return Promise.resolve(!off);
    busy = true; last = Date.now();
    return new Promise(function (res) {
      var done = false, t = setTimeout(function () { fin(false); }, 2500);
      function fin(ok) { if (done) return; done = true; clearTimeout(t); busy = false; off = !ok; res(ok); }
      try { fetch("apk-version.json?probe=" + Date.now(), { cache: "no-store" }).then(function (r) { fin(r.ok); }, function () { fin(false); }); } catch (e) { fin(false); }
    });
  }
  L.check = probe;
  L.offline = function () {
    if (Date.now() - last > 12000) probe();   /* يُحدَّث في الخلفية؛ الجواب الحالي من آخر فحص */
    return off || (G.navigator && G.navigator.onLine === false);
  };
  try {
    G.addEventListener("online", function () { setTimeout(probe, 300); });
    G.addEventListener("offline", function () { off = true; last = Date.now(); });
    document.addEventListener("visibilitychange", function () { if (!document.hidden) probe(); });
    setTimeout(probe, 1200);
  } catch (e) {}

  /* ----- متى يُستعمل المحرك المحلي على الجهاز الضعيف؟ ----- */
  L.always = function () { return ls("mtl_wl") === "1"; };
  L.supported = function () { return !!(G.WebAssembly && G.AudioWorkletNode && G.caches); };
  /* G.MNatBad: تعطّل التعرّف الأصلي للأندرويد في هذه الجلسة، فنستعمل المحرك المحلي إن كان مُنزَّلًا */
  /* داخل تطبيق الأندرويد: المحرك المحلي (متى كان مُنزَّلًا) هو الأساس، فلا يعتمد التسميع على خدمة Google الصوتية ولا على الإنترنت */
  function isApp() { try { return !!(G.Capacitor && G.Capacitor.isNativePlatform && G.Capacitor.isNativePlatform()); } catch (e) { return false; } }
  L.wanted = function () { return L.supported() && (L.always() || L.offline() || !!G.MNatBad || isApp()); };

  /* ----- إنشاء المحرك: النموذج الخفيف وخيط واحد ----- */
  /* آيفون وآيباد: الخيط الخلفي (من رابط blob) لا يمرّ بـ sw.js، فلا تُحفظ ملفات تشغيل المحرك ولا تُقرأ بلا إنترنت.
     لذلك يعمل المحرك عليهما في الخيط الرئيسي */
  function ios() { var n = G.navigator || {}; return /iP(hone|ad|od)/.test(n.userAgent || "") || (/Macintosh/.test(n.userAgent || "") && n.maxTouchPoints > 1); }
  function make(onP, proxy) {
    try { G.ort.env.wasm.proxy = !!proxy && !ios(); G.ort.env.wasm.numThreads = 1; } catch (e) {}
    return (G.MTilawa && G.MTilawa.runtimeFiles ? G.MTilawa.runtimeFiles() : Promise.resolve(null)).then(function (paths) {
      var o = { assetBase: new URL("engine-v3/", location.href).href, tier: "lite", wordVerifier: false, onProgress: function (p) { if (onP && p.stage === "model") onP(Math.round(p.fraction * 100)); } };
      if (paths) o.wasmPaths = paths;
      return G.TilawaWeb.createTilawa(o);
    });
  }
  L.create = function (onP) {
    return new Promise(function (res, rej) {
      var settled = false, tk = null;
      function fallback() { if (settled) return; settled = true; clearTimeout(tk); make(onP, false).then(res, rej); }   /* لا نرفض على الجهاز الضعيف: نكمل بالحساب العادي */
      function touch() { clearTimeout(tk); tk = setTimeout(fallback, 40000); }
      touch();
      make(function (pc) { touch(); if (onP) onP(pc); }, true).then(function (x) { if (settled) return; settled = true; clearTimeout(tk); res(x); }, fallback);
    });
  };

  /* ----- الميكروفون: ١٦ كيلوهرتز من خيط الصوت، ودفعات ٢٠٠ مللي ثانية ----- */
  var WK = 'registerProcessor("m-tap16",class extends AudioWorkletProcessor{constructor(){super();this.r=Math.max(1,sampleRate/16000);this.o=sampleRate<=16000?sampleRate:16000;this.p=0;this.a=0;this.n=0;this.b=new Float32Array(3200);this.k=0}' +
    'process(i){var c=i[0]&&i[0][0];if(!c)return true;var r=this.r,b=this.b,j,o;for(j=0;j<c.length;j++){this.a+=c[j];this.n++;this.p++;if(this.p>=r){this.p-=r;b[this.k++]=this.a/this.n;this.a=0;this.n=0;if(this.k>=b.length){o=b.slice(0);this.port.postMessage({d:o,r:this.o},[o.buffer]);this.k=0}}}return true}})';
  L.openMic = function () {
    var C = G.AudioContext || G.webkitAudioContext, ctx, sink = null, closed = false, node = null, stream = null, src = null, lastChunk = 0, rq = null,
      CON = { audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } };
    try { ctx = new C({ sampleRate: 16000, latencyHint: "playback" }); } catch (e) { try { ctx = new C({ latencyHint: "playback" }); } catch (e2) { ctx = new C(); } }
    ctx.resume().catch(function () {});
    try { ctx.onstatechange = function () { if (!closed && ctx.state !== "running") ctx.resume().catch(function () {}); }; } catch (e) {}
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
      var url = URL.createObjectURL(new Blob([WK], { type: "text/javascript" }));
      return ctx.audioWorklet.addModule(url).then(function () {
        URL.revokeObjectURL(url);
        node = new AudioWorkletNode(ctx, "m-tap16");
        node.port.onmessage = function (e) {
          lastChunk = Date.now();
          if (!sink || !e.data || !e.data.d) return;
          sink(e.data.d, e.data.r);
        };
        var mute = ctx.createGain(); mute.gain.value = 0;
        src = ctx.createMediaStreamSource(s); src.connect(node); node.connect(mute).connect(ctx.destination);
      });
    });
    ready.catch(function () {});
    return {
      ready: ready,
      listen: function (fn) {
        sink = fn;
        if (!fn) return;
        if (ctx.state !== "running") ctx.resume().catch(function () {});
        var t0 = Date.now();
        if (node && !healthy()) reacquire();
        setTimeout(function () { if (!closed && sink === fn && lastChunk < t0) { ctx.resume().catch(function () {}); reacquire(); } }, 1500);
        setTimeout(function () { if (!closed && sink === fn && lastChunk < t0) reacquire(); }, 4000);
      },
      close: function () { closed = true; sink = null; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); ctx.close().catch(function () {}); }
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
