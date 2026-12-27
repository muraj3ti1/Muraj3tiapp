/* تنزيل التلاوة للاستماع بلا إنترنت. الملفات في مخزن «mq-audio-v1» الدائم، ويقدّمها sw.js للمشغّل */
(function (G) {
  "use strict";
  var CN = "mq-audio-v1", D = document, JOB = null, O = null, box = null, REDRAW = null;
  function tx(a, e) { return O.en ? e : a; }
  function mk(tag, cls, t, par) { var x = D.createElement(tag); x.className = cls || ""; if (t) x.textContent = t; if (par) par.appendChild(x); return x; }
  function abs(u) { return new URL(u, location.href).href; }
  function surahs(n) { var a = [], i; if (n) return [n]; for (i = 1; i <= 114; i++) a.push(i); return a; }
  function have_(r, n) { return surahs(n).filter(function (s) { return !r.no || r.no.indexOf(s) < 0; }); }   /* السور المتوفرة للقارئ */
  function files(id, s) { return G.IkAudio.files(id, s, O.count(s)).map(abs); }
  function seen() { try { localStorage.setItem("mq_dl_tip", "1"); } catch (e) {} var t = D.getElementById("mqDlTip"); if (t) t.remove(); }

  /* ===== محرك التنزيل =====
     النسبة بالحجم (البايت) لا بعدد الملفات. كل ملف يُقرأ على دفعات، وعند الانقطاع يُستكمل من موضعه (Range) ويُعاد تلقائيًا،
     ولا توجد مهلة على الملف كله: ما دام يتقدّم يستمر ولو كانت الشبكة بطيئة. */
  var STALL = 45000, TRIES = 8, FONT_EST = 110000, FOLD = 4194304;
  var UI = function () {}, NORANGE = {};

  function cancelled() { var e = new Error("stop"); e.name = "Stopped"; return e; }
  function sleep(job, ms) {
    return new Promise(function (ok) {
      var t = setTimeout(end, ms);
      function end() { clearTimeout(t); G.removeEventListener("online", end); var k = job.wake.indexOf(end); if (k >= 0) job.wake.splice(k, 1); ok(); }
      job.wake.push(end); G.addEventListener("online", end);
    });
  }
  function pool(list, size, fn) {
    var i = 0;
    function next() { return i < list.length ? fn(list[i++]).then(next) : Promise.resolve(); }
    var w = [], k; for (k = 0; k < size; k++) w.push(next());
    return Promise.all(w);
  }
  function stop(job) {
    job.stop = true;
    job.ctrls.slice().forEach(function (a) { a.abort(); });
    job.wake.slice().forEach(function (f) { f(); });
  }

  /* القائمة مع حجم تقديري لكل ملف. تُعرف الأحجام الحقيقية من الخادم فتحلّ محل التقدير */
  function plan(r, n) {
    var items = [], seenU = {}, sura = false;
    function add(u, est, type) { if (seenU[u]) return; seenU[u] = 1; items.push({ u: u, est: est, type: type, size: 0, got: 0, done: false }); }
    have_(r, n).forEach(function (s) {
      var f = files(r.id, s), cnt = O.count(s);
      if (f.length === 1) { sura = true; add(f[0], cnt * 200000, "sura"); }
      else f.forEach(function (u, k) { var a = k - (f.length - cnt) + 1; add(u, 20000 + 14000 * (a > 0 && O.words ? O.words(s, a) : 10), "ayah"); });
      O.pages(s).forEach(function (p) { add(abs("fonts/p" + ("00" + p).slice(-3) + ".woff"), FONT_EST, "font"); });
    });
    if (r.tm) add(abs(r.tm), 60000, "tm");
    return { items: items, sura: sura };
  }

  /* مجموع المنزَّل والمتوقع. التقدير المتبقي يُعايَر بنسبة الأحجام التي عُرفت فعلًا */
  function totals(job) {
    var real = {}, guess = {}, got = 0, total = 0;
    job.items.forEach(function (it) { if (it.size) { real[it.type] = (real[it.type] || 0) + it.size; guess[it.type] = (guess[it.type] || 0) + it.est; } });
    job.items.forEach(function (it) {
      var size = it.size || Math.max(it.got, it.est * (guess[it.type] ? real[it.type] / guess[it.type] : 1));
      total += size; got += it.done ? size : Math.min(it.got, size);
    });
    return { got: got, total: total };
  }

  /* حجم ملف السورة من الخادم قبل التنزيل (إن تعذّر يبقى التقدير) */
  function headSize(job, it) {
    if (job.stop || it.done || it.size) return Promise.resolve();
    var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, 10000);
    job.ctrls.push(ac);
    function end() { clearTimeout(t); job.ctrls.splice(job.ctrls.indexOf(ac), 1); }
    return fetch(it.u, { method: "HEAD", mode: "cors", cache: "no-store", signal: ac.signal }).then(function (res) {
      var len = +res.headers.get("content-length"); if (res.status === 200 && len > 0) it.size = len; end();
    }, end);
  }

  /* محاولة واحدة: تُكمل ما في st من حيث وقف */
  function attempt(job, it, st) {
    var ac = new AbortController(), timer, host = new URL(it.u).host, ranged = st.len > 0 && !NORANGE[host], answered = false;
    function alive() { clearTimeout(timer); timer = setTimeout(function () { ac.abort(); }, STALL); }
    function end() { clearTimeout(timer); var k = job.ctrls.indexOf(ac); if (k >= 0) job.ctrls.splice(k, 1); }
    function reset() { st.blob = null; st.buf = []; st.bufLen = 0; st.len = 0; it.got = 0; }
    function fold() { if (st.buf.length) { st.blob = new Blob(st.blob ? [st.blob].concat(st.buf) : st.buf); st.buf = []; st.bufLen = 0; } }
    function push(v) { st.buf.push(v); st.bufLen += v.byteLength || v.size; st.len += v.byteLength || v.size; it.got = st.len; if (st.bufLen >= FOLD) fold(); UI(); }
    if (!ranged) reset();
    job.ctrls.push(ac); alive();
    var opt = { mode: "cors", cache: "no-store", signal: ac.signal };   /* no-store: يتجاوز عامل الخدمة */
    if (ranged) opt.headers = { Range: "bytes=" + st.len + "-" };
    /* بعد أول فشل نطلب الملف برابط جديد (?r=)، فنتجاوز نسخة محفوظة عند الخادم الوسيط بلا إذن CORS. ويُحفظ بالرابط الأصلي */
    var url = st.tries && /[.]mp3$/.test(it.u) ? it.u + "?r=" + st.tries : it.u;
    return fetch(url, opt).then(function (res) {
      answered = true;
      if (res.status !== 200 && res.status !== 206) {
        if (res.status === 416) reset();
        var err = new Error("HTTP " + res.status); err.fatal = res.status === 404 || res.status === 403 || res.status === 410; throw err;
      }
      var cr = /bytes (\d+)-\d+\/(\d+)/.exec(res.headers.get("content-range") || "");
      if (res.status === 206 && (!ranged || (cr && +cr[1] !== st.len))) { reset(); NORANGE[host] = true; throw new Error("range"); }
      if (res.status === 200) reset();
      var len = +res.headers.get("content-length") || 0, full = cr ? +cr[2] : len ? st.len + len : 0;
      if (full) it.size = full;
      st.ctype = res.headers.get("content-type") || st.ctype;
      var read;
      if (res.body && res.body.getReader) {
        var rd = res.body.getReader();
        read = (function step() { return rd.read().then(function (x) { if (x.done) return; alive(); push(x.value); return step(); }); })();
      } else { clearTimeout(timer); read = res.blob().then(push); }
      return read.then(function () {
        fold();
        if (full && st.len < full) throw new Error("short");
        if (!st.len) throw new Error("empty");
        end();
        return new Response(st.blob, { status: 200, headers: { "Content-Type": st.ctype || "application/octet-stream", "Content-Length": String(st.len) } });
      });
    }).catch(function (e) {
      end(); fold();
      /* خادم يرفض طلب الاستكمال (CORS): بعد مرتين نعيد الملف من أوله بلا Range */
      if (ranged && !answered && !job.stop && navigator.onLine !== false && ++st.rangeFails >= 2) NORANGE[host] = true;
      throw e;
    });
  }

  function fetchFile(job, it) {
    var st = { blob: null, buf: [], bufLen: 0, len: 0, ctype: "", rangeFails: 0 }, fails = 0, best = 0;
    function run() {
      if (job.stop) return Promise.reject(cancelled());
      return attempt(job, it, st).catch(function (e) {
        if (job.stop) throw cancelled();
        if (e.fatal) throw e;
        st.tries = (st.tries || 0) + 1;
        job.why = String((e && e.name) || "") + " " + String((e && e.message) || e).slice(0, 60) + " — " + it.u.split("/").pop();
        if (navigator.onLine === false) { job.waiting = true; UI(); return sleep(job, 5000).then(run); }
        if (st.len > best + 65536) { best = st.len; fails = 0; } else fails++;
        if (fails >= TRIES) throw e;
        job.retrying = true; UI();
        return sleep(job, Math.min(15000, 1000 * Math.pow(2, fails))).then(run);
      });
    }
    return run().then(function (res) { job.waiting = job.retrying = false; it.size = st.len; return res; });
  }

  /* ملف السورة قد يتجاوز ١٠٠ ميجا (البقرة)، وآيفون يعجز عن تجميعه Blob في الذاكرة ثم حفظه (Blob loading failed).
     لذلك نسلّم ردّ الشبكة نفسه للمخزن مباشرة، ونقرأ نسخة منه لحساب النسبة فقط */
  function streamFile(job, c, it) {
    var fails = 0;
    function once() {
      var ac = new AbortController(), timer, n = 0, len = 0;
      function alive() { clearTimeout(timer); timer = setTimeout(function () { ac.abort(); }, STALL); }
      function end() { clearTimeout(timer); var k = job.ctrls.indexOf(ac); if (k >= 0) job.ctrls.splice(k, 1); }
      job.ctrls.push(ac); alive(); it.got = 0;
      return fetch(fails ? it.u + "?r=" + fails : it.u, { mode: "cors", cache: "no-store", signal: ac.signal }).then(function (res) {
        if (res.status !== 200) { var err = new Error("HTTP " + res.status); err.fatal = res.status === 404 || res.status === 403 || res.status === 410; throw err; }
        len = +res.headers.get("content-length") || 0; if (len) it.size = len;
        var rd = res.body && res.body.getReader ? res.clone().body.getReader() : null;
        var count = !rd ? Promise.resolve() : (function step() { return rd.read().then(function (x) { if (x.done) return; alive(); n += x.value.byteLength; it.got = n; UI(); return step(); }); })();
        if (!rd) clearTimeout(timer);
        return Promise.all([c.put(it.u, res), count]);
      }).then(function () {
        end();
        if (len && n && n < len) return c.delete(it.u).then(function () { throw new Error("short"); });
        it.size = len || n || it.size; job.waiting = job.retrying = false;
      }).catch(function (e) { end(); throw e; });
    }
    function run() {
      if (job.stop) return Promise.reject(cancelled());
      return once().catch(function (e) {
        if (job.stop) throw cancelled();
        if (e.fatal || e.name === "QuotaExceededError") throw e;
        job.why = String((e && e.name) || "") + " " + String((e && e.message) || e).slice(0, 60) + " — " + it.u.split("/").pop();
        if (navigator.onLine === false) { job.waiting = true; UI(); return sleep(job, 5000).then(run); }
        if (++fails >= 4) throw e;
        job.retrying = true; UI();
        return sleep(job, 2000 * fails).then(run);
      });
    }
    return run();
  }

  var LOCK = null;
  function wake(on) {
    try {
      if (on && !LOCK && navigator.wakeLock && D.visibilityState === "visible") navigator.wakeLock.request("screen").then(function (l) { LOCK = l; l.addEventListener("release", function () { LOCK = null; }); if (!JOB || JOB.finished) l.release(); }).catch(function () {});
      else if (!on && LOCK) LOCK.release();
    } catch (e) {}
  }

  function download(r, n, redraw) {
    var job = JOB = { id: r.id, name: r.name, n: n, stop: false, finished: false, msg: "", phase: "size", items: [], ctrls: [], wake: [], waiting: false, retrying: false, pct: 0, failed: 0 };
    var p = plan(r, n), streak = 0;
    job.items = p.items;
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    wake(true); redraw();
    caches.open(CN).then(function (c) {
      return c.keys().then(function (ks) {
        var have = {}; ks.forEach(function (q) { have[q.url] = 1; });
        return pool(job.items, 6, function (it) {
          if (!have[it.u]) return Promise.resolve();
          it.done = true;
          if (it.type !== "sura") return Promise.resolve();
          /* الحجم من الترويسة: قراءة ملف ضخم كاملًا من المخزن ترهق آيفون */
              return c.match(it.u).then(function (m) { if (m) it.size = +m.headers.get("content-length") || it.est; });
        });
      }).then(function () {
        return pool(job.items.filter(function (it) { return it.type === "sura"; }), 6, function (it) { return headSize(job, it); });
      }).then(function () {
        job.phase = "get"; UI();
        var todo = job.items.filter(function (it) { return !it.done; });
        function one(it) {
          if (job.stop) return Promise.resolve();
          /* خط الصفحة المحفوظ من قبل (مصحف دون إنترنت) لا يُنزَّل ثانية */
          var pre = it.type === "font" ? caches.match(it.u) : Promise.resolve(null);
          return (it.type === "sura" ? streamFile(job, c, it) : pre.then(function (m) {
            if (m && m.status === 200) return m.blob().then(function (b) { it.size = b.size; return new Response(b, { headers: { "Content-Type": "font/woff" } }); });
            return fetchFile(job, it);
          }).then(function (res) { return c.put(it.u, res); })).then(function () {
            it.done = true; it.got = it.size; streak = 0; UI();
          }).catch(function (e) {
            if (e && e.name === "Stopped") return;
            if (e && e.name === "QuotaExceededError") { stop(job); job.quota = true; return; }
            it.got = 0; job.failed++;
            job.why = String((e && e.name) || "") + " " + String((e && e.message) || e).slice(0, 80) + " — " + it.u.split("/").slice(-2).join("/");
            if (++streak >= 8) { job.net = true; stop(job); }   /* الشبكة أو الخادم متعطّل: نتوقف قليلًا ثم نعيد */
          });
        }
        /* لا نُعلن الفشل من أول مرة: نعيد الملفات الفاشلة وحدها حتى ثلاث جولات، بمهلة متزايدة */
        var round = 0;
        function again() {
          var left = job.items.filter(function (it) { return !it.done; });
          if (!left.length || job.quota || (job.stop && !job.net) || ++round > 3) return;
          job.stop = job.net = false; streak = job.failed = 0; job.retrying = true; UI();
          return sleep(job, 4000 * round).then(function () { job.retrying = false; if (job.stop) return; return pool(left, 2, one).then(again); });
        }
        return pool(todo, p.sura ? 3 : 4, one).then(again);
      });
    }).catch(function (e) { job.quota = e && e.name === "QuotaExceededError"; job.failed++; }).then(function () {
      job.finished = true; wake(false);
      var left = job.items.filter(function (it) { return !it.done; });
      /* المهم الصوت: تعذّر خط صفحة أو ملف توقيت لا يُفشل التنزيل */
      var complete = !left.some(function (it) { return it.type === "ayah" || it.type === "sura"; });
      job.ok = complete;
      job.msg = complete ? (left.length ? tx("اكتمل تنزيل الصوت ✓ وبقي " + left.length + " ملفًا للعرض، اضغط «تنزيل» لاحقًا لإكمالها.", "Audio downloaded ✓ " + left.length + " display files are still missing.") : tx("اكتمل التنزيل ✓", "Download complete ✓"))
        : job.quota ? tx("لا توجد مساحة كافية في الجهاز.", "Not enough storage.")
        : job.failed || job.net ? tx("تعذّر تنزيل " + left.length + " من " + job.items.length + " ملفًا. اضغط «تنزيل» ليتابع من المحفوظ. (" + job.why + ")", left.length + " of " + job.items.length + " files failed. Tap Download to continue. (" + job.why + ")")
        : tx("أُوقف التنزيل. الملفات المكتملة محفوظة.", "Stopped. Finished files are kept.");
      if (JOB === job) redraw();
      try { G.dispatchEvent(new Event("mq-dl-done")); } catch (e) {}
    });
  }

  function mb(n) { return (n / 1048576).toFixed(1); }

  /* ===== حجم التلاوة قبل التنزيل =====
     سورة بملف واحد: الحجم من الخادم. المصحف كاملًا: معدل البايت في الثانية من ملف واحد × مجموع مدد السور.
     ملفات الآيات: عيّنة من آيات قليلة. إن تعذّر الاتصال يظهر تقدير تقريبي. */
  var SIZES = {}, TM = {};
  function fmt(n) { return n >= 1073741824 ? (n / 1073741824).toFixed(2) + tx(" جيجا", " GB") : Math.max(1, Math.round(n / 1048576)) + tx(" ميجا", " MB"); }
  function head(u) {
    var ac = G.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ac) ac.abort(); }, 10000);
    return fetch(u, { method: "HEAD", mode: "cors", cache: "no-store", signal: ac ? ac.signal : undefined }).then(function (res) {
      clearTimeout(t); return res.ok ? +res.headers.get("content-length") || 0 : 0;
    }).catch(function () { clearTimeout(t); return 0; });
  }
  function timings(u) {
    if (!TM[u]) TM[u] = fetch(u).then(function (r) { return r.json(); }).catch(function () { delete TM[u]; return null; });
    return TM[u];
  }
  function fontBytes(n) { var seenP = {}; surahs(n).forEach(function (s) { O.pages(s).forEach(function (p) { seenP[p] = 1; }); }); return Object.keys(seenP).length * FONT_EST; }
  /* يعيد {b: البايت, real: هل استُند إلى حجم حقيقي من الخادم} */
  function sizeOf(r, n) {
    var key = r.id + ":" + n;
    if (SIZES[key]) return SIZES[key];
    var p = plan(r, n), audio = p.items.filter(function (it) { return it.type === "sura" || it.type === "ayah"; });
    var guess = audio.reduce(function (a, it) { return a + it.est; }, 0), job;
    if (p.sura) {
      var s = n || 2;
      job = Promise.all([r.tm ? timings(r.tm) : null, head(files(r.id, s)[0])]).then(function (x) {
        var tm = x[0], len = x[1];
        if (n && len) return { b: len, real: true };
        function dur(k) { var a = tm && tm[k]; return a ? a[a.length - 1] : 0; }
        var total = 0; have_(r, n).forEach(function (k) { total += dur(k); });
        if (!total) return { b: guess, real: false };
        return { b: total * (len && dur(s) ? len / dur(s) : 16000), real: !!len };
      });
    } else {
      var step = Math.max(1, Math.floor(audio.length / 8)), pick = audio.filter(function (it, k) { return k % step === 0; }).slice(0, 8);
      job = Promise.all(pick.map(function (it) { return head(it.u); })).then(function (lens) {
        var got = 0, est = 0;
        lens.forEach(function (l, k) { if (l) { got += l; est += pick[k].est; } });
        return { b: est ? guess * got / est : guess, real: !!est };
      });
    }
    return (SIZES[key] = job.then(function (v) {
      if (!v.real) delete SIZES[key];
      return { b: v.b + fontBytes(n) + (r.tm ? 60000 : 0), real: v.real };
    }));
  }
  function showSize(el, r, n) {
    var key = r.id + ":" + n;
    el.dataset.k = key; el.textContent = tx("جارٍ حساب الحجم…", "Calculating size…");
    sizeOf(r, n).then(function (v) {
      if (el.dataset.k !== key) return;
      el.textContent = tx("الحجم ≈ ", "Size ≈ ") + fmt(v.b) + (v.real ? "" : tx(" (تقديري)", " (estimate)"));
    }).catch(function () { if (el.dataset.k === key) el.textContent = ""; });
  }
  function barDom(par, cls) {
    var w = mk("div", "mqd-p " + (cls || ""), "", par), t = mk("small", "", "", w), tr = mk("div", "mqd-tr", "", w), f = mk("i", "", "", tr);
    tr.setAttribute("role", "progressbar"); tr.setAttribute("aria-valuemin", "0"); tr.setAttribute("aria-valuemax", "100");
    return { el: w, text: t, track: tr, fill: f };
  }
  var BAR = null, MINI = null, TIMER = 0;
  function paint() {
    TIMER = 0;
    var job = JOB, busy = job && !job.finished && !job.stop;
    if (!busy || box) { if (MINI) { MINI.el.remove(); MINI = null; } }
    else if (!MINI) { MINI = barDom(O.root, "mqd-mini"); MINI.el.onclick = open; }
    if (BAR) BAR.el.hidden = !job;
    if (!job) return;
    var t = totals(job), pct = job.ok ? 100 : Math.min(99.9, t.total ? 100 * t.got / t.total : 0);
    if (job.phase === "get") job.pct = Math.max(job.pct, pct);
    var shown = job.ok ? "100" : (Math.floor(job.pct * 10) / 10).toFixed(1);
    var line = job.finished ? job.msg
      : job.stop ? tx("جارٍ الإيقاف…", "Stopping…")
      : job.phase === "size" ? tx("جارٍ حساب الحجم…", "Calculating size…")
      : shown + "% · " + mb(t.got) + tx(" من ≈", " of ≈") + mb(t.total) + tx(" ميجا", " MB") +
        (job.waiting ? tx(" · بانتظار عودة الإنترنت…", " · waiting for connection…") : job.retrying ? tx(" · تعذّر ملف، نعيد المحاولة… (" + (job.why || "") + ")", " · a file failed, retrying… (" + (job.why || "") + ")") : "");
    [BAR, MINI].forEach(function (b) {
      if (!b) return;
      b.text.textContent = job.name + " — " + line;
      b.fill.style.width = (job.ok ? 100 : job.pct) + "%";
      b.track.setAttribute("aria-valuenow", shown);
    });
  }
  UI = function () { if (!TIMER) TIMER = setTimeout(paint, 250); };

  function remove(r, redraw) {
    caches.open(CN).then(function (c) {
      var all = []; have_(r, 0).forEach(function (s) { all = all.concat(files(r.id, s)); });
      if (r.id === "minshawi") all = all.filter(function (u, k) { return all.indexOf(u) === k; });
      return Promise.all(all.map(function (u) { return c.delete(u); }));
    }).then(redraw);
  }

  function open() {
    seen();
    if (box) box.remove();
    box = mk("div", "mq-dl", "", O.root);
    var head = mk("div", "mq-dlh", "", box);
    mk("b", "", tx("تنزيل التلاوة", "Offline recitation"), head);
    mk("button", "", "✕", head).onclick = function () { box.remove(); box = BAR = null; UI(); };
    mk("p", "", tx("اختر المصحف كاملًا أو سورة، ثم اضغط «تنزيل» عند الشيخ الذي تريده. المصحف كاملًا كبير الحجم (مئات الميغابايت أو أكثر)، فالأفضل تنزيله عبر الواي فاي.", "Choose the whole Quran or one surah, then tap Download under a reciter. The whole Quran is large (hundreds of MB or more), so use Wi‑Fi."), box);
    if (!G.caches) { mk("p", "", tx("جهازك لا يدعم التنزيل.", "Your device doesn't support downloads."), box); return; }
    var sel = mk("select", "", "", box), k, o;
    for (k = 0; k <= 114; k++) { o = mk("option", "", k ? tx("سورة ", "Surah ") + O.name(k) : tx("المصحف كاملًا", "Whole Quran"), sel); o.value = k; }
    sel.value = O.current();
    BAR = barDom(box, "mqd-sticky");
    var grid = mk("div", "mq-dlg", "", box), draws = [];
    function redraw() {
      paint();
      if (!box) return;
      caches.open(CN).then(function (c) { return c.keys(); }).then(function (ks) {
        var have = {}; ks.forEach(function (q) { have[q.url] = 1; });
        draws.forEach(function (f) { f(have); });
      });
    }
    G.IkAudio.list().forEach(function (r) {
      var card = mk("div", "mq-dlc", "", grid), img = mk("img", "", "", card);
      img.src = r.img; img.alt = "";
      mk("b", "", r.name, card);
      var size = mk("small", "mqd-size", "", card), st = mk("small", "", "", card), go = mk("button", "", "", card), del = mk("button", "", tx("حذف", "Delete"), card);
      go.onclick = function () {
        if (JOB && !JOB.finished) { if (JOB.id === r.id) { stop(JOB); redraw(); } return; }
        download(r, +sel.value, function () { if (REDRAW) REDRAW(); else paint(); });
      };
      del.onclick = function () { if (del.dataset.ok) { del.dataset.ok = ""; del.textContent = tx("حذف", "Delete"); remove(r, redraw); } else { del.dataset.ok = 1; del.textContent = tx("تأكيد الحذف؟", "Confirm delete?"); } };
      draws.push(function (have) {
        function full(s) { return files(r.id, s).every(function (u) { return have[u]; }); }
        var all = have_(r, 0), got = all.filter(full).length, n = +sel.value, na = !!n && !have_(r, n).length, ready = n ? full(n) : got === all.length;
        var active = !!(JOB && !JOB.finished), busy = active && JOB.id === r.id;
        if (size.dataset.k !== r.id + ":" + n) showSize(size, r, n);
        st.textContent = got ? tx("المنزَّل: ", "Saved: ") + got + tx(" من " + all.length + " سورة", " of " + all.length + " surahs") : "";
        go.textContent = na ? tx("غير متوفرة", "Not available") : busy ? tx("إيقاف التنزيل", "Stop") : ready ? tx("✓ منزَّلة", "✓ Saved") : tx("⬇ تنزيل", "⬇ Download");
        go.disabled = na || (busy ? JOB.stop : ready || active);
        del.hidden = busy || !all.some(function (s) { return files(r.id, s).some(function (u) { return have[u] && !/001001\.mp3$/.test(u); }); });
      });
    });
    REDRAW = redraw; sel.onchange = redraw; redraw();
  }

  function init(opt) {
    O = opt;
    var st = mk("style", "", ".mq-dl{position:absolute;inset:0;z-index:60;overflow:auto;padding:calc(12px + env(safe-area-inset-top,0px)) 12px 24px;background:var(--mq-bg);color:var(--mq-ink)}.mq-dlh{display:flex;justify-content:space-between;align-items:center}.mq-dl button,.mq-dl select,#mqDlTip button{font:inherit;font-size:13px;padding:6px 10px;border-radius:8px}.mq-dlg{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;margin-top:10px}.mq-dlc{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:10px;border:1px solid var(--mq-line);border-radius:12px}.mq-dlc img{width:64px;height:64px;border-radius:50%;object-fit:cover}#mqDlTip{position:absolute;z-index:40;left:12px;right:12px;top:calc(64px + env(safe-area-inset-top,0px));padding:12px;border-radius:12px;background:var(--mq-bar);color:var(--mq-ink);border:2px solid var(--mq-acc)}.mqd-p{display:flex;flex-direction:column;gap:6px;direction:rtl}.mqd-p[hidden]{display:none}.mqd-p small{font-size:13px;line-height:1.6}.mqd-tr{height:12px;flex:none;border-radius:6px;overflow:hidden;background:var(--mq-line)}.mqd-tr i{display:block;height:100%;width:0;background:var(--mq-acc);transition:width .25s linear}.mqd-sticky{position:-webkit-sticky;position:sticky;top:0;z-index:2;background:var(--mq-bg);padding:8px 0;margin-top:8px}.mqd-mini{position:absolute;z-index:50;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));padding:8px 10px;border-radius:10px;background:var(--mq-bar);color:var(--mq-ink);border:1px solid var(--mq-acc);cursor:pointer}.mq.bars .mqd-mini{bottom:auto;top:calc(64px + env(safe-area-inset-top,0px))}.mq-dl{-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding-left:calc(12px + env(safe-area-inset-left,0px));padding-right:calc(12px + env(safe-area-inset-right,0px))}.mq .mq-dlc button{border:1px solid var(--mq-acc);min-height:36px;width:100%}.mq .mq-dlc button[hidden]{display:none}.mq .mq-dlh button{min-width:44px;min-height:44px}.mq-dlc .mqd-size{font-weight:700;font-size:13px;min-height:1.6em}", D.head);
    D.addEventListener("visibilitychange", function () { if (JOB && !JOB.finished) wake(true); });
    opt.button.onclick = open;
    var done; try { done = localStorage.getItem("mq_dl_tip"); } catch (e) {}
    if (done) return;
    var tip = mk("div", "", "", opt.root); tip.id = "mqDlTip";
    mk("p", "", tx("جديد: استمع بلا إنترنت! اضغط زر التنزيل ⬇ بجانب البحث، واختر الشيخ، ونزّل سورة أو المصحف كاملًا.", "New: listen offline! Tap ⬇ next to Search, pick a reciter, and download a surah or the whole Quran."), tip);
    mk("button", "", tx("فهمت", "Got it"), tip).onclick = seen;
  }
  /* تنزيل قائمة ملفات بمحرك التنزيل نفسه (استكمال وإعادة محاولة). progress(من ٠ إلى ١). يستعمله «اختباري» */
  function grab(urls, progress) {
    var job = { stop: false, ctrls: [], wake: [] }, items = urls.map(function (u) { return { u: abs(u), got: 0, size: 0, done: false }; });
    function tell() { progress(items.reduce(function (a, it) { return a + (it.done ? 1 : it.size ? Math.min(.99, it.got / it.size) : 0); }, 0) / items.length); }
    var iv = setInterval(tell, 300);
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    return caches.open(CN).then(function (c) {
      return pool(items, 4, function (it) {
        if (job.stop) return Promise.resolve();
        return c.match(it.u).then(function (m) { return m || (/[.]mp3$/.test(it.u) ? streamFile(job, c, it) : fetchFile(job, it).then(function (res) { return c.put(it.u, res); })); }).then(function () { it.done = true; });
      });
    }).then(function () { clearInterval(iv); tell(); }, function (e) { clearInterval(iv); stop(job); throw e; });
  }
  G.MQOffline = { init: init, grab: grab, show: function () { if (O) open(); } };
})(window);
