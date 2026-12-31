/* مشاركة الآية: نصًّا أو صورةً بتصميم «مراجعتي».
   • النص: من data/share-text.json (الرسم العثماني بترميز يونيكود القياسي، فيُلصق سليمًا في أي تطبيق).
   • الصورة: تُرسم الآية بخطوط صفحات المصحف نفسها، فتطابق المصحف حرفًا بحرف.
   • داخل تطبيق الأندرويد يلزم إضافتا Share وFilesystem؛ وبدونهما يُنسخ النص وتُعرض رسالة للتحديث. */
(function (G) {
  "use strict";
  var D = document, EN = G.LANG === "en", LINK = "https://muraj3ti1.github.io/Muraj3tiapp/", TEXT = null, ov = null, url = "", job = 0;
  function H(a, e) { return EN ? e : a; }
  function AR(n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".charAt(+d); }); }

  function loadText() {
    if (TEXT) return Promise.resolve(TEXT);
    return fetch("data/share-text.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { TEXT = j; return j; });
  }
  function message(key, surah) {
    var a = key.split(":")[1];
    return "﴿ " + TEXT[key] + " ﴾\n[سورة " + surah + ": " + AR(a) + "]\n\nمن تطبيق «مراجعتي»\n" + LINK;
  }

  /* ===== المشاركة والنسخ ===== */
  function native() { try { return !!(G.Capacitor && G.Capacitor.isNativePlatform && G.Capacitor.isNativePlatform()); } catch (e) { return false; } }
  /* لا تكون الإضافة متاحة إلا إن كانت مدمجة في نسخة الـ APK المثبّتة */
  function plug(n) {
    try { var C = G.Capacitor; if (!native() || (C.isPluginAvailable && !C.isPluginAvailable(n))) return null; return (C.Plugins && C.Plugins[n]) || null; } catch (e) { return null; }
  }
  function oldCopy(t) {
    var a = D.createElement("textarea"), ok = false; a.value = t; a.setAttribute("readonly", ""); a.style.cssText = "position:fixed;opacity:0;top:0";
    D.body.appendChild(a); a.select(); try { ok = D.execCommand("copy"); } catch (e) {} a.remove(); return ok;
  }
  function copy(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return oldCopy(t); });
    return Promise.resolve(oldCopy(t));
  }
  function cancelled(e) { return !!e && (e.name === "AbortError" || /cancel/i.test(e.message || "")); }
  function shareText(t) {
    var S = plug("Share"), p = S ? S.share({ text: t }) : (!native() && navigator.share ? navigator.share({ text: t }) : null);
    var fallback = function () { return copy(t).then(function (ok) { say(ok ? H("نُسخ النص، الصقه حيث تشاء", "Copied. Paste it anywhere") : H("تعذّر النسخ على هذا الجهاز", "Couldn't copy on this device")); }); };
    if (!p) return fallback();
    return p.catch(function (e) { if (!cancelled(e)) return fallback(); });
  }
  function shareImage(blob, file, name) {
    var S = plug("Share"), F = plug("Filesystem");
    if (S && F) {
      return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(",")[1]); }; r.onerror = no; r.readAsDataURL(blob); })
        .then(function (b64) { return F.writeFile({ path: name, data: b64, directory: "CACHE" }); })
        .then(function (w) { return S.share({ files: [w.uri] }); })
        .catch(function (e) { if (!cancelled(e)) say(H("تعذّرت مشاركة الصورة", "Couldn't share the image")); });
    }
    return navigator.share({ files: [file] }).catch(function (e) { if (!cancelled(e)) say(H("تعذّرت المشاركة، استعمل «حفظ الصورة»", "Sharing failed. Use “Save image”")); });
  }

  /* ===== رسم الصورة ===== */
  function img(src) {
    return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; });
  }
  function star(c, x, y, r, fill) {
    c.save(); c.translate(x, y); c.fillStyle = fill;
    for (var i = 0; i < 2; i++) { c.fillRect(-r * .7, -r * .7, r * 1.4, r * 1.4); c.rotate(Math.PI / 4); }
    c.restore();
  }
  function box(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  /* words: [{g: رمز الكلمة, p: رقم صفحة خطها}] */
  function layout(c, words, size, max) {
    var lines = [[]], w = 0, gap = size * .22;
    words.forEach(function (x) {
      c.font = size + "px QPC" + x.p;
      var ww = c.measureText(x.g).width, L = lines[lines.length - 1];
      if (L.length && w + gap + ww > max) { L = []; lines.push(L); w = 0; }
      w += (L.length ? gap : 0) + ww; L.push({ g: x.g, p: x.p, w: ww }); L.w = w;
    });
    return lines;
  }
  function draw(words, surah, ayah, logo) {
    var W = 1080, MAX = 800, c = D.createElement("canvas").getContext("2d"), size = 92, lines, lh;
    for (;;) {
      lines = layout(c, words, size, MAX); lh = size * 1.9;
      if (lines.length * lh <= 760 || size <= 46) break;
      size -= 4;
    }
    var body = lines.length * lh, panel = Math.max(640, body + 170), Ht = Math.round(panel + 540), cv = c.canvas;
    cv.width = W; cv.height = Ht;
    var g = c.createRadialGradient(W / 2, Ht * .34, 60, W / 2, Ht * .45, Ht * .75);
    g.addColorStop(0, "#1b438f"); g.addColorStop(.55, "#0a1c45"); g.addColorStop(1, "#030a1c");
    c.fillStyle = g; c.fillRect(0, 0, W, Ht);
    /* نقش نجوم خافت */
    c.globalAlpha = .05;
    for (var y = 0; y < Ht + 130; y += 130) for (var x = (y / 130 % 2) * 65; x < W + 130; x += 130) star(c, x, y, 26, "#ffe6a3");
    c.globalAlpha = 1;
    var gold = c.createLinearGradient(0, 0, W, Ht);
    gold.addColorStop(0, "#fff1bd"); gold.addColorStop(.5, "#f5b83d"); gold.addColorStop(1, "#c8912a");
    c.strokeStyle = gold; c.lineWidth = 4; box(c, 34, 34, W - 68, Ht - 68, 36); c.stroke();
    c.lineWidth = 1.5; box(c, 50, 50, W - 100, Ht - 100, 26); c.stroke();
    [[50, 50], [W - 50, 50], [50, Ht - 50], [W - 50, Ht - 50]].forEach(function (p) { star(c, p[0], p[1], 22, gold); });
    /* اللوحة الكريمية بقوس في أعلاها */
    var px = 90, pw = W - 180, top = 150, py = top + 130, bot = py + panel;
    function arch(pad) {
      var l = px + pad, r = px + pw - pad, b = bot - pad, s = py + pad;
      c.beginPath(); c.moveTo(l, b - 30); c.lineTo(l, s);
      c.bezierCurveTo(l, s - 90, W / 2 - 180, s - 70, W / 2, top + pad);
      c.bezierCurveTo(W / 2 + 180, s - 70, r, s - 90, r, s);
      c.lineTo(r, b - 30); c.quadraticCurveTo(r, b, r - 30, b); c.lineTo(l + 30, b); c.quadraticCurveTo(l, b, l, b - 30); c.closePath();
    }
    c.save(); c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = 40; c.shadowOffsetY = 18; arch(0); c.fillStyle = "#fffaf0"; c.fill(); c.restore();
    arch(0); c.strokeStyle = gold; c.lineWidth = 6; c.stroke();
    arch(18); c.lineWidth = 2; c.stroke();
    star(c, W / 2, top, 30, gold); star(c, W / 2, top, 13, "#0a1c45");
    /* اسم السورة */
    c.direction = "rtl"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillStyle = "#0d1b3d"; c.font = "900 46px CairoBlk, Cairo, Tahoma, sans-serif"; c.fillText("سورة " + surah, W / 2, py + 30);
    c.fillStyle = "#b98a2e"; c.fillRect(W / 2 - 190, py + 78, 160, 2); c.fillRect(W / 2 + 30, py + 78, 160, 2); star(c, W / 2, py + 79, 9, "#b98a2e");
    /* الآية: كلمة كلمة من اليمين */
    var y0 = py + 100 + (panel - 140 - body) / 2;
    c.fillStyle = "#14100a"; c.textAlign = "right";
    lines.forEach(function (L, i) {
      var xr = (W + L.w) / 2, yy = y0 + lh * i + lh / 2;
      L.forEach(function (wd) { c.font = size + "px QPC" + wd.p; c.fillText(wd.g, xr, yy); xr -= wd.w + size * .22; });
    });
    c.textAlign = "center";
    c.fillStyle = "#ffe6a3"; c.font = "700 32px Cairo, Tahoma, sans-serif"; c.fillText("الآية " + AR(ayah), W / 2, bot + 52);
    /* تذييل التطبيق */
    var fy = bot + 150;
    if (logo) { c.save(); box(c, W / 2 + 80, fy - 42, 84, 84, 20); c.clip(); c.drawImage(logo, W / 2 + 80, fy - 42, 84, 84); c.restore(); }
    c.textAlign = "right"; c.fillStyle = "#f5b83d"; c.font = "900 44px CairoBlk, Cairo, Tahoma, sans-serif"; c.fillText("مراجعتي", W / 2 + 60, fy - 10);
    c.fillStyle = "#c5d0e6"; c.font = "500 24px Cairo, Tahoma, sans-serif"; c.fillText("رفيقك في حفظ القرآن", W / 2 + 60, fy + 34);
    return cv;
  }
  function makeImage(key, surah) {
    var words = G.Mushafi.words(key), pages = [];
    words.forEach(function (w) { if (pages.indexOf(w.p) < 0) pages.push(w.p); });
    var fonts = Promise.all(pages.map(function (p) {
      return new Promise(function (ok, no) { G.Mushafi.font(p, function (good) { if (good) ok(); else no(new Error("font")); }); });
    }));
    var extra = D.fonts && D.fonts.load ? D.fonts.load("900 40px CairoBlk", "مراجعتي").catch(function () {}) : null;
    return Promise.all([img("img/icon-192.png"), fonts, extra]).then(function (r) {
      return new Promise(function (ok, no) { draw(words, surah, key.split(":")[1], r[0]).toBlob(function (b) { if (b) ok(b); else no(new Error("blob")); }, "image/png"); });
    });
  }

  /* ===== الواجهة ===== */
  var CSS =
    ".shr{position:fixed;inset:0;z-index:180;display:flex;align-items:flex-end;justify-content:center;background:rgba(3,10,28,.72);direction:rtl}" +
    ".shr-box{box-sizing:border-box;width:100%;max-width:520px;max-height:94vh;max-height:94dvh;overflow:auto;background:var(--card,#fff);color:var(--ink,#0b1a33);border-radius:22px 22px 0 0;border-top:3px solid #f0b84a;padding:16px 14px calc(16px + env(safe-area-inset-bottom,0px));text-align:center}" +
    ".shr h3{margin:0 0 10px;font-size:18px}.shr button,.shr a.shr-b{display:block;box-sizing:border-box;width:100%;margin:8px 0 0;padding:12px;font:inherit;font-weight:800;font-size:16px;text-align:center;text-decoration:none;border-radius:14px;border:2px solid var(--line,#d5def0);background:transparent;color:inherit;cursor:pointer}" +
    ".shr button.shr-p{background:#1e8a3c;border-color:#1e8a3c;color:#fff}.shr img{display:block;max-width:100%;max-height:56vh;margin:0 auto;border-radius:12px}" +
    ".shr-q{font-family:'Amiri Quran',Amiri,serif;font-size:20px;line-height:2.2;max-height:28vh;overflow:auto;background:var(--bg,#f5f8ff);border-radius:12px;padding:6px 12px;margin:0;white-space:pre-line}" +
    ".shr-s{min-height:22px;margin:8px 0 0;font-size:14px;font-weight:700}";

  function say(t) { var e = ov && ov.querySelector(".shr-s"); if (e) e.textContent = t; }
  function el(tag, cls, txt) { var e = D.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; if (tag === "button") e.type = "button"; return e; }
  function close() {
    if (!ov) return;
    job++; ov.remove(); ov = null; if (url) { URL.revokeObjectURL(url); url = ""; }
    D.removeEventListener("keydown", key, true); G.removeEventListener("popstate", close);
  }
  function key(e) { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); close(); } }
  function open(k, surah) {
    close();
    if (!D.getElementById("shrCss")) { var st = el("style"); st.id = "shrCss"; st.textContent = CSS; D.head.appendChild(st); }
    ov = el("div", "shr nt"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", H("مشاركة الآية", "Share ayah"));
    var b = el("div", "shr-box"), body = el("div"), status = el("p", "shr-s"), x = el("button", "", H("إغلاق", "Close"));
    status.setAttribute("role", "status");
    b.appendChild(el("h3", "", H("مشاركة: سورة " + surah + " · الآية " + AR(k.split(":")[1]), "Share " + surah + " " + k)));
    b.appendChild(body); b.appendChild(status); b.appendChild(x); ov.appendChild(b); D.body.appendChild(ov);
    x.onclick = close; ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    D.addEventListener("keydown", key, true); G.addEventListener("popstate", close);
    function menu() {
      job++; say(""); body.innerHTML = "";
      var t = el("button", "shr-p", H("مشاركة كنص", "Share as text")), i = el("button", "shr-p", H("مشاركة كصورة", "Share as image"));
      t.onclick = asText; i.onclick = asImage; body.appendChild(t); body.appendChild(i);
    }
    function back() { var r = el("button", "", H("رجوع", "Back")); r.onclick = menu; body.appendChild(r); }
    function asText() {
      var my = ++job; body.innerHTML = ""; say(H("لحظة…", "One moment…"));
      loadText().then(function () {
        if (my !== job) return;
        say("");
        var m = message(k, surah), p = el("p", "shr-q", m), s = el("button", "shr-p", H("مشاركة", "Share")), c = el("button", "", H("نسخ النص", "Copy text"));
        s.onclick = function () { shareText(m); };
        c.onclick = function () { copy(m).then(function (ok) { say(ok ? H("تم النسخ ✓", "Copied ✓") : H("تعذّر النسخ على هذا الجهاز", "Couldn't copy on this device")); }); };
        body.appendChild(p); body.appendChild(s); body.appendChild(c); back();
      }).catch(function () { if (my === job) { say(H("تعذّر تحميل نص الآية، تحقق من الاتصال", "Couldn't load the text. Check your connection")); back(); } });
    }
    function asImage() {
      var my = ++job; body.innerHTML = ""; say(H("جارٍ تجهيز الصورة…", "Preparing the image…"));
      makeImage(k, surah).then(function (blob) {
        if (my !== job) return;
        say(""); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob);
        var name = "murajaati-" + k.replace(":", "-") + ".png", file = null, im = el("img");
        im.src = url; im.alt = H("صورة الآية", "Ayah image"); body.appendChild(im);
        try { file = new File([blob], name, { type: "image/png" }); } catch (e) {}
        var can = !!(plug("Share") && plug("Filesystem"));
        if (!can && !native()) can = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
        if (can) { var s = el("button", "shr-p", H("مشاركة الصورة", "Share image")); s.onclick = function () { shareImage(blob, file, name); }; body.appendChild(s); }
        if (!native()) { var a = el("a", "shr-b", H("حفظ الصورة", "Save image")); a.href = url; a.download = name; body.appendChild(a); }
        else if (!can) say(H("لمشاركة الصورة حدّث تطبيق «مراجعتي» إلى أحدث إصدار.", "Update the app to share images."));
        back();
      }).catch(function () { if (my === job) { say(H("تعذّر تجهيز الصورة، تحقق من الاتصال ثم أعد المحاولة", "Couldn't prepare the image. Check your connection")); back(); } });
    }
    loadText().catch(function () {});
    menu();
  }

  G.AyahShare = { open: open, close: close, _t: { make: makeImage, message: function (k, s) { return loadText().then(function () { return message(k, s); }); } } };
})(window);
