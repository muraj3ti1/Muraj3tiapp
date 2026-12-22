/* خرائط «زاد الحافظ — لذّة القرآن»
   ١) ZadMap.home(...)  الخريطة العامة لـ١٠ حلقات (خارج الحلقات).
   ٢) ZadMap(ep, st)    خريطة تقدّم داخل كل حلقة: طريق صاعد إلى باب الجنة، ويتقدّم رفيقك بقدر إجاباتك الصحيحة.
   ٣) ZadMap.picker(cb) اختيار الشخصية (بيان · مازن · ربيع · معين)، وZadMap.logo() شعار القسم. */
(function () {
  "use strict";
  var D = document, W = 360, uid = 0;
  var TOTAL = 6;
  var AR = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[d]; }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ===== الشخصيات ===== */
  var CH = [
    { id: "bayan", n: "بيان", img: "img/guide/bayan.webp", bg: "#34402b", t: ["هيّا نبدأ رحلتنا معًا يا حافظ!", "خطوة بعد خطوة نصل بإذن الله", "ما شاء الله! ثبّتك الله على القرآن"] },
    { id: "mazen", n: "مازن", img: "img/guide/mazen.webp", bg: "#5a4a2a", t: ["أنا جاهز، ننطلق؟", "ممتاز! الطريق يقصر مع المراجعة", "ما شاء الله! بلغنا القمة"] },
    { id: "rabee", n: "ربيع", img: "img/guide/rabee.webp", bg: "#3c4a2e", t: ["فكرة جميلة: نمشي مع القرآن!", "استمر، كل إجابة ترفعك درجة", "الحمد لله! وصلنا لذّة القرآن"] },
    { id: "moeen", n: "معين", img: "img/guide/moeen.webp", bg: "#2f4a58", t: ["أنا معك من أول خطوة", "أحسنت! كمّل الطريق", "هنيئًا لك! أتممت الرحلة"] }
  ];
  function chOf(id) { for (var i = 0; i < CH.length; i++) if (CH[i].id === id) return CH[i]; return CH[0]; }
  function getChar() { try { return chOf(localStorage.getItem("zad_char")).id; } catch (e) { return "bayan"; } }
  function setChar(id) { try { localStorage.setItem("zad_char", id); } catch (e) {} }
  function others(id) { return CH.filter(function (c) { return c.id !== id; }); }

  /* رفيق الخريطة: نفس شخصيتي «خريطة الحصاد»، ويُختار تلقائيًا بحسب الجنس */
  function gk() { return ((window.S && window.S.ch) || (window.MPROF && window.MPROF.ch())) === "girl" ? "girl" : "boy"; }
  function kidCh() {
    var g = gk() === "girl";
    return { k: gk(), n: "أنت", t: [g ? "هيّا نبدأ رحلتنا يا حافظة!" : "هيّا نبدأ رحلتنا يا حافظ!", "خطوة بعد خطوة نرتقي", "ما شاء الله! وصلنا، تقبّل الله"] };
  }
  function kidFig() {   /* الشخصيتان معًا كما في خريطة الحصاد */
    return [gk()].map(function (k) { return '<svg x="' + (-26) + '" y="-56" width="52" height="70" viewBox="0 0 120 160" aria-hidden="true">' + (window.chr ? window.chr(k, "cheer") : "") + "</svg>"; }).join("");
  }


  /* ===== الأنماط ===== */
  function css() {
    if (D.getElementById("sfMapCss")) return;
    var s = D.createElement("style"); s.id = "sfMapCss";
    s.textContent = [
      ".sfm{border-radius:22px;overflow:hidden;margin:10px 0;background:linear-gradient(#3a2d6b,#123a63 35%,#0b2b33);color:#fff;text-align:center;box-shadow:0 8px 26px rgba(0,0,0,.3)}",
      ".sfm h3{margin:0;padding:14px 10px 0;color:#ffe9a0}.sfm p{margin:4px 14px;font-size:13px;line-height:1.9;color:#dbe7ff}",
      ".sfm>svg{display:block;width:100%;max-width:460px;margin:0 auto}",
      ".sfm text{fill:#fff;font-weight:700;font-size:12px;font-family:inherit;direction:rtl}",
      ".sfm .tw{animation:sfmTw 2.4s ease-in-out infinite}.sfm .cl{animation:sfmCl 11s ease-in-out infinite alternate}",
      ".sfm .fl{animation:sfmFl 1.6s ease-in-out infinite alternate}.sfm .ry{transform-origin:180px 96px;animation:sfmRy 30s linear infinite}",
      ".sfm .rv{stroke-dasharray:14 10;animation:sfmRv 2s linear infinite}",
      ".sfm .wv{transform-box:fill-box;transform-origin:50% 100%;animation:sfmWv 2.8s ease-in-out infinite alternate}",
      ".sfm .pu{animation:sfmPu 1.8s ease-in-out infinite}.sfm .st{cursor:pointer}.sfm .st:focus{outline:none}",
      ".sfm .bb{opacity:0;transition:opacity .45s}.sfm .bb.on{opacity:1}",
      ".sfm .wk{cursor:pointer}",
      "@keyframes sfmTw{50%{opacity:.15}}@keyframes sfmCl{to{transform:translateX(40px)}}@keyframes sfmFl{to{transform:translateY(-6px)}}",
      "@keyframes sfmRy{to{transform:rotate(360deg)}}@keyframes sfmRv{to{stroke-dashoffset:-48}}",
      "@keyframes sfmWv{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}@keyframes sfmPu{50%{opacity:.25}}",
      "",
      ".sf-pick{display:flex;justify-content:center;gap:10px;margin:12px 0 2px}",
      ".sf-pick .sf-pk{flex:1;max-width:84px;min-height:0;background:none;border:0;border-radius:0;padding:0;color:inherit;font-size:12.5px;font-weight:700;text-align:center}",
      ".sf-pk i{display:block;width:100%;aspect-ratio:1;border-radius:50%;overflow:hidden;border:2.5px solid var(--line);position:relative;margin-bottom:4px;transition:transform .2s,border-color .2s,box-shadow .2s}",
      ".sf-pk i img{position:absolute;left:50%;top:6%;width:128%;transform:translateX(-50%)}",
      ".sf-pk[aria-pressed=true] i{border-color:#e9c977;box-shadow:0 0 0 3px rgba(233,201,119,.3);transform:translateY(-3px) scale(1.04)}",
      ".sf-pk[aria-pressed=true]{color:var(--acc)}"
    ].join("\n");
    D.head.appendChild(s);
  }

  /* ===== أدوات الرسم ===== */
  function defs() {
    return '<defs>' +
      '<linearGradient id="mY" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b8"/><stop offset="1" stop-color="#d9a92b"/></linearGradient>' +
      '<linearGradient id="mG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7be3a1"/><stop offset="1" stop-color="#1f8a5a"/></linearGradient>' +
      '<linearGradient id="mT" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8ff6ea"/><stop offset="1" stop-color="#1fa59a"/></linearGradient>' +
      '<radialGradient id="mGlow"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".75"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>' +
      '</defs>';
  }
  function star8(cx, cy, R, r) {
    var d = "", i, a, k;
    for (i = 0; i < 16; i++) { a = -Math.PI / 2 + i * Math.PI / 8; k = i % 2 ? r : R; d += (i ? "L" : "M") + (cx + k * Math.cos(a)).toFixed(2) + " " + (cy + k * Math.sin(a)).toFixed(2); }
    return d + "Z";
  }
  /* صورة الشخصية داخل ميدالية دائرية */
  function duo(cx, bottom, h) {
    var w = h * 0.75; return [gk()].map(function (k) {
      return '<svg x="' + (cx - w / 2) + '" y="' + (bottom - h) + '" width="' + w + '" height="' + h + '" viewBox="0 0 120 160">' + window.chr(k, "cheer") + "</svg>";
    }).join("");
  }
  function med(cx, cy, r) { return duo(cx, cy + r + 4, r * 2.7); }
  function medOld(cx, cy, r, ch, o) {
    o = o || {}; var id = "mc" + (++uid);
    return '<g' + (o.cls ? ' class="' + o.cls + '"' : "") + (o.style ? ' style="' + o.style + '"' : "") + '><clipPath id="' + id + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/></clipPath>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 3) + '" fill="' + (o.ring || "url(#mY)") + '"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + ch.bg + '"/>' +
      '<image href="' + ch.img + '" x="' + (cx - r * 1.38) + '" y="' + (cy - r * 1.0) + '" width="' + (r * 2.76) + '" height="' + (r * 2.76 * 760 / 600) + '" clip-path="url(#' + id + ')" preserveAspectRatio="xMidYMin slice"/></g>';
  }
  function nameTag(cx, cy, n) {
    return '<g><rect x="' + (cx - 20) + '" y="' + (cy - 9) + '" width="40" height="17" rx="8.5" fill="#0b1f3d" opacity=".85" stroke="#e9c977" stroke-opacity=".6"/><text x="' + cx + '" y="' + (cy + 3.5) + '" text-anchor="middle" style="font-size:10.5px">' + n + '</text></g>';
  }
  function bubble(txt, ml) {
    var w = Math.max(110, (ml || txt.length) * 6.2 + 26), h = w / 2;
    return '<g transform="translate(0 -52)"><g class="bb"><path d="M' + (-h + 8) + " -24H" + (h - 8) + "a8 8 0 0 1 8 8V-8a8 8 0 0 1-8 8H8L0 9L-8 0H" + (-h + 8) + "a8 8 0 0 1-8-8V-16a8 8 0 0 1 8-8z" + '" fill="#fff" stroke="#e9c977" stroke-width="1.5"/>' +
      '<text x="0" y="-8" text-anchor="middle" style="fill:#0b1f3d;font-size:11px">' + esc(txt) + "</text></g></g>";
  }
  function sky(H) {
    var g = "", i;
    for (i = 0; i < 34; i++) g += '<circle class="tw" cx="' + (i * 97 % 350 + 5) + '" cy="' + (i * 53 % (H * 0.6) + 6) + '" r="' + (1 + i % 3 * 0.5) + '" fill="#fff" style="animation-delay:' + (i % 7) * 0.3 + 's"/>';
    for (i = 0; i < 4; i++) g += '<g class="cl" style="animation-delay:-' + i * 4 + 's" opacity=".14" fill="#fff"><ellipse cx="' + (60 + i * 95) + '" cy="' + (H * 0.28 + i * H * 0.17) + '" rx="42" ry="13"/><ellipse cx="' + (80 + i * 95) + '" cy="' + (H * 0.28 + i * H * 0.17 - 9) + '" rx="24" ry="13"/></g>';
    return g;
  }
  /* باب الجنة: مركزه (180,dy+96) وأرضه عند dy+130 */
  function gate(dy, lit) {
    var g = '<g transform="translate(0 ' + dy + ')">', i;
    g += '<g class="ry" stroke="#ffe9a0" stroke-width="3" opacity="' + (lit ? 0.5 : 0.25) + '">';
    for (i = 0; i < 12; i++) g += '<path d="M180 96V22" transform="rotate(' + i * 30 + ' 180 96)"/>';
    g += '</g><circle cx="180" cy="96" r="70" fill="url(#mGlow)" opacity="' + (lit ? 1 : 0.35) + '"/>';
    g += '<path d="M142 130V78q0-34 38-48q38 14 38 48v52z" fill="url(#mY)"/><path d="M156 130V82q0-22 24-34q24 12 24 34v48z" fill="#fffbe8" opacity="' + (lit ? 1 : 0.45) + '"/>';
    g += '<path d="' + star8(180, 70, 9, 5) + '" fill="#d9a92b" opacity=".8"/>';
    [[112, 122], [248, 122], [88, 132], [272, 132]].forEach(function (t) { g += '<path d="M' + t[0] + " " + t[1] + 'v-18" stroke="#8a5a2b" stroke-width="4"/><circle cx="' + t[0] + '" cy="' + (t[1] - 27) + '" r="14" fill="url(#mG)"/>'; });
    return g + "</g>";
  }
  /* قفل صغير */
  function lock(x, y) { return '<g transform="translate(' + (x - 7) + " " + (y - 8) + ')" fill="none" stroke="#9db0d0" stroke-width="2" stroke-linecap="round"><rect x="1.5" y="7" width="11" height="9" rx="2" fill="#9db0d0" stroke="none"/><path d="M4 7V5a3 3 0 0 1 6 0v2"/></g>'; }

  /* ===== شعار القسم ===== */
  function logo(size) {
    var id = "lg" + (++uid), s = size || 96, i, rays = "";
    for (i = 0; i < 12; i++) rays += '<path d="M60 31V10" transform="rotate(' + i * 30 + ' 60 31)"/>';
    return '<svg class="sf-logo" viewBox="0 0 120 120" width="' + s + '" height="' + s + '" role="img" aria-label="شعار لذّة القرآن">' +
      '<defs><radialGradient id="' + id + 'b" cx=".5" cy=".38" r=".75"><stop offset="0" stop-color="#2a9d8f"/><stop offset=".6" stop-color="#145a63"/><stop offset="1" stop-color="#0a2540"/></radialGradient>' +
      '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b8"/><stop offset=".55" stop-color="#e9c977"/><stop offset="1" stop-color="#c8921f"/></linearGradient>' +
      '<linearGradient id="' + id + 'p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfe6df"/></linearGradient>' +
      '<radialGradient id="' + id + 'l"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="' + id + 'c"><circle cx="60" cy="60" r="56"/></clipPath></defs>' +
      '<circle cx="60" cy="60" r="58" fill="url(#' + id + 'g)"/><circle cx="60" cy="60" r="55" fill="url(#' + id + 'b)"/>' +
      '<g clip-path="url(#' + id + 'c)"><circle cx="60" cy="31" r="38" fill="url(#' + id + 'l)"/>' +
      '<g stroke="#ffe9a0" stroke-width="1.6" stroke-linecap="round" opacity=".5">' + rays + '</g>' +
      '<path d="M0 104q30-16 60-6t60-6v30H0z" fill="#0a2540" opacity=".55"/></g>' +
      '<circle cx="60" cy="60" r="49.5" fill="none" stroke="#e9c977" stroke-opacity=".55" stroke-width="1" stroke-dasharray="1.5 4" stroke-linecap="round"/>' +
      /* الطريق الصاعد من المصحف إلى النجمة */
      '<path d="M60 90C33 80 86 70 58 60C42 54 66 47 60 41" fill="none" stroke="#0a2540" stroke-opacity=".55" stroke-width="8.5" stroke-linecap="round"/>' +
      '<path d="M60 90C33 80 86 70 58 60C42 54 66 47 60 41" fill="none" stroke="url(#' + id + 'g)" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M60 90C33 80 86 70 58 60C42 54 66 47 60 41" fill="none" stroke="#fff8d6" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="1.5 5" opacity=".9"/>' +
      /* نجمة الصفوة (رُبع الحزب) */
      '<path d="' + star8(60, 28, 14.5, 8.6) + '" fill="url(#' + id + 'g)" stroke="#fff6c9" stroke-width=".8" stroke-linejoin="round"/>' +
      '<circle cx="60" cy="28" r="4.2" fill="#145a63"/><circle cx="60" cy="28" r="1.8" fill="#fff3b8"/>' +
      /* المصحف المفتوح */
      '<path d="M60 108C47 100 33 99 20 103V84C33 80 47 81 60 89z" fill="url(#' + id + 'p)" stroke="#e9c977" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M60 108C73 100 87 99 100 103V84C87 80 73 81 60 89z" fill="url(#' + id + 'p)" stroke="#e9c977" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M60 89V108" stroke="#c8921f" stroke-width="1.6"/>' +
      '<path d="M27 91c8-1.4 16-.8 26 3M27 96c8-1.4 16-.8 26 3M93 91c-8-1.4-16-.8-26 3M93 96c-8-1.4-16-.8-26 3" stroke="#145a63" stroke-opacity=".45" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
      "</svg>";
  }

  /* ===== اختيار الشخصية ===== */
  function picker(onChange) {
    css();
    var box = D.createElement("div"), cur = getChar();
    box.className = "sf-pick"; box.setAttribute("role", "group"); box.setAttribute("aria-label", "اختر رفيق رحلتك");
    CH.forEach(function (c) {
      var b = D.createElement("button"); b.type = "button"; b.className = "sf-pk"; b.setAttribute("aria-pressed", c.id === cur ? "true" : "false"); b.setAttribute("data-c", c.id);
      b.innerHTML = '<i style="background:' + c.bg + '"><img alt="" src="' + c.img + '" draggable="false"></i>' + c.n;
      b.addEventListener("click", function () {
        setChar(c.id);
        [].forEach.call(box.children, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        if (onChange) onChange(c.id);
      });
      box.appendChild(b);
    });
    return box;
  }

  /* ===== تحريك الرفيق على الطريق ===== */
  function animate(box, seg, tr, P, n, key) {
    var from = 0, t0 = 0;
    try { from = Math.min(P, +localStorage.getItem(key) || 0); } catch (e) {}
    function draw(v) {
      var k = Math.max(0, Math.min(n - 1, Math.floor(v))), pt = null;
      [].forEach.call(seg, function (s, j) {
        var L = s.getTotalLength(), f = Math.max(0, Math.min(1, v - j));
        s.style.strokeDasharray = L * f + " " + (L + 20); s.style.opacity = f ? 1 : 0;
        if (j === k) pt = s.getPointAtLength(L * Math.min(1, v - k));
      });
      if (!pt && seg.length) pt = seg[0].getPointAtLength(0);
      if (pt) tr.setAttribute("transform", "translate(" + pt.x + " " + pt.y + ")");
    }
    function step(ts) {
      if (!box.isConnected || D.querySelector(".sf-pl")) return;
      if (!box.offsetParent) return void requestAnimationFrame(step);
      t0 = t0 || ts; var x = Math.min(1, Math.max(0, ts - t0 - 400) / 2200); draw(from + (P - from) * x * x * (3 - 2 * x));
      if (x < 1) requestAnimationFrame(step); else try { localStorage.setItem(key, P); } catch (e) {}
    }
    setTimeout(function () { if (!box.isConnected) return; draw(from); requestAnimationFrame(step); }, 0);
  }
  function walkerG(ch, txt) {
    return '<g class="tr wk"><circle r="34" fill="#ffe9a0" opacity=".2" class="pu"/><g class="fl">' + kidFig() +
      '</g>' + nameTag(0, 40, ch.n) + '<g class="bbw">' + bubble(txt, Math.max.apply(null, ch.t.map(function (x) { return x.length; }))) + "</g></g>";
  }
  /* الفقاعة تظهر عند أول ظهور للخريطة ثم تختفي، وبالنقر على الشخصية تتغير العبارة */
  function hookBubble(box, ch) {
    var w = box.querySelector(".wk"); if (!w) return;
    var b = w.querySelector(".bb"), t = b.querySelector("text"), i = 0, h = 0;
    function show() { b.classList.add("on"); clearTimeout(h); h = setTimeout(function () { b.classList.remove("on"); }, 6000); }
    w.addEventListener("click", function (e) { e.stopPropagation(); i = (i + 1) % ch.t.length; if (t) t.textContent = ch.t[i]; show(); });
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (en) { if (en[0] && en[0].isIntersecting) { io.disconnect(); setTimeout(show, 700); } }, { threshold: 0.3 });
      io.observe(box);
    } else show();
  }

  /* ===== خريطة الحلقة (تقدّم الأقسام) ===== */
  window.ZadMap = function (ep, st) {
    css();
    var n = ep.sections.length, H = n * 110 + 200, P = 0, stars = 0, all = 0, pts = [], i, me = kidCh();
    ep.sections.forEach(function (s, k) { var r = st && st[k], t = s.quiz.length; all += t; if (r && r.d) { P += (r.s || 0) / t; stars += r.s || 0; } });
    for (i = 0; i <= n; i++) pts.push([i === n ? 180 : i % 2 ? 265 : 95, H - 55 - i * 110]);
    var g = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="خريطة الرحلة">' + defs() + sky(H) + gate(0, P >= n);
    g += '<path class="rv" d="M20 150q60-18 120 0t120 0t90 0" fill="none" stroke="url(#mT)" stroke-width="5" opacity=".8"/>';
    for (i = 0; i < n; i++) {
      var a = pts[i], b = pts[i + 1], d = "M" + a + "C" + a[0] + " " + (a[1] - 65) + " " + b[0] + " " + (b[1] + 65) + " " + b;
      g += '<path d="' + d + '" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="9" stroke-linecap="round" stroke-dasharray="2 14"/><path class="sg" d="' + d + '" fill="none" stroke="url(#mY)" stroke-width="7" stroke-linecap="round"/>';
    }
    g += '<circle cx="' + pts[0][0] + '" cy="' + pts[0][1] + '" r="11" fill="url(#mT)"/><text x="' + pts[0][0] + '" y="' + (pts[0][1] + 32) + '" text-anchor="middle">البداية</text>';
    for (i = 1; i <= n; i++) {
      var p = pts[i], r = st && st[i - 1], sc = r && r.d ? r.s || 0 : 0, t = ep.sections[i - 1].quiz.length, on = P >= i - 0.001;
      if (i < n) g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="19" fill="' + (on ? "url(#mY)" : "#17325c") + '" stroke="#e9c977" stroke-width="3"/><text x="' + p[0] + '" y="' + (p[1] + 4) + '" text-anchor="middle" style="fill:' + (on ? "#3a2600" : "#fff") + '">' + AR[i] + "</text>";
      var lx = i === n ? 180 : p[0], ly = i === n ? p[1] + 42 : p[1] + 35;
      g += '<text x="' + lx + '" y="' + ly + '" text-anchor="middle" paint-order="stroke" stroke="#0b1f3d" stroke-width="3">' + esc(ep.sections[i - 1].title) + "</text>";
      for (var q = 0; q < t; q++) g += '<path transform="translate(' + (lx + (q - (t - 1) / 2) * 16 - 7) + " " + (ly + 5) + ') scale(.22)" d="M32 4l8 19 21 2-16 14 5 21-18-11-18 11 5-21L3 25l21-2z" fill="' + (q < sc ? "url(#mY)" : "#47608a") + '"/>';
    }
    var msg = P >= n ? me.t[2] : P > 0 ? me.t[1] : me.t[0];
    g += walkerG(me, msg) + "</svg>";
    var box = D.createElement("div"); box.className = "sfm";
    box.innerHTML = "<h3>اقرأ وارتقِ</h3><p>«يُقالُ لصاحبِ القرآنِ: اقرأْ وارتَقِ ورتِّلْ كما كنتَ ترتِّلُ في الدُّنيا، فإنَّ منزلَكَ عندَ آخرِ آيةٍ تقرؤُها»<br><small>رواه أبو داود والترمذي</small></p>" + g +
      "<p>" + (P >= n ? "ما شاء الله! أتممت الرحلة بإجابات كاملة. نسأل الله لك الجنة." : "نجومك " + ar(stars) + " من " + ar(all) + " · كل إجابة صحيحة ترفعك خطوة على الطريق") + "</p>";
    animate(box, box.querySelectorAll(".sg"), box.querySelector(".tr"), P, n, "zad_map_" + ep.id);
    hookBubble(box, me);
    return box;
  };

  /* ===== الخريطة العامة: ١٠ حلقات خارج الحلقات ===== */
  window.ZadMap.home = function (eps, state, onOpen) {
    css();
    var H = 590, me = kidCh(), i, pts = [], fr = [], v = 0, lit, rowY = [440, 295];
    /* مواقع المحطات: ثلاثة صفوف متعرجة ثم المحطة العاشرة تحت الباب */
    var xs = [60, 180, 300];
    pts.push([180, 550]);
    for (i = 1; i <= TOTAL; i++) {
      { var row = Math.floor((i - 1) / 3), col = (i - 1) % 3, c = row % 2 ? 2 - col : col; pts.push([xs[c], rowY[row] + (col === 1 ? -16 : 0)]); }
    }
    for (i = 0; i < TOTAL; i++) {
      var ep = eps[i], f = 0;
      if (ep) { var dn = 0; ep.sections.forEach(function (_, k) { if (state && state[ep.id] && state[ep.id][k] && state[ep.id][k].d) dn++; }); f = dn / ep.sections.length; }
      fr.push(f); v += f;
    }
    lit = v >= TOTAL - 0.001;
    /* منحنيات الطريق: انسياب متعرج، ومنعطفات تبرز خارج الحافة */
    function seg(a, b, k) {
      var dx = b[0] - a[0], dy = b[1] - a[1];
      if (k === 0) return "M" + a + "C" + (a[0] - 80) + " " + (a[1] + 4) + " " + (b[0] + 20) + " " + (b[1] + 80) + " " + b;
      if (Math.abs(dx) < 4) { var side = a[0] > 180 ? 1 : -1; return "M" + a + "C" + (a[0] + side * 70) + " " + (a[1] - 22) + " " + (b[0] + side * 70) + " " + (b[1] + 22) + " " + b; }
      if (Math.abs(dy) > 90) { return "M" + a + "C" + (a[0] + (dx > 0 ? 40 : -40)) + " " + (a[1] - 30) + " " + (b[0] + (dx > 0 ? -40 : 40)) + " " + (b[1] + 40) + " " + b; }
      return "M" + a + "C" + (a[0] + dx / 3) + " " + (a[1] - dy / 3 - 24) + " " + (a[0] + dx * 2 / 3) + " " + (b[1] + dy / 3 + 24) + " " + b;
    }
    var g = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="خريطة الحلقات الست">' + defs() + sky(H) + gate(30, lit);
    g += '<path class="rv" d="M20 215q60-18 120 0t120 0t90 0" fill="none" stroke="url(#mT)" stroke-width="5" opacity=".6"/>';
    var dd = [];
    for (i = 0; i < TOTAL; i++) {
      var d0 = seg(pts[i], pts[i + 1], i); dd.push(d0);
      g += '<path d="' + d0 + '" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="9" stroke-linecap="round" stroke-dasharray="2 14"/><path class="sg" d="' + d0 + '" fill="none" stroke="url(#mY)" stroke-width="7" stroke-linecap="round"/>';
    }
    g += '<circle cx="' + pts[0][0] + '" cy="' + pts[0][1] + '" r="11" fill="url(#mT)"/><text x="' + (pts[0][0] + 58) + '" y="' + (pts[0][1] + 4) + '" text-anchor="middle">البداية</text>';
    /* المحطات */
    var cur = -1; for (i = 0; i < TOTAL; i++) if (fr[i] < 1 && eps[i]) { cur = i; break; }
    for (i = 0; i < TOTAL; i++) {
      var p = pts[i + 1], e2 = eps[i], f2 = fr[i], dn2 = f2 >= 0.999, open = !!e2 && (i === 0 || fr[i - 1] >= 0.999), isCur = i === cur, C = 2 * Math.PI * 24;
      g += '<g class="st" data-ep="' + i + '" role="button" tabindex="0" aria-label="' + (e2 ? "الحلقة " + ar(i + 1) + ": " + esc(e2.title) : "الحلقة " + ar(i + 1) + " قريبًا") + '">';
      if (isCur) g += '<circle class="pu" cx="' + p[0] + '" cy="' + p[1] + '" r="30" fill="none" stroke="#8ff6ea" stroke-width="3"/>';
      g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="22" fill="' + (dn2 ? "url(#mY)" : open ? "#1b4a6e" : "#17325c") + '" stroke="' + (open ? "#e9c977" : "#4a6a9a") + '" stroke-width="3"/>';
      if (open && f2 > 0 && !dn2) g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="26.5" fill="none" stroke="#8ff6ea" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="' + (C * f2 * 1.1).toFixed(1) + " " + (C * 2) + '" transform="rotate(-90 ' + p[0] + " " + p[1] + ')"/>';
      if (dn2) g += '<path d="M' + (p[0] - 8) + " " + p[1] + "l5.5 6 11-12\" fill=\"none\" stroke=\"#3a2600\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>";
      else if (open) g += '<text x="' + p[0] + '" y="' + (p[1] + 6) + '" text-anchor="middle" style="font-size:17px">' + AR[i + 1] + "</text>";
      else g += lock(p[0], p[1] - 1);
      var lab = e2 ? esc(e2.title) : "قريبًا";
      g += '<text x="' + p[0] + '" y="' + (p[1] + 42) + '" text-anchor="middle" paint-order="stroke" stroke="#0b1f3d" stroke-width="3" style="font-size:11px;' + (open ? "" : "fill:#9db0d0") + '">الحلقة ' + ar(i + 1) + "</text>";
      g += '<text x="' + p[0] + '" y="' + (p[1] + 56) + '" text-anchor="middle" paint-order="stroke" stroke="#0b1f3d" stroke-width="3" style="font-size:10.5px;font-weight:600;' + (open ? "fill:#ffe9a0" : "fill:#9db0d0") + '">' + lab + "</text></g>";
    }
    var msg = lit ? me.t[2] : v > 0 ? me.t[1] : me.t[0];
    g += walkerG(me, msg) + "</svg>";
    var box = D.createElement("div"); box.className = "sfm";
    box.innerHTML = "<h3>خريطة لذّة القرآن</h3><p>ست حلقات، كل حلقة محطة. أكمل أقسام الحلقة لتتقدم، واضغط على المحطة لتفتحها.</p>" + g +
      '<p class="sfm-cap">' + (lit ? "ما شاء الله! أتممت الحلقات الست. نسأل الله أن يجعلك من أهل القرآن." : "قطعت " + ar(Math.floor(v + 0.001)) + " من " + ar(TOTAL) + " حلقات") + "</p>";
    var cap = box.querySelector(".sfm-cap");
    [].forEach.call(box.querySelectorAll(".st"), function (s) {
      function go(ev) {
        if (ev && ev.type === "keydown" && ev.key !== "Enter" && ev.key !== " ") return;
        var k = +s.getAttribute("data-ep");
        if (k > 0 && fr[k - 1] < 0.999) cap.textContent = "أنهِ الحلقة " + ar(k) + " لتفتح هذه الحلقة"; else if (eps[k]) { if (onOpen) onOpen(k); } else cap.textContent = "الحلقة " + ar(k + 1) + " تُضاف قريبًا بإذن الله";
      }
      s.addEventListener("click", go); s.addEventListener("keydown", go);
    });
    animate(box, box.querySelectorAll(".sg"), box.querySelector(".tr"), v, TOTAL, "zad_map_home");
    hookBubble(box, me);
    return box;
  };
  window.ZadMap.picker = picker;
  window.ZadMap.logo = logo;
  window.ZadMap.chars = CH;
  window.ZadMap.getChar = getChar;
})();

