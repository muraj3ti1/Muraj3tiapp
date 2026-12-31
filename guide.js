/* الجولة التعريفية ودليل الاستخدام.
   • أول استخدام: جولة كاملة تشرح كل أقسام التطبيق، وتُبرز كل زر بإطار مضيء وسهم.
       الذكر: معين يشرح كل شيء، وربيع يشرح «مصحفي»، ومازن يشرح الإعدادات وتسجيل الدخول والتواصل.
       الأنثى: بيان تشرح كل شيء (مكان معين وربيع)، ومازن يرافقها في الإعدادات وتسجيل الدخول والتواصل.
   • زر «دليل الاستخدام» ❓ في كل صفحة يعيد شرح الصفحة التي أنت فيها فقط.
   • زر «إعادة الجولة» في الإعدادات يعيد الجولة كاملة.
   أعلام التخزين: mshare1 (شرح مشاركة الآية)، mtour1 (الترحيب القصير للجديد)، mintro1 (مقدّمة «الجديد» للمستخدمين القدامى)، mgender1 (سؤال الجنس). */
(function (G) {
  "use strict";
  var D = document, EN = G.LANG === "en", KEY = "mintro1", TKEY = "mtour1", NKEY = "mnews8", ZKEY = "mzad1", UKEY = "mupd2", SKEY = "mshare1";
  function H(a, e) { return EN ? e : a; }
  function $(i) { return D.getElementById(i); }
  function girl() { return !!(G.S && G.S.ch === "girl"); }
  function GN(m, f, e) { return EN ? (e || m) : (girl() ? f : m); }
  function num(n) { n = String(n); return EN ? n : n.replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".charAt(+d); }); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  var RM = false;
  try { RM = !!(G.matchMedia && G.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {}

  /* ===== الشخصيات: صورة الجسم + اليد المرفوعة (نسب مئوية من لوحة 600×760) ===== */
  var SPR = {
    moeen: { n: ["معين", "Mu'een"], img: "img/guide/moeen.webp", hand: "img/guide/moeen-hand.webp", box: [76, 31.05, 20.67, 15.79], piv: "46.8% 98%" },
    bayan: { n: ["بيان", "Bayan"], img: "img/guide/bayan.webp", hand: "img/guide/bayan-hand.webp", box: [76, 31.05, 20.67, 15.79], piv: "46.8% 94%" },
    mazen: { n: ["مازن", "Mazen"], img: "img/guide/mazen.webp", hand: "img/guide/mazen-hand.webp", box: [78.67, 37.1, 14, 9.74], piv: "60.7% 97%" },
    rabee: { n: ["ربيع", "Rabee'"], img: "img/guide/rabee.webp", hand: "img/guide/rabee-hand.webp", box: [78.67, 37.1, 14, 9.74], piv: "60.7% 97%" }
  };
  /* المرشد الرئيسي: معين للذكر وبيان للأنثى. «مصحفي»: ربيع للذكر وبيان للأنثى. الإعدادات: مازن للجميع. */
  function who(role) {
    if (role === "sett") return "mazen";
    if (role === "mush") return girl() ? "bayan" : "rabee";
    return girl() ? "bayan" : "moeen";
  }
  function nameOf(id) { return SPR[id].n[EN ? 1 : 0]; }

  /* ===== الأنماط ===== */
  var CSS = [
    ".gt{position:fixed;inset:0;z-index:200;overflow:hidden;opacity:0;transition:opacity .3s;-webkit-tap-highlight-color:transparent}.gt.on{opacity:1}",
    ".gt-shield{position:absolute;inset:0}",
    ".gt-dim{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 100%,rgba(30,64,140,.9),rgba(5,12,32,.95));transition:opacity .3s}.gt.hasT .gt-dim{opacity:0}",
    ".gt-hole{position:absolute;left:0;top:0;width:0;height:0;box-sizing:border-box;border:3px solid #f0b84a;border-radius:14px;box-shadow:0 0 0 9999px rgba(5,12,32,.74),0 0 18px 4px rgba(240,184,74,.55);opacity:0;pointer-events:none;transition:left .35s,top .35s,width .35s,height .35s,opacity .25s}.gt.hasT .gt-hole{opacity:1;animation:gtPulse 1.6s ease-in-out infinite}",
    "@keyframes gtPulse{50%{box-shadow:0 0 0 9999px rgba(5,12,32,.74),0 0 26px 8px rgba(240,184,74,.85)}}",
    ".gt-arr{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;opacity:0;transition:opacity .25s;filter:drop-shadow(0 2px 3px rgba(0,0,0,.55))}.gt-arr.on{opacity:1}",
    ".gt-ap{fill:none;stroke:#f0b84a;stroke-width:4;stroke-linecap:round;stroke-dasharray:10 8;animation:gtDash .8s linear infinite}@keyframes gtDash{to{stroke-dashoffset:-18}}",
    ".gt-ah{fill:#f0b84a;stroke:#f0b84a;stroke-width:3;stroke-linejoin:round;animation:gtNudge 1s ease-in-out infinite}@keyframes gtNudge{50%{transform:translate(calc(var(--nx,0)*7px),calc(var(--ny,0)*7px))}}",
    ".gt-prog{position:absolute;top:0;left:0;right:0;height:4px;background:rgba(255,255,255,.18);z-index:3;direction:ltr}.gt-prog i{display:block;height:100%;width:0;background:#f0b84a;transition:width .35s}",
    ".gt-grp{position:absolute;left:50%;transform:translateX(-50%);width:min(560px,calc(100% - 20px));display:flex;flex-direction:column;align-items:center;z-index:2}",
    ".gt-grp.bottom{bottom:0}.gt-grp.top{top:env(safe-area-inset-top,0px);flex-direction:column-reverse;padding-top:8px}",
    ".gt-bub{position:relative;width:100%;background:var(--card,#fff);color:var(--ink,#0b1a33);border:3px solid #f0b84a;border-radius:22px;box-shadow:0 12px 40px rgba(0,0,0,.4)}",
    ".gt-in{padding:10px 14px 12px;overflow:auto;border-radius:19px;-webkit-overflow-scrolling:touch}",
    ".gt-tail{position:absolute;left:calc(50% - 10px);width:20px;height:20px;background:var(--card,#fff);transform:rotate(45deg)}",
    ".gt-grp.bottom .gt-tail{bottom:-12px;border-right:3px solid #f0b84a;border-bottom:3px solid #f0b84a}",
    ".gt-grp.top .gt-tail{top:-12px;border-left:3px solid #f0b84a;border-top:3px solid #f0b84a}",
    ".gt-grp.nochar .gt-tail{display:none}",
    ".gt-hd{display:flex;align-items:center;gap:8px;margin-bottom:4px}",
    ".gt-name{background:#1e8a3c;color:#fff;border-radius:999px;padding:1px 12px;font-weight:800;font-size:14px}",
    ".gt-cnt{flex:1;font-size:12px;color:var(--mut,#5a6b85);font-weight:700}",
    ".gt-x{flex:none;min-width:0;width:30px;height:30px;padding:0;border-radius:50%;line-height:1;font-size:15px}",
    ".gt-t{position:relative;margin:0;font-size:16px;line-height:1.85}.gt-gh{visibility:hidden}.gt-lv{position:absolute;inset:0}",
    ".sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}",
    ".gt-vis{margin-top:8px}.gt-vis:empty{display:none}.gt-vis.wait{opacity:0}.gt-vis{transition:opacity .4s}",
    ".gt-nav{display:flex;gap:8px;margin-top:10px}.gt-nav button{flex:1;padding:9px 12px;font-size:16px;font-weight:700}.gt-nav .gt-prev{flex:0 0 auto;min-width:88px}.gt-nav .gt-prev[hidden]{display:none}",
    ".gt-char{position:relative;width:var(--cw,190px);aspect-ratio:1500/1100;overflow:hidden;margin:-2px auto 0;animation:gtPop .8s cubic-bezier(.2,1.35,.4,1) both}",
    ".gt-grp.top .gt-char{margin:0 auto;-webkit-mask-image:linear-gradient(#000 68%,transparent);mask-image:linear-gradient(#000 68%,transparent)}",
    ".gt-grp.nochar .gt-char{display:none}",
    "@keyframes gtPop{0%{opacity:0;transform:translateY(40%) scale(.7)}60%{opacity:1}100%{opacity:1;transform:none}}",
    ".gt-body{position:absolute;left:0;top:0;width:100%;aspect-ratio:1500/1900;transform-origin:50% 100%;animation:gtBr 3.4s ease-in-out infinite}@keyframes gtBr{0%,100%{transform:scaleY(1) rotate(0)}50%{transform:scaleY(1.018) rotate(.8deg)}}",
    ".gt-cin{position:absolute;inset:0}.gt-body.talk .gt-cin{animation:gtTk .32s ease-in-out infinite}@keyframes gtTk{50%{transform:translateY(-1.6%) scale(1.012)}}",
    ".gt-body.hop .gt-cin{animation:gtHop .5s ease-out}@keyframes gtHop{40%{transform:translateY(-6%) scale(1.03)}100%{transform:none}}",
    ".gt-cin img{position:absolute;display:block;-webkit-user-drag:none;user-select:none}.gt-base{left:0;top:0;width:100%;height:100%}",
    ".gt-hand{animation:gtWv 2.2s ease-in-out infinite}@keyframes gtWv{0%,100%{transform:rotate(3deg)}20%{transform:rotate(-16deg)}40%{transform:rotate(8deg)}60%{transform:rotate(-14deg)}80%{transform:rotate(5deg)}}",
    ".gt-sp{position:absolute;inset:0;pointer-events:none}.gt-sp b{position:absolute;color:#f0b84a;font-size:18px;animation:gtTw 2.2s ease-in-out infinite}.gt-sp b:nth-child(2){animation-delay:.6s;font-size:13px}.gt-sp b:nth-child(3){animation-delay:1.1s;font-size:15px}.gt-sp b:nth-child(4){animation-delay:1.6s;font-size:11px}",
    "@keyframes gtTw{0%,100%{opacity:.15;transform:scale(.6) rotate(0)}50%{opacity:1;transform:scale(1.15) rotate(25deg)}}",
    ".gt-q{border-inline-start:4px solid #f0b84a;background:var(--acc2,#eaf1ff);border-radius:12px;padding:10px 12px;font-family:Amiri,'Noto Naskh Arabic',serif;font-size:18px;line-height:1.9}.gt-q small{display:block;font-family:Cairo,Tahoma,sans-serif;font-size:12px;color:var(--mut,#5a6b8c);line-height:1.7}",
    ".gt-pl{display:flex;gap:8px;align-items:center;background:var(--bg,#f5f8ff);border:1px solid var(--line,#d5def0);border-radius:12px;padding:7px 10px;margin-bottom:5px;font-size:14px}.gt-pl b{flex:1;line-height:1.5}.gt-pl span.n{font-weight:800;color:var(--acc,#1d5fd1);white-space:nowrap}",
    ".gt-sc{display:flex;gap:6px}.gt-sc figure{margin:0;flex:1;text-align:center;font-size:12px;font-weight:700}.gt-sc svg{width:100%;height:auto;border-radius:10px;display:block}",
    ".gt-bt{display:flex;gap:6px;flex-wrap:wrap}.gt-bt span{flex:1;min-width:100px;text-align:center;border:1px solid var(--line,#d5def0);background:var(--bg,#f5f8ff);border-radius:10px;padding:6px 8px;font-size:13.5px;font-weight:700}.gt-bt span.p{background:var(--acc,#1d5fd1);color:#fff;border-color:var(--acc,#1d5fd1)}",
    ".gt-dy{display:flex;gap:5px;justify-content:center;direction:rtl;margin:2px 0 4px}.gt-dy i{width:26px;height:26px;border-radius:50%;font-style:normal;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px dashed var(--line,#d5def0)}.gt-dy i.d{background:#1e8a3c;border:2px solid #1e8a3c;color:#fff}.gt-dy i.tp{border:2px solid var(--acc,#1d5fd1);box-shadow:0 0 0 2px var(--acc,#1d5fd1);animation:gtTap 1.2s ease-in-out infinite}.gt-dy i.t{border:2px solid var(--acc,#1d5fd1);color:var(--acc,#1d5fd1)}@keyframes gtTap{50%{transform:scale(1.18)}}",
    ".gt-askw{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:20px;z-index:2}.gt-ask{background:var(--card,#fff);color:var(--ink,#0b1a33);border:3px solid #f0b84a;border-radius:24px;padding:18px 16px;max-width:420px;width:100%;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.45);animation:gtPop .7s cubic-bezier(.2,1.35,.4,1) both}.gt-ask h2{margin:0 0 6px;font-size:24px}.gt-ask p{margin:0 0 14px;line-height:1.9;font-size:16px}.gt-gr{display:flex;gap:12px}.gt-gr button{flex:1;padding:12px 6px 10px;border-radius:18px;border:2px solid var(--line,#d5def0);background:var(--bg,#f5f8ff);display:flex;flex-direction:column;align-items:center;gap:6px}.gt-gr b{font-size:18px}",
    "@media(prefers-reduced-motion:reduce){.gt-body,.gt-hand,.gt-sp b,.gt-dy i.tp,.gt-body.talk .gt-cin,.gt-char,.gt-ap,.gt-ah,.gt-hole{animation:none!important}}",
    /* أزرار «دليل الاستخدام» */
    ".gd-lb{display:inline-flex;align-items:center;gap:6px;font-size:14px;font-weight:700;padding:6px 12px;margin:0 0 10px}",
    ".gd-lb2{flex:none;min-width:0;font-size:13px;font-weight:700;padding:6px 10px;margin-inline-start:auto;margin-inline-end:8px}",
    "#guideBtn,#guideBtn2{font-weight:800}",
    "#mqHelp.mq-ic{font-weight:800;font-size:20px}",
    /* عائلة مراجعتي */
    "#fam{z-index:75}.fam-box{max-width:520px}.fam-hero{display:block;width:100%;height:auto;border-radius:16px;margin-bottom:12px}",
    ".fam-car{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px;-webkit-overflow-scrolling:touch}.fam-car figure{flex:0 0 82%;scroll-snap-align:center;margin:0}.fam-car img{display:block;width:100%;height:auto;border-radius:16px}",
    ".fam-h{font-size:14px;color:var(--mut,#5a6b85);margin:0 0 8px;text-align:center}"
  ].join("\n");
  CSS += "\n" + [
    ".gt-t{font-size:16.5px;line-height:1.75;white-space:pre-line;font-weight:600}",
    ".gt-nav{gap:10px;position:sticky;bottom:-12px;z-index:5;background:var(--card,#fff);padding:6px 0 10px;margin-bottom:-12px}",
    ".gt-grp.bottom{padding-bottom:env(safe-area-inset-bottom,0px)}",
    ".gt-nav{margin-top:6px}.gt-nav button{min-height:50px;font-size:18px;font-weight:800;border-radius:14px}",
    ".gt-nav .gt-prev{border:2px solid var(--line,#d5def0)}.gt-nav .gt-next{background:#1e8a3c;color:#fff;border:2px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,.25)}",
    ".gt-x{width:40px;height:40px;min-width:40px;min-height:40px;font-size:18px}",
    ".gt-hole{border-width:4px;border-color:#ffd54a}",
    ".gt-arr{filter:drop-shadow(0 0 2px #fff) drop-shadow(0 2px 5px rgba(0,0,0,.7))}",
    ".gt-ap{stroke:#ffd54a;stroke-width:7;stroke-dasharray:14 9}.gt-ah{fill:#ffd54a;stroke:#ffd54a;stroke-width:4}"
  ].join("\n");
  function css() { if ($("gtCss")) return; var s = D.createElement("style"); s.id = "gtCss"; s.textContent = CSS; D.head.appendChild(s); }

  /* ===== حالة الواجهة: يضبطها كل خطوة قبل أن تُبرز عنصرها ===== */
  function hid(id) { var e = $(id); return !e || e.classList.contains("hide"); }
  function readerOn() { var e = $("mq"); return !!(e && e.classList.contains("on")); }
  function curTab() { var b = D.querySelector('nav button[aria-selected="true"]'); return b ? b.dataset.t : ""; }
  function navBtn(t) { return D.querySelector('nav button[data-t="' + t + '"]'); }
  function hvOn() { var s = $("hvSeg"); return !!(s && s.querySelector('[data-hvv="hv"][aria-pressed="true"]')); }
  function HT() { return G.MHarvest && G.MHarvest._t; }
  function snap() { return { tab: curTab(), stg: !hid("stg"), reader: readerOn(), hv: hvOn() }; }
  function applyCtx(c) {
    if (!c) return;
    try {
      if (c.reader === false && readerOn()) G.Mushafi.close();
      if (c.stg === false && !hid("stg")) $("stgX").click();
      if (c.tab && c.reader !== true) {
        var mw = $("mainWrap"); if (mw && mw.classList.contains("hide") && G.S) { $("goBtn").click(); }
        var was = curTab();
        if (c.hv !== undefined && c.tab === "map" && HT()) HT().view(c.hv ? "hv" : "wk");
        if (was !== c.tab) { var b = navBtn(c.tab); if (b) b.click(); }
        else if (c.tab === "map" && c.hv !== undefined && HT()) { G.renderMap(); }
      } else if (c.hv !== undefined && HT()) { HT().view(c.hv ? "hv" : "wk"); }
      if (c.stg === true && hid("stg")) $("setBtn").click();
      if (c.zad) {
        var card = D.querySelector('#zadRoot img[src*="series-card"]');
        if (c.zad === "list" && card) card.parentNode.click();
        else if (c.zad === "home" && !card && G.ZadHome) G.ZadHome();
      }
      if (c.reader === true && !readerOn()) { var q = navBtn("qurani"); if (q) q.click(); }
    } catch (e) {}
  }

  /* ===== عناصر بصرية داخل الفقاعة ===== */
  function girlKind() { return girl() ? "girl" : "boy"; }
  function vQuote() {
    return '<div class="gt-q">' + H("«رجب شهر الزرع، وشعبان شهر السقي، ورمضان شهر الحصاد»", "“Rajab is the month of planting, Sha'ban the month of watering, and Ramadan the month of harvest.”") +
      "<small>" + H("نُسبت إلى أبي بكر الوراق البلخي، ونقلها الحافظ ابن رجب في «لطائف المعارف».", "Attributed to Abu Bakr al-Warraq al-Balkhi, and quoted by al-Hafiz Ibn Rajab in “Lata'if al-Ma'arif”.") + "</small></div>";
  }
  function vPlans() {
    var pv = G.MHarvest && G.MHarvest.preview && G.MHarvest.preview();
    return pv ? pv.map(function (p) { return '<div class="gt-pl"><span>' + p.icon + "</span><b>" + p.title + '</b><span class="n">' + num(p.per) + H(" ص/يوم", " p/day") + "</span></div>"; }).join("") : "";
  }
  function vDays() { return '<div class="gt-dy"><i class="d">✓</i><i class="tp">2</i><i class="tp">3</i><i class="t">4</i><i>5</i><i>6</i></div>'; }
  function vBtns() { return '<div class="gt-bt"><span>' + H("اقرأ", "Read") + "</span><span>" + H("مع المسمّع الآلي", "With Auto Reciter") + '</span><span class="p">' + H("أنهيت وردي", "I finished my portion") + "</span></div>"; }
  function vScenes() {
    var T = HT(); if (!T) return "";
    return '<div class="gt-sc">' + [[0, .55, H("رجب: زرع", "Rajab: plant")], [1, .6, H("شعبان: سقي", "Sha'ban: water")], [2, .5, H("رمضان: حصاد", "Ramadan: harvest")]].map(function (a) {
      return "<figure>" + T.scene(a[0], a[1], "now", girlKind()) + "<figcaption>" + a[2] + "</figcaption></figure>"; }).join("") + "</div>";
  }
  function hvActive() { try { return !!(G.MHarvest && G.MHarvest.active && G.MHarvest.active()); } catch (e) { return false; } }

  /* ===== فقرات الشرح (تُبنى عند كل تشغيل لأن النص يتبع الجنس والشخصيات) ===== */
  function segs() {
    var M = who("main"), nm = nameOf(M), mush = who("mush"), hero = GN(" يا بطل", " يا بطلة", ""), S = {};
    var TD = { tab: "today", stg: false, reader: false }, TDH = { tab: "today", stg: false, reader: false, hv: false };
    function nb(t) { return 'nav button[data-t="' + t + '"]'; }
    function st(role, ar, en, o) { o = o || {}; o.who = role; o.t = H(ar, en); return o; }
    var ladder = function () { var o = $("t-today") && $("t-today").querySelector("ol"); return o && o.closest(".card"); };
    var openRow = function () { var b = $("openQ"); return b && b.parentNode; };
    var contactRow = function () { var b = $("stgCBtn"); return b && b.parentNode; };

    S.greet = [st("main", "السلام عليكم ورحمة الله" + hero + "! أنا " + nm + "، رفيقك في «مراجعتي». سآخذك في جولة قصيرة أُريك فيها كل زر في التطبيق، وسيشاركني فيها " + (girl() ? "مازن" : "ربيع ومازن") + " من عائلة مراجعتي.",
      "Assalamu alaikum! I'm " + nm + ", your companion in Murajaati. I'll take you on a short tour of every button in the app, and " + (girl() ? "Mazen" : "Rabee' and Mazen") + " from the Murajaati family will join me.", { ctx: TDH, tourOnly: true })];

    S.today = [
      st("main", "زر البيت ⌂ يرجعك إلى الشاشة الأولى، حيث الأحاديث والآثار في فضل أهل القرآن.", "The home button ⌂ takes you back to the first screen with the hadiths and sayings about the people of the Quran.", { sel: "#homeBtn", ctx: TD }),
      st("main", "وزر ◐ يبدّل بين المظهر الفاتح والمظهر الداكن، فاختر ما يريح عينيك.", "The ◐ button switches between light and dark mode. Pick what is easiest on your eyes.", { sel: "#themeBtn" }),
      st("main", "وهذا زر ❓ «دليل الاستخدام»: تجده في كل صفحة، ويعيد شرح الصفحة التي أنت فيها متى شئت.", "And this ❓ “User guide” button is on every page. It replays the explanation of the page you are on, any time.", { sel: "#guideBtn" }),
      st("main", "هذه أرقامك: كم صفحة حفظت، ونسبتها من المصحف، وكم يومًا متتاليًا أتممتَ فيه خطتك. والشريط يمتلئ كلما حفظتَ أكثر.", "These are your numbers: pages memorized, the share of the Mushaf, and the days in a row you completed your plan. The bar fills as you memorize.", { sel: "#t-today .stats" }),
      st("main", "وهنا مرحلتك الآن: «مراجعة شاملة» تراجع فيها كل محفوظك، ثم «مراجعة دوّارة» حين يكبر محفوظك، فتراجع جزءًا كل يوم وتدور على الباقي.", "This is your current phase: a full review of everything you know, then a rotating review once your memorization grows: a portion each day, cycling through the rest.", { sel: "#phase" }),
      st("main", "هذه مهام اليوم: الحفظ الجديد، ثم المراجعة، وقد تجد المراجعة القريبة. ضع علامة ✓ على كل مهمة عند إنهائها.", "These are today's tasks: new memorization, review, and sometimes recent review. Tick ✓ each task when you finish it.", { sel: "#tasks .task", need: true }),
      st("main", "ولكل مهمة ثلاثة أزرار: «اقرأ» لتفتح الصفحة وتقرأها، و«راجع» لتتذكر الآيات المخفية، و«سمّع» لتقرأ من حفظك بلا نظر.", "Each task has three buttons: “Read” opens the page, “Review” hides the verses so you recall them, and “Recite” is for reciting from memory.", { sel: "#tasks .row", need: true }),
      st("main", "وهذا الوقت التقريبي لخطة اليوم، بمعدل ثلاث دقائق للصفحة.", "This is the estimated time for today's plan, at about three minutes per page.", { sel: "#timeEst" }),
      st("main", "وهنا سلّم التكرار: تسع تكرارات يوم الحفظ، ثم تصل بالصفحة إلى ثلاثين تكرارًا في الأيام التالية، فتثبت وتنضم إلى المراجعة العامة.", "This is the repetition ladder: nine repetitions on the memorization day, then up to thirty over the following days, after which the page joins the general review.", { sel: ladder, need: true }),
      st("main", "«فتح المصحف» يفتح المصحف مباشرة، و«تعديل موضع حفظي» يغيّر ما حفظته وعدد الجديد اليومي، و«مسح البيانات» يمحو كل شيء، فاحذر منه.", "“Open Mushaf” opens the Mushaf, “Edit my position” changes what you memorized and your daily new amount, and “Erase data” wipes everything, so be careful.", { sel: openRow, need: true }),
      st("main", "وهذا الشريط يتنقل بك بين الأقسام الخمسة: اليوم، وخريطتي، ومصحفي، واختباري، وزاد الحافظ.", "This bar moves you between the five sections: Today, My map, Mushaf, Test and Zad Al-Hafiz.", { sel: 'nav[role="tablist"]' })
    ];

    S.map = [
      st("main", "«خريطتي» تريك أسبوعك من اليوم الأول إلى السابع، وبالزرين تتنقل بين الأسابيع السابقة.", "“My map” shows your week from day one to day seven. Use the two buttons to browse earlier weeks.", { sel: "#t-map .map-top", ctx: { tab: "map", stg: false, reader: false, hv: false }, wait: 350 }),
      st("main", "كل دائرة يوم، وتظهر ✓ حين تُنهي الحفظ الجديد والمراجعة معًا. والدوائر الصغيرة تحتها: ح للحفظ، وم للمراجعة، وس للتسميع. وفي اليوم السابع كأس 🏆.", "Each circle is a day, and a ✓ appears when you finish new memorization and review. The small circles below: ح memorization, م review, س recitation. Day seven has a 🏆.", { sel: "#mapSvg", need: true }),
      st("main", "وفي أسفل الصفحة شرح مفصل لـ«اقرأ» و«راجع» و«سمّع»، فارجع إليه إن نسيت.", "At the bottom there is a detailed explanation of Read, Review and Recite. Come back to it any time.", { sel: "#t-map .exs", need: true })
    ];

    var fresh = [
      st("mush", "محفوظاتي: " + GN("اضغط", "اضغطي") + " مطولًا على أي آية فيظهر زر «أضف إلى محفوظاتي»، " + GN("اضغطه", "اضغطيه") + " لحفظها. وتجد آياتك من القائمة ☰ ثم «محفوظاتي»، تفتح صفحتها بضغطة أو تحذفها متى شئت.", "Saved verses: press and hold any verse, then tap “أضف إلى محفوظاتي”. Find it under ☰ → “محفوظاتي”, where you can open its page or delete it.", { sel: "#mqMn" }),
      st("mush", "تفسير الآية: " + GN("اضغط", "اضغطي") + " مطولًا على أي آية، ثم " + GN("اختر", "اختاري") + " «📖 تفسير الآية» لتظهر معاني كلماتها من «الميسر في غريب القرآن»، وتنقّل بين الآيات بزرّي السابقة والتالية.", "Verse meanings: press and hold any verse, then tap “📖 تفسير الآية” to see its word meanings (in Arabic)."),
      st("mush", "أحكام التجويد: من القائمة ☰ ثم «أحكام التجويد» " + GN("اختر", "اختاري") + " حكمًا ليبقى وحده ملوَّنًا في الصفحة، وللرجوع إلى كل الألوان " + GN("اضغط", "اضغطي") + " الشريط الظاهر أسفلها.", "Tajweed rules: open ☰ → “أحكام التجويد” and pick a rule so only it stays coloured. Tap the bar at the bottom to bring all colours back.", { sel: "#mqMn" }),
      st("mush", "البحث صار أرتب: ابحث في القرآن كله أو في السورة الحالية، وتجد عمليات بحثك الأخيرة محفوظة.", "Search is tidier: search the whole Quran or only the current surah, and your recent searches are kept.", { sel: "#mqSb" })
    ];

    fresh.push(
      st("mush", "الطريقة: من القائمة ☰ ثم «الطريقة» تقرأ كيف تحفظ وتراجع.", "Method: open ☰ → “الطريقة” to read how to memorize and review.", { sel: "#mqMn" }),
      st("mush", "دليل التجويد: من القائمة ☰ ثم «أحكام التجويد» ثم «دليل التجويد».", "Tajweed guide: ☰ → “أحكام التجويد” → “دليل التجويد”.", { sel: "#mqMn" }));
    fresh.forEach(function (x) { x.ctx = x.ctx || { reader: true, stg: false }; x.sel = x.sel || (/☰/.test(x.t) ? "#mqMn" : "#mqBd"); x.wait = x.wait || 500; });

    S.mushaf = [
      st("mush", mush === "rabee" ? "السلام عليكم، أنا ربيع! سأشرح لك «مصحفي»، المصحف الكامل على الشاشة." : "والآن إلى «مصحفي»، المصحف الكامل على الشاشة.",
        mush === "rabee" ? "Assalamu alaikum, I'm Rabee'! I'll show you “Mushaf”, the whole Mushaf on screen." : "Now on to “Mushaf”, the whole Mushaf on screen.", { ctx: { reader: true, stg: false }, wait: 700 }),
      st("mush", "هذه صفحة المصحف بخط المصحف الشريف وألوان التجويد، وتُقلَّب الصفحات بالسهمين في الأسفل.", "This is the Mushaf page in Mushaf script with tajweed colours. Turn pages with the two arrows at the bottom.", { sel: "#mqBd", ctx: { reader: true }, wait: 450 }),
      st("mush", "اضغط على العنوان لتنتقل إلى موضع حفظي أو موضع مراجعتي أو آخر قراءة، أو إلى أي صفحة تريد.", "Tap the title to jump to your memorization spot, your review spot, your last reading, or any page.", { sel: "#mqTtl", wait: 450 }),
      st("mush", "وهذا للبحث عن أي كلمة في القرآن: اكتب حرفين على الأقل فتظهر لك الآيات.", "Search any word in the Quran: type at least two letters and the verses appear.", { sel: "#mqSb" }),
      st("mush", "وهذه القائمة (ثلاث شحطات): اضغط عليها فتظهر «إعدادات المصحف» وزر «؟» للمساعدة، وقد جمعناهما فيها لتتسع الشاشة.", "This is the menu (three stacked lines). Tap it to reveal “Mushaf settings” and the “?” help button. We gathered them here to free up space.", { sel: "#mqMn" }),
      st("mush", "وفي إعدادات المصحف: ألوان التجويد، وخلفية الصفحة (ورقي أو أبيض أو ليلي أو أسود)، ولون الإطار.", "In Mushaf settings: tajweed colours, page background (paper, white, night, black), frame colour.", { sel: "#mqMn" }),
      st("mush", "وجديدنا: «تخطيط المصحف وترتيب الصفحات». تختار بين «الأساسي» و«مصحف المدينة ١٤٠٥هـ (١٥ سطرًا)»، فيتغير توزيع الكلمات على الأسطر وبداية بعض الصفحات، والآيات هي نفسها.", "What's new: “Mushaf layout and page order”. Choose between “Default” and “Madinah Mushaf 1405 AH (15 lines)”. Words are split into lines differently and some pages begin elsewhere, while the verses stay the same.", { sel: "#mqMn" }),
      st("mush", "وهذا اختصار لمهام اليوم، تنتقل منه إلى صفحة الحفظ أو المراجعة مباشرة.", "A shortcut to today's tasks, to jump straight to the page you need to memorize or review.", { sel: "#mqTk" }),
      st("mush", "أوضاع القراءة: «قراءة» للقراءة فقط، و«حفظ» لتكرار الصفحة تسع مرات وهو يعدّها لك، و«مراجعة» تُخفي الآيات لتتذكرها، و«تسميع» تقرأ فيه بصوتك ويتابعك التطبيق كلمةً كلمة.", "Reading modes: “Read” is for reading only, “Memorize” counts nine repetitions for you, “Review” hides the verses so you recall them, and “Recite” follows your voice word by word.", { sel: "#mqMd" }),
      st("mush", "وهنا السهمان لتقليب الصفحات، وقائمتان للانتقال إلى أي سورة أو جزء.", "Here are the page arrows and two menus to jump to any surah or juz.", { sel: "#mqBot .mq-r1" }),
      st("mush", "وبزري + و− تكبّر الصفحة وتصغّرها.", "Use + and − to zoom the page in and out.", { sel: "#mqZc", need: true }),
      st("mush", "هذا كل ما في «مصحفي». أعيدك الآن إلى " + nm + ".", "That's everything in “Mushaf”. I'll hand you back to " + nm + ".", { ctx: { reader: false }, tourOnly: true, skip: function () { return who("mush") === who("main"); } })
    ];

    S.mushaf.splice.apply(S.mushaf, [S.mushaf.length - 1, 0].concat(fresh.map(function (x) { return Object.assign({}, x); })));

    /* فحص التلاوة: يُشرح مرة واحدة عند أول ظهور زرّه، وضمن الجولة العامة */
    var tjBar = function () { return D.querySelector("#mqRb .tjc-bar") || $("mqMd"); };
    S.check = [
      st("mush", (mush === "rabee" ? "أنا ربيع، ومعي" : "ومعنا") + " جديد: «فحص التلاوة». يعلّم بالبنفسجي كلمة قد تحتاج إلى مراجعة في حركتها أو مخرجها أو شدّتها أو مدّها أو غنّتها أو قلقلتها.",
        (mush === "rabee" ? "I'm Rabee', with something new" : "Something new") + ": “Recitation check”. It marks in purple a word whose vowel, letter, shaddah, madd, ghunnah or qalqalah may need review.", { sel: tjBar, wait: 450 }),
      st("mush", "فعّله ثم اقرأ كعادتك. لا يوقفك ولا يحسبها خطأ حفظ، وعند «إيقاف» تظهر القائمة.",
        "Turn it on and recite as usual. It does not stop you or count it as a memorisation mistake; the list appears when you tap Stop.", { sel: tjBar }),
      st("mush", "⚠️ تنبيه مهم: الفحص تجريبي، قد يخطئ وقد تفوته أخطاء، ولا يغني عن معلّم متقن. والاختيار لك: التسميع يعمل بدونه، ولن يُنزَّل شيء إلا بموافقتك.",
        "⚠️ Important: the check is experimental. It can be wrong or miss mistakes and does not replace a teacher. It is your choice: reciting works without it.", { sel: tjBar })
    ];
    S.mushaf.splice.apply(S.mushaf, [S.mushaf.length - 1, 0].concat(S.check.map(function (x) { return Object.assign({}, x); })));

    /* مشاركة الآية: تدخل في دليل «مصحفي» (زر ؟)، وتُعرض مرة واحدة على المستخدم القديم */
    var shareStep = st("mush", "📤 مشاركة الآية: " + GN("اضغط", "اضغطي") + " مطولًا على أي آية، ثم " + GN("اختر", "اختاري") + " «مشاركة الآية»، لترسلها أو ترسل السورة كاملة، نصًّا أو صورة جميلة باسم «مراجعتي».",
      "Share an ayah: press and hold any ayah, then tap “مشاركة الآية” to send it as text or as a Murajaati image.", { ctx: { reader: true, stg: false }, sel: "#mqBd", wait: 500 });
    S.mushaf.splice(S.mushaf.length - 1, 0, shareStep);
    S.share = [st("main", "✨ جديد! " + GN("اضغط", "اضغطي") + " مطولًا على أي آية في «مصحفي»، ثم " + GN("اختر", "اختاري") + " «مشاركة الآية»، لترسلها أو ترسل السورة كاملة، نصًّا أو صورة جميلة باسم «مراجعتي».",
      "New! Press and hold any ayah in Mushaf, then tap “مشاركة الآية” to share it as text or as an image.", { sel: 'nav button[data-t="qurani"]' })];

    /* الترحيب القصير للمستخدم الجديد: خطوتان فقط */
    S.welcome = [
      st("main", "السلام عليكم ورحمة الله" + hero + "! أنا " + nm + "، وأهلًا بك في «مراجعتي».", "Assalamu alaikum! I'm " + nm + ". Welcome to Murajaati.", { ctx: TDH }),
      st("main", "إذا لم تفهم شيئًا " + GN("فاضغط", "فاضغطي") + " على علامة الاستفهام ❓، وستجد شرح الصفحة التي أنت فيها.",
        "If anything is unclear, tap the question mark ❓ to get an explanation of the page you're on.", { ctx: TDH, sel: "#guideBtn", lastLabel: H("ابدأ", "Start") })
    ];

    S.test = [
      st("main", "«اختباري» يختبر حفظك: تُتلى عليك آية بصوت قارئ تختاره، ثم " + GN("تُكمل", "تُكملين", "you complete") + " ما بعدها من حفظك.", "“Test” tests your memorization: a verse is recited by a reciter you choose, then you continue it from memory.", { sel: "#t-test .card > p.sub", ctx: { tab: "test", stg: false, reader: false }, wait: 500, need: true }),
      st("main", "اختر القارئ من البطاقات: المنشاوي، وسلمان المطيري، ومحمد اللحيدان، وهيثم الدخين، ومحمود الحصري.", "Pick a reciter from the cards: Minshawi, Salman al-Mutairi, Muhammad al-Luhaidan, Haitham al-Dukhain and Mahmoud al-Husary.", { sel: "#ikR", need: true }),
      st("main", "عند اختيار «بدون قارئ (مكتوبة)» ثم «الكلمة الأولى» تظهر لك الكلمة الأولى مع اسم السورة فقط دون رقم الآية، وعليك أن " + GN("تقرأ", "تقرئي") + " الآية من أولها وتكمل ما بعدها.", "In written mode with “first word”, you see the first word and the surah name only, not the verse number. Recite from the start of that verse."),
      st("main", "وحدّد ما تريد اختباره: كل محفوظك، أو سورًا، أو أجزاء، أو أحزابًا، أو صفحات، ويمكنك جمع أكثر من نطاق.", "Choose what to be tested on: everything you memorized, surahs, juz, hizb or pages. You can combine several ranges.", { sel: "#ikScBox", need: true }),
      st("main", "وهنا عدد الاختبارات في الجلسة الواحدة، أي كم آية تُسأل.", "Here is the number of questions in one session, i.e. how many verses you are asked.", { sel: "#ikN", need: true }),
      st("main", "وبعد الآية تُكمل عددًا من الآيات من ١ إلى ٥ دفعة واحدة، أو تُكمل إلى آخر الصفحة.", "After the verse you complete from 1 to 5 verses at once, or all the way to the end of the page.", { sel: "#ikM", need: true }),
      st("main", "ومحرك التسميع: Tilawa يعمل على جهازك بعد تنزيله، أو محرك المتصفح.", "The recitation engine: Tilawa runs on your device once downloaded, or the browser's own engine.", { sel: "#ikE", need: true }),
      st("main", "ثم اضغط «ابدأ الاختبار». وتذكّر أن الصوت يحتاج إلى الإنترنت.", "Then tap “Start the test”. Remember the audio needs an internet connection.", { sel: "#ikGo", need: true })
    ];


    S.settings = [
      st("sett", "السلام عليكم، أنا مازن! سأشرح لك الإعدادات وتسجيل الدخول والتواصل.", "Assalamu alaikum, I'm Mazen! I'll show you the settings, signing in and contacting us.", { sel: "#stgT", ctx: { stg: true, reader: false }, wait: 450 }),
      st("sett", "هنا الحساب: «تسجيل الدخول أو إنشاء حساب» بالبريد أو بحساب Google، ثم تعرّفنا باسمك وعمرك لنجهّز لك شخصيتك.", "Here is your account: sign in or create one with email or Google, then tell us your name and age so we can prepare your character.", { sel: "#accSec", need: true }),
      st("sett", "وزر 👤 في أعلى الصفحة يفتح «حسابي»: ملفك وصورتك ومظهرك.", "The 👤 button at the top opens “My account”: your profile, picture and look.", { sel: "#accBtn" }),
      st("sett", "المصحف دون إنترنت: نزّل صفحات المصحف مرة واحدة، ويُفضَّل بشبكة واي فاي، ليعمل بلا اتصال.", "Offline Mushaf: download the Mushaf pages once, preferably on Wi-Fi, so it works without a connection.", { sel: "#offSec", need: true }),
      st("sett", "ومحرك التسميع الذكي Tilawa: يكشف أخطاء تلاوتك كلمةً كلمة على جهازك، ويُنزَّل مرة واحدة ولا يُنزَّل شيء إلا بموافقتك.", "The smart recitation engine Tilawa detects recitation mistakes word by word on your device. It downloads once, and only with your permission.", { sel: "#tlSec", need: true }),
      st("sett", "وفي محرك التسميع الذكي «حساسية التدقيق»: «صارم» أدقّها ويعلّم خطأ الحرف الواحد الواضح، و«متوازن» وسط ويتجاوز عن الانزلاقات الصغيرة، و«متساهل» يتجاوز عن بعض الفروق الطفيفة في النطق لكنه يعلّم تبديل الكلمة أو نسيانها.", "In the smart engine, “Checking strictness”: Strict is the most precise and marks a clear one-letter mistake. Balanced is accurate and forgives very small slips. Lenient forgives some slight pronunciation differences but still flags a changed or forgotten word.", { sel: "#tlLv", need: true }),
      st("sett", "و«وضع الجهاز الضعيف»: إن شعرتَ ببطء في المسمّع الآلي أو في التطبيق عمومًا فننصحك بتفعيله ليعمل التطبيق عندك بسرعة بإذن الله، ويستعمل تعرّف المتصفح الأخف بدل المحرك الذكي. و«تلقائي» يكتشف الجهاز الضعيف بنفسه.", "“Weak device mode”: if the Auto Reciter or the app feels slow, we recommend turning it on so the app runs fast on your phone, God willing. It uses the lighter browser recognition instead of the smart engine. Auto detects a weak device by itself.", { sel: "#tlWk", need: true }),
      st("sett", "واللغة: العربية أو English.", "Language: Arabic or English.", { sel: "#stgLang" }),
      st("sett", "وهنا «عائلة مراجعتي» لتتعرف علينا، و«إعادة الجولة» لتسمع هذا الشرح من جديد.", "“Murajaati Family” lets you meet us, and “Replay the tour” plays this whole tour again.", { sel: "#famSec", need: true }),
      st("sett", "و«تواصل معنا»: اختر «مشكلة» أو «اقتراح» واكتب رسالتك فتُرسل إلينا عبر واتساب، وزر إنستغرام بجواره يفتح حسابنا.", "“Contact us”: choose Problem or Suggestion and write your message, which is sent to us on WhatsApp. The Instagram button beside it opens our page.", { sel: contactRow, need: true }),
      st("sett", "شكرًا لك! أعيدك الآن إلى " + nm + " ليخبرك عن الجديد.", "Thank you! I'll hand you back to " + nm + " to tell you what's new.", { tourOnly: true })
    ];

    /* «زاد الحافظ»: الخطوة الأولى تنبيه بالعودة (مرة واحدة)، والباقي شرح يُعاد بزر «؟» وضمن الجولة */
    var ZH = { tab: "how", stg: false, reader: false, zad: "home" }, ZL = { tab: "how", stg: false, reader: false, zad: "list" };
    S.how = [
      st("main", "🔔 تنبيه! خانة «زاد الحافظ» عادت من جديد، " + GN("تعالَ", "تعالَي") + " أعرّفك عليها.", "🔔 Heads up! “Zad Al-Hafiz” is back. Let me show you around.", { ctx: ZH, zadOnly: true }),
      st("main", "في «زاد الحافظ» سلسلة «لذّة القرآن»: حلقات صوتية قصيرة بنمط القصص. " + GN("اضغط", "اضغطي") + " البطاقة لتدخل السلسلة.", "Zad Al-Hafiz holds the series “The Sweetness of the Quran”: short, story-style audio episodes. Tap the card to open it.", { sel: '#zadRoot img[src*="series-card"]', ctx: ZH }),
      st("main", "كل حلقة مقسّمة إلى أقسام، وبعد كل قسم اختبار بسيط، ولكل إجابة صحيحة نجمة ⭐.", "Each episode is split into parts, each followed by a short quiz. Every correct answer earns a star ⭐.", { sel: "#zadRoot .sf-ep", ctx: ZL }),
      st("main", "القسم التالي يُفتح بعد إنهاء السابق، والحلقة التالية تُفتح بعد إتمام أقسام التي قبلها.", "The next part unlocks when you finish the previous one, and the next episode unlocks when all parts before it are done.", { sel: "#zadRoot .sf-ep", ctx: ZL }),
      st("main", "وداخل الحلقة زر «تنزيل للحضور بلا إنترنت»، لتسمعها متى شئت دون اتصال.", "Inside an episode there is a download button, so you can listen offline.", { ctx: ZL }),
      st("main", "ولإعادة هذا الشرح " + GN("اضغط", "اضغطي") + " زر «؟» أعلى هذه الخانة.", "To see this again, tap the “?” button at the top of this section.", { sel: "#zadHelp", ctx: ZH })
    ];

    var TS = { tab: "test", stg: false, reader: false };
    /* إضافات: سماع الآيات في «مصحفي»، والورد الإضافي والخطة الخاصة في «خريطة الحصاد» */
    var RD = { reader: true, stg: false }, HM = { tab: "map", hv: true, reader: false, stg: false };
    var newM = [
      st("mush", "جديد: التلاوة المتواصلة! في الشريط السفلي زر «تشغيل التلاوة»، " + GN("اضغطه", "اضغطيه") + " فتبدأ التلاوة من أول الصفحة، وتُقلب الصفحات وحدها، وتنتقل من سورة إلى التي بعدها حتى " + GN("تضغط", "تضغطي") + " «إيقاف».", "New: continuous recitation! “Listen” in the bottom bar starts from the top of the page, turns pages for you and moves from surah to surah until you tap “Stop”.", { sel: "#mqAuB", ctx: RD, wait: 700 }),
      st("mush", "ومن هذه القائمة " + GN("تختار", "تختارين") + " الشيخ، وهم شيوخ «اختباري» أنفسهم، ويُحفظ اختيارك. والصوت يحتاج إلى الإنترنت ما لم تنزّله.", "Pick the reciter from this list, the same reciters as in “Test”. Your choice is saved. Audio needs a connection unless downloaded.", { sel: "#mqAuR", ctx: RD }),
      st("mush", "وللاستماع بلا إنترنت: زر التنزيل بجانب البحث يعرض بطاقات الشيوخ، " + GN("فاختر", "فاختاري") + " المصحف كاملًا أو سورة ثم «تنزيل».", "To listen offline: the download button next to Search shows the reciters. Choose the whole Quran or a surah, then Download.", { sel: "#mqDl", ctx: RD }),
      st("mush", "ولسماع آية واحدة فقط: " + GN("اضغط", "اضغطي") + " عليها مطولًا ثم " + GN("اختر", "اختاري") + " «▶ استمع للآية».", "To hear one verse: press and hold it, then choose “Listen to verse”.", { sel: "#mqBd", ctx: RD })
    ];
    var newH = [
      st("main", "جديد في «خريطة الحصاد»: بعد إنهاء ورد اليوم يظهر زر «اقرأ وردًا آخر اليوم»، فتزيد في قراءتك متى شئت، ويمكنك إلغاء الورد الإضافي.", "New in the Harvest map: after finishing today's portion, “Read another portion today” appears. You can also cancel the extra portion.", { sel: "#t-map .hv-top", ctx: HM, wait: 600 }),
      st("main", "وفي نافذة اختيار الخطة تجد «خطة خاصة بي»: " + GN("حدّد", "حدّدي") + " شهرًا واحدًا أو الأشهر الثلاثة وعدد الختمات، وأنا أحسب لك ورد كل يوم.", "In the plan window you'll find “My own plan”: choose one month or three, and the number of khatmas, and I'll work out your daily portion.", { sel: "#t-map .hv-top", ctx: HM }),
      st("main", "وفي اختيار الخطة خياران: «شهر واحد» فتختم في رجب أو شعبان أو رمضان وحده، أو «ثلاثة أشهر».", "Plans now offer “One month” (Rajab, Sha'ban or Ramadan alone) or “Three months”."),
      st("main", "وعند «اقرأ وردًا آخر اليوم» " + GN("أسألك", "أسألكِ") + ": ورد يوم سابق أم يوم قادم؟ وكم وردًا؟ وبعد إنهائه أعلّمه بعلامة ➕ في شهره وفي «خريطة الحصاد».", "For another portion I ask: a past or a coming day, and how many? When done I mark it ➕ in its month and on the Harvest map.")
    ];
    S.mushaf.splice.apply(S.mushaf, [S.mushaf.length - 1, 0].concat(newM));
    S.upd = [st("mush", "🔔 عندنا إضافات جديدة! تنقّل بالأسهم لترى شرحها.", "🔔 We have new features! Use the arrows to see them.", { ctx: RD, wait: 700 })]
      .concat(newM.map(function (x) { return Object.assign({}, x); }), hvActive() ? newH.map(function (x) { return Object.assign({}, x); }) : []);

    S.news = [
      st("mush", "🔔 جديد في «مصحفي»! تنقّل بالأسهم لترى الإضافات.", "🔔 New in “Mushaf”! Use the arrows to see what's new.", { ctx: { reader: true, stg: false }, wait: 700 })
    ].concat(fresh.map(function (x) { return Object.assign({}, x); }), [
      st("main", "والجديد في «اختباري»: عند اختيار «بدون قارئ (مكتوبة)» تختفي أسهم القراء ونقاطهم.", "New in “Test”: in written mode the reciter arrows and dots are gone.", { sel: '#t-test [data-na="1"]', ctx: TS, wait: 600 }),
      st("main", "ومع خيار «الكلمة الأولى» يظهر لك اسم السورة فقط دون رقم الآية.", "With “first word” you see the surah name only, without the verse number.", { sel: '#t-test [data-sh="first"], #t-test [data-na="1"]', ctx: TS, wait: 400 })
    ]);

    /* مازن يظهر عند تعذّر المسمّع الآلي ليوجّه المستخدم إلى الإعدادات المناسبة لهاتفه */
    S.weakhelp = [
      st("sett", "السلام عليكم، أنا مازن. يبدو أن المسمّع الآلي لم يعمل جيدًا على هاتفك، وسأدلّك على الإعدادات التي تناسبه.", "Assalamu alaikum, I'm Mazen. It looks like the Auto Reciter didn't work well on your phone. Let me show you the settings that suit it.", {}),
      st("sett", "إن كان هاتفك ضعيفًا أو يعلق: اختر «مفعّل» في «وضع الجهاز الضعيف»، فيوقف التطبيق الحركات ويستعمل محركًا خفيفًا. وإن كان هاتفك قويًا فاختر «تلقائي».", "If your phone is weak or lags, choose “On” in Weak device mode: the app stops animations and uses a light engine. If your phone is strong, choose “Auto”.", { sel: "#tlWk", need: true, ctx: { stg: true, reader: false }, wait: 450 }),
      st("sett", "ثم نزّل محرك التسميع الذكي مرة واحدة وأنت متصل بالإنترنت، ليعمل التسميع على جهازك حتى بلا إنترنت.", "Then download the smart engine once while online, so recitation works on your device even without internet.", { sel: "#tlBtn", need: true }),
      st("sett", "بعد تغيير الوضع أغلق التطبيق وافتحه من جديد. وإن استمرت المشكلة فاكتب لنا من «تواصل معنا» واختر «مشكلة».", "After changing the mode, close and reopen the app. If the problem continues, write to us from “Contact us” and choose Problem.", { sel: contactRow, need: true, last: true, lastLabel: H("تم", "Done") })
    ];

    S.auth = [
      st("sett", "هنا تسجّل دخولك. الأسهل أن تدخل بحساب Google بضغطة واحدة.", "This is where you sign in. The easiest way is one tap with your Google account.", { sel: "#authG", need: true }),
      st("sett", "أو أدخل بريدك الإلكتروني وكلمة المرور.", "Or enter your email and password.", { sel: "#authEm", need: true }),
      st("sett", "ثم اضغط هذا الزر. وإن كان لك حساب فاضغط «لديك حساب؟ سجّل الدخول» بدل إنشاء حساب جديد.", "Then tap this button. If you already have an account, tap “Have an account? Sign in” instead of creating a new one.", { sel: "#authGo", need: true })
    ];
    S.acct = [
      st("sett", "هذه صفحة «حسابي». تنتقل بين الملف والصورة والمظهر والحساب من هذه الأزرار.", "This is “My account”. Switch between Profile, Picture, Look and Account with these buttons.", { sel: "#acTabs", need: true })
    ];

    var act = hvActive();
    S.harvest = [
      st("main", "الجديد هو «اغتنام رجب وشعبان ورمضان»: خطة لقراءة القرآن وختمه في هذه الأشهر الثلاثة المباركة. وقد قيل:", "What's new is “Make the most of Rajab, Sha'ban and Ramadan”: a plan to read and finish the Quran in these three blessed months. It is said:", { ctx: TDH, v: vQuote }),
      st("main", "تختار من ثلاث خطط: ختمة في كل شهر، أو ختمة في أول شهرين وأخرى في رمضان، أو ختمة واحدة في الأشهر الثلاثة. وأنا أحسب لك كم صفحة تقرأ كل يوم.", "Choose one of three plans: a khatma every month, one in the first two months and another in Ramadan, or a single khatma across all three. I work out the pages for each day.", { v: vPlans }),
      st("main", girl() ? "ثم يصير لكِ كل يوم ورد تجدينه هنا تحت مهام اليوم. وإن فاتكِ يوم فلا تقلقي، أوزّع ما فاتكِ على الأيام التالية. ولكِ أن تضغطي على الأيام التي أتممتِها لتُحسب. وإن اخترتِ «وزّع الختمة على الأيام المتبقية» علّمتُ لكِ الأيام الفائتة بعلامة ✓ ووزّعتُ القراءة على ما بقي من الأيام." : "ثم يصير لك كل يوم ورد تجده هنا تحت مهام اليوم. وإن فاتك يوم فلا تقلق، أوزّع ما فاتك على الأيام التالية. ولك أن تضغط على الأيام التي أتممتها لتُحسب. وإن اخترتَ «وزّع الختمة على الأيام المتبقية» علّمتُ لك الأيام الفائتة بعلامة ✓ ووزّعتُ القراءة على ما بقي من الأيام.", "Then each day you get a portion right here under today's tasks. If you miss a day, I spread it over the coming days. You can tap the days you already finished. If you choose “Spread the whole khatma over the remaining days”, I mark the past days with ✓ and spread the reading over the days that are left.", { sel: "#hvEntry", v: vDays, vNoT: false }),
      st("main", "اضغط «اقرأ» لتقرأ وحدك، أو «اقرأ مع المسمّع الآلي» ليتابعك كلمةً كلمة، والمسمّع اختياري. وعند آخر صفحة من وردك أذكّرك بزر «أنهيت وردي».", "Tap “Read” to read on your own, or “Read with Auto Reciter” to be followed word by word. The reciter is optional. On the last page of your portion I remind you with “I finished my portion”.", { v: vBtns }),
      st("main", "وفي اختيار الخطة خياران: «شهر واحد» فتختم في رجب أو شعبان أو رمضان وحده، أو «ثلاثة أشهر».", "Plans now offer “One month” (Rajab, Sha'ban or Ramadan alone) or “Three months”."),
      st("main", "وعند «اقرأ وردًا آخر اليوم» " + GN("أسألك", "أسألكِ") + ": ورد يوم سابق أم يوم قادم؟ وكم وردًا؟ وبعد إنهائه أعلّمه بعلامة ➕ في شهره وفي «خريطة الحصاد».", "For another portion I ask: a past or a coming day, and how many? When done I mark it ➕ in its month and on the Harvest map."),
      st("main", "وفي «خريطتي» زر «خريطة الحصاد»: ترى نفسك في رجب تزرع، وفي شعبان تسقي، وفي رمضان تحصد. وكلما قرأتَ نمت نباتاتك.", "In “My map” there is a “Harvest map” button: you plant in Rajab, water in Sha'ban and harvest in Ramadan. The more you read, the more your plants grow.", { sel: ".hv-top", ctx: { tab: "map", stg: false, reader: false, hv: true }, wait: 450, v: vScenes, vNoT: true }),
      st("main", "وإن أخطأتَ في التسجيل فاضغط «✏️ صحّح عدد الصفحات التي أنهيتها»، واكتب العدد الصحيح، وأنا أعيد حساب وردك.", "If something was recorded wrongly, tap “✏️ Correct my page count”, enter the right number, and I recalculate your portion."),
      st("main", "ولكل شهر مشهده: ففي رجب تنثر البذور، وفي شعبان تسقيها، وفي رمضان تحصد السنابل، وعند اكتمال كل شهر تقفز فرحًا!", "Each month has its scene: in Rajab you sow the seeds, in Sha'ban you water them, in Ramadan you harvest, and when a month is complete you jump for joy!", { sel: "#t-map .hv-st", need: true }),
      st("main", act ? "وهذه الميزة تظهر في هذه الأشهر الثلاثة فقط، ثم تختفي ويعود التطبيق كما كان. تقبّل الله منك! هل نختار خطتك الآن؟" : "وهذه الميزة تظهر في رجب وشعبان ورمضان فقط، ثم تختفي ويعود التطبيق كما كان. وستجدها هنا حين يحلّ رجب بإذن الله.",
        act ? "This feature only appears in these three months, then disappears and the app returns to normal. May Allah accept from you! Shall we pick your plan now?" : "This feature only appears in Rajab, Sha'ban and Ramadan, then disappears. You'll find it here when Rajab arrives, God willing.",
        { ctx: TDH, last: true, plan: act, lastLabel: act ? H("اختر خطتي 🌱", "Choose my plan 🌱") : H("تم", "Done") })
    ];

    if (act) S.harvest.splice.apply(S.harvest, [S.harvest.length - 1, 0].concat(newH));

    S.home = [
      st("main", "هذه الشاشة الأولى: أحاديث وآثار في فضل أهل القرآن تتبدّل تلقائيًا، واسحبها يمينًا أو يسارًا (أو استعمل الأسهم) لتتنقل بينها.", "This is the first screen: hadiths and sayings about the people of the Quran that change automatically. Swipe left or right (or use the arrow keys) to move between them.", { sel: "#slide" }),
      st("main", "ثم يُدخلك زر «مراجعتي» إلى التطبيق.", "The “Murajaati” button takes you into the app.", { sel: "#goBtn" }),
      st("main", "وزر ⚙ للإعدادات، وزر ◐ للمظهر الفاتح أو الداكن.", "The ⚙ button opens settings and ◐ switches light or dark mode.", { sel: "#setBtn2" })
    ];
    S.setup = [
      st("main", "أخبرني أين وصلت في حفظك. أولًا اتجاه الحفظ الجديد: من الفاتحة والبقرة، أو من الناس وجزء عمّ.", "Tell me where you are in your memorization. First the direction of new memorization: from Al-Fatiha and Al-Baqarah, or from An-Nas and Juz Amma.", { sel: "#dirSeg" }),
      st("main", "ثم من أين تبدأ حفظك الجديد: تلقائيًا، أو تحدد السورة والصفحة بنفسك.", "Then where new memorization starts: automatic, or choose the surah and page yourself.", { sel: "#nsSeg" }),
      st("main", "وبعدها طريقة تحديد المحفوظ: اختيار مرن بالأجزاء والصفحات، أو بالعدد.", "Next, how you set what you've memorized: a flexible choice by juz and pages, or by count.", { sel: "#modeSeg" }),
      st("main", "وهنا الجديد الذي تريد حفظه كل يوم بالصفحات.", "Here is how many pages of new memorization you want each day.", { sel: "#newPD" }),
      st("main", "وهذا سقف المراجعة القديمة يوميًا. اتركه فارغًا ليُحسب لك تلقائيًا.", "This is the daily cap for old review. Leave it empty and it is calculated for you.", { sel: "#winPg" }),
      st("main", "ثم اضغط «ابدأ خطتي» لتبدأ.", "Then tap “Start my plan” to begin.", { sel: "#saveSetup" })
    ];
    return S;
  }

  /* ===== حالة الجولة ===== */
  var ov = null, steps = [], idx = 0, curEl = null, token = 0, tmr = 0, typing = false, mode = "full", back = null, auto = false, curWho = "", raf = 0, poll = 0, fin = false;

  function visible(e) {
    if (!e || !e.isConnected) return false;
    var r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false;
    var cs = G.getComputedStyle(e); return cs.visibility !== "hidden" && cs.display !== "none";
  }
  function find(sel) {
    var e = null;
    try { e = typeof sel === "function" ? sel() : D.querySelector(sel); } catch (x) {}
    return visible(e) ? e : null;
  }
  function fixedAnc(e) { for (; e && e !== D.body; e = e.parentElement) { if (G.getComputedStyle(e).position === "fixed") return true; } return false; }
  function reveal(e) {
    try {
      var r = e.getBoundingClientRect();
      if (!fixedAnc(e) && r.height > G.innerHeight * .5) G.scrollBy(0, r.top - 90);
      else e.scrollIntoView({ block: "center", inline: "nearest" });
    } catch (x) {}
  }

  /* ===== بناء الشاشة ===== */
  function mkOv() {
    css(); if (ov) return ov;
    ov = D.createElement("div"); ov.className = "gt nt"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-label", H("جولة تعريفية", "App tour"));
    ov.innerHTML = '<div class="gt-dim"></div><div class="gt-prog" aria-hidden="true"><i></i></div><div class="gt-shield"></div><div class="gt-hole"></div>' +
      '<svg class="gt-arr" aria-hidden="true"><path class="gt-ap"/><polygon class="gt-ah"/></svg><div id="gtC"></div>';
    D.body.appendChild(ov); D.body.style.overflow = "hidden";
    requestAnimationFrame(function () { ov && ov.classList.add("on"); });
    D.addEventListener("keydown", onKey, true);
    G.addEventListener("resize", sched); G.addEventListener("scroll", sched, true);
    if (G.visualViewport) G.visualViewport.addEventListener("resize", sched);
    poll = setInterval(function () { if (ov && !typing) layout(); }, 600);
    ov.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button");
      if (b && b.dataset.g) { setGender(b.dataset.g); }
      else if (b && b.classList.contains("gt-x")) finish(false);
      else if (b && b.classList.contains("gt-next")) next(true);
      else if (b && b.classList.contains("gt-prev")) next(false);
      else if (typing && e.target.closest && e.target.closest(".gt-bub")) endTyping();
    });
    return ov;
  }
  function sched() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; layout(); }); }
  function onKey(e) {
    if (!ov) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); finish(false); }
    else if (steps.length && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); e.stopImmediatePropagation(); next(e.key === (EN ? "ArrowRight" : "ArrowLeft")); }
  }

  function mountGroup() {
    var c = $("gtC");
    c.innerHTML = '<div class="gt-grp bottom"><div class="gt-bub"><div class="gt-in"><div class="gt-hd"><span class="gt-name"></span><span class="gt-cnt"></span><button type="button" class="gt-x" aria-label="' + H("إغلاق الجولة", "Close tour") + '">✕</button></div>' +
      '<p class="gt-t" aria-hidden="true"><span class="gt-gh"></span><span class="gt-lv"></span></p><p class="sr" id="gtSr" role="status"></p><div class="gt-vis wait"></div>' +
      '<div class="gt-nav"><button type="button" class="gt-prev">' + H("السابق", "Back") + '</button><button type="button" class="gt-next p"></button></div></div><i class="gt-tail"></i></div><div class="gt-char" aria-hidden="true"></div></div>';
    curWho = "";
  }
  function mountChar(id) {
    var c = ov.querySelector(".gt-char"), s = SPR[id], b = s.box;
    ov.querySelector(".gt-name").textContent = nameOf(id);
    if (curWho === id) return;
    curWho = id;
    c.style.animation = "none"; void c.offsetWidth; c.style.animation = "";
    c.innerHTML = '<div class="gt-sp"><b style="left:6%;top:12%">✦</b><b style="left:84%;top:6%">✦</b><b style="left:12%;top:44%">✦</b><b style="left:90%;top:50%">✦</b></div><div class="gt-body"><div class="gt-cin"><img class="gt-base" src="' + s.img + '" alt="">' +
      '<img class="gt-hand" src="' + s.hand + '" alt="" style="left:' + b[0] + "%;top:" + b[1] + "%;width:" + b[2] + "%;height:" + b[3] + "%;transform-origin:" + s.piv + '"></div></div>';
  }

  /* ===== التموضع: الفقاعة والشخصية في الجهة المقابلة للعنصر المُبرَز حتى لا تغطيه، والسهم يتجه إليه ===== */
  function setPlace(grp, p, nochar) { grp.className = "gt-grp " + p + (nochar ? " nochar" : ""); }
  function layout() {
    if (!ov || !$("gtC") || !ov.querySelector(".gt-grp")) return;
    var grp = ov.querySelector(".gt-grp"), inn = ov.querySelector(".gt-in"), hole = ov.querySelector(".gt-hole"), arr = ov.querySelector(".gt-arr"),
      vw = G.innerWidth, vh = G.innerHeight, r = null, place = "bottom", tall = false, gh, below, above, avail, need, s = steps[idx] || {}, base, mq = $("mq");
    if (mq && mq.classList.contains("on") && !mq.classList.contains("bars")) { mq.classList.add("bars"); setTimeout(layout, 450); }   /* شريط القارئ ينزلق: نعيد القياس بعد ظهوره */
    if (curEl && visible(curEl)) r = curEl.getBoundingClientRect();
    base = r ? clamp(vh * .2, 100, Math.min(180, vw * .44)) : clamp(vh * .3, 140, Math.min(250, vw * .6));
    grp.style.setProperty("--cw", Math.round(base) + "px"); inn.style.maxHeight = "";
    setPlace(grp, "bottom", false);
    if (!r) {
      ov.classList.remove("hasT"); arr.classList.remove("on");
      avail = vh - 14; gh = grp.offsetHeight;
      if (gh > avail) { setPlace(grp, "bottom", true); gh = grp.offsetHeight; }
      if (gh > avail) inn.style.maxHeight = Math.max(110, avail - (gh - inn.offsetHeight)) + "px";
      return;
    }
    ov.classList.add("hasT");
    /* القاعدة: الفقاعة لا تغطي ما يُشرح. نجرّب مع الشخصية، ثم بدونها، ثم نحرّك الصفحة، ثم نقصّر الفقاعة */
    below = vh - r.bottom; above = r.top;
    if (!s.seen && (r.top < 0 || r.bottom > vh) && r.height < vh * .6) {   /* العنصر خارج الشاشة: نحضره أولًا */
      s.seen = 1; try { curEl.scrollIntoView({ block: "center" }); } catch (x) {} setTimeout(layout, 120);
    }
    var fits = function (nochar) {
      setPlace(grp, "bottom", nochar); need = grp.offsetHeight + 40;
      if (below >= need && (above < need || r.top + r.height / 2 < vh / 2)) return "bottom";
      return above >= need ? "top" : (below >= need ? "bottom" : "");
    };
    var noch = false, fit = fits(false);
    if (!fit) { noch = true; fit = fits(true); }
    if (fit) { place = fit; setPlace(grp, place, noch); }
    else {
      if (!s.moved) {   /* نرفع العنصر إلى أعلى الشاشة لتتسع الفقاعة تحته */
        s.moved = 1;
        try { curEl.scrollIntoView({ block: "start" }); if (!fixedAnc(curEl)) G.scrollBy(0, -12); } catch (x) {}
        setTimeout(layout, 120);
      }
      tall = r.height > vh * .45;
      place = tall || below >= above ? "bottom" : "top";
      avail = tall ? vh * .46 : Math.max(180, (place === "bottom" ? below : above) - 30);
      setPlace(grp, place, true); gh = grp.offsetHeight;
      if (gh > avail) inn.style.maxHeight = Math.max(130, avail - (gh - inn.offsetHeight)) + "px";
    }
    /* إطار الإبراز، مقصوصًا إن كان أطول من المساحة المتاحة */
    var gr = grp.getBoundingClientRect(), pad = 6, hx = r.left - pad, hy = r.top - pad, hw = r.width + pad * 2, hh = r.height + pad * 2, top0 = place === "top" ? gr.bottom + 46 : 6, bot0 = place === "bottom" ? gr.top - 46 : vh - 6, oy = hy, oh = hh;
    if (hy < top0) { hh -= top0 - hy; hy = top0; }
    if (hy + hh > bot0) hh = bot0 - hy;
    if (hh < 28) { hy = oy; hh = oh; }
    if (hx < 4) { hw -= 4 - hx; hx = 4; }
    if (hx + hw > vw - 4) hw = vw - 4 - hx;
    hole.style.left = hx + "px"; hole.style.top = hy + "px"; hole.style.width = hw + "px"; hole.style.height = hh + "px";
    /* السهم: من حافة الفقاعة القريبة إلى حافة الإطار القريبة، ورأسه عند العنصر */
    var b = ov.querySelector(".gt-bub").getBoundingClientRect(), sx, sy, ex, ey, cx = hx + hw / 2, a, L = 26, p1, p2;
    sy = place === "bottom" ? b.top - 3 : b.bottom + 3; ey = place === "bottom" ? hy + hh + 8 : hy - 8;
    sx = clamp(cx, b.left + 36, b.right - 36); ex = clamp(sx, hx + 14, hx + hw - 14);
    var okDir = place === "bottom" ? ey < sy - 26 : ey > sy + 26;
    if (!okDir) { arr.classList.remove("on"); return; }
    a = Math.atan2(ey - sy, ex - sx);
    var lx = ex - Math.cos(a) * (L - 4), ly = ey - Math.sin(a) * (L - 4);
    p1 = [ex - L * Math.cos(a - .45), ey - L * Math.sin(a - .45)]; p2 = [ex - L * Math.cos(a + .45), ey - L * Math.sin(a + .45)];
    arr.querySelector(".gt-ap").setAttribute("d", "M" + sx.toFixed(1) + " " + sy.toFixed(1) + " L" + lx.toFixed(1) + " " + ly.toFixed(1));
    var ah = arr.querySelector(".gt-ah");
    ah.setAttribute("points", ex.toFixed(1) + "," + ey.toFixed(1) + " " + p1[0].toFixed(1) + "," + p1[1].toFixed(1) + " " + p2[0].toFixed(1) + "," + p2[1].toFixed(1));
    ah.style.setProperty("--nx", Math.cos(a).toFixed(3)); ah.style.setProperty("--ny", Math.sin(a).toFixed(3));
    arr.classList.add("on");
  }

  /* ===== الكتابة التدريجية ===== */
  function body() { return ov.querySelector(".gt-body"); }
  function endTyping() {
    if (!typing) return; clearInterval(tmr); typing = false;
    var s = steps[idx]; ov.querySelector(".gt-lv").textContent = s.t;
    var b = body(); if (b) b.classList.remove("talk");
    ov.querySelector(".gt-vis").classList.remove("wait");
  }
  function present() {
    var s = steps[idx], id = who(s.who), n = 0, last = idx === steps.length - 1 || s.last;
    s.moved = 0; s.seen = 0; mountChar(id);
    var gh = ov.querySelector(".gt-gh"), lv = ov.querySelector(".gt-lv"), vs = ov.querySelector(".gt-vis"), nx = ov.querySelector(".gt-next"), pv = ov.querySelector(".gt-prev");
    s.t = String(s.t).replace(/([.!؟])\s+/g, "$1\n");   /* كل جملة في سطر */
    gh.textContent = s.t; lv.textContent = ""; ov.querySelector("#gtSr").textContent = s.t;
    vs.classList.add("wait"); vs.innerHTML = (s.v && (!s.vNoT || !curEl)) ? (typeof s.v === "function" ? s.v() : s.v) : "";
    ov.querySelector(".gt-cnt").textContent = num(idx + 1) + " / " + num(steps.length);
    ov.querySelector(".gt-prog i").style.width = ((idx + 1) / steps.length * 100) + "%";
    pv.hidden = idx === 0; nx.textContent = last ? (s.lastLabel || H("إنهاء", "Finish")) : H("التالي", "Next");
    layout();
    var b = body(); b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop");
    clearInterval(tmr);
    if (RM) { typing = true; endTyping(); return; }
    typing = true; b.classList.add("talk");
    tmr = setInterval(function () { n += 2; lv.textContent = s.t.slice(0, n); if (n >= s.t.length) endTyping(); }, 22);
    try { nx.focus({ preventScroll: true }); } catch (e) {}
  }

  /* ===== التنقل بين الخطوات (يتخطى ما لا وجود له في الشاشة) ===== */
  function go(i, dir) {
    dir = dir || 1; var tk = ++token;
    if (i < 0) { i = 0; dir = 1; }
    if (i >= steps.length) { finish(true); return; }
    idx = i; var s = steps[i];
    if (s.skip && s.skip()) { go(i + dir, dir); return; }
    clearInterval(tmr); typing = false;
    applyCtx(s.ctx);
    setTimeout(function () {
      if (tk !== token || !ov) return;
      var e = s.sel ? find(s.sel) : null;
      if (s.need && !e) { go(i + dir, dir); return; }
      if (e) { reveal(e); }
      setTimeout(function () {
        if (tk !== token || !ov) return;
        curEl = e && visible(e) ? e : null;
        present();
      }, e ? 80 : 0);
    }, s.wait || 160);
  }
  function next(fwd) {
    if (fin) return;
    if (fwd === false) { go(idx - 1, -1); return; }
    if (typing) { endTyping(); return; }
    var s = steps[idx];
    if (s.last || idx === steps.length - 1) { finish(true, s.plan); return; }
    go(idx + 1, 1);
  }
  function finish(done, plan) {
    if (!ov || fin) return; fin = true; token++;
    clearInterval(tmr); clearInterval(poll); typing = false;
    askLater();
    if (mode === "check" && G.MCheck) setTimeout(function () { G.MCheck.ask(); }, 500);
    D.removeEventListener("keydown", onKey, true);
    G.removeEventListener("resize", sched); G.removeEventListener("scroll", sched, true);
    if (G.visualViewport) G.visualViewport.removeEventListener("resize", sched);
    var o = ov; ov = null; o.classList.remove("on");
    setTimeout(function () { try { o.remove(); } catch (e) {} }, 330);
    D.body.style.overflow = "";
    if (back) { applyCtx(mode === "full" || mode === "welcome" ? { tab: "today", stg: false, reader: false, hv: false } : back); }
    if (mode === "full" || mode === "harvest") { try { localStorage.setItem(TKEY, "1"); localStorage.setItem(KEY, "1"); } catch (e) {} }
    if (mode === "full" || mode === "check") { try { localStorage.setItem("mtj2", "1"); } catch (e) {} }
    if (mode === "full" || mode === "zad") { try { localStorage.setItem(ZKEY, "1"); } catch (e) {} }
    if (mode === "full" || mode === "upd") { try { localStorage.setItem(UKEY, "1"); } catch (e) {} }
    if (mode === "full" || mode === "news") { try { localStorage.setItem(NKEY, "1"); } catch (e) {} }
    if (plan) { setTimeout(function () { try { G.MHarvest.open(); } catch (e) {} }, 380); }
    fin = false; steps = []; curEl = null; auto = false;
  }

  /* ===== السؤال عن الجنس (للجولة التلقائية الأولى فقط) ===== */
  function needGender() {
    try { if (localStorage.getItem("mgender1")) return false; } catch (e) {}
    if (G.MPROF && G.MPROF.has && G.MPROF.has()) return false;
    return !(G.S && G.S.ch === "girl");
  }
  var pendingGo = null;
  function askGender(cb) {
    mkOv(); pendingGo = cb; ov.classList.remove("hasT");
    $("gtC").innerHTML = '<div class="gt-askw"><div class="gt-ask"><h2>' + H("قبل أن نبدأ…", "Before we start…") + "</h2><p>" + H("هل أنت ذكر أم أنثى؟ لأخاطبك بما يناسبك، ويرافقك من يناسبك.", "Are you male or female? So I can address you properly and be joined by the right companion.") + '</p><div class="gt-gr">' +
      '<button type="button" data-g="boy">' + G.chrS("boy", "idle", 78) + "<b>" + H("ذكر", "Male") + '</b></button><button type="button" data-g="girl">' + G.chrS("girl", "idle", 78) + "<b>" + H("أنثى", "Female") + "</b></button></div></div></div>";
  }
  function setGender(k) {
    try { localStorage.setItem("mgender1", "1"); } catch (e) {}
    if (G.S) { G.S.ch = k; try { G.save(); } catch (e) {} try { G.render(); } catch (e) {} try { G.MRobot && G.MRobot.refresh(); } catch (e) {} }
    var cb = pendingGo; pendingGo = null; if (cb) cb();
  }

  /* ===== التشغيل ===== */
  var LISTS = { welcome: ["welcome"], share: ["share"], full: ["greet", "today", "map", "mushaf", "test", "how", "settings", "harvest"], harvest: ["harvest"], news: ["news"], weak: ["weakhelp"], zad: ["how"], check: ["check"] };
  function run(keys, md, isAuto) {
    if (ov && steps.length) return;
    if (isAuto) { try { localStorage.setItem("mflex_note_v1", "1"); } catch (e) {} var fn = $("flexNote"); if (fn) fn.classList.add("hide"); }
    var S = segs(), list = [];
    keys.forEach(function (k) { (S[k] || []).forEach(function (s) { if ((md === "full" || !s.tourOnly) && (md === "zad" || !s.zadOnly)) list.push(s); }); });
    if (!list.length) return;
    mode = md; auto = !!isAuto; steps = list; idx = 0; back = snap(); fin = false;
    mkOv(); mountGroup(); go(0, 1);
  }
  function startFull(isAuto) {
    if (ov && steps.length) return;
    var begin = function () {
      /* المستخدم الجديد: كل التنبيهات اللاحقة تُعدّ مقروءة، فلا يرى إلا الترحيب القصير */
      if (isAuto) { try { [TKEY, KEY, NKEY, ZKEY, UKEY, SKEY, "mtj2", "mzadnew2"].forEach(function (k) { localStorage.setItem(k, "1"); }); } catch (e) {} }
      if (ov) { try { ov.remove(); } catch (e) {} ov = null; D.body.style.overflow = ""; }
      run(isAuto ? LISTS.welcome : LISTS.full, isAuto ? "welcome" : "full", isAuto);
    };
    if (isAuto && needGender()) askGender(begin); else begin();
  }
  /* دليل الصفحة الحالية: يُشرح تبويب الصفحة فقط */
  function page(key) {
    if (ov) return;
    var map = { home: "home", setup: "setup", today: "today", map: "map", hv: "harvest", mushaf: "mushaf", test: "test", how: "how", settings: "settings", auth: "auth", acct: "acct" };
    var k = map[key || pageKey()] || "today";
    run([k], "page", false);
  }
  function pageKey() {
    if (readerOn()) return "mushaf";
    if (!hid("auth")) return "auth"; if (!hid("acct")) return "acct"; if (!hid("stg")) return "settings";
    if ($("intro") && !$("intro").classList.contains("hide")) return "home";
    if ($("setup") && !$("setup").classList.contains("hide")) return "setup";
    var t = curTab();
    if (t === "map") return hvOn() ? "hv" : "map";
    return { today: "today", qurani: "mushaf", test: "test", how: "how" }[t] || "today";
  }

  /* ===== التشغيل التلقائي ===== */
  function tourSeen() { try { return !!localStorage.getItem(TKEY); } catch (e) { return true; } }
  function newsSeen() { try { return !!localStorage.getItem(NKEY); } catch (e) { return true; } }
  function introSeen() { try { return !!localStorage.getItem(KEY); } catch (e) { return true; } }
  function zadSeen() { try { return !!localStorage.getItem(ZKEY); } catch (e) { return true; } }
  function updSeen() { try { return !!localStorage.getItem(UKEY); } catch (e) { return true; } }
  function shareSeen() { try { return !!localStorage.getItem(SKEY); } catch (e) { return true; } }
  function showShare() { try { localStorage.setItem(SKEY, "1"); } catch (e) {} run(LISTS.share, "share", false); }
  function busy() {
    if (ov) return true;
    if (D.querySelector(".sf-pl, .zn-ov, .ikbg, .shr, .hmg")) return true;
    if (D.querySelector(".tjg:not(.hide)") || readerOn() || D.querySelector(".mq.on") || D.querySelector(".dwd.on")) return true;
    var ids = ["hvM", "offAsk", "flexNote", "onb"], i;
    for (i = 0; i < ids.length; i++) { var e = $(ids[i]); if (e && !e.classList.contains("hide")) return true; }
    return false;
  }
  var existing = false, autoTm = 0;
  G.MTourPending = function () { return !!ov || (!existing && !tourSeen()); };
  function askLater() { setTimeout(function () { if (!ov && G.MRobot) G.MRobot.ask(); }, 900); }
  /* أول مرة يظهر فيها زر «فحص التلاوة»، والميكروفون متوقف ولا نافذة مفتوحة */
  function tjNew() {
    try { if (localStorage.getItem("mtj2")) return false; } catch (e) { return false; }
    var b = D.querySelector(".mq.on #mqRb .tjc-bar");
    return !!(b && b.offsetParent !== null && !D.querySelector("#mqRb .mq-mic.rec, .mq-sh.on, .mq-sea.on, dialog[open], #tlAsk:not([hidden])"));
  }
  function tryAuto() {
    if (ov || autoTm || !G.S) return;
    /* التنبيه الجديد (ربيع ثم مازن) يخصّ «مصحفي»: يظهر مرة واحدة أيضًا إن كان القارئ فتح المصحف قبل أن يرى الصفحة الرئيسية */
    if (tourSeen() && !newsSeen() && D.querySelector(".mq.on") && !D.querySelector(".mq-sh.on, .mq-sea.on")) {
      autoTm = setTimeout(function () { autoTm = 0; if (!ov && !newsSeen() && D.querySelector(".mq.on") && !D.querySelector(".mq-sh.on, .mq-sea.on")) { try { localStorage.setItem(NKEY, "1"); } catch (e) {} run(LISTS.news, "news", false); } }, 1200);
      return;
    }
    /* المستخدم القديم الذي يفتح «مصحفي» مباشرة يرى شرح المشاركة هناك */
    if (tourSeen() && !shareSeen() && D.querySelector(".mq.on") && !D.querySelector(".mq-sh.on, .mq-sea.on, #mqAsk, .shr")) {
      autoTm = setTimeout(function () { autoTm = 0; if (!ov && !shareSeen() && D.querySelector(".mq.on") && !D.querySelector(".mq-sh.on, .mq-sea.on, #mqAsk, .shr")) showShare(); }, 1200);
      return;
    }
    if (tjNew()) {
      autoTm = setTimeout(function () { autoTm = 0; if (!ov && tjNew()) { try { localStorage.setItem("mtj2", "1"); } catch (e) {} run(LISTS.check, "check", false); } }, 900);
      return;
    }
    var mw = $("mainWrap"), su = $("setup");
    if (!mw || mw.classList.contains("hide") || (su && !su.classList.contains("hide")) || busy()) return;
    if (!tourSeen()) {
      if (existing) { try { localStorage.setItem(TKEY, "1"); } catch (e) {} return; }
      autoTm = setTimeout(function () { autoTm = 0; if (!ov && !tourSeen() && !busy()) startFull(true); }, 900);
    } else if (!shareSeen()) {
      autoTm = setTimeout(function () { autoTm = 0; if (!ov && !shareSeen() && !busy()) showShare(); }, 900);
    } else if (!introSeen() && hvActive()) {
      autoTm = setTimeout(function () { autoTm = 0; if (!ov && !introSeen() && !busy() && hvActive()) { try { localStorage.setItem(KEY, "1"); } catch (e) {} run(LISTS.harvest, "harvest", true); } }, 900);
    } else if (!updSeen()) {
      autoTm = setTimeout(function () { autoTm = 0; if (!ov && !updSeen() && !busy()) { try { localStorage.setItem(UKEY, "1"); } catch (e) {} run(["upd"], "upd", false); } }, 900);
    } else if (!newsSeen() && (introSeen() || !hvActive())) {
      /* مازن ينبّه المستخدم القديم إلى الجديد في المسمّع الآلي مرة واحدة */
      autoTm = setTimeout(function () { autoTm = 0; if (!ov && !newsSeen() && !busy()) { try { localStorage.setItem(NKEY, "1"); } catch (e) {} run(LISTS.news, "news", false); } }, 900);
    } else if (!zadSeen() && $("zadRoot")) {
      /* تنبيه عودة «زاد الحافظ» مع شرحه: مرة واحدة */
      autoTm = setTimeout(function () { autoTm = 0; if (!ov && !zadSeen() && !busy()) { try { localStorage.setItem(ZKEY, "1"); } catch (e) {} run(LISTS.zad, "zad", false); } }, 900);
    }
  }

  /* ===== أزرار «دليل الاستخدام» في الصفحات ===== */
  function mk(cls, txt, label, gk) {
    var b = D.createElement("button"); b.type = "button"; b.className = cls; b.textContent = txt; b.setAttribute("aria-label", label); b.title = label; b.dataset.gdh = "1"; if (gk) b.dataset.gk = gk; return b;
  }
  function mountHelp() {
    css();
    var lab = H("دليل الاستخدام", "User guide"), b, p;
    if (!$("guideBtn") && $("homeBtn")) { b = mk("", "❓", lab); b.id = "guideBtn"; p = $("homeBtn").parentNode; p.insertBefore(b, p.firstChild); }
    if (!$("guideBtn2") && $("setBtn2")) { b = mk("", "❓", lab, "home"); b.id = "guideBtn2"; p = $("setBtn2").parentNode; p.insertBefore(b, p.firstChild); }
    /* زر «؟» أعلى خانة «زاد الحافظ»: خارج zadRoot كي لا يُمحى عند إعادة رسمها */
    var zr = $("zadRoot");
    if (zr && !$("zadHelp")) {
      b = mk("", EN ? "?" : "؟", lab, "how"); b.id = "zadHelp";
      b.style.cssText = "display:block;width:44px;height:44px;min-width:44px;min-height:44px;padding:0;margin:0 0 8px;margin-inline-start:auto;border-radius:50%;font-size:22px;font-weight:800";
      zr.parentNode.insertBefore(b, zr);
    }
    var su = $("setup");
    if (su && !su.querySelector(".gd-lb")) { var h = su.querySelector("h2"); if (h) h.insertAdjacentElement("afterend", mk("gd-lb", "❓ " + lab, lab, "setup")); }
    [["stg", "settings"], ["auth", "auth"], ["acct", "acct"]].forEach(function (a) {
      var d = $(a[0]); if (!d || d.querySelector(".gd-lb2")) return;
      var top = d.querySelector(".tjg-top"); if (top) top.insertBefore(mk("gd-lb2", "❓ " + lab, lab, a[1]), top.lastElementChild);
    });
    var tp = $("mqTop");
    if (tp && !$("mqHelp")) {
      var mnl = $("mqMnl");   /* زر القائمة (ثلاث شحطات) في «مصحفي»: يجمع الإعدادات وزر المساعدة */
      if (mnl) { b = mk("mq-mi", "", lab, "mushaf"); b.id = "mqHelp"; b.setAttribute("role", "menuitem"); b.innerHTML = "<b>؟</b><span></span>"; b.lastChild.textContent = lab; mnl.appendChild(b); }
      else { b = mk("mq-ic", "؟", lab, "mushaf"); b.id = "mqHelp"; var gb = $("mqGb"); tp.insertBefore(b, gb || null); }
    }
    /* نصوص عربية/إنجليزية لزرّي الإعدادات الجديدين */
    var fb = $("stgFam"), tb = $("stgTour");
    if (fb && EN) fb.textContent = "✦ Murajaati Family";
    if (tb && EN) tb.textContent = "🧭 Replay the tour";
  }
  D.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-gdh]");
    if (b) {
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      try { var mm = $("mqMnl"); if (mm) mm.classList.remove("on"); var mb = $("mqMn"); if (mb) mb.setAttribute("aria-expanded", "false"); } catch (x) {}   /* تُغلق قائمة «مصحفي» قبل بدء الشرح */
      page(b.dataset.gk || ""); return;
    }
    var h = e.target.closest && e.target.closest("[data-hvintro]");
    if (h) { try { G.MHarvest.close(); } catch (x) {} if (!ov) run(LISTS.harvest, "harvest", false); return; }
    var t = e.target.closest && e.target.closest("#stgTour");
    if (t) { e.preventDefault(); try { $("stgX").click(); } catch (x) {} setTimeout(function () { startFull(false); }, 350); return; }
    var f = e.target.closest && e.target.closest("#stgFam");
    if (f) { e.preventDefault(); var m = $("fam"); if (m) { m.classList.remove("hide"); } return; }
    var fx = e.target.closest && e.target.closest("#famX");
    if (fx || (e.target.id === "fam")) { var m2 = $("fam"); if (m2) m2.classList.add("hide"); }
  }, true);
  D.addEventListener("keydown", function (e) { if (e.key === "Escape" && !ov && $("fam") && !$("fam").classList.contains("hide")) { $("fam").classList.add("hide"); } });

  G.MGuide = {
    show: function () { run(LISTS.harvest, "harvest", false); },
    news: function () { run(LISTS.news, "news", false); },
    /* يُستدعى عند تعذّر المسمّع: مرة كل ٢٤ ساعة على الأكثر ما لم يُطلب بالقوة */
    weak: function (force) {
      if (ov) return;
      try { var t = +localStorage.getItem("mweaktip") || 0; if (!force && Date.now() - t < 864e5) return; localStorage.setItem("mweaktip", String(Date.now())); } catch (e) {}
      run(LISTS.weak, "weak", false);
    },
    tour: function () { startFull(false); },
    page: page,
    seen: introSeen
  };

  function init() {
    if (typeof G.render !== "function") return false;
    existing = !!(G.S && (Date.now() - (+G.S.start || 0) > 864e5));
    mountHelp();
    var _r = G.render;
    G.render = function () { var r = _r.apply(this, arguments); try { mountHelp(); tryAuto(); } catch (e) {} return r; };
    /* زر المصحف يُبنى عند أول فتح، فنراقب ظهوره لنضيف إليه زر الدليل */
    try { new MutationObserver(function () { if ($("mqTop") && !$("mqHelp")) mountHelp(); }).observe(D.body, { childList: true }); } catch (e) {}
    setInterval(function () { try { tryAuto(); } catch (e) {} }, (window.MDev && window.MDev.weak()) ? 4000 : 1500);
    try { tryAuto(); } catch (e) {}
    return true;
  }
  if (!init()) D.addEventListener("DOMContentLoaded", init);
})(typeof window !== "undefined" ? window : this);
