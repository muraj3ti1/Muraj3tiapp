/* لذّة القرآن — حلقات مقسّمة إلى أقسام بنمط القصص، وبعد كل قسم اختبار.
   لإضافة حلقة جديدة: أضف كائنًا جديدًا إلى EPISODES (الصوت + الأقسام + الأسئلة + cues المؤثرات داخل كل قسم) ولا حاجة لتعديل أي كود آخر.
   الأسئلة: من ٣ إلى ٥ في كل قسم، من السهل إلى الصعب، ولكل إجابة صحيحة نجمة، وموضع الصحيحة موزّع عشوائيًا (ويُخلط أيضًا عند العرض).
   حقوق السلسلة محفوظة لبودكاست فاهم. */
(function () {
  "use strict";
  var D = document;
  var LS = "zad_v2";
  var YT_CH = "https://www.youtube.com/@EAcademyZad";

  /* ========== بيانات الحلقات ========== */
  /* start/end بالثواني داخل ملف الصوت. النص يُقسَّم إلى جمل تظهر تباعًا بالتناسب مع مدة القسم. */
  var EPISODES = window.ZAD_EPS;
  var YT = "https://www.youtube.com/watch?v=hK-9Be0prrA";
  EPISODES.forEach(function (ep) {
    ep.yt = YT;

  });
  /* كلام الشيخ الحرفي: ضع نص يوتيوب مع الأوقات في data/zad/transcript.txt */
  /* إيموجي إضافية من كلمات الشيخ نفسها */
  var KW = [["قلب|قلوب","❤️","القلب"],["القرا?ن","📖","القرآن"],["صلا","🕌","الصلاة"],["دعا|يا رب","🤲","دعاء"],["نور","💡","نور"],["ايمان","🌱","الإيمان"],["بكا|يبك|تبك|دموع","💧","بكاء"],["النبي|رسول","🌙","النبي ﷺ"],["صحاب","🌟","الصحابة"],["سمع|استمع","👂","استمع"],["اقرا|قراء","📜","اقرأ"],["شيطان","⚠️","احذر"],["جنه","🌴","الجنة"],["النار","🔥","النار"],["علم|علما","🎓","العلم"],["وقت","⏰","الوقت"],["هدا|يهدي","🧭","الهداية"],["شفا","🌿","شفاء"],["رحم","🤍","رحمة"],["حب|محبه","💚","المحبة"],["يوم","☀️","كل يوم"],["جبل","⛰️","الجبل"],["حفظ","🧠","الحفظ"],["توبه|تاب","🌅","توبة"]];
  function flat(x) { return x.replace(/[\u064B-\u065F]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/[^\u0621-\u064A ]/g, ""); }
  function moreCues(words, base) {
    var F = words.map(flat), out = [], last = -99, lastE = "";
    var keys = KW.map(function (k) { return [new RegExp("^(و|ف)?(ب|ل)?(ال|لل)?(" + k[0] + ")"), k[1], k[2]]; });
    (base || []).forEach(function (c) { var ph = flat(c[0]), i = F.join(" ").indexOf(ph); if (i >= 0) { var n = F.join(" ").slice(0, i).split(" ").length - 1; out.push([words[n], c[1], c[2], c[3], n]); } });
    var taken = out.map(function (c) { return c[4]; });
    F.forEach(function (w, i) {
      if (i - last < 14 || taken.some(function (n) { return Math.abs(n - i) < 9; })) return;
      for (var j = 0; j < keys.length; j++) if (keys[j][0].test(w) && keys[j][1] !== lastE) { out.push([words[i], keys[j][1], keys[j][2], i % 2 ? "openB" : "chest", i]); last = i; lastE = keys[j][1]; return; }
    });
    return out.sort(function (a, b) { return a[4] - b[4]; });
  }
  function applyText(raw) {
    var L = [], norm = function (x) { return x.replace(/[^\u0621-\u064A0-9 ]/g, "").replace(/\s+/g, " ").trim(); };
    raw.split(/\r?\n/).forEach(function (l) {
      var m = l.match(/^\s*\[?(?:(\d+):)?(\d{1,2}):(\d{2})\]?\s*(.*)$/); if (!m) return;
      var t = (+m[1] || 0) * 3600 + +m[2] * 60 + +m[3], x = m[4].replace(/from:0/g, "").replace("تدبرون القران ام", "يتدبرون القران ام").trim();
      if (!x) return;
      var p = L[L.length - 1];
      if (p && norm(x).indexOf(norm(p[1])) === 0) p[1] = x; else L.push([t, x]);   /* حذف الأسطر المكررة */
    });
    EPISODES.forEach(function (ep) { ep.sections.forEach(function (s) {
      var w = [], words = [], off = s.at[0] - s.start;
      L.forEach(function (l, i) {
        if (l[0] < s.at[0] - 0.8 || l[0] >= s.at[1] - 0.8) return;
        var end = Math.min(L[i + 1] ? L[i + 1][0] : l[0] + 3, s.at[1]), q = l[1].split(/\s+/);
        var len = q.join("").length, from = l[0] - off, dur = Math.max(0.5, end - l[0]);
        q.forEach(function (word) { var d = dur * word.length / len; words.push(word); w.push([from, from + d]); from += d; });
      });
      if (words.length) { s.text = words.join(" "); s.w = w; s.cues = moreCues(words, s.cues2); }
    }); });
  }
  fetch("data/zad/transcript.txt").then(function (r) { return r.ok ? r.text() : ""; }).then(applyText).catch(function () {});


  /* ========== أدوات ========== */
  function el(t, c, h) { var e = D.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function verse(s) { return s.replace(/\{/g, "﴿").replace(/\}/g, "﴾"); }
  function num(n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); }

  var state = null;
  function load() { try { state = JSON.parse(localStorage.getItem(LS) || "{}") || {}; } catch (e) { state = {}; } migrate(); }
  /* نتائج محفوظة بعدد أسئلة مختلف (كانت سؤالين): تُحوَّل بالنسبة إلى العدد الحالي فلا يضيع تقدّم أحد */
  function migrate() {
    var ch = false;
    EPISODES.forEach(function (ep) {
      var r = state[ep.id]; if (!r) return;
      ep.sections.forEach(function (s, i) {
        var x = r[i], n = s.quiz.length; if (!x || !x.d || x.t === n) return;
        var was = x.t || 2; x.s = Math.min(n, Math.round((x.s || 0) / was * n)); x.t = n; ch = true;
      });
    });
    if (ch) save();
  }
  function save() { try { localStorage.setItem(LS, JSON.stringify(state)); } catch (e) {} }
  function done(ep, i) { return !!(state[ep.id] && state[ep.id][i] && state[ep.id][i].d); }
  function doneCount(ep) { var n = 0; ep.sections.forEach(function (_, i) { if (done(ep, i)) n++; }); return n; }
  function starsOf(ep) { var g = 0, all = 0; ep.sections.forEach(function (s, i) { all += s.quiz.length; if (done(ep, i)) g += state[ep.id][i].s || 0; }); return [g, all]; }
  function unlocked(ep, i) { return i === 0 || done(ep, i - 1); }

  /* تقسيم النص إلى جمل قصيرة للعرض */
  function chunks(text) {
    var out = [];
    text.split(/(?<=[.؟!])\s+/).forEach(function (s) {
      s = s.trim(); if (!s) return;
      if (s.length <= 130) { out.push(s); return; }
      var parts = s.split(/(?<=[،؛:])\s+/), cur = "";
      parts.forEach(function (p) {
        if ((cur + " " + p).trim().length > 120 && cur) { out.push(cur.trim()); cur = p; } else cur = (cur + " " + p).trim();
      });
      if (cur) out.push(cur);
    });
    return out;
  }
  function timeline(sec) {
    var cs = chunks(sec.text), tot = cs.reduce(function (a, c) { return a + c.length; }, 0), acc = 0, d = sec.end - sec.start;
    return cs.map(function (c) { var t0 = sec.start + (acc / tot) * d; acc += c.length; return { t: t0, s: verse(c) }; });
  }

  var ICONS = {
    heart: '<path d="M12 21s-7-4.6-9.5-9.2A5.4 5.4 0 0 1 12 6.3a5.4 5.4 0 0 1 9.5 5.5C19 16.4 12 21 12 21z"/>',
    eye: '<path d="M2 12s3.7-6.5 10-6.5S22 12 22 12s-3.7 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    spark: '<path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    door: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="15" cy="12" r="1"/>'
  };
  function icon(n, cls) { return '<svg class="' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[n] + "</svg>"; }

  /* ========== الأنماط ========== */
  function css() {
    if (D.getElementById("sfCss")) return;
    var s = el("style"); s.id = "sfCss";
    s.textContent = [
      ".sf-hd{text-align:center}.sf-hd h2{margin:0 0 6px}.sf-hd p{margin:0;color:var(--mut);font-size:14px;line-height:1.8}",
      ".sf-hero{position:relative;overflow:hidden;text-align:center;color:#fff;background:radial-gradient(120% 90% at 50% 0%,#1f7a6c 0%,#123a63 55%,#0a2540 100%);border:1px solid rgba(233,201,119,.45)}",
      ".sf-hero:before{content:\"\";position:absolute;top:-40%;left:50%;width:140%;aspect-ratio:1;transform:translateX(-50%);background:repeating-conic-gradient(from 0deg,rgba(255,233,160,.09) 0 6deg,transparent 6deg 18deg);animation:sfSpin 60s linear infinite;pointer-events:none}",
      ".sf-hero>*{position:relative}.sf-lg{width:104px;height:104px;margin:2px auto 6px;filter:drop-shadow(0 6px 14px rgba(0,0,0,.45));animation:sfLg 4s ease-in-out infinite}.sf-lg svg{width:100%;height:100%;display:block}",
      ".sf-hero small{display:inline-block;padding:2px 14px;border-radius:99px;background:rgba(233,201,119,.16);border:1px solid rgba(233,201,119,.5);color:#ffe9a0;font-weight:800;font-size:13px}",
      ".sf-hero h2{margin:8px 0 6px;color:#fff;font-size:22px}.sf-hero p{color:#cfe0f5;font-size:13.5px;line-height:1.9;margin:0}",
      ".sf-hero .sf-pick{margin-top:14px}.sf-hero .sf-pk{color:#eaf1ff}.sf-hero .sf-pk i{border-color:rgba(255,255,255,.28)}.sf-hero .sf-pk[aria-pressed=true]{color:#ffe9a0}.sf-hero .sf-pl2{margin:12px 0 0;font-size:12px;color:#9db0d0}",
      "@keyframes sfSpin{to{transform:translateX(-50%) rotate(360deg)}}@keyframes sfLg{50%{transform:translateY(-4px)}}",
      "@media(prefers-reduced-motion:reduce){.sf-hero:before,.sf-lg{animation:none!important}}",
      ".sf-ep{display:flex;align-items:center;gap:12px;width:100%;text-align:start;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);margin-top:10px}",
      ".sf-ep b{display:block;font-size:16px}.sf-ep small{color:var(--mut)}.sf-no{flex:none;width:42px;height:42px;border-radius:12px;background:var(--acc2);color:var(--acc);display:grid;place-items:center;font-weight:800;font-size:18px}",
      ".sf-bar{height:6px;border-radius:6px;background:var(--line);overflow:hidden;margin-top:8px}.sf-bar i{display:block;height:100%;background:var(--ok);border-radius:6px}",
      ".sf-soon{margin-top:10px;text-align:center;color:var(--mut);font-size:13px}",
      ".sf-back{background:none;border:0;color:var(--acc);font-size:14px;padding:6px 2px;margin-bottom:6px}",
      ".sf-sec{display:flex;align-items:center;gap:12px;width:100%;text-align:start;padding:12px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);margin-top:8px}",
      ".sf-sec[disabled]{opacity:.55}.sf-sec .sf-st{flex:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:var(--acc2);color:var(--acc);font-size:15px;font-weight:700}",
      ".sf-sec.ok .sf-st{background:var(--ok);color:#06210f}.sf-sec b{display:block;font-size:15px}.sf-sec small{color:var(--mut)}",
      ".sf-yt{display:block;text-align:center;margin-top:12px;padding:12px;border-radius:12px;border:1px solid var(--acc);color:var(--acc);text-decoration:none;font-weight:700}",
      ".sf-rights{margin-top:14px;font-size:12.5px;line-height:1.9;color:var(--mut);text-align:center}.sf-rights a{color:var(--acc);font-weight:700}",
      /* مشغّل القصة */
      ".sf-pl{position:fixed;top:0;right:0;bottom:0;left:0;z-index:100000;display:flex;flex-direction:column;color:#eaf1ff;font-family:inherit;overflow:hidden;background:linear-gradient(180deg,#0a1a3c 0%,#07122a 58%,#050d20 100%);background:radial-gradient(130% 62% at 50% 16%,color-mix(in srgb,var(--c2) 52%,transparent) 0%,transparent 66%),linear-gradient(180deg,#0a1a3c 0%,#07122a 58%,#050d20 100%)}",
      "@keyframes sfBg{0%,100%{background-position:0 0}50%{background-position:100% 100%}}",
      ".sf-top{position:relative;z-index:3;padding:calc(env(safe-area-inset-top,0px) + 12px) 14px 0;display:flex;align-items:center;gap:10px}",
      ".sf-prog{flex:1;height:5px;border-radius:5px;background:rgba(157,176,208,.22);overflow:hidden}.sf-prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#63f2e4,#ffd84f 55%,#ff86b4);border-radius:5px}",
      ".sf-x{background:#0e2145;border:1px solid #223a68;color:#eaf1ff;width:44px;height:44px;min-width:44px;min-height:44px;padding:0;flex:none;box-sizing:border-box;border-radius:50%;font-size:18px;line-height:1}",
      ".sf-ttl{position:relative;z-index:3;text-align:center;font-size:13px;color:#9db0d0;padding:10px 16px 0}",
      "@keyframes sfIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}",
      ".sf-bot{position:relative;z-index:3;padding:10px 20px calc(env(safe-area-inset-bottom,0px) + 22px);display:flex;justify-content:center;align-items:center;gap:16px}",
      ".sf-pp{width:62px;height:62px;border-radius:50%;border:2px solid #e9c977;background:#0e2145;color:#fff;display:flex;align-items:center;justify-content:center;font-size:22px;box-shadow:0 6px 24px rgba(211,177,93,.4),0 0 0 4px rgba(211,177,93,.14)}",
      ".sf-sk{width:54px;height:54px;padding:3px;border-radius:50%;border:1px solid #223a68;background:#0e2145;color:#9db0d0;font-size:13px;font-weight:800}",
      ".sf-tm{font-size:13px;color:#9db0d0;min-width:84px;text-align:center}",
      /* تكبير الهاتف: يبقى بالطول، وتصغر الأشرطة ليكبر المشهد */
      ".sf-pl.sf-max .sf-ttl{display:none}.sf-pl.sf-max .sf-top{padding-top:calc(env(safe-area-inset-top,0px) + 4px)}.sf-pl.sf-max .sf-bot{padding:2px 12px calc(env(safe-area-inset-bottom,0px) + 4px)}.sf-pl.sf-max .sf-capwrap{zoom:1.15}.sf-pl.sf-max .sf-stage{transform:scale(1.14);transform-origin:50% 100%}",
      /* التكبير: بلا شريط علوي، وزر التكبير أسفل بجانب أزرار العشر ثوانٍ */
      ".sf-pl.sf-big .sf-top,.sf-pl.sf-big .sf-ttl{display:none}.sf-pl.sf-big .sf-stage{margin-top:env(safe-area-inset-top,0px)}",
      ".sf-pl.sf-max .sf-cards{transform:scale(.877);transform-origin:50% 100%}",
      ".sf-bot .sf-fs{margin:0 20px}@media(max-width:420px){.sf-pl .sf-bot{gap:8px;padding-left:10px;padding-right:10px}.sf-bot .sf-fs{margin:0}}",
      "@media(max-width:340px){.sf-pl .sf-bot{gap:5px;padding-left:5px;padding-right:5px}.sf-bot .sf-tm{min-width:62px;font-size:11px}}",
      /* الاختبار */
      ".sf-q{position:relative;z-index:2;flex:1;overflow-y:auto;padding:18px 20px;max-width:640px;width:100%;margin:0 auto}",
      ".sf-q h3{margin:0 0 6px;font-size:13px;opacity:.8;font-weight:600}.sf-q h2{margin:0 0 16px;font-size:21px;line-height:1.9}",
      ".sf-o{display:block;width:100%;text-align:start;margin-top:10px;padding:14px;border-radius:14px;border:1.5px solid #223a68;background:#0e2145;color:#eaf1ff;font-size:16px;line-height:1.7}",
      ".sf-o.good{background:#12805c;border-color:#4ade80}.sf-o.bad{background:#7f1d1d;border-color:#f87171}.sf-o[disabled]{opacity:1}",
      ".sf-ex{margin-top:14px;padding:12px;border-radius:12px;background:#0e2145;border:1px solid #223a68;font-size:15px;line-height:1.9;animation:sfIn .4s ease both}",
      ".sf-nx{display:block;width:100%;margin-top:16px;padding:14px;border:0;border-radius:14px;background:linear-gradient(135deg,#ffe9a0,#d3b15d);color:#2a1d00;font-size:16px;font-weight:800}",
      ".sf-sc{font-size:44px;font-weight:800;text-align:center;margin:6px 0 10px}",
      /* النجوم: نجمة لكل إجابة صحيحة */
      ".sf-stars{display:flex;justify-content:center;gap:7px;margin:0 0 16px}.sf-stars svg{width:28px;height:28px;fill:rgba(157,176,208,.14);stroke:#5b6f99;stroke-width:1.3;stroke-linejoin:round;transform-box:fill-box;transform-origin:50% 55%}",
      ".sf-stars svg.on{fill:#ffd84f;stroke:#ffe9a0;filter:drop-shadow(0 0 6px rgba(255,216,79,.65))}",
      ".sf-stars svg.pop{animation:sfStar .7s cubic-bezier(.2,1.7,.4,1) both}.sf-stars.big{gap:10px;margin:8px 0 4px}.sf-stars.big svg{width:46px;height:46px}.sf-stars.big svg.on{animation:sfStar .8s cubic-bezier(.2,1.7,.4,1) both}",
      "@keyframes sfStar{0%{opacity:0;transform:scale(.1) rotate(-70deg)}60%{opacity:1;transform:scale(1.35) rotate(8deg)}100%{opacity:1;transform:none}}",
      ".sf-sg{color:#ffd84f}",
      "@media(prefers-reduced-motion:reduce){.sf-ex,.sf-stars svg{animation:none!important}}"
    ].join("\n");
    D.head.appendChild(s);
  }

  /* ========== واجهة القائمة ========== */
  var root, view = { ep: null, open: false };

  function render() {
    if (!root) return;
    root.innerHTML = "";
    var SM = window.ZadMap;
    if (!view.open && view.ep == null) {
      root.appendChild(el("div", "card sf-hero", '<div class="sf-lg">' + (SM && SM.logo ? SM.logo(104) : "") + '</div><h2>زاد الحافظ</h2>'));
      var sb = el("button", "", '<img src="img/zad/series-card.webp" width="1000" height="887" alt="سلسلة لذّة القرآن، الشيخ أحمد العربي" style="display:block;width:100%;height:auto">');
      sb.type = "button"; sb.style.cssText = "display:block;width:100%;min-height:0;margin:12px 0;padding:0;border:0;border-radius:22px;overflow:hidden;background:none;cursor:pointer;box-shadow:0 8px 26px rgba(0,0,0,.3)";
      sb.addEventListener("click", function () { view.open = true; render(); });
      root.appendChild(sb); return;
    }
    if (view.ep == null) {
      var bk = el("button", "sf-back", "→ زاد الحافظ"); bk.type = "button";
      bk.addEventListener("click", function () { view.open = false; render(); });
      root.appendChild(bk);
    }
    var h = el("div", "card sf-hero", '<div class="sf-lg">' + (SM && SM.logo ? SM.logo(104) : "") + '</div><small>زاد الحافظ</small><h2>سلسلة لذّة القرآن</h2><p>حلقات قصيرة بنمط القصص، في كل قسم اختبار بسيط تتأكد به من فهمك. القسم التالي يُفتح بعد إنهاء السابق.</p>');
    root.appendChild(h);
    if (view.ep == null) renderHome(); else renderEp(EPISODES[view.ep]);
    root.appendChild(el("div", "card sf-rights", 'جميع الحقوق محفوظة لبودكاست «فاهم».<br><a href="' + YT + '" target="_blank" rel="noopener">شاهد البودكاست كاملًا</a><br><a href="https://www.youtube.com/channel/UCuIayeub56xP83u7u-_d-SQ" target="_blank" rel="noopener">قناة فاهم على يوتيوب</a>'));
  }

  function epOpen(i) { return i === 0 || doneCount(EPISODES[i - 1]) === EPISODES[i - 1].sections.length; }
  function openEp(i) { if (!epOpen(i)) return; view.ep = i; render(); try { root.scrollIntoView({ block: "start" }); } catch (e) {} }
  function renderHome() {
    if (window.ZadMap && window.ZadMap.home) root.appendChild(window.ZadMap.home(EPISODES, state, openEp));
    EPISODES.forEach(function (ep, i) {
      var n = doneCount(ep), t = ep.sections.length, sg = starsOf(ep);
      var b = el("button", "sf-ep", '<span class="sf-no">' + num(ep.no) + '</span><span style="flex:1"><b>الحلقة ' + num(ep.no) + ": " + esc(ep.title) + "</b><small>" + num(n) + " من " + num(t) + ' أقسام · ★ ' + num(sg[0]) + " من " + num(sg[1]) + '</small><span class="sf-bar" style="display:block"><i style="width:' + Math.round(n / t * 100) + '%"></i></span></span>');
      b.type = "button"; if (!epOpen(i)) { b.disabled = true; b.style.opacity = ".55"; b.querySelector(".sf-no").textContent = "🔒"; }
      b.addEventListener("click", function () { view.ep = i; render(); try { root.scrollIntoView({ block: "start" }); } catch (e) {} });
      root.appendChild(b);
    });
    root.appendChild(el("div", "sf-soon", "حلقات جديدة تُضاف تباعًا بإذن الله"));
  }

  function renderEp(ep) {
    var back = el("button", "sf-back", "→ كل الحلقات"); back.type = "button";
    back.addEventListener("click", function () { view.ep = null; render(); });
    root.appendChild(back);
    if (window.ZadMap) root.appendChild(window.ZadMap(ep, state[ep.id]));
    if (doneCount(ep) === ep.sections.length) { var sm = sumBox(ep); if (sm) { sm.className = "card"; root.appendChild(sm); } }
    root.appendChild(offButton(ep));
    ep.sections.forEach(function (s, i) {
      var ok = done(ep, i), open = unlocked(ep, i);
      var sc = state[ep.id] && state[ep.id][i] ? state[ep.id][i].s : null;
      var b = el("button", "sf-sec" + (ok ? " ok" : ""), '<span class="sf-st">' + (ok ? "✓" : open ? num(i + 1) : "🔒") + '</span><span style="flex:1"><b>' + esc(s.title) + "</b><small>" + (ok ? "أنهيت القسم" + (sc != null ? " · ★ " + num(sc) + " من " + num(s.quiz.length) : "") : open ? "جاهز للمشاهدة" : "يُفتح بعد إنهاء القسم السابق") + "</small></span>");
      b.type = "button"; if (!open) b.disabled = true;
      b.addEventListener("click", function () { play(ep, i); });
      root.appendChild(b);
    });
    var a = el("a", "sf-yt", "شاهد البودكاست كاملًا على يوتيوب"); a.href = ep.yt; if (!ep.yt) a.style.display = "none"; a.target = "_blank"; a.rel = "noopener";
    root.appendChild(a);
  }

  /* ========== مشغّل القسم + الاختبار ========== */
  var pl = null;
  var OFF = "mzad-v1", offUrl = {};   /* مخزن دائم لا يُمسح عند تحديث التطبيق */
  function offFiles(ep) { return [ep.audio + "?v=2", "data/zad/intro.mp3", "data/zad/transcript.txt", "data/zad/" + ep.id + ".json?v=2", "img/zad/body.webp", "img/zad/hands.webp", "img/zad/fahem.webp", "img/zad/mouth1.webp", "img/zad/mouth2.webp"]; }
  function offReady(ep) {   /* يجهّز الصوت المحفوظ إن وُجد */
    if (offUrl[ep.id]) return Promise.resolve(true);
    if (!window.caches) return Promise.resolve(false);
    return caches.open(OFF).then(function (c) { return c.match(ep.audio + "?v=2"); }).then(function (r) {
      if (!r) return false;
      return r.blob().then(function (b) { offUrl[ep.id] = URL.createObjectURL(b); return true; });
    }).catch(function () { return false; });
  }
  function offButton(ep) {
    var b = el("button", "sf-dl", "⬇ تنزيل للحضور بلا إنترنت"); b.type = "button";
    b.style.cssText = "display:block;width:100%;margin:10px 0";
    function ok() { b.textContent = "✓ محفوظة، تعمل بلا إنترنت"; b.disabled = true; }
    offReady(ep).then(function (y) { if (y) ok(); });
    b.addEventListener("click", function () {
      if (!window.caches) { b.textContent = "متصفحك لا يدعم الحفظ بلا إنترنت"; return; }
      b.disabled = true; b.textContent = "جارٍ التنزيل… أبقِ الصفحة مفتوحة";
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
      caches.open(OFF).then(function (c) { return c.addAll(offFiles(ep)); }).then(function () { return offReady(ep); })
        .then(function (y) { if (!y) throw 0; ok(); })
        .catch(function () { b.disabled = false; b.textContent = "تعذّر التنزيل، اضغط للمحاولة مرة أخرى"; });
    });
    return b;
  }
  function closePlayer() {
    if (!pl) return;
    try { cancelAnimationFrame(pl.raf); if (pl.stage) pl.stage.destroy(); if (pl.intro) pl.intro.pause(); pl.audio.pause(); pl.audio.removeAttribute("src"); pl.audio.load(); } catch (e) {}
    if (pl.node.parentNode) pl.node.parentNode.removeChild(pl.node);
    D.body.style.overflow = pl.prevOv; pl = null; render();
  }

  function play(ep, i) {
    var sec = ep.sections[i], tl = timeline(sec), SS = window.ZadStage;
    var node = el("div", "sf-pl"); node.style.setProperty("--c1", sec.c1); node.style.setProperty("--c2", sec.c2);
    node.setAttribute("role", "dialog"); node.setAttribute("aria-label", sec.title);
    node.innerHTML = '<div class="sf-top"><button type="button" class="sf-x" aria-label="إغلاق">✕</button><div class="sf-prog"><i></i></div></div>' +
      '<div class="sf-ttl">' + num(ep.no) + "." + num(i + 1) + " · " + esc(sec.title) + "</div>" +
      '<div class="sf-stage"></div><div class="sf-capwrap"><div class="sf-cap" aria-live="polite"></div></div>' +
      '<div class="sf-bot"><span class="sf-tm"></span><button type="button" class="sf-sk" data-d="-10" aria-label="رجوع عشر ثوانٍ"><svg viewBox="0 0 64 64" width="46" height="46"><g><path d="M32 9a24 24 0 1 1-22 15" fill="none" stroke="url(#gT)" stroke-width="6" stroke-linecap="round"/><path d="M34 0L20 9l14 9z" fill="url(#gT)"/></g><text x="32" y="41" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">١٠</text></svg></button><button type="button" class="sf-pp" aria-label="تشغيل أو إيقاف">❚❚</button><button type="button" class="sf-sk" data-d="10" aria-label="تقديم عشر ثوانٍ"><svg viewBox="0 0 64 64" width="46" height="46"><g transform="matrix(-1 0 0 1 64 0)"><path d="M32 9a24 24 0 1 1-22 15" fill="none" stroke="url(#gP)" stroke-width="6" stroke-linecap="round"/><path d="M34 0L20 9l14 9z" fill="url(#gP)"/></g><text x="32" y="41" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">١٠</text></svg></button></div>';
    var audio = new Audio(); audio.preload = "auto"; audio.src = offUrl[ep.id] || ep.audio;
    /* فتح الصوت داخل لمسة المستخدم (صامتًا)، ثم لا يُسمَع إلا بعد انتهاء المقدمة وظهور الشيخ */
    audio.muted = true; try { var un = audio.play(); if (un && un.catch) un.catch(function () {}); } catch (e) {}
    var started = false, introOk = false, metaOk = false;
    var intro = null, introOver = false;
    function introCue() { if (stage && intro && (introOver || intro.ended || intro.currentTime >= (intro.duration || 6.2) - 2)) stage.skipIntro(); }
    {
      intro = new Audio("data/zad/intro.mp3");
      intro.addEventListener("timeupdate", introCue); intro.addEventListener("ended", introCue);
      intro.addEventListener("error", function () { introOver = true; introCue(); });
      var ip = intro.play(); if (ip && ip.catch) ip.catch(function () { introOver = true; introCue(); });
    }
    pl = { node: node, audio: audio, intro: intro, prevOv: D.body.style.overflow, raf: 0, stage: null };
    D.body.style.overflow = "hidden"; D.body.appendChild(node);

    var cap = node.querySelector(".sf-cap"), bar = node.querySelector(".sf-prog i"), pp = node.querySelector(".sf-pp"), tm = node.querySelector(".sf-tm"), cur = -1, ended = false, stage = null, last = 0;
    node.querySelector(".sf-x").addEventListener("click", closePlayer);
    function fmt(t) { t = Math.max(0, Math.round(t)); return num(Math.floor(t / 60)) + ":" + num(("0" + (t % 60)).slice(-2)); }
    function togg() { if (ended) return; if (!started) { if (stage) stage.skipIntro(true); return; } if (audio.paused) audio.play().catch(function () {}); else audio.pause(); }
    pp.addEventListener("click", function (e) { e.stopPropagation(); togg(); });
    node.querySelector(".sf-stage").addEventListener("click", togg);
    [].forEach.call(node.querySelectorAll(".sf-sk"), function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation(); if (!started) return;
        var t = Math.max(sec.start, Math.min(sec.end - 0.4, audio.currentTime + (+b.getAttribute("data-d"))));
        try { audio.currentTime = t; } catch (x) {}
        if (stage) stage.seek(t);
      });
    });
    audio.addEventListener("play", function () { if (started) pp.textContent = "❚❚"; });
    audio.addEventListener("pause", function () { if (started && !ended) pp.textContent = "▶"; });
    audio.addEventListener("ended", finish);
    audio.addEventListener("error", function () { cap.textContent = "تعذّر تشغيل الصوت. تأكد من الاتصال ثم أعد المحاولة."; });
    audio.addEventListener("loadedmetadata", function () { try { audio.currentTime = sec.start; } catch (e) {} audio.pause(); metaOk = true; go(); });
    function go() {
      if (/[?&]cal/.test(location.search)) { var cl = el("div"); cl.style.cssText = "position:absolute;top:56px;left:8px;z-index:9;background:#000;color:#fff;padding:4px 8px"; node.appendChild(cl); setInterval(function () { cl.textContent = Math.round(audio.currentTime) + "s"; }, 500); } /* يبدأ الصوت والنص معًا من أول كلمة */
      if (started || !introOk || !metaOk || ended) return; started = true;
      try { audio.currentTime = sec.start; } catch (e) {} audio.muted = false; pp.textContent = "❚❚";
      audio.play().catch(function () { pp.textContent = "▶"; });
    }

    /* احتياطي بسيط إن لم يُحمَّل المشهد */
    function plain(t) {
      var n = 0; for (var j = 0; j < tl.length; j++) if (t >= tl[j].t - 0.01) n = j;
      if (n !== cur) { cur = n; cap.textContent = tl[n].s; }
    }
    /* الهاتف الضعيف: نخفّف المؤثرات الثقيلة فقط، وتبقى المقدمة والحركة */
    var lite = (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4, slow = 0, prevTs = 0;
    if (lite) node.classList.add("sf-lite");
    function loop(ts) {
      if (!pl || pl.node !== node || ended) return;
      pl.raf = requestAnimationFrame(loop);
      /* قياس البطء الفعلي بعد انتهاء المقدمة */
      if (!lite && started && !audio.paused && audio.currentTime - sec.start > 6 && prevTs) {
        slow = ts - prevTs > 40 ? slow + 1 : Math.max(0, slow - 0.25);
        if (slow > 30) { lite = true; node.classList.add("sf-lite"); }
      }
      prevTs = ts;
      if (lite && ts - last < 30) return;   /* ٣٠ إطارًا في الثانية تكفي */
      var dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts;
      var t = started ? audio.currentTime : sec.start;
      if (started && t >= sec.end - 0.15) { finish(); return; }
      if (stage) stage.tick(t, started && !audio.paused, dt); else plain(t);
      bar.style.width = Math.min(100, Math.max(0, (t - sec.start) / (sec.end - sec.start) * 100)) + "%";
      tm.textContent = fmt(t - sec.start) + " / " + fmt(sec.end - sec.start);
    }
    var ready = SS ? SS.load(ep, "data/zad/" + ep.id + ".json?v=2") : Promise.resolve(null);
    ready.then(function (sync) {
      if (!pl || pl.node !== node) return;
      try {
        if (SS) stage = pl.stage = SS.create(node, { ep: ep, sec: sec, idx: i, quick: false, sync: sec.w ? { w: sec.w } : null, env: sync && sync.env, fps: sync && sync.fps, introMs: intro ? 8000 : 0, onReady: function () { if (!intro) { introOk = true; go(); } else introCue(); }, onIntroEnd: function (byTap) { if (byTap && intro) intro.pause(); introOk = true; go(); } });
        else { introOk = true; }
      } catch (e) { stage = null; introOk = true; go(); }
      pl.raf = requestAnimationFrame(loop);
    });
    function finish() {
      if (ended) return; ended = true; audio.pause(); cancelAnimationFrame(pl && pl.raf); if (stage) stage.destroy();
      quiz(ep, i, node);
    }
  }

  function sumBox(ep) {
    var l = (window.ZAD_SUM || {})[ep.id]; if (!l) return null;
    var d = el("div", "", "<b style=\"display:block;font-size:18px;margin-bottom:6px\">📝 زبدة الحلقة</b><ul style=\"margin:0;padding-inline-start:20px\">" + l.map(function (x) { return "<li style=\"margin:6px 0\">" + esc(x) + "</li>"; }).join("") + "</ul>");
    d.style.cssText = "margin:12px 0;padding:14px;border-radius:14px;border:1.5px solid #e9c977;font-size:16px;line-height:1.9;text-align:start";
    return d;
  }
  var lastPos = -1;
  var STARD = "M12.00 2.10L14.70 9.18L22.27 9.56L16.37 14.32L18.35 21.64L12.00 17.50L5.65 21.64L7.63 14.32L1.73 9.56L9.30 9.18Z";
  function starsHtml(total, got, big) {
    var h = '<div class="sf-stars' + (big ? " big" : "") + '" role="img" aria-label="نجومك ' + num(got) + " من " + num(total) + '">';
    for (var k = 0; k < total; k++) h += '<svg class="' + (k < got ? "on" : "") + '" viewBox="0 0 24 24" aria-hidden="true" style="animation-delay:' + (big ? (k * 0.2).toFixed(2) : "0") + 's"><path d="' + STARD + '"/></svg>';
    return h + "</div>";
  }
  function quiz(ep, i, node) {
    node.classList.remove("sf-max", "sf-big");
    try { if (D.fullscreenElement || D.webkitFullscreenElement) (D.exitFullscreen || D.webkitExitFullscreen).call(D); } catch (e) {}
    var sec = ep.sections[i], qi = 0, score = 0, N = sec.quiz.length;
    node.querySelectorAll(".sf-stage,.sf-capwrap,.sf-bot,.sf-prog").forEach(function (x) { x.style.display = "none"; });
    var box = el("div", "sf-q"); node.appendChild(box);
    function ask() {
      var q = sec.quiz[qi]; box.innerHTML = "";
      box.appendChild(el("h3", "", "اختبار القسم · سؤال " + num(qi + 1) + " من " + num(N)));
      var srow = el("div", "", starsHtml(N, score, false)).firstChild; box.appendChild(srow);
      box.appendChild(el("h2", "", verse(esc(q.q))));
      var answered = false;
      var order = q.o.map(function (_, k) { return k; });
      for (var m = order.length - 1; m > 0; m--) { var r = Math.floor(Math.random() * (m + 1)), tmp = order[m]; order[m] = order[r]; order[r] = tmp; }
      var at = order.indexOf(q.a);
      if (at === lastPos && order.length > 1) { var sw = (at + 1 + Math.floor(Math.random() * (order.length - 1))) % order.length, x0 = order[sw]; order[sw] = order[at]; order[at] = x0; at = sw; }
      lastPos = at;
      order.forEach(function (oi) {
        var o = q.o[oi];
        var b = el("button", "sf-o", verse(esc(o))); b.type = "button"; b.setAttribute("data-i", oi);
        b.addEventListener("click", function () {
          if (answered) return; answered = true;
          var ok = oi === q.a; if (ok) { score++; var sv = srow.children[score - 1]; if (sv) sv.setAttribute("class", "on pop"); }
          [].forEach.call(box.querySelectorAll(".sf-o"), function (x) { var xi = +x.getAttribute("data-i"); x.disabled = true; if (xi === q.a) x.classList.add("good"); else if (xi === oi) x.classList.add("bad"); });
          box.appendChild(el("div", "sf-ex", (ok ? '<b>أحسنت، نلت نجمة <span class="sf-sg">★</span></b> ' : "<b>الصواب ما تلوّن بالأخضر.</b> ") + '<div style="margin-top:8px"><b>الإجابة: </b>' + verse(esc(q.o[q.a])) + '</div><div style="margin-top:6px"><b>التوضيح: </b>' + verse(esc((window.ZAD_WHY || {})[q.o[q.a]] && q.e.indexOf("الإجابة:") === 0 ? window.ZAD_WHY[q.o[q.a]] : q.e)) + "</div>"));
          var nx = el("button", "sf-nx", qi + 1 < N ? "السؤال التالي" : "إنهاء القسم"); nx.type = "button";
          nx.addEventListener("click", function () { qi++; if (qi < N) ask(); else result(); });
          box.appendChild(nx);
          try { nx.scrollIntoView({ block: "nearest" }); } catch (e) {}
        });
        box.appendChild(b);
      });
    }
    function result() {
      state[ep.id] = state[ep.id] || {};
      var old = state[ep.id][i];
      state[ep.id][i] = { d: 1, s: old && old.s != null ? Math.max(old.s, score) : score, t: N }; save();
      var last = i + 1 >= ep.sections.length;
      var msg = score === N ? "ما شاء الله، نلت النجوم كلها وفهمت مضمون القسم." : score * 2 >= N ? "بارك الله فيك، أحسنت. أعد القسم متى شئت لتنال النجوم كاملة." : "بارك الله فيك. أعد القسم متى شئت لتثبيت الفهم وجمع النجوم.";
      box.innerHTML = "<h3>انتهى القسم</h3>" + starsHtml(N, score, true) + '<div class="sf-sc">' + num(score) + " / " + num(N) + '</div><h2 style="text-align:center">' + msg + "</h2>";
      if (last && doneCount(ep) === ep.sections.length) { var sm = sumBox(ep); if (sm) box.appendChild(sm); }
      var nx = el("button", "sf-nx", last ? "إنهاء الحلقة" : "القسم التالي"); nx.type = "button";
      nx.addEventListener("click", function () { closePlayer(); if (!last) play(ep, i + 1); });
      box.appendChild(nx);
      var re = el("button", "sf-nx", "إعادة هذا القسم"); re.type = "button"; re.style.cssText = "background:transparent;color:#eaf1ff;border:1.5px solid #223a68";
      re.addEventListener("click", function () { closePlayer(); play(ep, i); });
      box.appendChild(re);
      var mp = el("button", "sf-nx", "شاهد تقدّمك على الخريطة"); mp.type = "button";
      mp.addEventListener("click", closePlayer); box.appendChild(mp);
    }
    ask();
  }

  window.ZadHome = function () { if (view.ep != null || view.open) { view.ep = null; view.open = false; render(); } };

  /* ========== التشغيل ========== */
  function init() {
    root = D.getElementById("zadRoot"); if (!root) return;
    load(); css(); render();
    EPISODES.forEach(offReady);
    /* إعادة رسم الخريطة عند فتح الخانة حتى تطابق الشخصية الجنس الحالي */
    D.addEventListener("click", function (e) { if (e.target.closest && e.target.closest('nav button[data-t="how"]')) setTimeout(render, 0); });
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", init); else init();
})();

/* أزرار التقديم: الرجوع يسارًا والتقديم يمينًا */
(function(){var c=document.createElement("style");c.textContent=".sf-bot{direction:ltr}";document.head.appendChild(c)})();
