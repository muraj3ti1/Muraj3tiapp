/* فحص التلاوة: «وضع النطق» في محرك Tilawa (حركات ومخارج وشدة ومدود وتفخيم وغنّة وقلقلة).
   ملاحظاته بلون مختلف عن أخطاء الحفظ، ولا تُحسب الكلمة خطأً. تجريبي. */
(function (G) {
  "use strict";
  var ON = "tj_pron", OK = "tj_pron_ok", LOG = "tj_pron_log", items = [], chip = null, line = null, state = "", seen = [], misses = {}, asked = false;
  var NOTE = "الفحص تجريبي، قد يخطئ وقد تفوته أخطاء، ولا يغني عن معلّم متقن.";
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function el(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; if (parent) parent.appendChild(e); return e; }
  function css() {
    if (document.getElementById("tjc-css")) return;
    el("style", "", ".tjc-note{background:rgba(142,68,173,.18)!important;box-shadow:inset 0 -3px 0 #8e44ad;border-radius:4px}" +
      ".tjc-bar{display:flex;gap:6px;margin-top:4px}.tjc-bar button{all:unset;cursor:pointer;border:1px solid #8e44ad;border-radius:99px;color:#8e44ad;font:600 11px/1.6 Cairo,Tahoma,sans-serif;padding:1px 10px;white-space:nowrap}.tjc-bar button[aria-pressed=true]{background:#8e44ad;color:#fff}.tjc-bar button:focus-visible{outline:2px solid #8e44ad;outline-offset:2px}" +
      ".tjc-st{font:700 12px/1.8 Cairo,Tahoma,sans-serif;border-radius:8px;padding:2px 10px;margin-top:4px;width:fit-content}.tjc-st[hidden]{display:none}.tjc-st.live{background:#1b7f4b;color:#fff}.tjc-st.live:before{content:\"\";display:inline-block;width:8px;height:8px;border-radius:50%;background:#fff;margin-inline-end:6px;animation:tjc-p 1.2s infinite alternate}@keyframes tjc-p{to{opacity:.25}}@media (prefers-reduced-motion:reduce){.tjc-st.live:before{animation:none}}.tjc-st.wait{background:#fff1c2;color:#4a3200}.tjc-st.off{background:#f6d5d1;color:#7a1f14}" +
      ".tjc{border:0;border-radius:20px;padding:20px;width:min(92vw,420px);max-height:80vh;overflow:auto;background:#fbf8ec;color:#173d2c;font-family:Cairo,Tahoma,sans-serif;line-height:1.8}.tjc::backdrop{background:#0008}.tjc h3{margin:0 0 8px}" +
      ".tjc .w{background:#fff1c2;border:2px solid #c8870a;color:#4a3200;border-radius:12px;padding:8px 12px;font-weight:700}.tjc li{margin:8px 0;list-style:none}.tjc i{font-style:normal;font-size:30px;color:#8e44ad;margin-inline-end:8px}.tjc button{border:1px solid #0f4c43;border-radius:99px;padding:6px 18px;font:700 14px Cairo,Tahoma,sans-serif;background:#0f4c43;color:#fff;margin:8px 0 0 8px}.tjc button.no{background:transparent;color:#0f4c43}", document.head).id = "tjc-css";
  }
  function dialog(title) {
    css();
    var d = el("dialog", "tjc", "", document.body); d.dir = "rtl";
    el("h3", "", title, d); el("p", "w", "تنبيه مهم: " + NOTE, d);
    d.addEventListener("close", function () { d.remove(); });
    return d;
  }
  function close(d, text) { var b = el("button", "no", text, d); b.onclick = function () { d.close(); }; }
  function label(c) {
    c = String(c);
    var m = [[/long_vowel|vowel_length|madd/, "المدّ"], [/vowel|harak/, "الحركة"], [/shadd|gemin/, "الشدّة"], [/ghunn/, "الغنّة"], [/qalq/, "القلقلة"], [/tafkh|tarq/, "التفخيم والترقيق"], [/conson|makhraj|letter/, "مخرج الحرف"]];
    for (var i = 0; i < m.length; i++) if (m[i][0].test(c)) return "راجع " + m[i][1];
    return "راجع النطق";
  }
  function supported() { var T = G.MTilawa; return !!(T && T.supported()); }
  function on() { return get(ON) === "1" && supported() && G.MTilawa.installed(); }
  function paint() { if (!chip) return; var v = on(); chip.textContent = v ? "✓ فحص التلاوة" : "فحص التلاوة"; chip.setAttribute("aria-pressed", v); }
  /* علامة حالة الفحص: wait يتجهّز، live يعمل، off لا يعمل الآن */
  var TXT = { wait: "جارٍ تجهيز فحص التلاوة…", live: "فحص التلاوة يعمل", off: "الفحص لا يعمل الآن: المسمّع يستخدم تعرّف الهاتف" };
  function paintState() {
    if (!line) return;
    line.hidden = !state; line.className = "tjc-st " + state;
    line.textContent = state ? TXT[state] + (state === "live" && seen.length ? " · تابع " + seen.length.toLocaleString("ar-EG") + " من الكلمات" : "") : "";
  }
  function live(s) { state = s; paintState(); }
  function set(v) { put(ON, v ? "1" : "0"); paint(); if (G.MCheck.onToggle) G.MCheck.onToggle(); }
  function tell(title, text) { var d = dialog(title); el("p", "", text, d); close(d, "حسنًا"); d.showModal(); }
  function ask() {
    if (!supported()) { var x = dialog("فحص التلاوة"); el("p", "", "الفحص غير متاح على هذا الجهاز. التسميع يعمل بدونه كالمعتاد.", x); close(x, "إغلاق"); return x.showModal(); }
    var T = G.MTilawa, need = !T.installed();
    if (need && T.state().state === "downloading") return tell("التنزيل جارٍ", "محرك التسميع يُنزَّل الآن. اضغط «فحص التلاوة» بعد اكتماله.");
    var d = dialog("هل تريد تشغيل «فحص التلاوة»؟");
    el("p", "", "أثناء التسميع يعلّم بالبنفسجي كلمة قد تحتاج إلى مراجعة في حركتها أو مخرجها أو شدّتها أو مدّها أو غنّتها أو قلقلتها. لا يوقفك، ولا يحسبها خطأ حفظ. وعند «إيقاف» تظهر القائمة.", d);
    el("p", "", "الاختيار لك: التسميع يعمل كاملًا بدونه." + (need ? " ويلزم تنزيل محرك التسميع (نحو ٣٥ ميجابايت)، ويُفضَّل بشبكة واي فاي." : ""), d);
    if (T.weak()) el("p", "w", "هاتفك يعمل بوضع الجهاز الضعيف: قد يتأخر التتبع أو يسخن الهاتف. إن أزعجك ذلك فأطفئ الفحص.", d);
    var st = el("p", "", "", d), yes = el("button", "", need ? "نعم، نزّله" : "نعم، شغّله", d);
    close(d, "لا، أسمّع بدونه");
    var no = d.lastChild;
    function progress(e) { if (e.detail && e.detail.state === "downloading") st.textContent = "جارٍ التنزيل… " + Number(e.detail.pct).toLocaleString("ar-EG") + "٪. يمكنك إخفاء هذه النافذة وسيتابع التنزيل، فأبقِ التطبيق مفتوحًا."; }
    function stopProgress() { document.removeEventListener("mtilawa", progress); }
    yes.onclick = function () {
      put(OK, "1");
      if (!need) { set(true); return d.close(); }
      yes.disabled = true; yes.hidden = true; no.textContent = "إخفاء وإكمال التنزيل";
      st.textContent = "جارٍ التنزيل… يمكنك إخفاء هذه النافذة وسيتابع التنزيل، فأبقِ التطبيق مفتوحًا.";
      document.addEventListener("mtilawa", progress);
      T.download().then(function () {
        stopProgress();
        if (d.open) { set(true); return d.close(); }
        put(ON, "1"); paint();   /* النافذة مخفية: لا نقطع تلاوة جارية، ويبدأ الفحص من الضغطة التالية على الميكروفون */
        tell("اكتمل التنزيل", "فُعّل «فحص التلاوة»، ويبدأ من ضغطتك التالية على الميكروفون.");
      }, function () {
        stopProgress();
        if (!d.open) return tell("تعذّر التنزيل", "تأكد من الإنترنت ثم اضغط «فحص التلاوة» لإعادة المحاولة.");
        yes.disabled = false; yes.hidden = false; no.textContent = "لا، أسمّع بدونه"; st.textContent = "تعذّر التنزيل. تأكد من الإنترنت ثم أعد المحاولة.";
      });
    };
    d.showModal();
  }
  function show(list, title) {
    var d = dialog(title), ul = el("ul", "", "", d); ul.style.padding = 0;
    if (!list.length) el("p", "", "لا توجد مواضع. وهذا لا يعني أن التلاوة سليمة تمامًا.", d);
    list.forEach(function (it) { var li = el("li", "", "", ul), w = el("i", "", it.w, li); w.style.fontFamily = it.f; if (it.m) w.style.color = "#c0392b"; el("span", "", it.t + " · " + it.k, li); });
    close(d, "إغلاق"); d.showModal();
  }
  function log() { try { return JSON.parse(get(LOG)) || []; } catch (e) { return []; } }
  G.MCheck = {
    on: on, ask: ask, live: live,
    heard: function (key) { if (state !== "live" && state !== "wait") return; state = "live"; if (seen.indexOf(key) < 0) seen.push(key); paintState(); },
    mount: function (box) {
      if (!box) return; css();
      var bar = el("div", "tjc-bar", "", box);
      chip = el("button", "", "", bar); chip.type = "button"; paint();
      chip.onclick = function () { if (on()) set(false); else if (supported() && G.MTilawa.installed() && get(OK) === "1") set(true); else ask(); };
      var l = el("button", "", "سجلّ الأخطاء", bar); l.type = "button";
      l.onclick = function () { show(log(), "سجلّ الأخطاء"); };
      line = el("div", "tjc-st", "", box); line.setAttribute("role", "status"); paintState();
    },
    /* أخطاء الحفظ (الكلمات الحمراء): تُجمع عبر الصفحات حتى «إيقاف»، وتُحذف إن صحّحها القارئ */
    miss: function (id, word, key) { if (!misses[id]) misses[id] = { k: key, w: word.textContent, f: getComputedStyle(word).fontFamily, t: "خطأ حفظ", m: 1 }; },
    unmiss: function (id) { delete misses[id]; },
    stopped: function () { asked = true; },   /* القارئ ضغط «إيقاف»: نعرض السجل ولو كان خاليًا */
    note: function (word, key, cls) {
      if (!word) return; css();
      var t = label(cls); word.classList.add("tjc-note"); word.title = t;
      if (!items.some(function (i) { return i.el === word && i.t === t; })) items.push({ el: word, k: key, w: word.textContent, f: getComputedStyle(word).fontFamily, t: t });
    },
    unnote: function (word) { if (!word) return; word.classList.remove("tjc-note"); items = items.filter(function (i) { return i.el !== word; }); },
    end: function () {
      var n = seen.length, was = asked; seen = []; asked = false; live("");
      var list = Object.keys(misses).map(function (id) { return misses[id]; }).concat(items.map(function (i) { return { k: i.k, w: i.w, f: i.f, t: i.t }; }));
      misses = {}; items = [];
      if (list.length) { put(LOG, JSON.stringify(list.concat(log()).slice(0, 100))); return show(list, "سجل الأخطاء"); }
      if (was || n) {
        var d = dialog("سجل الأخطاء");
        el("p", "", n ? "لم تُسجَّل أخطاء. الفحص تابع " + n.toLocaleString("ar-EG") + " من الكلمات، وهذا لا يعني أن التلاوة سليمة تمامًا." : "لم تُسجَّل أخطاء حفظ. فحص التجويد لم يعمل في هذه التلاوة.", d);
        close(d, "إغلاق"); d.showModal();
      }
    }
  };
})(window);
