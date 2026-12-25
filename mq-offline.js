/* تنزيل التلاوة للاستماع بلا إنترنت. الملفات في مخزن «mq-audio-v1» الدائم، ويقدّمها sw.js للمشغّل */
(function (G) {
  "use strict";
  var CN = "mq-audio-v1", D = document, JOB = null, O = null, box = null;
  function tx(a, e) { return O.en ? e : a; }
  function mk(tag, cls, t, par) { var x = D.createElement(tag); x.className = cls || ""; if (t) x.textContent = t; if (par) par.appendChild(x); return x; }
  function abs(u) { return new URL(u, location.href).href; }
  function surahs(n) { var a = [], i; if (n) return [n]; for (i = 1; i <= 114; i++) a.push(i); return a; }
  function files(id, s) { return G.IkAudio.files(id, s, O.count(s)).map(abs); }
  function seen() { try { localStorage.setItem("mq_dl_tip", "1"); } catch (e) {} var t = D.getElementById("mqDlTip"); if (t) t.remove(); }

  function download(r, n, redraw) {
    var list = [], i = 0, job = JOB = { id: r.id, done: 0, total: 0, stop: false, msg: "" };
    surahs(n).forEach(function (s) {
      list = list.concat(files(r.id, s));
      O.pages(s).forEach(function (p) { list.push(abs("fonts/p" + ("00" + p).slice(-3) + ".woff")); });
    });
    if (r.tm) list.push(abs(r.tm));
    list = list.filter(function (u, k) { return list.indexOf(u) === k; });
    job.total = list.length;
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    caches.open(CN).then(function (c) {
      function next() {
        if (job.stop || i >= list.length) return Promise.resolve();
        var u = list[i++];
        return c.match(u).then(function (m) {
          if (m) return;
          return fetch(u, { mode: "cors" }).then(function (res) { if (res.status !== 200) throw new Error("http"); return c.put(u, res); });
        }).then(function () { job.done++; redraw(); return next(); });
      }
      return Promise.all([next(), next(), next()]);
    }).then(function () { if (JOB === job) JOB = null; redraw(); }, function (e) {
      job.stop = true;
      job.msg = e && e.name === "QuotaExceededError" ? tx("لا توجد مساحة كافية في الجهاز.", "Not enough storage.") : tx("تعذّر التنزيل. تحقّق من الإنترنت ثم أعد المحاولة، وسيكمل من حيث توقف.", "Download failed. Check your connection and retry; it resumes where it stopped.");
      redraw();
    });
    redraw();
  }

  function remove(r, redraw) {
    caches.open(CN).then(function (c) {
      var all = []; surahs(0).forEach(function (s) { all = all.concat(files(r.id, s)); });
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
    mk("button", "", "✕", head).onclick = function () { box.remove(); box = null; };
    mk("p", "", tx("اختر المصحف كاملًا أو سورة، ثم اضغط «تنزيل» عند الشيخ الذي تريده. المصحف كاملًا كبير الحجم (مئات الميغابايت أو أكثر)، فالأفضل تنزيله عبر الواي فاي.", "Choose the whole Quran or one surah, then tap Download under a reciter. The whole Quran is large (hundreds of MB or more), so use Wi‑Fi."), box);
    if (!G.caches) { mk("p", "", tx("جهازك لا يدعم التنزيل.", "Your device doesn't support downloads."), box); return; }
    var sel = mk("select", "", "", box), k, o;
    for (k = 0; k <= 114; k++) { o = mk("option", "", k ? tx("سورة ", "Surah ") + O.name(k) : tx("المصحف كاملًا", "Whole Quran"), sel); o.value = k; }
    sel.value = O.current();
    var grid = mk("div", "mq-dlg", "", box), draws = [];
    function redraw() {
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
      var st = mk("small", "", "", card), go = mk("button", "", "", card), del = mk("button", "", tx("حذف", "Delete"), card);
      go.onclick = function () {
        if (JOB && !JOB.stop) { if (JOB.id === r.id) { JOB.stop = true; JOB = null; redraw(); } return; }
        download(r, +sel.value, redraw);
      };
      del.onclick = function () { if (del.dataset.ok) { del.dataset.ok = ""; del.textContent = tx("حذف", "Delete"); remove(r, redraw); } else { del.dataset.ok = 1; del.textContent = tx("تأكيد الحذف؟", "Confirm delete?"); } };
      draws.push(function (have) {
        function full(s) { return files(r.id, s).every(function (u) { return have[u]; }); }
        var got = surahs(0).filter(full).length, n = +sel.value, ready = n ? full(n) : got === 114;
        var mine = JOB && JOB.id === r.id, busy = mine && !JOB.stop;
        st.textContent = busy ? tx("جارٍ التنزيل ", "Downloading ") + Math.floor(100 * JOB.done / JOB.total) + "%" : mine && JOB.msg ? JOB.msg : got ? tx("المنزَّل: ", "Saved: ") + got + tx(" من 114 سورة", " of 114 surahs") : "";
        go.textContent = busy ? tx("إيقاف التنزيل", "Stop") : ready ? tx("✓ منزَّلة", "✓ Saved") : tx("⬇ تنزيل", "⬇ Download");
        go.disabled = !busy && (ready || !!(JOB && !JOB.stop));
        del.hidden = busy || !surahs(0).some(function (s) { return files(r.id, s).some(function (u) { return have[u] && !/001001\.mp3$/.test(u); }); });
      });
    });
    sel.onchange = redraw; redraw();
  }

  function init(opt) {
    O = opt;
    var st = mk("style", "", ".mq-dl{position:absolute;inset:0;z-index:60;overflow:auto;padding:calc(12px + env(safe-area-inset-top,0px)) 12px 24px;background:var(--mq-bg);color:var(--mq-ink)}.mq-dlh{display:flex;justify-content:space-between;align-items:center}.mq-dl button,.mq-dl select,#mqDlTip button{font:inherit;font-size:13px;padding:6px 10px;border-radius:8px}.mq-dlg{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;margin-top:10px}.mq-dlc{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:10px;border:1px solid var(--mq-line);border-radius:12px}.mq-dlc img{width:64px;height:64px;border-radius:50%;object-fit:cover}#mqDlTip{position:absolute;z-index:40;left:12px;right:12px;top:calc(64px + env(safe-area-inset-top,0px));padding:12px;border-radius:12px;background:var(--mq-bar);color:var(--mq-ink);border:2px solid var(--mq-acc)}", D.head);
    opt.button.onclick = open;
    var done; try { done = localStorage.getItem("mq_dl_tip"); } catch (e) {}
    if (done) return;
    var tip = mk("div", "", "", opt.root); tip.id = "mqDlTip";
    mk("p", "", tx("جديد: استمع بلا إنترنت! اضغط زر التنزيل ⬇ بجانب البحث، واختر الشيخ، ونزّل سورة أو المصحف كاملًا.", "New: listen offline! Tap ⬇ next to Search, pick a reciter, and download a surah or the whole Quran."), tip);
    mk("button", "", tx("فهمت", "Got it"), tip).onclick = seen;
  }
  G.MQOffline = { init: init };
})(window);
