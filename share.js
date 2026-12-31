/* مشاركة الآية: نصًّا أو صورةً بتصميم «مراجعتي».
   • النص: من data/share-text.json (الرسم العثماني بترميز يونيكود القياسي، فيُلصق سليمًا في أي تطبيق).
   • الصورة: تُرسم الآية بخطوط صفحات المصحف نفسها، فتطابق المصحف حرفًا بحرف.
   • داخل تطبيق الأندرويد يلزم إضافتا Share وFilesystem؛ وبدونهما يُنسخ النص وتُعرض رسالة للتحديث. */
(function (G) {
  "use strict";
  var urls = [], D = document, EN = G.LANG === "en", LINK = "https://muraj3ti1.github.io/Muraj3tiapp/", TEXT = null, ov = null, job = 0;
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

  /* السورة كاملة: البسملة (عدا الفاتحة لأنها آيتها الأولى، والتوبة) ثم الآيات بأرقامها */
  function surahMessage(s, surah) {
    var out = [], a;
    for (a = 1; TEXT[s + ":" + a]; a++) out.push(TEXT[s + ":" + a] + " ﴿" + AR(a) + "﴾");
    return "سورة " + surah + "\n\n" + (s !== 1 && s !== 9 ? TEXT["1:1"] + "\n\n" : "") + out.join(" ") + "\n\nمن تطبيق «مراجعتي»\n" + LINK;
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
  /* list: [{blob, file, name}] */
  function shareImages(list) {
    var S = plug("Share"), F = plug("Filesystem");
    if (S && F) {
      return Promise.all(list.map(function (x) {
        return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(",")[1]); }; r.onerror = no; r.readAsDataURL(x.blob); })
          .then(function (b64) { return F.writeFile({ path: x.name, data: b64, directory: "CACHE" }); });
      })).then(function (w) { return S.share({ files: w.map(function (v) { return v.uri; }) }); })
        .catch(function (e) { if (!cancelled(e)) say(H("تعذّرت مشاركة الصورة", "Couldn't share the image")); });
    }
    return navigator.share({ files: list.map(function (x) { return x.file; }) }).catch(function (e) { if (!cancelled(e)) say(H("تعذّرت المشاركة، استعمل «الحفظ»", "Sharing failed. Use save")); });
  }

  /* ===== رسم الصورة ===== */
  function img(src) {
    return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; });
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
  /* تصميم كلاسيكي على طراز المصاحف المذهّبة: ورق عاجي، إطار زمردي بزخرفة ذهبية، ولوحة لاسم السورة */
  function goldGrad(c, x0, y0, x1, y1) {
    var g = c.createLinearGradient(x0, y0, x1, y1);
    [[0, "#8a6420"], [.22, "#e9cd7e"], [.45, "#b08a35"], [.7, "#f4e0a0"], [1, "#8a6420"]].forEach(function (s) { g.addColorStop(s[0], s[1]); });
    return g;
  }
  function frame(c, x, y, w, h, color, lw) { c.strokeStyle = color; c.lineWidth = lw; c.strokeRect(x, y, w, h); }
  /* نجمة ثمانية مخطّطة في قلبها زهرة صغيرة */
  function rosette(c, x, y, r, gold, fill) {
    var i, a, q;
    c.beginPath();
    for (i = 0; i < 16; i++) { a = Math.PI * i / 8; q = i % 2 ? r * .74 : r; c[i ? "lineTo" : "moveTo"](x + q * Math.cos(a), y + q * Math.sin(a)); }
    c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = gold; c.lineWidth = Math.max(1.5, r * .09); c.stroke();
    c.fillStyle = gold;
    for (i = 0; i < 8; i++) { a = Math.PI * i / 4; c.beginPath(); c.ellipse(x + r * .3 * Math.cos(a), y + r * .3 * Math.sin(a), r * .2, r * .085, a, 0, Math.PI * 2); c.fill(); }
    c.beginPath(); c.arc(x, y, r * .11, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
  }
  /* سلسلة متكررة على أحد أضلاع الإطار: نجوم تصلها أوراق */
  function band(c, x0, y0, x1, y1, gold) {
    var len = Math.abs(x1 - x0) + Math.abs(y1 - y0), n = Math.round(len / 62), a = Math.atan2(y1 - y0, x1 - x0), i;
    c.save(); c.translate(x0, y0); c.rotate(a);
    var step = len / n;
    for (i = 0; i < n; i++) {
      var m = step * (i + .5);
      c.strokeStyle = gold; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(step * i, 0); c.quadraticCurveTo(m, -22, step * (i + 1), 0); c.quadraticCurveTo(m, 22, step * i, 0); c.stroke();
      rosette(c, m, 0, 11, gold, "#0f3d32");
      if (i) { c.fillStyle = gold; c.beginPath(); c.arc(step * i, 0, 3.5, 0, Math.PI * 2); c.fill(); }
    }
    c.restore();
  }
  function cartouche(c, cx, cy, w, h) {
    var l = cx - w / 2, r = cx + w / 2, t = cy - h / 2, b = cy + h / 2, k = h * .55;
    c.beginPath(); c.moveTo(l + k, t); c.lineTo(r - k, t);
    c.quadraticCurveTo(r - k * .85, cy - h * .18, r, cy); c.quadraticCurveTo(r - k * .85, cy + h * .18, r - k, b);
    c.lineTo(l + k, b); c.quadraticCurveTo(l + k * .85, cy + h * .18, l, cy); c.quadraticCurveTo(l + k * .85, cy - h * .18, l + k, t); c.closePath();
  }
  /* foot: السطر تحت الفاصل. bsm: كلمات البسملة في أول صورة من السورة */
  function draw(words, surah, s, foot, logo, hasName, bsm) {
    var W = 1080, MAX = 750, c = D.createElement("canvas").getContext("2d"), size = 92, lines, lh;
    for (;;) {
      lines = layout(c, words, size, MAX); lh = size * 1.9;
      if (lines.length * lh <= 780 || size <= 46) break;
      size -= 4;
    }
    var bs = Math.min(size, 70), head = bsm ? layout(c, bsm, bs, MAX)[0] : null, hh = head ? bs * 2.1 : 0;
    var body = lines.length * lh + hh, area = Math.max(520, body + 90), Ht = Math.round(area + 650), cv = c.canvas, i, x, y;
    cv.width = W; cv.height = Ht;
    var gold = goldGrad(c, 0, 0, W, Ht);
    /* الأرضية الزمردية */
    c.fillStyle = "#0f3d32"; c.fillRect(0, 0, W, Ht);
    frame(c, 14, 14, W - 28, Ht - 28, gold, 5); frame(c, 26, 26, W - 52, Ht - 52, gold, 1.5);
    band(c, 90, 62, W - 90, 62, gold); band(c, W - 90, Ht - 62, 90, Ht - 62, gold);
    band(c, W - 62, 90, W - 62, Ht - 90, gold); band(c, 62, Ht - 90, 62, 90, gold);
    [[62, 62], [W - 62, 62], [62, Ht - 62], [W - 62, Ht - 62]].forEach(function (p) { rosette(c, p[0], p[1], 36, gold, "#5e1524"); });
    /* صفحة الورق العاجي */
    var px = 102, pw = W - 204, ph = Ht - 204;
    var paper = c.createRadialGradient(W / 2, Ht / 2, 80, W / 2, Ht / 2, Ht * .62);
    paper.addColorStop(0, "#fdf8e9"); paper.addColorStop(.7, "#f7edd3"); paper.addColorStop(1, "#ead9ae");
    c.fillStyle = paper; c.fillRect(px, px, pw, ph);
    /* حبيبات الورق (موزّعة بانتظام ثابت، فلا تتغير الصورة بين مرة وأخرى) */
    c.fillStyle = "rgba(120,88,30,.09)";
    for (i = 0; i < 2600; i++) { x = px + (i * 7919 % 9973) / 9973 * pw; y = px + (i * 6007 % 9941) / 9941 * ph; c.fillRect(x, y, 2, 2); }
    frame(c, px, px, pw, ph, gold, 6); frame(c, px + 13, px + 13, pw - 26, ph - 26, "#5e1524", 2); frame(c, px + 21, px + 21, pw - 42, ph - 42, gold, 2);
    [[px + 21, px + 21], [px + pw - 21, px + 21], [px + 21, px + ph - 21], [px + pw - 21, px + ph - 21]].forEach(function (p) { rosette(c, p[0], p[1], 19, gold, "#0f3d32"); });
    /* لوحة اسم السورة */
    var cy = 232;
    c.fillStyle = gold; c.fillRect(px + 30, cy - 1, pw - 60, 2);
    cartouche(c, W / 2, cy, 600, 134); c.fillStyle = "#0f3d32"; c.fill(); c.strokeStyle = gold; c.lineWidth = 5; c.stroke();
    cartouche(c, W / 2, cy, 564, 110); c.lineWidth = 1.5; c.stroke();
    rosette(c, W / 2 - 340, cy, 30, gold, "#5e1524"); rosette(c, W / 2 + 340, cy, 30, gold, "#5e1524");
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#f6e3a8";
    if (hasName) {
      /* يُوسَّط الاسم ويُكبَّر بحسب حدود رسمه الفعلية، لأن خطه لا يتوسّط سطره */
      var name = String.fromCharCode(0xE000 + s), m, k;
      c.direction = "ltr"; c.textBaseline = "alphabetic"; c.font = "200px mqSurah"; m = c.measureText(name);
      k = Math.min(400 / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight), 82 / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
      c.font = (200 * k).toFixed(1) + "px mqSurah"; m = c.measureText(name);
      c.fillText(name, W / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
      c.textBaseline = "middle";
    }
    else { c.direction = "rtl"; c.font = "700 54px Amiri, 'Noto Naskh Arabic', serif"; c.fillText("سورة " + surah, W / 2, cy); }
    /* الآية: كلمة كلمة من اليمين */
    c.direction = "rtl"; c.textAlign = "right"; c.fillStyle = "#17120a";
    var top = 325, y0 = top + (area - body) / 2;
    function line(L, sz, yy) {
      var xr = (W + L.w) / 2;
      L.forEach(function (wd) { c.font = sz + "px QPC" + wd.p; c.fillText(wd.g, xr, yy); xr -= wd.w + sz * .22; });
    }
    if (head) line(head, bs, y0 + hh / 2);
    lines.forEach(function (L, n) { line(L, size, y0 + hh + lh * n + lh / 2); });
    /* فاصل، ثم موضع الآية */
    var fy = top + area + 30;
    c.fillStyle = gold; c.fillRect(W / 2 - 300, fy, 260, 2); c.fillRect(W / 2 + 40, fy, 260, 2);
    rosette(c, W / 2, fy, 24, gold, "#0f3d32");
    c.textAlign = "center"; c.direction = "rtl";
    c.fillStyle = "#5e1524"; c.font = "700 36px Amiri, 'Noto Naskh Arabic', serif"; c.fillText(foot, W / 2, fy + 62);
    /* توقيع التطبيق */
    var ly = fy + 140;
    c.font = "700 38px Amiri, 'Noto Naskh Arabic', serif";
    var tw = c.measureText("مراجعتي").width, lw = logo ? 62 : 0, sx = W / 2 + (tw + lw + (logo ? 16 : 0)) / 2;
    if (logo) { c.save(); box(c, sx - lw, ly - 31, lw, lw, 14); c.clip(); c.drawImage(logo, sx - lw, ly - 31, lw, lw); c.restore(); }
    c.textAlign = "right"; c.fillStyle = "#0f3d32"; c.fillText("مراجعتي", sx - lw - (logo ? 16 : 0), ly);
    return cv;
  }
  function render(words, surah, s, foot, bsm) {
    var pages = [];
    words.concat(bsm || []).forEach(function (w) { if (pages.indexOf(w.p) < 0) pages.push(w.p); });
    var fonts = Promise.all(pages.map(function (p) {
      return new Promise(function (ok, no) { G.Mushafi.font(p, function (good) { if (good) ok(); else no(new Error("font")); }); });
    }));
    /* خط أسماء السور نفسه المستعمل في «مصحفي»، وخط Amiri للسطور السفلية */
    var named = new FontFace("mqSurah", "url(fonts/surah-hanadi.woff)").load().then(function (f) { D.fonts.add(f); return true; }, function () { return false; });
    var extra = D.fonts.load("700 40px Amiri", "مراجعتي سورة الآية").catch(function () {});
    return Promise.all([img("img/icon-192.png"), fonts, extra, named]).then(function (r) {
      return new Promise(function (ok, no) { draw(words, surah, s, foot, r[0], r[3], bsm).toBlob(function (b) { if (b) ok(b); else no(new Error("blob")); }, "image/png"); });
    });
  }
  function makeImage(key, surah) {
    var p = key.split(":");
    return render(G.Mushafi.words(key), surah, +p[0], "سورة " + surah + "  ·  الآية " + AR(p[1]));
  }
  /* السورة: صورة لكل صفحة من صفحات المصحف التي تقع فيها (والقصيرة صورة واحدة) */
  function surahParts(s) {
    var parts = [], last = null;
    G.Mushafi.surahWords(s).forEach(function (w) { if (!last || last[0].p !== w.p) parts.push(last = []); last.push(w); });
    return parts;
  }
  function makePart(s, surah, parts, i) {
    var n = parts.length, part = parts[i], bsm = i === 0 && s !== 1 && s !== 9 ? G.Mushafi.words("1:1").slice(0, -1) : null;
    var foot = n === 1 ? "سورة " + surah + " كاملة" : "الآيات " + AR(part[0].a) + " – " + AR(part[part.length - 1].a) + "  ·  " + AR(i + 1) + " من " + AR(n);
    return render(part, surah, s, foot, bsm);
  }

  /* ===== الواجهة ===== */
  var CSS =
    ".shr{position:fixed;inset:0;z-index:180;display:flex;align-items:flex-end;justify-content:center;background:rgba(3,10,28,.72);direction:rtl}" +
    ".shr-box{box-sizing:border-box;width:100%;max-width:520px;max-height:94vh;max-height:94dvh;overflow:auto;background:var(--card,#fff);color:var(--ink,#0b1a33);border-radius:22px 22px 0 0;border-top:3px solid #f0b84a;padding:16px 14px calc(16px + env(safe-area-inset-bottom,0px));text-align:center}" +
    ".shr h3{margin:0 0 10px;font-size:18px}.shr button,.shr a.shr-b{display:block;box-sizing:border-box;width:100%;margin:8px 0 0;padding:12px;font:inherit;font-weight:800;font-size:16px;text-align:center;text-decoration:none;border-radius:14px;border:2px solid var(--line,#d5def0);background:transparent;color:inherit;cursor:pointer}" +
    ".shr button.shr-p{background:#1e8a3c;border-color:#1e8a3c;color:#fff}.shr img{display:block;max-width:100%;max-height:56vh;margin:0 auto;border-radius:12px}" +
    ".shr-q{font-family:'Amiri Quran',Amiri,serif;font-size:20px;line-height:2.2;max-height:28vh;overflow:auto;background:var(--bg,#f5f8ff);border-radius:12px;padding:6px 12px;margin:0;white-space:pre-line}" +
    ".shr-s{min-height:22px;margin:8px 0 0;font-size:14px;font-weight:700}" +
    ".shr-seg{display:flex;gap:8px}.shr .shr-seg button{margin:0;font-size:14px}.shr .shr-seg button[aria-pressed=true]{border-color:#1e8a3c;background:rgba(30,138,60,.14)}" +
    ".shr-many{display:flex;gap:8px;overflow-x:auto;direction:rtl}.shr .shr-many img{flex:none;max-height:40vh;max-width:70%}" +
    ".shr-w{margin:8px 0;line-height:1.9;font-weight:700}";

  function say(t) { var e = ov && ov.querySelector(".shr-s"); if (e) e.textContent = t; }
  function el(tag, cls, txt) { var e = D.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; if (tag === "button") e.type = "button"; return e; }
  function close() {
    if (!ov) return;
    job++; ov.remove(); ov = null; drop();
    D.removeEventListener("keydown", key, true); G.removeEventListener("popstate", close);
  }
  function drop() { urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = []; }
  function key(e) { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); close(); } }
  function open(k, surah) {
    close();
    if (!D.getElementById("shrCss")) { var st = el("style"); st.id = "shrCss"; st.textContent = CSS; D.head.appendChild(st); }
    ov = el("div", "shr nt"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", H("مشاركة", "Share"));
    var b = el("div", "shr-box"), title = el("h3"), body = el("div"), status = el("p", "shr-s"), x = el("button", "", H("إغلاق", "Close"));
    var sn = +k.split(":")[0], an = k.split(":")[1], whole = false;
    status.setAttribute("role", "status");
    b.appendChild(title); b.appendChild(body); b.appendChild(status); b.appendChild(x); ov.appendChild(b); D.body.appendChild(ov);
    x.onclick = close; ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    D.addEventListener("keydown", key, true); G.addEventListener("popstate", close);
    function btn(cls, text, fn) { var e = el("button", cls, text); e.onclick = fn; body.appendChild(e); return e; }
    function back() { btn("", H("رجوع", "Back"), menu); }
    function menu() {
      job++; say(""); body.innerHTML = ""; drop();
      title.textContent = H("مشاركة من سورة " + surah, "Share from " + surah);
      var seg = el("div", "shr-seg");
      [[false, H("الآية " + AR(an), "Ayah " + an)], [true, H("السورة كاملة", "Whole surah")]].forEach(function (o) {
        var t = el("button", "", o[1]); t.setAttribute("aria-pressed", String(whole === o[0])); t.onclick = function () { whole = o[0]; menu(); }; seg.appendChild(t);
      });
      body.appendChild(seg);
      btn("shr-p", H("مشاركة كنص", "Share as text"), asText);
      btn("shr-p", H("مشاركة كصورة", "Share as image"), asImage);
    }
    function asText() {
      var my = ++job; body.innerHTML = ""; say(H("لحظة…", "One moment…"));
      loadText().then(function () {
        if (my !== job) return;
        var m = whole ? surahMessage(sn, surah) : message(k, surah);
        say(m.length > 4000 ? H("النص طويل، وقد تقسمه بعض التطبيقات أو تقتطع منه، فراجعه بعد اللصق.", "This text is long. Some apps may split or cut it.") : "");
        body.appendChild(el("p", "shr-q", m));
        btn("shr-p", H("مشاركة", "Share"), function () { shareText(m); });
        btn("", H("نسخ النص", "Copy text"), function () { copy(m).then(function (ok) { say(ok ? H("تم النسخ ✓", "Copied ✓") : H("تعذّر النسخ على هذا الجهاز", "Couldn't copy on this device")); }); });
        back();
      }).catch(function () { if (my === job) { say(H("تعذّر تحميل النص، تحقق من الاتصال", "Couldn't load the text. Check your connection")); back(); } });
    }
    function asImage() {
      var parts = whole ? surahParts(sn) : null, n = whole ? parts.length : 1;
      if (n === 1) return generate(parts, n);
      job++; say(""); body.innerHTML = "";
      body.appendChild(el("p", "shr-w", H("سورة " + surah + " طويلة، وستُقسَّم إلى عدد من الصور: " + AR(n) + " (صورة لكل صفحة من المصحف).", surah + " is long. It will be split into " + n + " images, one per Mushaf page.")));
      btn("shr-p", H("متابعة", "Continue"), function () { generate(parts, n); });
      back();
    }
    function generate(parts, n) {
      var my = ++job, list = [], i = 0; body.innerHTML = ""; drop(); back();
      function next() {
        if (my !== job) return;
        say(n > 1 ? H("جارٍ تجهيز الصورة " + AR(i + 1) + " من " + AR(n) + "…", "Preparing " + (i + 1) + " of " + n + "…") : H("جارٍ تجهيز الصورة…", "Preparing the image…"));
        (parts ? makePart(sn, surah, parts, i) : makeImage(k, surah)).then(function (blob) {
          if (my !== job) return;
          var name = "murajaati-" + sn + (parts ? (n > 1 ? "-" + (i + 1) : "") : "-" + an) + ".png", file = null;
          try { file = new File([blob], name, { type: "image/png" }); } catch (e) {}
          list.push({ blob: blob, file: file, name: name });
          if (++i < n) next(); else done(list);
        }).catch(function () { if (my === job) say(H("تعذّر تجهيز الصورة، تحقق من الاتصال ثم أعد المحاولة", "Couldn't prepare the image. Check your connection")); });
      }
      next();
    }
    function done(list) {
      body.innerHTML = ""; say("");
      var many = list.length > 1, box = el("div", many ? "shr-many" : "");
      list.forEach(function (x) { var u = URL.createObjectURL(x.blob), im = el("img"); urls.push(u); im.src = u; im.alt = H("صورة من سورة " + surah, surah); box.appendChild(im); });
      body.appendChild(box);
      var can = !!(plug("Share") && plug("Filesystem"));
      if (!can && !native()) can = !!(list[0].file && navigator.canShare && navigator.canShare({ files: [list[0].file] }));
      if (!can && native()) say(H("لمشاركة الصور حدّث تطبيق «مراجعتي» إلى أحدث إصدار.", "Update the app to share images."));
      /* دفعات من عشر صور: كثير من التطبيقات لا يقبل عددًا كبيرًا مرة واحدة */
      for (var from = 0; from < list.length; from += 10) batch(from, Math.min(from + 10, list.length));
      function batch(from, to) {
        var range = list.length > 10 ? " " + AR(from + 1) + " – " + AR(to) : "";
        if (can) btn("shr-p", (many ? H("مشاركة الصور", "Share images") : H("مشاركة الصورة", "Share image")) + range, function () { shareImages(list.slice(from, to)); });
        if (!native()) btn("", (many ? H("حفظ الصور", "Save images") : H("حفظ الصورة", "Save image")) + range, function () {
          for (var j = from; j < to; j++) { var a = el("a"); a.href = urls[j]; a.download = list[j].name; D.body.appendChild(a); a.click(); a.remove(); }
        });
      }
      back();
    }
    loadText().catch(function () {});
    menu();
  }

  G.AyahShare = { open: open, close: close, _t: { make: makeImage, part: makePart, parts: surahParts, message: function (k, s) { return loadText().then(function () { return message(k, s); }); } } };
})(window);
