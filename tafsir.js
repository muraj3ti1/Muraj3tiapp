/* نافذة تفسير الآية: الميسر في غريب القرآن */
(function () {
  var data, box, host, key, name;
  var css = ".tf{position:absolute;inset:0;z-index:30;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.5);direction:rtl;touch-action:pan-y}" +
    ".tf-c{width:100%;max-width:620px;height:72%;display:flex;flex-direction:column;background:var(--mq-bg);color:var(--mq-ink);border-radius:22px 22px 0 0;border-top:3px solid var(--mq-acc);overflow:hidden}" +
    ".tf-h{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;padding:8px 10px;border-bottom:1px solid var(--mq-line);text-align:center}.tf-h small{display:block;font-size:12px;opacity:.75}" +
    ".tf-n{display:block;font-family:SurahNames;font-size:38px;line-height:1.5;white-space:nowrap}" +
    ".tf-b{flex:1;overflow:auto;padding:4px 18px 16px;overscroll-behavior:contain}.tf-w{padding:14px 0;border-bottom:1px solid var(--mq-line)}" +
    ".tf-w b{display:block;font-family:'Amiri Quran','Amiri',serif;font-weight:400;font-size:25px;line-height:2;color:var(--mq-acc)}.tf-w p{margin:0;font-size:17px;line-height:1.95}" +
    ".tf-f{display:flex;gap:10px;padding:10px 14px calc(env(safe-area-inset-bottom,0px) + 10px);border-top:1px solid var(--mq-line)}" +
    ".mq .tf button{min-height:44px;border-radius:12px;border:1px solid var(--mq-line);background:var(--mq-bar);color:var(--mq-ink);font:700 15px Cairo,Tahoma,sans-serif}.mq .tf-f button{flex:1}.mq .tf button:disabled{opacity:.4}";
  function el(tag, cls, text) { var e = document.createElement(tag); e.className = cls || ""; if (text) e.textContent = text; return e; }
  function btn(text, fn, label) { var b = el("button", "", text); b.type = "button"; b.onclick = fn; if (label) b.setAttribute("aria-label", label); return b; }
  function load() {
    return data ? Promise.resolve(data) : fetch("data/gharib.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { return (data = d); });
  }
  function close() { if (box) box.remove(); box = null; }
  function draw() {
    var p = key.split(":"), s = +p[0], a = +p[1], card = box.firstChild; card.textContent = "";
    var h = el("div", "tf-h"), t = el("div"), n = el("span", "tf-n", String.fromCharCode(0xE000 + s)), body = el("div", "tf-b");
    n.setAttribute("role", "img"); n.setAttribute("aria-label", name);
    t.appendChild(n); t.appendChild(el("small", "", "الآية " + a.toLocaleString("ar-EG") + " — الميسر في غريب القرآن"));
    h.appendChild(btn("✕", close, "إغلاق")); h.appendChild(t); card.appendChild(h); card.appendChild(body);
    if (!data) {
      body.appendChild(el("p", "", "جارٍ التحميل…"));
      load().then(function () { if (box) draw(); }, function () {
        if (!box) return;
        body.textContent = "تعذّر تحميل التفسير. تأكد من الاتصال بالإنترنت ثم أعد المحاولة.";
        body.appendChild(btn("إعادة المحاولة", draw));
      });
      return;
    }
    var v = data[key], words = typeof v === "string" ? data[v] : v;
    if (!words || !words.length) body.appendChild(el("p", "", "لم يرد في هذه الآية لفظ غريب في هذا الكتاب."));
    else words.forEach(function (w) { var d = el("div", "tf-w"); d.appendChild(el("b", "", "﴿" + w[0] + "﴾")); d.appendChild(el("p", "", w[1])); body.appendChild(d); });
    var f = el("div", "tf-f");
    [["الآية السابقة", a - 1], ["الآية التالية", a + 1]].forEach(function (x) {
      var k = s + ":" + x[1], b = btn(x[0], function () { key = k; draw(); }); b.disabled = !(k in data); f.appendChild(b);
    });
    card.appendChild(f);
  }
  window.Tafsir = {
    open: function (parent, k, surah) {
      close(); key = k; name = surah; host = parent;
      if (!document.getElementById("tfCss")) { var st = el("style", "", css); st.id = "tfCss"; document.head.appendChild(st); }
      box = el("div", "tf"); box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.appendChild(el("div", "tf-c"));
      ["pointerdown", "pointermove", "pointerup", "touchstart", "touchmove", "touchend", "keydown"].forEach(function (ev) {
        box.addEventListener(ev, function (e) { e.stopPropagation(); if (ev === "keydown" && e.key === "Escape") close(); });
      });
      box.addEventListener("click", function (e) { e.stopPropagation(); if (e.target === box) close(); });
      host.appendChild(box); draw(); var x = box.querySelector("button"); if (x) x.focus();
    }
  };
})();
