/* فحص التلاوة (تجريبي): يعمل بجانب المسمّع، ولا يوقف القراءة. يقطّع الصوت عند الوقف ويفحص كل آية وحدها. */
(function (G) {
  "use strict";
  var ON = "tj_check_on", DL = "tj_dl", LOG = "tj_alert_log", HEADS = ["log_probs", "inter1_log_probs", "timing_log_probs"];
  var NOTE = "الفحص تجريبي، قد يخطئ وقد تفوته أخطاء، ولا يغني عن معلّم متقن. يفحص الحروف والحركات وبعض المدود، لا الغنّة.";
  function warn(d) { var w = el("div", "tja-warn", "", d); w.setAttribute("role", "note"); el("b", "", "⚠️ تنبيه مهم", w); el("span", "", NOTE, w); }
  var run = null, model = null, loading = null, worker = null, chip, msgT;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function load() { try { var v = JSON.parse(get(LOG)); return Array.isArray(v) ? v.filter(function (s) { return s && s.v === 2; }) : []; } catch (e) { return []; } }
  function el(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; if (parent) parent.appendChild(e); return e; }
  function css() {
    if (document.getElementById("tjaCss")) return;
    el("style", "", ".tja-bar{display:flex;gap:6px;margin-top:4px}.tja-bar button.tja-chip{all:unset;box-sizing:border-box;cursor:pointer;border:1px solid #2f7d4f;border-radius:99px;color:#2f7d4f;font:600 11px/1.6 Cairo,Tahoma,sans-serif;padding:1px 10px;white-space:nowrap}.tja-bar button.tja-chip[aria-pressed=true]{background:#2f7d4f;color:#fff}.tja-bar button.tja-chip:focus-visible{outline:2px solid #2f7d4f;outline-offset:2px}.tja-msg{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:9998;max-width:86vw;width:max-content;padding:6px 16px;border-radius:99px;background:#0f4c43;color:#ffe9a8;font-size:14px;pointer-events:none}" +
      ".tja-dlg{width:min(440px,92vw);max-height:80vh;border:0;border-radius:20px;padding:18px;background:#fbf7ea;color:#173a34}.tja-dlg::backdrop{background:#0008}.tja-dlg h3{margin:0}.tja-dlg small{display:block;opacity:.75}" +
      ".tja-warn{margin-top:10px;padding:10px 12px;border-radius:12px;background:#fff1c2;border:2px solid #c8870a;color:#4a3200;font-size:14px;line-height:1.8}.tja-warn b{display:block;font-size:16px}.tja-row{display:flex;gap:10px;align-items:center;margin-top:10px;padding:10px 12px;border-radius:14px;background:#fff;border-inline-start:4px solid #d9a928}.tja-row div{flex:1}.tja-w{font-size:28px}" +
      ".tja-btn.tja-no{background:transparent;color:#0f4c43;margin-inline-start:8px}.tja-btn:disabled{opacity:.5}.tja-btn{border:0;border-radius:99px;background:#0f4c43;color:#fff;font:inherit;padding:6px 16px}", document.head).id = "tjaCss";
  }
  function toast(t, ms) {
    css();
    var m = document.querySelector(".tja-msg") || el("div", "tja-msg", "", document.body);
    m.setAttribute("role", "status"); m.textContent = t; m.hidden = false;
    clearTimeout(msgT); msgT = setTimeout(function () { m.hidden = true; }, ms || 3000);
  }
  function script(src) { return new Promise(function (ok, no) { var s = el("script", "", "", document.head); s.crossOrigin = "anonymous"; s.onload = ok; s.onerror = function () { s.remove(); no(new Error("offline")); }; s.src = src; }); }
  function ready() {
    if (model) return Promise.resolve(model);
    return loading || (loading = (G.QuranLab ? Promise.resolve() : script("https://web.quranlab.ai/4/loader.js"))
      .then(function () { return G.QuranLab.TajweedClient.create({ key: "qlk_v1_k26ljeqylmww_eQsPl8gjQQ-O5Pq79eAZ6p" }); })
      .then(function (c) { return c.model(); })
      .then(function (m) { return m.reference.fetch().then(function () { model = m; toast("فحص التلاوة جاهز"); return m; }); })
      .catch(function (e) { loading = null; toast("تعذّر تشغيل فحص التلاوة. تأكد من الإنترنت.", 5000); throw e; }));
  }
  /* آيات الصفحة المعروضة مع وحداتها الصوتية وكلماتها */
  function candidates(list) {
    var keys = [], els = {};
    (list ? list() : [].map.call(document.querySelectorAll("#mushafText .aya-t"), function (a) { return { key: a.dataset.a, els: a.querySelectorAll(".qw") }; })).forEach(function (x) {
      var k = x.key; if (!els[k]) { els[k] = []; keys.push(k); }
      [].push.apply(els[k], x.els);
    });
    return Promise.all(keys.map(function (k) {
      var n = k.match(/\d+/g); if (!n || n.length < 2) return null;
      return Promise.all([model.reference.units(+n[0], +n[1]), model.reference.words(+n[0], +n[1])]).then(function (r) {
        var P = [], W = [], len = [];
        r[0].units.forEach(function (u, i) { if (u !== 1) { P.push(u); W.push(r[0].words[i]); } });
        r[1].forEach(function (w) { var s = W.indexOf(w.index); w.madd.forEach(function (m) { if (m.maddLetter && m.maddClass !== "consonant_length") len.push({ unit: s + m.unit, class: m.maddClass, scoring: m.accepted }); }); });
        var glyphs = els[k].map(function (e) { return [e.textContent, getComputedStyle(e).fontFamily]; });
        return P.length <= 120 ? { key: k, P: P, W: W, len: len, glyphs: glyphs } : null;
      }, function () { return null; });
    })).then(function (l) { return l.filter(Boolean); });
  }
  function check(job) {
    var r = job.run;
    return ready().then(function () {
      var s = model.session({ heads: HEADS, context: "c16_l64", sampleRate: job.rate });
      job.parts.forEach(function (p) { s.push(p); });
      return s.finish();
    }).then(function (h) {
      return job.cands.then(function (cands) {
        var heads = {};
        HEADS.forEach(function (n) { var x = h.get(n); heads[n] = { frames: x.frames, classes: x.classes, values: x.values }; });
        return new Promise(function (ok, no) {
          worker = worker || new Worker("tajweed-worker.js?v=1");
          worker.onmessage = function (e) { ok([e.data, cands]); }; worker.onerror = function (e) { worker = null; no(e); };
          worker.postMessage({ heads: heads, cands: cands, cal: JSON.parse(model.calibration.text) });
        });
      });
    }).then(function (x) {
      var res = x[0], c = x[1].filter(function (c) { return c.key === res.key; })[0];
      if (!c) { r.skipped++; return; }
      r.checked++;
      res.flags.forEach(function (f) {
        r.items.push({ key: c.key, g: c.glyphs[f.w] || ["", ""], t: f.t, audio: { parts: job.parts, rate: job.rate } });
      });
      if (res.flags.length && run === r) toast("موضع للمراجعة، أكمل تلاوتك");
    }).catch(function () { r.skipped++; });
  }
  /* يقطّع الصوت عند سكتة طولها ٠٫٧ ثانية */
  function capture(r, o) {
    var parts = [], voiced = 0, quiet = 0, floor = 0.01, cands = null, rate = 48000;
    function cut() {
      if (voiced > 0.8 && cands) { var job = { run: r, parts: parts, rate: rate, cands: cands }; r.queue = r.queue.then(function () { return check(job); }); }
      parts = []; voiced = 0; quiet = 0; cands = null;
    }
    function feed(d, sr) {
      var sum = 0, i, dur = d.length / sr; rate = sr;
      for (i = 0; i < d.length; i++) sum += d[i] * d[i];
      var rms = Math.sqrt(sum / d.length);
      floor = Math.min(floor * 1.02, Math.max(rms, 0.002));
      parts.push(d);
      if (rms > Math.max(0.012, floor * 3)) { if (!voiced && model) cands = candidates(o.list); voiced += dur; quiet = 0; } else quiet += dur;
      if (!voiced && parts.length > 3) parts.shift();
      if ((voiced && quiet > 0.7) || voiced > 60) cut();
    }
    /* ميكروفون المسمّع نفسه إن وُجد */
    if (o.mic && o.mic.tap) { o.mic.tap(feed); r.close = function () { o.mic.tap(null); cut(); }; return Promise.resolve(); }
    return navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      if (run !== r) return stream.getTracks().forEach(function (t) { t.stop(); });
      var AC = G.AudioContext || G.webkitAudioContext, ctx = new AC(), src = ctx.createMediaStreamSource(stream), node = ctx.createScriptProcessor(4096, 1, 1);
      node.onaudioprocess = function (e) { feed(new Float32Array(e.inputBuffer.getChannelData(0)), ctx.sampleRate); };
      src.connect(node); node.connect(ctx.destination); if (ctx.resume) ctx.resume();
      r.close = function () { node.onaudioprocess = null; cut(); src.disconnect(); node.disconnect(); ctx.close(); stream.getTracks().forEach(function (t) { t.stop(); }); };
    });
  }
  function play(a) {
    var AC = G.AudioContext || G.webkitAudioContext, ctx = new AC(), n = a.parts.reduce(function (s, p) { return s + p.length; }, 0);
    var buf = ctx.createBuffer(1, n, a.rate), at = 0, src = ctx.createBufferSource();
    a.parts.forEach(function (p) { buf.getChannelData(0).set(p, at); at += p.length; });
    src.buffer = buf; src.connect(ctx.destination); src.onended = function () { ctx.close(); }; src.start();
  }
  function show(last) {
    css();
    var d = el("dialog", "tja-dlg", "", document.body); d.dir = "rtl";
    el("h3", "", last ? "مراجعة تلاوتك" : "سجلّ المراجعة", d); warn(d);
    var list = last ? [last] : load();
    if (last) el("small", "", "آيات فُحصت: " + last.checked + (last.skipped ? " · مقاطع لم تُفحص: " + last.skipped : ""), d);
    if (!list.length) el("p", "", "لا توجد مواضع محفوظة.", d);
    else if (last && !last.items.length) el("p", "", last.checked ? "لم يُرصد موضع. وهذا لا يعني أن التلاوة سليمة من كل خطأ." : last.light ? "لم تُفحص الآية. اقرأ آية واحدة كاملة من الصفحة المعروضة." : "لم تُفحص أي آية. قف في آخر كل آية سكتة قصيرة.", d);
    list.forEach(function (s) {
      if (!last) el("small", "", new Date(s.t).toLocaleString("ar"), d);
      s.items.forEach(function (i) {
        var row = el("div", "tja-row", "", d), info = el("div", "", "", row);
        el("span", "tja-w", i.g[0], info).style.fontFamily = i.g[1];
        el("small", "", i.t + " · " + i.key, info);
        if (i.audio) el("button", "tja-btn", "▶ اسمع", row).onclick = function () { play(i.audio); };
      });
    });
    var close = el("button", "tja-btn", "إغلاق", d); close.style.marginTop = "14px"; close.onclick = function () { d.close(); };
    d.addEventListener("close", function () { d.remove(); });
    d.showModal();
  }
  var mobile = function () { return /Android|iPhone|iPad|iPod|Mobi/.test(navigator.userAgent); };
  /* على الهاتف يحتاج الفحص أيضًا إلى محرك التسميع المنزَّل */
  /* النسخة الخفيفة للأجهزة الضعيفة: آية واحدة، تُفحص بعد الانتهاء منها، دون محرك التسميع ودون تشغيل المسمّع معها */
  function light() { return mobile() && !!G.MTilawa && G.MTilawa.weak(); }
  function needEngine() { return !light() && mobile() && !!G.MTilawa && !G.MTilawa.installed(); }
  function enabled() { return get(ON) === "1" && get(DL) === "1" && !needEngine(); }
  /* لا يُنزَّل شيء إلا بعد موافقة المستخدم */
  function ask() {
    css();
    if (document.querySelector(".tja-ask")) return;
    var d = el("dialog", "tja-dlg tja-ask", "", document.body); d.dir = "rtl";
    el("h3", "", "هل تريد تنزيل «فحص التلاوة»؟", d);
    warn(d);
    if (light()) el("p", "", "لجهازك نسخة خفيفة: اضغط «فحص آية»، واقرأ آية واحدة، ثم اضغط «أنهيت الآية». تعمل وحدها دون المسمّع.", d).style.fontWeight = "700";
    el("p", "", "يسمع تلاوتك ويدلّك على كلمة قد تكون أخطأت في حركتها أو حرفها أو مدّها. مثل أن تقرأ «الحمدَ» بدل «الحمدُ».", d);
    if (!light()) el("p", "", "متى يظهر الخطأ؟ قف ثانيتين بعد الآية فتظهر رسالة قصيرة إن وُجد موضع، وعند «إيقاف» تظهر الكلمات نفسها.", d);
    el("small", "", "حجم التنزيل " + (needEngine() ? "بين ٨٠ و١٢٥ ميجابايت تقريبًا" : "نحو ٥٥ ميجابايت") + "، ويُفضَّل بشبكة واي فاي.", d);
    el("p", "", "الاختيار لك: التسميع يعمل كاملًا بدون هذا الفحص، ويمكنك تشغيله أو إيقافه متى شئت.", d).style.fontWeight = "700";
    var st = el("p", "", "", d); st.setAttribute("role", "status");
    var yes = el("button", "tja-btn", "نعم، نزّله", d), no = el("button", "tja-btn tja-no", "لا، أسمّع بدونه", d);
    no.onclick = function () { d.close(); };
    d.addEventListener("close", function () { d.remove(); });
    yes.onclick = function () {
      var T = G.MTilawa;
      yes.disabled = true; no.textContent = "إخفاء"; st.textContent = "جارٍ التنزيل… أبقِ التطبيق مفتوحًا.";
      var iv = setInterval(function () { var s = needEngine() && T.state(); if (s && s.state === "downloading") st.textContent = "جارٍ تنزيل المحرك " + Math.round(s.pct) + "٪"; else st.textContent = "جارٍ تنزيل الفحص…"; }, 700);
      (needEngine() ? T.download() : Promise.resolve()).then(ready).then(function () {
        clearInterval(iv); put(DL, "1"); put(ON, "1"); if (chip) paint(); if (d.open) d.close();
        toast(light() ? "اكتمل التنزيل. اضغط «فحص آية» متى شئت." : "اكتمل التنزيل. يبدأ الفحص مع تلاوتك القادمة.", 5000);
      }, function () { clearInterval(iv); yes.disabled = false; yes.textContent = "أعد المحاولة"; st.textContent = "تعذّر التنزيل. تأكد من الإنترنت."; });
    };
    d.showModal();
  }
  function single(list) {
    if (run) return finish(true);
    if (G.TjAlert.onToggle) G.TjAlert.onToggle();   /* نوقف المسمّع أولًا: ميكروفون واحد */
    var r = run = { v: 2, light: true, t: Date.now(), items: [], checked: 0, skipped: 0, queue: Promise.resolve(), close: null };
    var parts = [], size = 0, rate = 48000;
    ready().catch(function () {});
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      function off() { stream.getTracks().forEach(function (t) { t.stop(); }); }
      if (run !== r) return off();
      var AC = G.AudioContext || G.webkitAudioContext, ctx = new AC(), src = ctx.createMediaStreamSource(stream), node = ctx.createScriptProcessor(4096, 1, 1);
      var cap = setTimeout(function () { if (run === r) finish(true); }, 40000);
      node.onaudioprocess = function (e) { var d = new Float32Array(e.inputBuffer.getChannelData(0)); rate = ctx.sampleRate; parts.push(d); size += d.length; };
      src.connect(node); node.connect(ctx.destination); if (ctx.resume) ctx.resume();
      r.close = function () {
        clearTimeout(cap); node.onaudioprocess = null; src.disconnect(); node.disconnect(); ctx.close(); off();
        if (size < rate) return;
        var job = { run: r, parts: parts, rate: rate, cands: ready().then(function () { return candidates(list); }) };
        job.cands.catch(function () {});
        r.queue = r.queue.then(function () { return check(job); });
      };
    }).catch(function () { run = null; paint(); toast("تعذّر استخدام الميكروفون.", 5000); });
    paint(); toast("اقرأ آية واحدة، ثم اضغط «أنهيت الآية».", 4000);
  }
  function start(o) {
    if (light()) { if (run) finish(true); return; }
    if (run || !enabled()) return;
    o = o || {};
    /* على الجوال لا يُفتح ميكروفون ثانٍ مع المسمّع، لأنه قد يُسكته */
    if (!(o.mic && o.mic.tap) && mobile()) return toast(G.MTilawa && G.MTilawa.weak() ? "جهازك في «وضع الجهاز الضعيف»، لذلك لا يعمل الفحص. يمكنك تعطيل الوضع من الإعدادات، وقد يبطؤ التطبيق." : "المسمّع يعمل الآن بتعرّف المتصفح، لذلك لن تُفحص هذه التلاوة.", 6000);
    var r = run = { v: 2, t: Date.now(), items: [], checked: 0, skipped: 0, queue: Promise.resolve(), close: null };
    ready().catch(function () {});
    capture(r, o).catch(function () { toast("فحص التلاوة: تعذّر استخدام الميكروفون.", 5000); });
  }
  function finish(user) {
    var r = run; if (!r || (r.light && user !== true)) return; run = null;
    if (r.close) r.close();
    if (chip) paint();
    toast("جارٍ مراجعة التلاوة...", 60000);
    r.queue.then(function () {
      var m = document.querySelector(".tja-msg"); if (m) m.hidden = true;
      if (r.items.length) {
        var all = load(); all.unshift({ v: 2, t: r.t, items: r.items.map(function (i) { return { key: i.key, g: i.g, t: i.t }; }) });
        put(LOG, JSON.stringify(all.slice(0, 20)));
      }
      if (r.checked || r.skipped) show(r); else if (r.light) toast("التسجيل قصير. اقرأ آية كاملة ثم اضغط «أنهيت الآية».", 5000);
    });
  }
  function paint() {
    var lt = light(), rec = !!(run && run.light), on = lt ? rec : enabled(); chip.textContent = lt ? (rec ? "⏹ أنهيت الآية" : "فحص آية") : on ? "✓ فحص التلاوة" : "فحص التلاوة"; chip.setAttribute("aria-pressed", on); }
  function mount(box, list) {
    css();
    var bar = el("div", "tja-bar", "", box);
    chip = el("button", "tja-chip", "", bar); chip.type = "button"; paint();
    chip.onclick = function () {
      if (light()) return get(DL) !== "1" ? ask() : single(list);
      if (!enabled()) {
        if (get(DL) !== "1" || needEngine()) return ask();
        put(ON, "1"); toast("فُعّل الفحص: قف قليلًا بعد كل آية.", 4000);
      } else { put(ON, "0"); toast("أُوقف الفحص، ويمكنك التسميع بدونه."); }
      paint(); if (G.TjAlert.onToggle) G.TjAlert.onToggle();
    };
    var log = el("button", "tja-chip", "السجل", bar); log.type = "button"; log.onclick = function () { show(); };
  }
  G.TjAlert = { start: start, finish: finish, mount: mount, ask: ask };
})(window);