/* خريطة أقسام الحلقة: «معراج النور» تصعد من الأسفل إلى المصحف المضيء */
(function () {
  "use strict";
  var old = window.ZadMap;
  function ar(n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); }
  function map(ep, st) {
    var n = ep.sections.length, H = 250 + n * 105 + 120, pts = [[180, H - 70]], i, done = 0, g = "", open = true;
    for (i = 0; i < n; i++) pts.push([i % 2 ? 250 : 110, H - 180 - i * 105]);
    pts.push([180, 130]);
    function path(k) { var d = "M" + pts[0]; for (var j = 1; j <= k; j++) { var a = pts[j - 1], b = pts[j], m = (a[1] + b[1]) / 2; d += "C" + a[0] + " " + m + " " + b[0] + " " + m + " " + b[0] + " " + b[1]; } return d; }
    while (done < n && st && st[done] && st[done].d) done++;
    for (i = 0; i < 40; i++) g += '<circle class="zs" style="animation-delay:' + (i % 9) * 0.3 + 's" cx="' + ((i * 83 + 17) % 350) + '" cy="' + ((i * 137 + 31) % H) + '" r="' + (i % 3 ? 1.1 : 2) + '" fill="#ffeaa7"/>';
    g += '<g class="zr" style="transform-origin:180px 90px">'; for (i = 0; i < 12; i++) g += '<path d="M180 90L170 -20h20z" fill="#ffdf80" opacity=".13" transform="rotate(' + i * 30 + ' 180 90)"/>';
    g += '</g><circle cx="180" cy="90" r="75" fill="url(#zg)"/><path d="M180 78q-30-20-66-5v42q34-14 66 5q32-19 66-5V73q-36-15-66 5z" fill="#fffaf0" stroke="url(#zm)" stroke-width="5" stroke-linejoin="round"/><path d="M180 78v42M128 85q22-6 40 4M128 98q22-6 40 4M232 85q-22-6-40 4M232 98q-22-6-40 4" stroke="#c9a227" stroke-width="2" fill="none"/>';
    g += '<path d="' + path(n + 1) + '" fill="none" stroke="#ffffff22" stroke-width="10" stroke-linecap="round"/>';
    if (done) g += '<path d="' + path(done === n ? n + 1 : done) + '" fill="none" stroke="url(#zm)" stroke-width="10" stroke-linecap="round"/>';
    g += '<path class="zf" d="' + path(n + 1) + '" fill="none" stroke="#fff3c4" stroke-width="2.5" stroke-dasharray="2 16" stroke-linecap="round"/>';
    for (i = 0; i < n; i++) {
      var x = pts[i + 1][0], y = pts[i + 1][1], ok = i < done;
      if (i === done) g += '<circle class="zp" cx="' + x + '" cy="' + y + '" r="34" fill="none" stroke="#ffe28a" stroke-width="3" style="transform-origin:' + x + "px " + y + 'px"/>';
      g += '<circle cx="' + x + '" cy="' + y + '" r="28" fill="' + (ok || i === done ? "url(#zm)" : "#24405f") + '" stroke="#f7e3a1" stroke-width="2"/><circle cx="' + x + '" cy="' + y + '" r="21" fill="' + (ok ? "#0f6b4f" : "#0c2340") + '"/><text x="' + x + '" y="' + (y + 7) + '" text-anchor="middle" fill="#ffe9a8" style="font-size:19px;font-weight:800">' + (ok ? "✓" : ar(i + 1)) + "</text>";
      g += '<text x="' + x + '" y="' + (y + 48) + '" text-anchor="middle" fill="#fff6d8" stroke="#071a30" stroke-width="4" paint-order="stroke" style="font-size:13px;font-weight:800">' + ep.sections[i].title + "</text>";
    }
    var at = done === n ? [180, 215] : done ? [pts[done][0] + (pts[done][0] > 180 ? -88 : 88), pts[done][1] + 30] : [180, H - 14];
    [((window.S && window.S.ch) || (window.MPROF && window.MPROF.ch())) === "girl" ? "girl" : "boy"].forEach(function (k) { g += '<svg x="' + (at[0] - 27) + '" y="' + (at[1] - 72) + '" width="54" height="72" viewBox="0 0 120 160">' + window.chr(k, "cheer") + "</svg>"; });
    var box = document.createElement("div"); box.className = "card";
    box.style.cssText = "text-align:center;background:linear-gradient(#1b1446,#0b2a44 55%,#06231f);color:#ffe9a8;border:2px solid #d9b45a;box-shadow:0 0 24px #d9b45a55";
    box.innerHTML = '<style>.zs{animation:zs 2.7s infinite}.zr{animation:zr 40s linear infinite}.zf{animation:zf 2s linear infinite}.zp{animation:zp 1.6s ease-out infinite}@keyframes zs{50%{opacity:.15}}@keyframes zr{to{transform:rotate(360deg)}}@keyframes zf{to{stroke-dashoffset:-36}}@keyframes zp{to{transform:scale(1.5);opacity:0}}@media(prefers-reduced-motion:reduce){.zs,.zr,.zf,.zp{animation:none}}</style><h3 style="margin:4px 0">معراج النور</h3><svg viewBox="0 0 360 ' + H + '" style="display:block;width:100%;height:auto" role="img" aria-label="خريطة أقسام الحلقة"><defs><radialGradient id="zg"><stop offset="0" stop-color="#fff2b0"/><stop offset="1" stop-color="#fff2b0" stop-opacity="0"/></radialGradient><linearGradient id="zm" x2="1" y2="1"><stop stop-color="#fff0a6"/><stop offset=".5" stop-color="#d9a52f"/><stop offset="1" stop-color="#ffe083"/></linearGradient></defs>' + g + "</svg><p>" + (done === n ? "ما شاء الله، أتممت الحلقة." : "أنجزت " + ar(done) + " من " + ar(n) + " أقسام، واصل الصعود") + "</p>";
    return box;
  }
  for (var k in old) map[k] = old[k];
  window.ZadMap = map;
})();
