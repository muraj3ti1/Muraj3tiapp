/* يبدّل الإيموجي في كل التطبيق بأيقونات متدرّجة بنمط الطائر */
(function () {
  "use strict";
  var S = window.SafwaStage, D = document; if (!S) return;
  function p(d, g) { return '<path d="' + d + '" fill="url(#' + g + ')"/>'; }
  function l(d, g, w) { return '<path d="' + d + '" fill="none" stroke="url(#' + g + ')" stroke-width="' + (w || 8) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  var X = {
    check: l("M8 34l16 16 32-36", "gG", 11), cross: l("M14 14l36 36", "gM", 10) + l("M50 14L14 50", "gP", 10),
    play: p("M14 8q0-6 6-3l36 22q5 5 0 9L20 59q-6 3-6-3z", "gT") + p("M14 32h45q0 2-3 4L20 59q-6 3-6-3z", "gB"),
    pause: p("M14 6h12q3 0 3 3v46q0 3-3 3H14q-3 0-3-3V9q0-3 3-3z", "gT") + p("M38 6h12q3 0 3 3v46q0 3-3 3H38q-3 0-3-3V9q0-3 3-3z", "gP"),
    full: l("M8 22V8h14", "gT") + l("M42 8h14v14", "gP") + l("M56 42v14H42", "gO") + l("M22 56H8V42", "gG"),
    bell: p("M32 6c-13 0-18 10-18 22L8 46h48l-6-18C50 16 45 6 32 6z", "gO") + p("M32 6c13 0 18 10 18 22l6 18H32z", "gM") + p("M24 50h16a8 8 0 0 1-16 0z", "gB"),
    user: p("M32 6a13 13 0 1 1-.1 0z", "gT") + p("M8 58c0-32 48-32 48 0z", "gP"),
    lock: l("M20 30V20c0-18 24-18 24 0v10", "gY", 6) + p("M10 28h44v30H10z", "gM") + p("M32 28h22v30H32z", "gP"),
    sound: p("M6 22h12L36 8v48L18 42H6z", "gT") + l("M44 22q8 10 0 20M51 14q15 18 0 36", "gP", 5),
    mute: p("M6 22h12L36 8v48L18 42H6z", "gT") + l("M44 24l16 16M60 24L44 40", "gM", 6),
    mic: p("M32 4c6 0 10 4 10 10v16c0 14-20 14-20 0V14c0-6 4-10 10-10z", "gP") + l("M14 30c0 24 36 24 36 0M32 50v10M22 60h20", "gT", 5),
    phones: l("M10 40V32C10 2 54 2 54 32v8", "gT", 6) + p("M6 36h14v22H6z", "gG") + p("M44 36h14v22H44z", "gP"),
    wheat: l("M32 62V20", "gY", 4) + [18, 29, 40].map(function (y) { return p("M31 " + (y + 12) + "C18 " + (y + 10) + " 15 " + (y + 1) + " 17 " + (y - 5) + "C27 " + (y - 3) + " 32 " + (y + 4) + " 31 " + (y + 12) + "z", "gY") + p("M33 " + (y + 12) + "C46 " + (y + 10) + " 49 " + (y + 1) + " 47 " + (y - 5) + "C37 " + (y - 3) + " 32 " + (y + 4) + " 33 " + (y + 12) + "z", "gO"); }).join("") + p("M32 2c8 7 8 15 0 22-8-7-8-15 0-22z", "gY"),
    ring: l("M32 8a24 24 0 1 0 .1 0z", "gM", 9),
    clock: p("M32 4a28 28 0 1 1-.1 0z", "gB") + l("M32 16v17l12 8", "gY", 6)
  };
  for (var k in X) (function (v) { S._icons["x_" + k] = function () { return v; }; })(X[k]);
  var M = { "✓": "x_check", "✅": "x_check", "✕": "x_cross", "✗": "x_cross", "▶": "x_play", "❚": "x_pause", "⛶": "x_full", "🔔": "x_bell", "👤": "x_user", "🔒": "x_lock", "🔊": "x_sound", "🔇": "x_mute", "🎤": "x_mic", "🎧": "x_phones", "⭕": "x_ring", "⏰": "x_clock",
    "✦": "spark", "⚙": "gear", "👆": "finger", "👋": "smile", "🌾": "x_wheat", "🌿": "sprout", "🧭": "target", "🕯": "flame", "🤖": "gear" };
  for (var e in S._emo) M[e.replace(/\uFE0F/g, "")] = S._emo[e];
  var keys = Object.keys(M).filter(function (x) { return x !== "❚"; });
  var RE = new RegExp("(❚+|(?:" + keys.join("|") + "))\\uFE0F?", "g");
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|OPTION|SELECT|TITLE|svg)$/;
  function swap(n) {
    var par = n.parentNode, s = n.nodeValue; if (!par || !s) return;
    for (var a = par; a && a.nodeType === 1; a = a.parentNode) if (SKIP.test(a.nodeName) || a.isContentEditable || (a.classList && a.classList.contains("bx"))) return;
    RE.lastIndex = 0; if (!RE.test(s)) return; RE.lastIndex = 0;
    var f = D.createDocumentFragment(), last = 0, m;
    while ((m = RE.exec(s))) {
      f.appendChild(D.createTextNode(s.slice(last, m.index)));
      var b = D.createElement("span"); b.className = "bx";
      b.innerHTML = '<span class="bx-t">' + m[0] + "</span>" + S._glyph(M[m[1].charAt(0) === "❚" ? "❚" : m[1]]);
      f.appendChild(b); last = RE.lastIndex;
    }
    f.appendChild(D.createTextNode(s.slice(last))); par.replaceChild(f, n);
  }
  function walk(r) {
    if (r.nodeType === 3) return swap(r);
    if (r.nodeType !== 1) return;
    var w = D.createTreeWalker(r, 4), a = [], n; while ((n = w.nextNode())) a.push(n); a.forEach(swap);
  }
  if (!D.getElementById("sfDefs")) { var h = D.createElement("div"); h.innerHTML = S._defs(); D.body.appendChild(h.firstChild); }
  var st = D.createElement("style");
  st.textContent = ".bx{display:inline-block;vertical-align:-.28em;line-height:1}.bx>svg{width:1.35em;height:1.35em;display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,.3))}.bx-t{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.sf-pp .bx>svg{width:28px;height:28px}.sf-top button{padding:0}.sf-top .bx{display:flex;justify-content:center}.sf-top .bx>svg{width:18px;height:18px}";
  D.head.appendChild(st);
  walk(D.body);
  new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === "characterData") swap(m.target); else [].forEach.call(m.addedNodes, walk); }); }).observe(D.body, { childList: true, subtree: true, characterData: true });
})();
