/* مشاركة الآية: نصًّا أو صورةً بتصميم «مراجعتي».
   • النص: من data/share-text.json (الرسم العثماني بترميز يونيكود القياسي، فيُلصق سليمًا في أي تطبيق).
   • الصورة: بخطوط صفحات المصحف نفسها وبمظهر مصحف المستخدم (الخلفية والإطار وألوان التجويد).
   • داخل تطبيق الأندرويد: إن لم تكن إضافتا Share وFilesystem في النسخة المثبّتة، تُفتح share.html
     في متصفح الهاتف (إضافة Browser الموجودة) ومنها تُشارك الصورة أو تُحفظ، فلا يلزم APK جديد. */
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
  /* رابط صفحة المشاركة الخارجية لهذه الآية بمظهر مصحف المستخدم */
  function pageURL(k, surah, whole) {
    var set = {};
    try { set = JSON.parse(localStorage.getItem("mshf_set") || "{}") || {}; } catch (e) {}
    return LINK + "share.html#" + encodeURIComponent(JSON.stringify({ k: k, n: surah, w: whole ? 1 : 0, y: set.y ? 1 : 0, en: EN ? 1 : 0, look: G.Mushafi.look() }));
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
  /* words: [{g: رمز الكلمة, f: اسم خطها, w?}] — توزيع حرّ على أسطر (للآية الواحدة) */
  function layout(c, words, size, max) {
    var lines = [[]], w = 0, gap = size * .22;
    words.forEach(function (x) {
      c.font = size + "px " + x.f;
      var ww = c.measureText(x.g).width, L = lines[lines.length - 1];
      if (L.length && w + gap + ww > max) { L = []; lines.push(L); w = 0; }
      w += (L.length ? gap : 0) + ww; L.push({ g: x.g, f: x.f, w: ww }); L.w = w;
    });
    return lines;
  }
  /* أسطر المصحف كما هي (للسورة): نجمع كلمات كل سطر ونختار أكبر حجم يتسع لأطولها */
  function pageLines(c, words, max) {
    var lines = [], last = null, size = 72, widest = 0;
    words.forEach(function (x) {
      if (x.l !== last) { lines.push([]); last = x.l; lines[lines.length - 1].center = x.c; }
      c.font = "100px " + x.f;
      lines[lines.length - 1].push({ g: x.g, f: x.f, w: c.measureText(x.g).width });
    });
    lines.forEach(function (L) { var w = -22; L.forEach(function (x) { w += x.w + 22; }); L.w = w; if (w > widest) widest = w; });
    size = Math.min(size, max * 100 / widest);
    lines.forEach(function (L) { L.forEach(function (x) { x.w *= size / 100; }); L.w *= size / 100; });
    return { lines: lines, size: size };
  }

  /* ===== ألوان الخط: لوحة الرسم لا تدعم font-palette، فنبدّل ألوان لوحة الخط نفسها (جدول CPAL) ===== */
  var tinted = {};
  function inflate(u8) { return new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer().then(function (b) { return new Uint8Array(b); }); }
  function recolor(buf, colors) {
    var v = new DataView(buf), n = v.getUint16(12), t = [], i, cp;
    for (i = 0; i < n; i++) {
      var o = 44 + i * 20, e = { dir: o, off: v.getUint32(o + 4), len: v.getUint32(o + 8), orig: v.getUint32(o + 12) };
      e.data = new Uint8Array(buf, e.off, e.len); t.push(e);
      if (v.getUint32(o) === 0x4350414c) cp = e;   /* 'CPAL' */
    }
    return (cp.len < cp.orig ? inflate(cp.data) : Promise.resolve(new Uint8Array(cp.data))).then(function (d) {
      var p = new DataView(d.buffer), base = p.getUint32(8) + p.getUint16(12) * 4, size = p.getUint16(2), k;
      for (k in colors) if (+k < size) {
        var h = colors[k], at = base + (+k) * 4;
        d[at] = parseInt(h.slice(5, 7), 16); d[at + 1] = parseInt(h.slice(3, 5), 16); d[at + 2] = parseInt(h.slice(1, 3), 16); d[at + 3] = 255;
      }
      cp.data = d; cp.len = d.length;
      var pos = 44 + n * 20, order = t.slice().sort(function (a, b) { return a.off - b.off; });
      order.forEach(function (e) { e.at = pos; pos += (e.len + 3) & ~3; });
      var out = new Uint8Array(pos), ov2 = new DataView(out.buffer);
      out.set(new Uint8Array(buf, 0, 44 + n * 20));
      order.forEach(function (e) { out.set(e.data, e.at); ov2.setUint32(e.dir + 4, e.at); ov2.setUint32(e.dir + 8, e.len); });
      ov2.setUint32(8, pos); for (i = 24; i < 44; i += 4) ov2.setUint32(i, 0);
      return out.buffer;
    });
  }
  /* خط صفحة بألوان المظهر. marker: أرقام الآيات تبقى حدودها سوداء كما في «مصحفي» */
  function tintFont(page, look, marker) {
    var colors = {}, k;
    for (k in look.colors) colors[k] = look.colors[k];
    if (marker) { colors[0] = "#000000"; delete colors[13]; delete colors[14]; }
    var sig = page + "|" + Object.keys(colors).map(function (i) { return i + colors[i]; }).join("");
    if (tinted[sig]) return tinted[sig];
    var name = "SHR" + Object.keys(tinted).length;
    tinted[sig] = fetch("fonts/p" + ("00" + page).slice(-3) + ".woff").then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(function (b) { return recolor(b, colors); })
      .then(function (b) { return new FontFace(name, b).load(); })
      .then(function (f) { D.fonts.add(f); return name; });
    tinted[sig].catch(function () { delete tinted[sig]; });
    return tinted[sig];
  }

  /* ===== شريط اسم السورة: زخرفة «مصحفي» نفسها (surah-bar.css) بلون إطار المستخدم ===== */
  var cap = null;
  function loadCap() {
    if (cap) return cap;
    cap = fetch("surah-bar.css?v=1").then(function (r) { return r.text(); }).then(function (css) {
      var u = css.match(/--sb-cap:url\("([^"]+)"\)/)[1];
      return img(u.replace("%3Csvg%20", "%3Csvg%20width%3D%27720%27%20height%3D%27480%27%20"));
    }).catch(function () { cap = null; return null; });
    return cap;
  }
  function banner(c, x, y, w, h, look, orn, s, surah, hasName) {
    var g = c.createLinearGradient(x, 0, x + w, 0), clear = "rgba(128,128,128,0)";
    g.addColorStop(.06, clear); g.addColorStop(.5, look.hl); g.addColorStop(.94, clear);
    c.fillStyle = g; c.fillRect(x, y, w, h);
    if (look.frame) {
      c.fillStyle = look.frame;
      [[.021, .0625], [.125, .146], [.854, .875], [.9375, .979]].forEach(function (p) { c.fillRect(x, y + h * p[0], w, Math.max(1.5, h * (p[1] - p[0]))); });
      if (orn) {
        var cw = h * 1.5, t = D.createElement("canvas"), tc;
        t.width = Math.round(cw); t.height = Math.round(h); tc = t.getContext("2d");
        tc.drawImage(orn, 0, 0, t.width, t.height); tc.globalCompositeOperation = "source-in"; tc.fillStyle = look.frame; tc.fillRect(0, 0, t.width, t.height);
        c.drawImage(t, x, y); c.save(); c.translate(x + w, y); c.scale(-1, 1); c.drawImage(t, 0, 0); c.restore();
      }
    }
    c.fillStyle = look.ink; c.textAlign = "center";
    if (hasName) {
      /* يُوسَّط الاسم بحسب حدود رسمه الفعلية */
      var name = String.fromCharCode(0xE000 + s), m, k;
      c.direction = "ltr"; c.textBaseline = "alphabetic"; c.font = "200px mqSurah"; m = c.measureText(name);
      k = Math.min(w * .4 / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight), h * .6 / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
      c.font = (200 * k).toFixed(1) + "px mqSurah"; m = c.measureText(name);
      c.fillText(name, x + w / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, y + h / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    } else { c.direction = "rtl"; c.textBaseline = "middle"; c.font = "700 " + Math.round(h * .38) + "px Amiri, serif"; c.fillText("سورة " + surah, x + w / 2, y + h / 2); }
  }

  /* o: {s, surah, page, note, exact, bsm} */
  function draw(words, look, o, logo, orn, hasName) {
    var W = 1080, MAX = 960, c = D.createElement("canvas").getContext("2d"), size = 72, lines, lh, p;
    if (o.exact) { p = pageLines(c, words, MAX); lines = p.lines; size = p.size; }
    else for (;;) {
      lines = layout(c, words, size, MAX - 80);
      if (lines.length * size * 1.9 <= 900 || size <= 44) break;
      size -= 4;
    }
    lh = size * 1.95;
    var head = o.bsm ? layout(c, o.bsm, size, MAX)[0] : null, hh = head ? lh : 0, body = lines.length * lh + hh;
    var Ht = Math.round(220 + Math.max(body, 260) + 300), cv = c.canvas, y0 = 220 + (Math.max(body, 260) - body) / 2;
    cv.width = W; cv.height = Ht;
    c.fillStyle = look.bg; c.fillRect(0, 0, W, Ht);
    banner(c, 30, 36, W - 60, 150, look, orn, o.s, o.surah, hasName);
    c.direction = "rtl"; c.textAlign = "right"; c.textBaseline = "middle"; c.fillStyle = look.ink;
    function line(L, yy, justify) {
      var gap = size * .22, total = L.w;
      if (justify && L.length > 1) { gap += (MAX - L.w) / (L.length - 1); total = MAX; }
      var xr = (W + total) / 2;
      L.forEach(function (wd) { c.font = size.toFixed(2) + "px " + wd.f; c.fillText(wd.g, xr, yy); xr -= wd.w + gap; });
    }
    if (head) line(head, y0 + lh / 2);
    lines.forEach(function (L, n) { line(L, y0 + hh + lh * n + lh / 2, o.exact && !L.center); });
    /* رقم صفحة المصحف داخل إطار صغير */
    var fy = Ht - 220, col = look.frame || look.ink;
    c.strokeStyle = col; c.lineWidth = 2.5;
    box(c, W / 2 - 66, fy - 28, 132, 56, 28); c.stroke(); box(c, W / 2 - 57, fy - 21, 114, 42, 21); c.lineWidth = 1; c.stroke();
    c.fillStyle = col; [-86, 86].forEach(function (dx) { c.save(); c.translate(W / 2 + dx, fy); c.rotate(Math.PI / 4); c.fillRect(-6, -6, 12, 12); c.restore(); });
    c.fillStyle = look.ink; c.textAlign = "center"; c.direction = "rtl"; c.font = "700 30px Amiri, serif"; c.fillText(AR(o.page), W / 2, fy);
    if (o.note) { c.globalAlpha = .75; c.font = "400 26px Amiri, serif"; c.fillText(o.note, W / 2, fy + 58); c.globalAlpha = 1; }
    /* اسم التطبيق */
    var ly = Ht - 78;
    c.fillStyle = col; c.fillRect(W / 2 - 200, ly - 50, 400, 1.5);
    c.font = "700 44px Amiri, serif";
    var tw = c.measureText("مراجعتي").width, lw = logo ? 64 : 0, sx = W / 2 + (tw + (logo ? lw + 16 : 0)) / 2;
    if (logo) { c.save(); box(c, sx - lw, ly - 32, lw, lw, 14); c.clip(); c.drawImage(logo, sx - lw, ly - 32, lw, lw); c.restore(); }
    c.textAlign = "right"; c.fillStyle = look.ink; c.fillText("مراجعتي", sx - lw - (logo ? 16 : 0), ly);
    return cv;
  }

  function render(words, o) {
    var look = G.Mushafi.look(), all = words.concat(o.bsm || []), jobs = {}, canTint = typeof DecompressionStream === "function";
    /* المتصفحات القديمة لا تستطيع تلوين الخط: نرسم بألوانه الأصلية على ورق فاتح كي يبقى مقروءًا */
    if (!canTint) { look.bg = "#f6edd6"; look.ink = "#2b2417"; }
    all.forEach(function (w) {
      var key = w.p + (w.m ? "n" : "");
      if (!jobs[key]) jobs[key] = canTint ? tintFont(w.p, look, w.m) : new Promise(function (ok, no) { G.Mushafi.font(w.p, function (good) { if (good) ok("QPC" + w.p); else no(new Error("font")); }); });
    });
    var named = new FontFace("mqSurah", "url(fonts/surah-hanadi.woff)").load().then(function (f) { D.fonts.add(f); return true; }, function () { return false; });
    var extra = D.fonts.load("700 40px Amiri", "مراجعتي سورة من").catch(function () {});
    var keys = Object.keys(jobs);
    return Promise.all([img("img/icon-192.png"), loadCap(), named, extra].concat(keys.map(function (k) { return jobs[k]; }))).then(function (r) {
      var fam = {}; keys.forEach(function (k, i) { fam[k] = r[4 + i]; });
      all.forEach(function (w) { w.f = fam[w.p + (w.m ? "n" : "")]; });
      return new Promise(function (ok, no) { draw(words, look, o, r[0], r[1], r[2]).toBlob(function (b) { if (b) ok(b); else no(new Error("blob")); }, "image/png"); });
    });
  }
  function makeImage(key, surah) {
    var words = G.Mushafi.words(key);
    return render(words, { s: +key.split(":")[0], surah: surah, page: words[0].pg });
  }
  /* السورة: صورة لكل صفحة من صفحات المصحف التي تقع فيها (والقصيرة صورة واحدة) */
  function surahParts(s) {
    var parts = [], last = null;
    G.Mushafi.surahWords(s).forEach(function (w) { if (!last || last[0].pg !== w.pg) parts.push(last = []); last.push(w); });
    return parts;
  }
  function makePart(s, surah, parts, i) {
    var n = parts.length, bsm = i === 0 && s !== 1 && s !== 9 ? G.Mushafi.words("1:1").slice(0, -1) : null;
    return render(parts[i], { s: s, surah: surah, page: parts[i][0].pg, exact: true, bsm: bsm, note: n > 1 ? AR(i + 1) + " من " + AR(n) : "" });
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
  function open(k, surah, opt) {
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
      var B = plug("Browser");
      if (native() && B && !(plug("Share") && plug("Filesystem"))) {
        var failed = function () { say(H("تعذّر فتح صفحة المشاركة، تحقق من الاتصال", "Couldn't open the sharing page. Check your connection")); };
        say(H("تُفتح صفحة المشاركة، ومنها تشارك الصورة أو تحفظها.", "Opening the sharing page, where you can share or save the image."));
        try { Promise.resolve(B.open({ url: pageURL(k, surah, whole) })).catch(failed); } catch (e) { failed(); }
        return;
      }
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
    if (opt && opt.image) { whole = !!opt.whole; menu(); asImage(); }
  }

  G.AyahShare = { open: open, close: close, _t: { make: makeImage, part: makePart, parts: surahParts, message: function (k, s) { return loadText().then(function () { return message(k, s); }); } } };
})(window);
