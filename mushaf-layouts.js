/* مخطط المصحف: إضافة مستقلة تتيح للمستخدم اختيار مخطط الصفحات (أسطر كل صفحة) من ملف mushaf-layouts.json.
   - لا تعدّل ملفات التطبيق: تُحمَّل بسطر واحد من device.js، وتعترض تعريف window.QV4 فتبدّل أسطر الصفحات (L) وكلمات الصفحة (W) قبل أن يستعملها التطبيق.
   - المخطط الافتراضي (QPC v4 تجويد ملوّن) هو المضمَّن في التطبيق بخطوط صفحاته، فلا يُبدَّل شيء عند اختياره.
   - المخططات الأخرى تُرسم بنص القرآن (data/quran-text.json) بخط نصّي، لأن خطوط صفحاتها غير مضمّنة؛ لذا لا ألوان تجويد فيها.
   - تقبل المخططات ذات ٦٠٤ صفحة فقط (كل منطق التطبيق: الأجزاء والخطط والتقدّم مبني على ٦٠٤).
   - الاختيار محفوظ في localStorage["mlayout"] ("" = الافتراضي) ويُطبَّق بإعادة تحميل الصفحة. */
(function (G) {
  "use strict";
  var KEY = "mlayout", LAY_URL = "mushaf-layouts.json", TXT_URL = "data/quran-text.json", DEFAULT_ID = "19";
  var D = G.document, LS = null;
  try { LS = G.localStorage; } catch (e) {}
  var state = { active: "", error: "", list: null };

  function getSel() { try { return (LS && LS.getItem(KEY)) || ""; } catch (e) { return ""; } }
  function setSel(v) { try { if (LS) { if (v) LS.setItem(KEY, v); else LS.removeItem(KEY); } } catch (e) {} }
  function abs(u) { return new URL(u, G.location.href).href; }
  function getSync(u) {
    var x = new XMLHttpRequest();
    x.open("GET", abs(u), false); x.send(null);
    if ((x.status !== 200 && x.status !== 0) || !x.responseText) throw new Error(u + " (" + x.status + ")");
    return x.responseText;
  }
  function digits(n) { return String(n).replace(/\d/g, function (d) { return "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669".charAt(+d); }); }

  /* قائمة المخططات الصالحة للاختيار: ٦٠٤ صفحة، وبغير المضمَّن */
  function metaOf(lj) {
    var out = [];
    Object.keys(lj.layouts || {}).forEach(function (id) {
      var l = lj.layouts[id];
      if (l && l.pages === 604 && id !== DEFAULT_ID) out.push({ id: id, name: l.name_ar || l.name || id });
    });
    return out;
  }

  /* يبني أسطر الصفحات (L) وكلمات الصفحة (W) لمخطط على أرقام كلمات التطبيق نفسها (عدد كلمات كل آية في AY مع علامة نهايتها) */
  function compile(QV, lay, tx) {
    var AY = QV.AY, SU = QV.SU, total = QV.W.length, base = {}, keys = [], id = 0, k = 0, s, a;
    for (s = 1; s <= SU.length; s++) for (a = 1; a <= SU[s - 1]; a++) { base[s + ":" + a] = id; keys.push(s + ":" + a); id += AY[k++]; }
    if (id !== total) throw new Error("عدد الكلمات لا يطابق بيانات التطبيق");
    function pos(key) {
      var p = key.split(":"), b = base[p[0] + ":" + p[1]], w = +p[2];
      if (b === undefined || !(w >= 1)) throw new Error("موضع كلمة غير معروف: " + key);
      return b + w;
    }
    var L = [], sum = 0;
    lay.L.forEach(function (pg) {
      var n = 15; pg.forEach(function (l) { if (l[0] > n) n = l[0]; });
      var row = [], i; for (i = 0; i < n; i++) row.push(0);
      pg.forEach(function (l) {
        var v;
        if (l[1] === "a") { v = pos(l[4]) - pos(l[3]) + 1; if (v < 1) throw new Error("نطاق كلمات معكوس"); sum += v; }
        else if (l[1] === "s") v = -1; else v = -2;
        row[l[0] - 1] = v;
      });
      L.push(row);
    });
    if (L.length !== 604) throw new Error("عدد الصفحات " + L.length);
    if (sum !== total) throw new Error("الأسطر لا تغطي كل الكلمات (" + sum + "/" + total + ")");
    var W = new Array(total);
    keys.forEach(function (key, ix) {
      var c = AY[ix], b = base[key], m = c - 1, tk = String(tx[key] || "").split(/\s+/).filter(Boolean), n = tk.length, w;
      for (w = 1; w <= m; w++) W[b + w - 1] = tk.slice(Math.floor((w - 1) * n / m), Math.floor(w * n / m)).join(" ");
      W[b + c - 1] = "\u06DD" + digits(key.split(":")[1]);
    });
    return { L: L, W: W };
  }

  function css() {
    var st = D.createElement("style");
    st.textContent =
      "html[data-mlay] .mq-pg{font-family:'Amiri Quran','Amiri','Noto Naskh Arabic',serif!important;font-palette:normal}" +
      "html[data-mlay] .mq-pg .mq-l{line-height:1.55}" +
      "#mqLayRow select{width:100%;margin-top:6px}#mqLayRow .mq-ln{font-size:12.5px;opacity:.75;margin-top:6px;line-height:1.7}";
    (D.head || D.documentElement).appendChild(st);
  }

  function apply(QV) {
    var sel = getSel();
    if (!sel || sel === DEFAULT_ID || !QV || !QV.W || !QV.AY) return;
    try {
      var lj = JSON.parse(getSync(LAY_URL)), lay = lj.layouts && lj.layouts[sel];
      if (!lay || lay.pages !== 604) throw new Error("المخطط غير متاح");
      state.list = metaOf(lj);
      var r = compile(QV, lay, JSON.parse(getSync(TXT_URL)));
      QV.L = r.L; QV.W = r.W;   /* التبديل في آخر خطوة: إن فشل شيء قبلها بقي المضمَّن */
      state.active = sel;
      D.documentElement.setAttribute("data-mlay", sel);
      css();
    } catch (e) { state.error = String((e && e.message) || e); }
  }

  /* اعتراض تعريف window.QV4 (يُعرَّف لاحقًا في index.html) لتبديل بياناته قبل أي استعمال */
  var real = G.QV4;
  if (real) apply(real);
  else Object.defineProperty(G, "QV4", {
    configurable: true, enumerable: true,
    get: function () { return real; },
    set: function (v) {
      real = v;
      try { apply(v); } catch (e) {}
      Object.defineProperty(G, "QV4", { value: v, writable: true, configurable: true, enumerable: true });
    }
  });

  /* ===== الواجهة: صف «مخطط المصحف» في إعدادات «مصحفي» ===== */
  var EN = function () { return G.LANG === "en"; };
  var TXT = {
    ar: { lb: "مخطط المصحف", def: "الافتراضي — بخط الصفحات وألوان التجويد", note: "هذا المخطط يُعرض بخط نصّي وبلا ألوان التجويد. اختر «الافتراضي» لخط المصحف الملوّن.", err: "تعذّر تحميل المخطط، فيُعرض الافتراضي." },
    en: { lb: "Mushaf layout", def: "Default — page fonts with tajweed colours", note: "This layout uses a text font and has no tajweed colours. Choose Default for the coloured mushaf font.", err: "The layout could not be loaded; showing the default." }
  };
  function T() { return EN() ? TXT.en : TXT.ar; }

  function fillSelect(sel, list) {
    var cur = getSel(), t = T(), h = '<option value="">' + t.def + "</option>";
    list.forEach(function (o) { h += '<option value="' + o.id + '">' + o.name.replace(/</g, "&lt;") + "</option>"; });
    sel.innerHTML = h;
    sel.value = list.some(function (o) { return o.id === cur; }) ? cur : "";
    var note = D.getElementById("mqLayNote");
    if (note) note.textContent = state.error ? t.err : (state.active ? t.note : "");
  }
  function loadList(cb) {
    if (state.list) return cb(state.list);
    fetch(abs(LAY_URL)).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { state.list = metaOf(j); cb(state.list); }, function () { cb([]); });
  }
  function mount() {
    var sh = D.getElementById("mqSh"); if (!sh || D.getElementById("mqLay")) return !!sh;
    var ft = sh.querySelector(".mq-ft"); if (!ft) return true;
    var row = D.createElement("div"); row.className = "mq-row col"; row.id = "mqLayRow";
    row.innerHTML = '<span class="mq-lb">' + T().lb + '</span><select id="mqLay" aria-label="' + T().lb + '"></select><div class="mq-ln" id="mqLayNote"></div>';
    sh.insertBefore(row, ft);
    var sel = D.getElementById("mqLay");
    fillSelect(sel, state.list || []);
    loadList(function (list) { fillSelect(sel, list); });
    sel.addEventListener("change", function () { setSel(sel.value); G.location.reload(); });
    return true;
  }
  function watch() {
    var t = 0, ob;
    function tick() { t = 0; if (mount() && ob) { ob.disconnect(); var sh = D.getElementById("mqSh"); if (sh) { ob = new MutationObserver(function () { if (!t) t = setTimeout(tick, 120); }); ob.observe(sh, { childList: true }); } } }
    ob = new MutationObserver(function () { if (!t) t = setTimeout(tick, 120); });
    ob.observe(D.documentElement, { childList: true, subtree: true });
    tick();
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", watch); else watch();

  G.MLAYOUT = { get: getSel, set: function (v) { setSel(v); G.location.reload(); }, state: state, compile: compile };
})(window);
