/* تنبيهات التجويد «للتحقّق»: رسالة لا توقف التلاوة، وسجلّ يُعرض بعدها.
   لا يكشف الأخطاء بنفسه: محرك التحليل يستدعي TjAlert.report({s,a,w,word,rule}) */
(function (G) {
  "use strict";
  var KEY = "tj_alert_log", RULES = { ghunna: "الغنّة", madd: "المدّ", qalqala: "القلقلة" };
  var NOTE = "تنبيه آلي قد يخطئ، ولا يغني عن معلّم متقن.";
  var cur = null, seen = {}, timer, demo = /[?&]tjdemo=1/.test(location.search);
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function save() {
    if (!cur || demo || !cur.items.length) return;
    try { var all = load().filter(function (x) { return x.t !== cur.t; }); all.unshift(cur); localStorage.setItem(KEY, JSON.stringify(all.slice(0, 20))); } catch (e) {}
  }
  function el(tag, cls, text, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; if (parent) parent.appendChild(e); return e; }
  function css() {
    if (document.getElementById("tjaCss")) return;
    el("style", "", ".tja-msg{position:fixed;top:calc(12px + env(safe-area-inset-top,0px));left:12px;right:12px;z-index:9998;margin:auto;max-width:420px;padding:10px 14px;border-radius:12px;background:#0f4c43;color:#ffe08a;text-align:center;font-weight:700;pointer-events:none}" +
      ".tja-dlg{width:min(440px,92vw);max-height:80vh;border:0;border-radius:16px;padding:16px;background:#0f4c43;color:#fff}.tja-dlg::backdrop{background:#0009}" +
      ".tja-row{padding:10px 0;border-bottom:1px solid #fff3}.tja-row b{color:#ffe08a}.tja-dlg small{display:block;opacity:.8}" +
      ".tja-btn{margin-top:10px;padding:8px 16px;border:0;border-radius:10px;background:#e9c85a;color:#222;font:inherit;font-weight:700}", document.head).id = "tjaCss";
  }
  function toast(text) {
    css();
    var m = document.querySelector(".tja-msg") || el("div", "tja-msg", "", document.body);
    m.setAttribute("role", "status"); m.textContent = text; m.hidden = false;
    clearTimeout(timer); timer = setTimeout(function () { m.hidden = true; }, 3500);
  }
  function report(x) {
    if (!cur || !x || !RULES[x.rule]) return false;
    var k = [x.s, x.a, x.w, x.rule].join(":"); if (seen[k]) return false; seen[k] = 1;
    cur.items.push({ s: x.s, a: x.a, w: x.w, word: String(x.word || ""), rule: x.rule }); save();
    toast("تجويد للتحقّق — «" + (x.word || "") + "»: " + RULES[x.rule]);
    return true;
  }
  function show(sess) {
    css();
    var d = el("dialog", "tja-dlg", "", document.body); d.dir = "rtl";
    el("h3", "", "سجلّ التجويد للتحقّق", d); el("small", "", NOTE, d);
    var list = sess ? [sess] : load();
    if (!list.length) el("p", "", "لا توجد تنبيهات محفوظة.", d);
    list.forEach(function (s) {
      el("small", "", new Date(s.t).toLocaleString("ar"), d);
      s.items.forEach(function (i) {
        var r = el("div", "tja-row", "", d); el("b", "", "«" + i.word + "» ", r);
        el("span", "", RULES[i.rule] || "", r); el("small", "", "سورة " + i.s + "، آية " + i.a, r);
      });
    });
    el("button", "tja-btn", "إغلاق", d).onclick = function () { d.close(); };
    d.addEventListener("close", function () { d.remove(); });
    d.showModal();
  }
  function start() {
    if (cur) return;
    cur = { t: Date.now(), items: [] }; seen = {};
    if (demo) setTimeout(function () { report({ s: 1, a: 7, w: 9, word: "الضَّالِّينَ", rule: "madd" }); }, 3000);
  }
  function finish() {
    var s = cur; cur = null;
    if (s && s.items.length) show(s);
  }
  G.TjAlert = { start: start, finish: finish, report: report, show: function () { show(); } };
})(window);
