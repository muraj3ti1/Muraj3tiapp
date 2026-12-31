/* اختباري — اختبار المحفوظ.
   تُتلى آية بصوت القارئ الذي يختاره المستخدم من البطاقات (المنشاوي، سلمان المطيري، محمد اللحيدان)، ثم تبدأ فرصة القارئ ليكمل ما بعدها.
   يُكمل القارئ الآيات التالية كلها دفعة واحدة (عددًا محدّدًا من ١ إلى ٥، أو إلى آخر الصفحة)، ثم تأتي آية جديدة، وهكذا.
   الآيات تُختار عشوائيًا من الصفحات المحفوظة (أجزاء كاملة أو صفحات متفرقة، من خطة المستخدم)،
   أو من نطاق يحدّده المستخدم: سور، أجزاء، أحزاب، صفحات (من … إلى …)، ويمكن جمع أكثر من نطاق.
   تظهر الآيات المطلوبة بشكل صفحة المصحف نفسها (خط الصفحة QPC وأسطرها وألوان التجويد وعلامة رقم الآية) وتنكشف كلمةً كلمة.
   الإصغاء بالمحرّك نفسه الذي يستعمله المسمّع الآلي في «مصحفي» (G.MushafiCore)، فتتساوى الدقة والسرعة.
   يحتاج الإنترنت: الصوت من everyayah.com (المنشاوي) وway2quran.com (سلمان) وmp3quran.net (اللحيدان) والتعرّف الصوتي من المتصفح. */
(function (G) {
  "use strict";
  var $ = function (i) { return document.getElementById(i); };
  /* القرّاء: kind=ea ملفات آية آية SSSAAA.mp3 (everyayah.com). kind=sura ملف لكل سورة، وتُقصّ الآية منه بجدول توقيت tm = {"السورة":[بداية آية١، بداية آية٢، …، نهاية الأخيرة]} بالثواني */
  var RECS = [
    { id: "minshawi", name: "محمد صديق المنشاوي", sub: "مرتّل", ini: "م", kind: "ea", base: "https://everyayah.com/data/Minshawy_Murattal_128kbps/", img: "img/reciters/minshawi.webp?v=3" },
    { id: "salman", name: "سلمان عبيد المطيري", sub: "حفص عن عاصم", ini: "س", kind: "sura", url: function (s) { return "https://media.way2quran.com/salman-obaid-al-mutairi/hafs-an-asim/" + pad3(s) + ".mp3"; }, tm: "data/timings/salman.json", img: "img/reciters/salman.webp?v=3" },
    { id: "luhaidan", name: "محمد اللحيدان", sub: "حفص عن عاصم", ini: "م", kind: "sura", url: function (s) { return "https://cdn.mp3quran.net/audio/muhammad-luhaidan/r1/" + pad3(s) + ".mp3"; }, tm: "data/timings/luhaidan.json", img: "img/reciters/luhaidan.webp?v=3" },
    { id: "haitham", name: "هيثم الدخين", sub: "حفص عن عاصم", ini: "ه", kind: "sura", url: function (s) { return "https://cdn.mp3quran.net/audio/haitham-dukhain/r1/" + pad3(s) + ".mp3"; }, tm: "data/timings/haitham.json", img: "img/reciters/haitham.webp?v=3" },
    { id: "husary", name: "محمود خليل الحصري", sub: "مرتّل · حفص عن عاصم", ini: "ح", kind: "sura", url: function (s) { return "https://download.quranicaudio.com/quran/mahmood_khaleel_al-husaree_iza3a/" + pad3(s) + ".mp3"; }, tm: "data/timings/husary.json", img: "img/reciters/husary.webp?v=3" },
    { id: "afasy", name: "مشاري راشد العفاسي", sub: "حفص عن عاصم", ini: "م", kind: "sura", url: function (s) { return "https://download.quranicaudio.com/quran/mishaari_california/" + pad3(s) + ".mp3"; }, tm: "data/timings/afasy.json", img: "img/reciters/afasy.webp?v=1" },
    { id: "abkar", name: "إدريس أبكر", sub: "حفص عن عاصم", ini: "إ", kind: "sura", url: function (s) { return "https://cdn.mp3quran.net/audio/idrees-abkar/r1/" + pad3(s) + ".mp3"; }, tm: "data/timings/abkar.json", img: "img/reciters/abkar.webp?v=1" },
    { id: "maher", name: "ماهر المعيقلي", sub: "حفص عن عاصم", ini: "م", kind: "sura", url: function (s) { return "https://audio-cdn.tarteel.ai/quran/surah/maherAlMuaiqly/murattal/mp3/" + pad3(s) + ".mp3"; }, tm: "data/timings/maher.json", img: "img/reciters/maher.webp?v=1" },
    { id: "ayyub", name: "محمد أيوب", sub: "حفص عن عاصم", ini: "م", kind: "sura", url: function (s) { return "https://cdn.mp3quran.net/audio/muhammad-ayyub/r2/" + pad3(s) + ".mp3"; }, tm: "data/timings/ayyub.json", img: "img/reciters/ayyub.webp?v=1" },
    { id: "dosari", name: "ياسر الدوسري", sub: "حفص عن عاصم", ini: "ي", kind: "sura", url: function (s) { return "https://audio-cdn.tarteel.ai/quran/surah/yasserAlDosari/murattal/mp3/" + pad3(s) + ".mp3"; }, tm: "data/timings/dosari.json", img: "img/reciters/dosari.webp?v=1" },
    { id: "nufais", name: "أحمد النفيس", sub: "حفص عن عاصم", ini: "أ", kind: "sura", url: function (s) { return "https://audio-cdn.tarteel.ai/quran/surah/alnufais/murattal/mp3/" + pad3(s) + ".mp3"; }, tm: "data/timings/nufais.json", img: "img/reciters/nufais.webp?v=1" },
    /* no = سور غير متوفرة في هذه التلاوة */
    { id: "humaid", name: "أحمد طالب بن حميد", sub: "حفص عن عاصم", ini: "أ", kind: "sura", url: function (s) { return "https://cdn.mp3quran.net/audio/ahmad-humaid/r1/" + pad3(s) + ".mp3"; }, tm: "data/timings/humaid.json", img: "img/reciters/humaid.webp?v=2", no: [9, 14, 16, 17, 23, 24, 33] }
  ];
  function recOf(id) { for (var i = 0; i < RECS.length; i++) if (RECS[i].id === id) return RECS[i]; return RECS[0]; }
  function rec() { return recOf(CFG.off ? CFG.or : CFG.r); }
  function lacks(R, s) { return !!R.no && R.no.indexOf(s) >= 0; }

  /* ===== العمل بلا إنترنت =====
     OFF: نتيجة آخر فحص حقيقي للاتصال (لا يُكتفى بـ navigator.onLine). NETBAD: تعرّف المتصفح فشل بسبب الشبكة.
     DL: السور المنزَّلة كاملة لكل قارئ {المعرّف: [أرقام السور]} */
  var OFF = false, NETBAD = false, probeAt = 0, DL = null, DLERR = false, ALL = false, WANT = 0, GET = null, GETMSG = "", ENGERR = "", ENG = null, PREP = "", PREPERR = "";
  try { DL = JSON.parse(localStorage.getItem("ikDL") || "null"); } catch (e) {}   /* آخر نتيجة: تظهر البطاقات فورًا ثم يُعاد الفحص في الخلفية */
  function isOff() { return OFF || (G.navigator && G.navigator.onLine === false); }
  function probe() {
    if (Date.now() - probeAt < 4000 || !G.fetch) return;
    probeAt = Date.now();
    var t = setTimeout(function () { OFF = true; }, 2500);
    fetch("apk-version.json?probe=" + Date.now(), { cache: "no-store" }).then(function () { clearTimeout(t); OFF = false; }, function () { clearTimeout(t); OFF = true; });
  }
  try {
    G.addEventListener("mq-dl-done", function () { if (CFG && CFG.off && $("ikDl")) scanDL(); });
    G.addEventListener("popstate", function () { if (CFG && CFG.off && $("ikDl")) scanDL(); });
    G.addEventListener("online", function () { NETBAD = false; OFF = false; probeAt = 0; probe(); if (CFG.off && $("ikEng")) checkEng(); });
    G.addEventListener("offline", function () { OFF = true; });
  } catch (e) {}
  function canLocal() { return !!G.MTilawa && G.MTilawa.supported() && G.MTilawa.installed(); }
  function scanDL() {
    if (!D || !G.caches) { DLERR = true; return paintDL(); }
    G.caches.open("mq-audio-v1").then(function (c) { return c.keys(); }).then(function (ks) {
      var have = {}; ks.forEach(function (q) { have[q.url] = 1; });
      function has(u) { return have[new URL(u, location.href).href]; }
      DL = {}; DLERR = false;
      RECS.forEach(function (R) {
        var got = [], s;
        for (s = 1; s <= 114; s++) if (!lacks(R, s) && G.IkAudio.files(R.id, s, D.V.SU[s - 1]).every(has)) got.push(s);
        if (got.length) DL[R.id] = got;
      });
      try { localStorage.setItem("ikDL", JSON.stringify(DL)); } catch (e) {}
      paintDL();
    }).catch(function () { DLERR = true; paintDL(); });
  }
  /* السور المختارة للقارئ الحالي: ما ألغاه المستخدم يُحفظ في CFG.dx */
  function dlChosen() { return ((DL && DL[CFG.or]) || []).filter(function (s) { return !CFG.dx[s]; }); }
  /* تلاوة الشيخ منزَّلة كاملة: يمكن الاختبار «من محفوظي»، وهو الافتراضي متى كان الحفظ محدَّدًا */
  function fullDL() { return !!(DL && DL[CFG.or] && DL[CFG.or].length === 114 - (recOf(CFG.or).no || []).length); }
  function useMine() { return fullDL() && (CFG.om === undefined ? !!memRange() : !!CFG.om); }
  function card(R) {
    var n = ((DL && DL[R.id]) || []).length;
    return '<button type="button" class="ik-mc" data-dr="' + R.id + '" aria-pressed="' + (CFG.or === R.id) + '"><span class="ik-mp"><b>' + R.ini + '</b><img src="' + R.img + '" alt=""></span><span class="ik-mn">' + esc(R.name) + "</span><small>" +
      (n ? AR(n) + (n > 10 ? " سورة" : n > 2 ? " سور" : n === 2 ? " سورتان" : " سورة") : "غير منزَّل") + "</small></button>";
  }
  /* تهيئة المحرك للعمل بلا إنترنت تتم وحدها: عند فتح الخيار وأنت متصل، وعند عودة الإنترنت. لا زر لها */
  function checkEng() {
    var T0 = G.MTilawa; if (!T0 || !T0.offlineReady) return;
    T0.offlineReady().then(function (ok) { ENG = ok; paintDL(); if (!ok && !isOff()) prep_(); });
  }
  function engBox() {
    if (PREP) return '<p class="sub" role="status">' + esc(PREP) + "</p>";
    if (ENG === null) return "";
    if (ENG) return '<p class="sub" role="status">يعمل بلا إنترنت ✓</p>';
    if (PREPERR) return '<p class="warn" role="alert">' + esc(PREPERR) + "</p>";
    return isOff() ? '<p class="warn" role="status">اتصل بالإنترنت مرة واحدة ليصبح الاختبار جاهزًا بلا إنترنت.</p>' : "";
  }
  var asked = false;
  function prep_() {
    var T0 = G.MTilawa; if (PREP || !T0) return;
    if (!T0.installed()) {   /* تنزيل المحرك نفسه يحتاج موافقة المستخدم: تظهر رسالته مرة واحدة */
      if (!asked) { asked = true; T0.ask().then(function (r) { if (r === "downloaded" || r === "ready") prep_(); }); }
      return;
    }
    PREP = "يتهيّأ للعمل بلا إنترنت… أبقِ التطبيق مفتوحًا"; PREPERR = ""; paintDL();
    T0.load().then(function () { return T0.offlineReady(); }).then(function (ok) {
      PREP = ""; ENG = ok; if (!ok) PREPERR = "لم تُحفظ كل الملفات. أغلق التطبيق وافتحه وأنت متصل."; else ENGERR = ""; paintDL();
    }, function (e) { PREP = ""; ENG = false; PREPERR = "تعذّرت التهيئة، وستُعاد تلقائيًا: " + String((e && e.message) || e).slice(0, 220); paintDL(); });
  }
  function paintDL() {
    var box = $("ikDl"); if (!box) return;
    if (DLERR) box.innerHTML = '<p class="warn">تعذّرت قراءة التلاوات المنزَّلة على هذا الجهاز.</p>';
    else if (!DL) box.innerHTML = '<p class="sub">جارٍ البحث عن التلاوات المنزَّلة…</p>';
    else {
      var mine = RECS.filter(function (R) { return DL[R.id]; }), full, um, R0, got, rest = [], s, h, row = box.querySelector(".ik-chips"), x = row ? row.scrollLeft : null;
      if (mine.length && !DL[CFG.or]) CFG.or = mine[0].id;
      if (!CFG.or) CFG.or = RECS[0].id;
      got = DL[CFG.or] || [];
      for (s = 1; s <= 114; s++) if (got.indexOf(s) < 0 && !lacks(recOf(CFG.or), s)) rest.push(s);
      h = "<label>" + (mine.length ? "الشيوخ المنزَّلون" : "لا توجد تلاوة منزَّلة بعد") + '</label><div class="ik-mcs">' +
        mine.map(card).join("") +
        '<button type="button" class="ik-mc ik-more" data-more="1"><span class="ik-mp"><b>＋</b></span><span class="ik-mn">' + (mine.length ? "شيخ آخر" : "نزّل تلاوة") + "</span></button></div>";
      full = fullDL(); um = useMine();
      if (full) {
        h += '<label>على ماذا تريد الاختبار؟</label><div class="seg"><button type="button" data-om="1" aria-pressed="' + um + '">من محفوظي</button><button type="button" data-om="0" aria-pressed="' + !um + '">سور أختارها</button></div>';
        if (um) { R0 = memRange(); h += R0 ? '<p class="sub">من محفوظك: ' + esc(G.MPlan && G.MPlan.summary ? G.MPlan.summary() : AR(R0.pages) + " صفحة") + ".</p>" : '<p class="warn">حدّد حفظك أولًا من «اليوم ← تعديل موضع حفظي».</p>'; }
      }
      if (got.length && !um) h += '<label>السور المنزَّلة</label><div class="ik-chips">' + got.map(function (n) { return '<button type="button" data-ds="' + n + '" aria-pressed="' + !CFG.dx[n] + '">' + esc(surahName(n)) + "</button>"; }).join("") + "</div>";
      if (!full && mine.length) h += '<select id="ikAdS" aria-label="سورة غير منزَّلة"><option value="0">＋ سورة أخرى…</option>' + rest.map(function (n) { return '<option value="' + n + '"' + (WANT === n ? " selected" : "") + ">" + AR(n) + ". " + esc(surahName(n)) + "</option>"; }).join("") + "</select>";
      if (GET) h += '<button type="button" class="p ik-get" disabled id="ikGet">جارٍ تنزيل ' + esc(surahName(GET.s)) + "… " + AR(GET.pct) + "٪</button>";
      else if (WANT && got.indexOf(WANT) < 0) h += '<button type="button" class="p ik-get" data-grab="1"' + (isOff() ? " disabled" : "") + ">" + (isOff() ? "اتصل بالإنترنت لتنزيل " : "⬇ نزّل سورة ") + esc(surahName(WANT)) + " — " + esc(rec().name) + "</button>";
      if (GETMSG) h += '<p class="warn" role="alert">' + esc(GETMSG) + "</p>";
      box.innerHTML = h;
      [].forEach.call(box.querySelectorAll(".ik-mp img"), function (im) { im.addEventListener("error", function () { im.remove(); }); });
      row = box.querySelector(".ik-chips"); if (row && x !== null) row.scrollLeft = x;
    }
    var nm = $("ikRN"); if (nm) nm.textContent = rec().name;
    var go = $("ikGo"); if (go) go.disabled = !scopeRange();
    var eb = $("ikEng"); if (eb) eb.innerHTML = engBox();
  }
  /* تنزيل سورة واحدة بكبسة: ملفات الصوت وخطوط صفحاتها */
  function grab() {
    var id = CFG.or, s = WANT, n = D && D.V.SU[s - 1], urls, seen = {}, k, p;
    if (GET || !s || !G.MQOffline || !G.MQOffline.grab) return;
    urls = G.IkAudio.files(id, s, n);
    for (k = ayIx(s, 1); k < ayIx(s, 1) + n; k++) for (p = D.pw[D.as[k]]; p <= D.pw[D.ae[k] - 1]; p++) if (!seen[p]) { seen[p] = 1; urls.push(new URL("fonts/p" + pad3(p) + ".woff", location.href).href); }
    GET = { id: id, s: s, pct: 0 }; GETMSG = ""; paintDL();
    G.MQOffline.grab(urls, function (f) {
      GET.pct = Math.floor(f * 100); var b = $("ikGet"); if (b) b.textContent = "جارٍ تنزيل " + surahName(s) + "… " + AR(GET.pct) + "٪";
    }).then(function () { GET = null; WANT = 0; ALL = false; delete CFG.dx[s]; saveCfg(); scanDL(); },
      function (e) { GET = null; GETMSG = e && e.name === "QuotaExceededError" ? "لا توجد مساحة كافية في الجهاز." : "تعذّر التنزيل. تحقّق من الإنترنت ثم أعد المحاولة، وسيتابع من الملفات المحفوظة."; paintDL(); });
  }

  var BSMN = "بسم لله لرحمن لرحيم";
  function C() { return G.MushafiCore || null; }   /* محرّك المسمّع الآلي (يُحمَّل مع mushafi.js) */
  function nz(s) { var c = C(); return c ? c.norm(s) : ""; }

  var CFG = { n: 5, c: 3, m: "count", r: "minshawi" };   /* عدد الاختبارات (٥–١٠)، وعدد الآيات المطلوب إكمالها في كل اختبار (١–٥)، ونطاق الإكمال: count = عدد آيات، page = إلى آخر الصفحة */
  try { var sv = JSON.parse(localStorage.getItem("ikCfg") || "null"); if (sv && sv.n >= 5 && sv.n <= 10 && sv.c >= 1 && sv.c <= 5) CFG = { n: sv.n, c: sv.c, m: sv.m === "page" ? "page" : "count", r: recOf(sv.r).id };
    CFG.na = !!(sv && sv.na); CFG.off = !!(sv && sv.off) && !CFG.na; CFG.or = sv && sv.or; CFG.dx = (sv && sv.dx) || {}; CFG.om = sv ? sv.om : undefined; CFG.sh = sv && sv.sh === "first" ? "first" : "full"; loadScope(sv); CFG.e = sv.e === "browser" ? "browser" : "tilawa"; } catch (e) {}
  /* نطاق الاختبار: sc = mine (كل المحفوظ) أو s سور / j أجزاء / h أحزاب / p صفحات. rg: آخر «من–إلى» لكل نوع، ex: نطاقات مضافة [النوع، من، إلى] */
  function maxOf(t) { return { s: 114, j: 30, h: 60, p: 604 }[t] || 0; }
  function okRg(t, a, b) { return a === (a | 0) && b === (b | 0) && a >= 1 && a <= b && b <= maxOf(t); }
  function loadScope(sv) {
    CFG.sc = "mine"; CFG.rg = { s: [1, 1], j: [30, 30], h: [60, 60], p: [1, 1] }; CFG.ex = [];
    if (!sv) return;
    if (maxOf(sv.sc)) CFG.sc = sv.sc;
    ["s", "j", "h", "p"].forEach(function (t) { var r = sv.rg && sv.rg[t]; if (r && okRg(t, r[0], r[1])) CFG.rg[t] = [r[0], r[1]]; });
    if (Array.isArray(sv.ex)) CFG.ex = sv.ex.filter(function (x) { return x && okRg(x[0], x[1], x[2]); });
  }
  if (!CFG.rg) loadScope(null);
  if (!CFG.dx) CFG.dx = {};
  if (!CFG.e) CFG.e = (G.MTilawa && G.MTilawa.weak && G.MTilawa.weak()) ? "browser" : "tilawa";
  var MIC = null;
  function useTil() { return CFG.e === "tilawa" && !!G.MTilawa && (G.MTilawa.usable ? G.MTilawa.usable() : G.MTilawa.supported()); }
  /* اختار Tilawa وهو مدعوم لكنه لم يُنزَّل بعد ولم يرفضه المستخدم: نسأله أولًا بدل تنزيله خفية */
  function needTil() { return CFG.e === "tilawa" && !!G.MTilawa && !!G.MTilawa.needs && G.MTilawa.needs(); }
  function closeMic() { if (MIC) { MIC.close(); MIC = null; } }
  function saveCfg() { try { localStorage.setItem("ikCfg", JSON.stringify(CFG)); } catch (e) {} }

  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  function fem() { try { return G.MRobot && G.MRobot.who().g === "f"; } catch (e) { return false; } }
  function gn(m, f) { return fem() ? f : m; }

  /* ===== خريطة الآيات من بيانات المصحف المضمّنة (QV4) ===== */
  var D = null;
  function buildMap() {
    var V = G.QV4; if (!V || !V.AY || !V.L || !V.SU) return null;
    var pst = [0], c = 0, as = [], ae = [], sN = [], aN = [], i;
    for (i = 0; i < V.L.length; i++) pst.push(pst[i] + V.L[i].reduce(function (s, x) { return s + (x > 0 ? x : 0); }, 0));
    V.AY.forEach(function (n) { as.push(c); c += n; ae.push(c); });
    V.SU.forEach(function (n, s) { for (var a = 1; a <= n; a++) { sN.push(s + 1); aN.push(a); } });
    var pw = [], p, w; for (p = 0; p < V.L.length; p++) for (w = pst[p]; w < pst[p + 1]; w++) pw[w] = p + 1;
    return { V: V, pst: pst, as: as, ae: ae, s: sN, a: aN, pw: pw };
  }
  /* الآيات الواقعة كاملةً داخل صفحات المحفوظ (أجزاء كاملة أو صفحات متفرقة) */
  function memRange() {
    var S = G.S; if (!S || !D) return null;
    var pages = [], inSet = {}, k, p, ok, p1, p2, list = [], okA = [], a0, b0, i;
    if (G.MPlan && G.MPlan.pages) pages = G.MPlan.pages();
    else { a0 = Math.max(1, S.a | 0); b0 = Math.min(604, S.b | 0); for (i = a0; i <= b0; i++) pages.push(i); }
    if (!pages.length) return null;
    pages.forEach(function (x) { inSet[x] = 1; });
    for (k = 0; k < D.as.length; k++) {
      p1 = D.pw[D.as[k]]; p2 = D.pw[D.ae[k] - 1]; ok = !!p1 && !!p2;
      for (p = p1; ok && p <= p2; p++) if (!inSet[p]) ok = false;
      okA[k] = ok; if (ok) list.push(k);
    }
    return list.length ? { ok: okA, list: list, pages: pages.length } : null;
  }
  /* بداية كل حزب [السورة، الآية] برواية حفص (مصحف المدينة). الجزء حزبان */
  var HIZB = [[1,1],[2,75],[2,142],[2,203],[2,253],[3,15],[3,93],[3,171],[4,24],[4,88],[4,148],[5,27],[5,82],[6,36],[6,111],[7,1],[7,88],[7,171],[8,41],[9,34],
    [9,93],[10,26],[11,6],[11,84],[12,53],[13,19],[15,1],[16,51],[17,1],[17,99],[18,75],[20,1],[21,1],[22,1],[23,1],[24,21],[25,21],[26,111],[27,56],[28,51],
    [29,46],[31,22],[33,31],[34,24],[36,28],[37,145],[39,32],[40,41],[41,47],[43,24],[46,1],[48,18],[51,31],[55,1],[58,1],[62,1],[67,1],[72,1],[78,1],[87,1]];
  function ayIx(s, a) { var i = 0, k = 0; for (; i < s - 1; i++) k += D.V.SU[i]; return k + a - 1; }
  function hizbIx(h) { return h > 60 ? D.as.length : ayIx(HIZB[h - 1][0], HIZB[h - 1][1]); }
  /* آيات نطاق واحد [من، إلى) */
  function span(t, a, b) {
    if (t === "s") return [ayIx(a, 1), ayIx(b, D.V.SU[b - 1]) + 1];
    if (t === "j") return [hizbIx(2 * a - 1), hizbIx(2 * b + 1)];
    if (t === "h") return [hizbIx(a), hizbIx(b + 1)];
    var k, lo = -1, hi = -1;
    for (k = 0; k < D.as.length; k++) if (D.pw[D.as[k]] >= a && D.pw[D.ae[k] - 1] <= b) { if (lo < 0) lo = k; hi = k; }
    return [Math.max(0, lo), hi + 1];
  }
  /* النطاقات المختارة: المضافة ثم المحدّد حاليًا (بلا تكرار) */
  function chosen() {
    var cur = [CFG.sc].concat(CFG.rg[CFG.sc]), id = cur.join();
    return CFG.ex.filter(function (x) { return x.join() !== id; }).concat([cur]);
  }
  /* آيات الاختبار: كل المحفوظ، أو اتحاد النطاقات المختارة */
  function scopeRange() {
    var r = fullScope(), R = rec(), l;
    if (!r || CFG.na || !R.no) return r;
    l = r.list.filter(function (k) { return !lacks(R, D.s[k]); });   /* الآية المتلوّة يجب أن تكون في تلاوة الشيخ */
    return l.length ? { ok: r.ok, list: l, pages: r.pages } : null;
  }
  function naNote() { var R = rec(); return !CFG.na && R.no ? " غير متوفر في تلاوة الشيخ " + R.name + ": " + R.no.map(surahName).join("، ") + "." : ""; }
  function fullScope() {
    if (!D) return null;
    if (CFG.off) {   /* بلا إنترنت: من السور المنزَّلة المختارة فقط */
      if (useMine()) return memRange();
      var ok0 = [], l0 = [];
      dlChosen().forEach(function (s) { for (var a = 1; a <= D.V.SU[s - 1]; a++) { var k0 = ayIx(s, a); ok0[k0] = true; l0.push(k0); } });
      return l0.length ? { ok: ok0, list: l0 } : null;
    }
    if (CFG.sc === "mine") return memRange();
    var okA = [], list = [], k;
    chosen().forEach(function (x) { var r = span(x[0], x[1], x[2]); for (var i = r[0]; i < r[1]; i++) okA[i] = true; });
    for (k = 0; k < D.as.length; k++) if (okA[k]) list.push(k); else okA[k] = false;
    return list.length ? { ok: okA, list: list } : null;
  }
  function surahName(s) { return (G.SN && G.SN[s - 1]) || sName(s); }
  function unitName(t, v) {
    if (t === "s") return surahName(v);
    if (t === "p") return AR(v);
    var h = HIZB[(t === "j" ? 2 * v - 1 : v) - 1];
    return AR(v) + " — " + surahName(h[0]) + " " + AR(h[1]);
  }
  function rangeLabel(x) {
    var t = x[0], a = x[1], b = x[2], one = { s: "سورة", j: "الجزء", h: "الحزب", p: "صفحة" }[t], many = { s: "من سورة", j: "الأجزاء", h: "الأحزاب", p: "الصفحات" }[t];
    var nm = t === "s" ? surahName : AR;
    return a === b ? one + " " + nm(a) : many + " " + nm(a) + (t === "s" ? " إلى " : " – ") + nm(b);
  }
  function pageOf(k) { return D.pw[D.as[k]] || 0; }
  function keyOf(k) { return D.s[k] + ":" + D.a[k]; }
  function sName(s) { return String(D.V.NM[s - 1] || "").replace(/^سُورَةُ\s*/, "") || ("سورة " + AR(s)); }
  var pad3 = function (n) { return ("00" + n).slice(-3); };

  /* اختيار آيات الأسئلة: كل سؤال آية تتبعها آيات من السورة نفسها داخل المحفوظ:
     عددًا محدّدًا (c)، أو (mode = page) كل الآيات التي تبدأ في صفحة الآية حتى آخر الصفحة */
  function pick(n, c, R, mode) {
    var out = [], used = {}, asked = {}, tries = 0, k, len, j, clash, page = mode === "page", lim = page ? 60 : c;
    while (out.length < n && tries < 1200) {
      tries++;
      k = R.list[Math.floor(Math.random() * R.list.length)];
      if (asked[k]) continue;                                                     /* لا يتكرر السؤال نفسه ولو ضاق النطاق */
      len = 0;
      while (len < lim && k + len + 1 < D.as.length && R.ok[k + len + 1] && D.s[k + len + 1] === D.s[k] && (!page || pageOf(k + len + 1) === pageOf(k))) len++;
      if (len < 1 || (tries < 600 && (page ? len < 2 : len < c))) continue;   /* نفضّل السلسلة الكاملة أولًا */
      clash = false; for (j = k; j <= k + len; j++) if (used[j]) clash = true;
      if (clash && tries < 900) continue;                                        /* ثم نسمح بالتداخل إن ضاق المحفوظ */
      for (j = k; j <= k + len; j++) used[j] = 1;
      asked[k] = 1; out.push({ k: k, len: len });
    }
    return out;
  }

  /* ===== نص القرآن ===== */
  var Q = null;
  function loadText(cb) {
    if (Q) return cb(true);
    (G.MQText ? G.MQText.get() : fetch("data/quran-text.json").then(function (r) { if (!r.ok) throw 0; return r.json(); })).then(function (j) {
      Q = {}; Object.keys(j).forEach(function (k) {
        var t = j[k];
        if (/:1$/.test(k) && k !== "1:1" && k !== "9:1") { var w = t.trim().split(/\s+/); if (w.length > 4 && nz(w.slice(0, 4).join(" ")) === BSMN) t = w.slice(4).join(" "); }
        Q[k] = t;
      });
      cb(true);
    }).catch(function () { cb(false); });
  }
  /* الآية: كلمات العرض + الكلمات المتوقعة (مطبَّعة) */
  function prep(key) {
    var raw = String(Q[key] || "").trim().split(/\s+/), disp = [], E = [];
    raw.forEach(function (w) {
      var n = nz(w);
      if (!n) { if (disp.length) disp[disp.length - 1].raw += " " + w; return; }   /* علامات الوقف تلتصق بما قبلها */
      var tk = n.split(" ").filter(Boolean), it = { raw: w, a: E.length };
      tk.forEach(function (t) { E.push(t); }); it.b = E.length; disp.push(it);
    });
    return { disp: disp, E: E };
  }
  /* عدة آيات متتالية كمقطع واحد: بين كل آيتين علامة رقم الآية، ويُحسب لكل آية نهاية (ends) لمعرفة كم آية أكمل القارئ.
     EO: كلمات المقطع بالصيغة التي يفهمها محرّك المسمّع الآلي (n = الكلمة، af = أول كلمة في الآية، mq = حروف مقطّعة) */
  function prepMulti(keys) {
    var P = { disp: [], E: [], EO: [], ends: [] }, i, Pn, off, sa;
    keys.forEach(function (key, ix) {
      Pn = prep(key); off = P.E.length; sa = key.split(":");
      if (ix > 0) P.disp.push({ raw: "﴿" + AR(+keys[ix - 1].split(":")[1]) + "﴾", a: off, b: off, mark: true });
      Pn.disp.forEach(function (w) { P.disp.push({ raw: w.raw, a: w.a + off, b: w.b + off }); });
      Pn.E.forEach(function (t, j) { P.E.push(t); P.EO.push({ n: t, s: +sa[0], a: +sa[1], key: key, af: j === 0, fz: false, mq: j === 0 && +sa[0] === 42 && +sa[1] === 2 }); });
      P.ends.push(P.E.length);
    });
    return P;
  }

  /* ===== المطابقة والتعرّف الصوتي =====
     التسامح مع أخطاء التعرّف: لا خطأ في المقطع القصير، وكلما طال سُمح بخطأ أو أكثر. */
  function allowed(n) { return n < 15 ? 0 : (n < 30 ? 1 : (n < 60 ? 2 : (n < 100 ? 3 : 4))); }
  /* التعرّف الصوتي بنفس إعدادات المسمّع الآلي: نتائج مؤقتة ونهائية، وكل نتيجة تُعالَج من حيث وصلنا (cons) فلا تتأخر الكلمات.
     onRes(tokens, from, isFinal) تعيد {used} */
  function listen(onRes, onErr) {
    var SR = G.SpeechRecognition || G.webkitSpeechRecognition, c = C(); if (!SR || !c) return null;
    var r, active = true, cons = {};
    try { r = new SR(); } catch (e) { return null; }
    r.lang = "ar-SA"; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
    r.onresult = function (e) {
      if (!active) return;
      for (var i = e.resultIndex; i < e.results.length; i++) {
        var res = e.results[i], fin = !!res.isFinal, T0 = c.tokenize((res[0] && res[0].transcript) || ""), from = cons[i] || 0, out = onRes(T0, from, fin);
        cons[i] = fin ? T0.length : from + (out ? out.used : 0);
        if (!active) return;
      }
    };
    r.onerror = function (e) { if (e && (e.error === "not-allowed" || e.error === "service-not-allowed" || e.error === "network" || e.error === "language-not-supported")) { active = false; onErr(e.error); } };
    r.onend = function () { if (active) { cons = {}; setTimeout(function () { if (active) { try { r.start(); } catch (e) {} } }, 150); } };
    try { r.start(); } catch (e) { return null; }
    return { stop: function () { active = false; try { r.onend = null; r.onresult = null; r.onerror = null; r.abort ? r.abort() : r.stop(); } catch (e) {} } };
  }

  /* ===== الصوت: عبارة الطلب (تسجيل أو نطق المتصفح) وتلاوة الشيخ المنشاوي ===== */
  var AU = null, ACX = null, AUERR = "";
  /* مراقب التقدّم: يُعدّ تقدّمًا تقدّم التشغيل أو تنزيل جزء جديد من الملف، فلا نقطع ملف سورة كبيرًا بطيء التحميل. ٨٠ نبضة × ٠٫٢٥ث = ٢٠ ثانية بلا أي تقدّم */
  function mkWatch(lim) {
    var lt = -1, lb = -1, st = 0;
    return function () {
      var t = AU.currentTime || 0, b = 0;
      try { if (AU.buffered && AU.buffered.length) b = AU.buffered.end(AU.buffered.length - 1); } catch (e) {}
      if (t > lt + .01 || b > lb + .05) { lt = t; lb = b; st = 0; } else if (!AU.ended) st++;
      return st >= lim;
    };
  }
  var CUT = null;
  function playSrc(src, maxMs) {
    return new Promise(function (res) {
      var d = false, iv = null, last = -1, still = 0, tk = null;
      var f = function (v) { if (d) return; d = true; clearInterval(iv); clearTimeout(tk); if (CUT === f) CUT = null; if (!v) { try { AU.pause(); } catch (e) {} } res(v); };
      CUT = f;
      AU.onended = function () { f(true); }; AU.onerror = function () { f(false); };
      AU.src = src;
      var p = AU.play(); if (p && p.catch) p.catch(function (e) { AUERR = e && e.name; f(false); });
      /* صوت لا يبدأ أو توقف في منتصفه (ضعف الشبكة): بعد ١٢ ثانية بلا تقدّم نكمل، فتظهر الآية بدل أن يعلق الاختبار */
      var wd0 = mkWatch(80);
      iv = setInterval(function () { if (wd0()) f(false); }, 250);
      tk = setTimeout(function () { f(false); }, maxMs || 120000);
    });
  }
  var TMC = {};
  function loadTimings(R) {
    if (TMC[R.id]) return Promise.resolve(TMC[R.id]);
    return fetch(R.tm).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { if (!j || typeof j !== "object") throw 0; return (TMC[R.id] = j); });
  }
  /* آية مقصوصة من ملف سورة كاملة: نبدأ من توقيتها وننتهي عند بداية التي بعدها */
  function playSura(R, k) {
    var s = D.s[k], a = D.a[k];
    return loadTimings(R).then(function (tm) {
      var tt = tm[s], st = tt && tt[a - 1], en = tt && tt[a];
      if (tm._e && tm._e[s + ":" + a] > st) en = tm._e[s + ":" + a];   /* نهاية صريحة حين تأتي بعد الآية محاولة إعادة مرفوضة */
      if (!(st >= 0) || !(en > st)) return false;
      return new Promise(function (res) {
        var d = false, tk = null, iv = null, f = function (v) { if (d) return; d = true; clearTimeout(tk); clearInterval(iv); if (CUT === f) CUT = null; AU.ontimeupdate = null; AU.onplaying = null; AU.onloadedmetadata = null; AU.onended = null; AU.onerror = null; try { AU.pause(); } catch (e) {} res(v); };
        var src = R.url(s), go = function () {
          try { AU.currentTime = st; } catch (e) {}
          iv = setInterval(function () { if (!AU.paused && !AU.seeking && AU.currentTime >= en - .02) f(true); }, 40);   /* بحسب موضع الصوت، فلا يقطعه بطء التحميل */
          var p = AU.play(); if (p && p.catch) p.catch(function (e) { AUERR = e && e.name; f(false); });
        };
        CUT = f;
        AU.onended = function () { f(true); }; AU.onerror = function () { f(false); };
        if (AU.getAttribute("src") === src && AU.readyState >= 1) go();
        else { AU.onloadedmetadata = function () { AU.onloadedmetadata = null; go(); }; AU.src = src; }
        tk = setTimeout(function () { f(false); }, (en - st) * 1000 + 30000);
        var wk = mkWatch(80), wd = setInterval(function () {   /* توقف الصوت أو تعذّر تحميله: لا ننتظر أكثر من ٢٠ ثانية بلا أي تقدّم */
          if (d) return clearInterval(wd);
          if (wk()) f(false);
        }, 250);
      });
    }).catch(function () { return false; });
  }
  function playOnce(k) {
    var R = rec();
    if (AU) { AU.ontimeupdate = null; AU.onplaying = null; AU.onloadedmetadata = null; }
    return R.kind === "sura" ? playSura(R, k) : playSrc(R.base + pad3(D.s[k]) + pad3(D.a[k]) + ".mp3");
  }
  /* تشغيل متين: ثلاث محاولات تلقائية بتحميل جديد في كل مرة. وإن حجب المتصفح التشغيل التلقائي ظهر زر «اضغط لتشغيل التلاوة» (النقرة تسمح بالصوت دائمًا) */
  async function play(k) {
    var sid0 = SID, n, ok, st0 = ($("ikSt") || {}).textContent;
    for (n = 0; n < 3; n++) {
      AUERR = ""; ok = await playOnce(k);
      if (sid0 !== SID) return false;
      if (ok) { if (n && st0) setSt(st0); return true; }
      if (AUERR === "NotAllowedError") break;
      setSt("⏳ جارٍ إعادة تحميل التلاوة…");
      await wait(500 * (n + 1)); if (sid0 !== SID) return false;
      try { if (AU) { AU.pause(); AU.removeAttribute("src"); AU.load(); } } catch (e) {}
    }
    if (sid0 !== SID) return false;
    var r = await tapPlay(k, sid0);
    if (r && st0) setSt(st0);
    return r;
  }
  function tapPlay(k, sid0) {
    return new Promise(function (res) {
      var st = $("ikSt"), b = document.createElement("button"), fin = false, tm, ck;
      if (!st) return res(false);
      var done = function (v) { if (fin) return; fin = true; clearTimeout(tm); clearInterval(ck); if (b.parentNode) b.parentNode.removeChild(b); res(v); };
      b.type = "button"; b.id = "ikRp"; b.className = "p"; b.style.cssText = "margin:2px 0 10px;width:100%"; b.textContent = "🔊 اضغط لتشغيل التلاوة";
      b.addEventListener("click", function () {
        b.disabled = true; b.textContent = "…"; AUERR = "";
        playOnce(k).then(function (ok) { if (ok) done(true); else { b.disabled = false; b.textContent = "🔊 أعد المحاولة"; } });
      });
      st.parentNode.insertBefore(b, st.nextSibling);
      setSt("🔇 لم يبدأ الصوت تلقائيًا، اضغط الزر ليُشغَّل.");
      ck = setInterval(function () { if (sid0 !== SID) done(false); }, 300);
      tm = setTimeout(function () { done(false); }, 45000);
    });
  }
  function silence() { if (CUT) CUT(false); try { if (AU) { AU.onended = null; AU.onerror = null; AU.ontimeupdate = null; AU.onplaying = null; AU.onloadedmetadata = null; AU.pause(); } } catch (e) {} }
  /* صافرة الخطأ: نفسها صافرة المسمّع الآلي */
  function ac() {
    try { var a = (G.MusammiAC && G.MusammiAC()) || ACX || (ACX = new (G.AudioContext || G.webkitAudioContext)()); ACX = a; if (a.state === "suspended") a.resume(); return a; } catch (e) { return null; }
  }
  var BEEPT = 0;
  function beep() {
    var n = Date.now(); if (n - BEEPT < 600) return; BEEPT = n;
    try {
      var a = ac(); if (!a) return;
      var t = a.currentTime, o = a.createOscillator(), g = a.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(230, t); o.frequency.linearRampToValueAtTime(140, t + .3);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.28, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + .34);
      o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + .36);
    } catch (e) {}
  }

  /* ===== الجلسة ===== */
  var SID = 0, T = null, CUR = null;
  var dead = function (sid) { return sid !== SID || !T; };

  var CSS = "#t-test .ik-top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}" +
    "#t-test .ik-st{font-weight:700;margin:12px 0 4px;min-height:1.8em}" +
    "#t-test .ik-ay{font-family:'Amiri Quran','Amiri','Noto Naskh Arabic',serif;font-size:clamp(28px,7.5vw,40px);line-height:2.4;text-align:center;min-height:3em;padding:6px 4px}" +
    "#t-test .ikw{display:inline-block;min-width:1.4em;min-height:1.5em;margin:.1em .3em;padding:0 .45em;line-height:1.75;border-radius:.4em;transition:background .1s,color .1s,box-shadow .1s}" +
    "#t-test .ikw:not(.on){color:transparent;background:var(--acc2,#e3edff);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--acc) 38%,transparent);text-shadow:none;user-select:none}" +
    "#t-test .ikw:not(.on).nx{animation:ikNx 1.4s ease-in-out infinite}" +
    "@keyframes ikNx{0%,100%{box-shadow:0 0 0 0 rgba(212,160,23,0)}50%{box-shadow:0 0 0 2px rgba(212,160,23,.7)}}" +
    "#t-test .ikw.on{animation:ikIn .15s ease-out both}" +
    "@keyframes ikIn{0%{opacity:0;transform:translateY(7px) scale(.82);filter:blur(3px) drop-shadow(0 0 0 rgba(212,160,23,0))}55%{opacity:1;filter:blur(0) drop-shadow(0 0 7px rgba(212,160,23,.75))}100%{opacity:1;transform:none;filter:none}}" +
    "#t-test .ik-ay.ok .ikw.on{color:var(--ok)}" +
    "#t-test .ikw.mk{padding:0 2px;font-size:.8em;opacity:.8}" +
    "#t-test .ikw.on.x{color:#d93025;background:rgba(217,48,37,.14);box-shadow:0 0 0 1.5px rgba(217,48,37,.6)}" +
    "@media(prefers-reduced-motion:reduce){#t-test .ikw.on,#t-test .ikw:not(.on).nx{animation:none}#t-test .ikq .ikg.on i,#t-test .ikq .ikg:not(.on).nx{animation:none}}" +
    "#t-test .ik-ay.tv{font-size:inherit;line-height:normal;text-align:initial;min-height:0;padding:0}" +
    "#t-test .ik-ay.tv .mushaf-frame{padding:14px 12px 16px}" +
    "#t-test .ik-ay.tv .ikt{font-family:'Amiri Quran','Amiri','Noto Naskh Arabic',serif;font-size:clamp(26px,6.6vw,38px);line-height:2.3;text-align:justify;text-align-last:center;direction:rtl;color:var(--ink)}" +
    "#t-test .ik-ay.tv.ok .mushaf-frame{border-color:var(--ok)}#t-test .ik-ay.tv.bad .mushaf-frame{border-color:#d93025}" +
    "#t-test .ik-ld{padding:26px 8px;text-align:center;font-size:15px;color:var(--mut,#667);animation:ikLd 1.2s ease-in-out infinite}@keyframes ikLd{50%{opacity:.45}}" +
    /* ===== غلاف الهدية على بطاقة اللحيدان ===== */
    "#t-test .ik-rc{position:relative;touch-action:manipulation;-webkit-tap-highlight-color:transparent}" +
    "#t-test .ik-gw{position:absolute;inset:-2px;border-radius:inherit;z-index:3;pointer-events:none}" +
    "#t-test .ik-gp{position:absolute;inset:0;border-radius:inherit;overflow:hidden;box-shadow:inset 0 0 16px rgba(0,0,0,.45)}" +
    "#t-test .ik-gh{position:absolute;top:0;bottom:0;width:50.5%;background:radial-gradient(circle at 50% 0,rgba(255,255,255,.2),transparent 60%),radial-gradient(rgba(245,184,61,.6) 1.3px,transparent 1.7px) 0 0/14px 14px,radial-gradient(rgba(245,184,61,.35) 1px,transparent 1.4px) 7px 7px/14px 14px,linear-gradient(160deg,#ab1a32,#6a0e1f 72%)}" +
    "#t-test .ik-gh.l{left:0;transform-origin:0 100%}#t-test .ik-gh.r{right:0;transform-origin:100% 100%;background-position:100% 0,100% 0,calc(100% - 7px) 7px,0 0}" +
    "#t-test .ik-gh::before{content:'';position:absolute;left:0;right:0;top:46%;height:22px;background:linear-gradient(180deg,#a8741a,#ffe9a8 48%,#c58f26);box-shadow:0 2px 5px rgba(0,0,0,.35)}" +
    "#t-test .ik-gh::after{content:'';position:absolute;top:0;bottom:0;width:12px;box-shadow:0 0 6px rgba(0,0,0,.35)}" +
    "#t-test .ik-gh.l::after{right:0;background:linear-gradient(90deg,#b8821e,#ffe9a8)}#t-test .ik-gh.r::after{left:0;background:linear-gradient(90deg,#ffe9a8,#b8821e)}" +
    "#t-test .ik-gp::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 38%,rgba(255,255,255,.38) 50%,transparent 62%);transform:translateX(-120%);animation:ikGSw 3.4s ease-in-out infinite}" +
    "@keyframes ikGSw{0%,45%{transform:translateX(-120%)}100%{transform:translateX(120%)}}" +
    "#t-test .ik-gb{position:absolute;left:50%;top:calc(46% + 11px);width:min(76px,60%);transform:translate(-50%,-57%);z-index:4;filter:drop-shadow(0 3px 3px rgba(0,0,0,.45));animation:ikGBp 2.2s ease-in-out infinite}" +
    "@keyframes ikGBp{50%{transform:translate(-50%,-57%) scale(1.06) rotate(-1.5deg)}}" +
    "#t-test .ik-gb svg{display:block;width:100%;height:auto}" +
    "#t-test .ik-gt{position:absolute;left:50%;bottom:9px;transform:translateX(-50%);white-space:nowrap;font-size:12px;font-weight:800;color:#3b0a12;background:linear-gradient(#ffe9a8,#f5b83d);padding:3px 11px;border-radius:99px;box-shadow:0 2px 7px rgba(0,0,0,.4);z-index:4}" +
    "#t-test .ik-gt i{display:inline-block;font-style:normal;animation:ikGTap 1.3s ease-in-out infinite}@keyframes ikGTap{0%,60%,100%{transform:scale(1)}30%{transform:scale(.8) translateY(2px)}}" +
    "#t-test .ik-gst{position:absolute;color:#ffe9a8;font-size:13px;z-index:4;text-shadow:0 0 6px #f5b83d;animation:ikGTw 1.8s ease-in-out infinite}" +
    "#t-test .ik-gst:nth-of-type(1){left:12%;top:16%}#t-test .ik-gst:nth-of-type(2){right:11%;top:30%;animation-delay:.5s;font-size:10px}#t-test .ik-gst:nth-of-type(3){left:16%;bottom:24%;animation-delay:1s;font-size:11px}#t-test .ik-gst:nth-of-type(4){right:15%;bottom:30%;animation-delay:.25s}" +
    "@keyframes ikGTw{0%,100%{opacity:.15;transform:scale(.6) rotate(0)}50%{opacity:1;transform:scale(1.15) rotate(35deg)}}" +
    "#t-test .ik-gifted{animation:ikGBob 3s ease-in-out infinite}@keyframes ikGBob{50%{transform:translateY(-3px) rotate(.7deg)}}" +
    "#t-test .ik-gifted.ik-nudge{animation:ikGSk .55s ease-in-out}@keyframes ikGSk{0%,100%{transform:none}20%{transform:rotate(-3.5deg) scale(1.02)}40%{transform:rotate(3deg) scale(1.02)}60%{transform:rotate(-2deg)}80%{transform:rotate(1.2deg)}}" +
    "#t-test .ik-gf{position:absolute;inset:0;background:radial-gradient(circle,rgba(255,240,180,.98),rgba(245,184,61,.55) 40%,transparent 70%);opacity:0}" +
    "#t-test .ik-gc{position:absolute;left:50%;top:50%;width:0;height:0;z-index:6}" +
    "#t-test .ik-gc span{position:absolute;left:-4px;top:-6px;width:8px;height:12px;border-radius:2px;opacity:0}" +
    "#t-test .ik-gifted.ik-opening{animation:ikGPop .95s .35s ease-out both}@keyframes ikGPop{0%{transform:none}38%{transform:scale(1.07);box-shadow:0 0 0 3px rgba(245,184,61,.8),0 0 34px rgba(245,184,61,.75)}100%{transform:none}}" +
    "#t-test .ik-opening .ik-gt,#t-test .ik-opening .ik-gst{animation:ikGOut .2s forwards}@keyframes ikGOut{to{opacity:0;transform:translateX(-50%) scale(.7)}}" +
    "#t-test .ik-opening .ik-gp::after{display:none}" +
    "#t-test .ik-opening .ik-gb{animation:ikGBow 1.1s cubic-bezier(.5,-.25,.6,1) forwards}@keyframes ikGBow{0%{transform:translate(-50%,-57%) scale(1)}22%{transform:translate(-50%,-57%) scale(1.3) rotate(-7deg)}100%{transform:translate(-50%,calc(-57% - 160px)) scale(.5) rotate(26deg);opacity:0}}" +
    "#t-test .ik-opening .ik-gh.l{animation:ikGL .85s .4s cubic-bezier(.65,0,.25,1) forwards}#t-test .ik-opening .ik-gh.r{animation:ikGR .85s .4s cubic-bezier(.65,0,.25,1) forwards}" +
    "@keyframes ikGL{to{transform:translateX(-106%) rotate(-6deg);opacity:.2}}@keyframes ikGR{to{transform:translateX(106%) rotate(6deg);opacity:.2}}" +
    "#t-test .ik-opening .ik-gf{animation:ikGFl .9s .3s ease-out both}@keyframes ikGFl{0%{transform:scale(.2);opacity:0}35%{opacity:1}100%{transform:scale(1.7);opacity:0}}" +
    "#t-test .ik-opening .ik-gc span{animation:ikGCf 1.5s var(--d) cubic-bezier(.15,.7,.3,1) forwards}@keyframes ikGCf{0%{transform:translate(0,0) rotate(0) scale(.4);opacity:1}65%{opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(var(--r)) scale(1);opacity:0}}" +
    "#t-test .ik-gifted.ik-opening .ik-ph,#t-test .ik-gifted.ik-opening .ik-rn{animation:ikGRv .75s .6s cubic-bezier(.2,.8,.2,1) both}@keyframes ikGRv{0%{opacity:0;transform:scale(.9);filter:blur(6px) brightness(1.7)}100%{opacity:1;transform:none;filter:none}}" +
    /* ===== غلاف هدية هيثم الدخين: زخرفة معيّنات زمردية وختم ذهبي، يتصدّع ثم تنفتح البطاقة كالعدسة ===== */
    "#t-test .ik-g2p{position:absolute;inset:0;border-radius:inherit;overflow:hidden;background-color:#06382f;box-shadow:inset 0 0 18px rgba(0,0,0,.5)}" +
    "#t-test .ik-g2w{position:absolute;inset:0;background:radial-gradient(circle at 50% 44%,rgba(255,232,160,.34),transparent 58%),repeating-linear-gradient(45deg,transparent 0 10px,rgba(232,190,90,.34) 10px 11px),repeating-linear-gradient(-45deg,transparent 0 10px,rgba(232,190,90,.34) 10px 11px),linear-gradient(160deg,#118069,#06382f 72%)}" +
    "#t-test .ik-g2w:nth-child(1){clip-path:polygon(50% 50%,100% 50%,100% 100%);--tx:70%;--ty:40%;--rt:9deg}#t-test .ik-g2w:nth-child(2){clip-path:polygon(50% 50%,100% 100%,50% 100%);--tx:40%;--ty:70%;--rt:-9deg}" +
    "#t-test .ik-g2w:nth-child(3){clip-path:polygon(50% 50%,50% 100%,0 100%);--tx:-40%;--ty:70%;--rt:9deg}#t-test .ik-g2w:nth-child(4){clip-path:polygon(50% 50%,0 100%,0 50%);--tx:-70%;--ty:40%;--rt:-9deg}" +
    "#t-test .ik-g2w:nth-child(5){clip-path:polygon(50% 50%,0 50%,0 0);--tx:-70%;--ty:-40%;--rt:9deg}#t-test .ik-g2w:nth-child(6){clip-path:polygon(50% 50%,0 0,50% 0);--tx:-40%;--ty:-70%;--rt:-9deg}" +
    "#t-test .ik-g2w:nth-child(7){clip-path:polygon(50% 50%,50% 0,100% 0);--tx:40%;--ty:-70%;--rt:9deg}#t-test .ik-g2w:nth-child(8){clip-path:polygon(50% 50%,100% 0,100% 50%);--tx:70%;--ty:-40%;--rt:-9deg}" +
    "#t-test .ik-g2x{position:absolute;inset:0;background:linear-gradient(to top right,transparent calc(50% - .7px),rgba(255,226,150,.7) 50%,transparent calc(50% + .7px)),linear-gradient(to bottom right,transparent calc(50% - .7px),rgba(255,226,150,.7) 50%,transparent calc(50% + .7px)),linear-gradient(90deg,transparent calc(50% - .7px),rgba(255,226,150,.6) 50%,transparent calc(50% + .7px)),linear-gradient(transparent calc(50% - .7px),rgba(255,226,150,.6) 50%,transparent calc(50% + .7px))}" +
    "#t-test .ik-g2p::after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.3) 50%,transparent 60%);transform:translateX(-120%);animation:ikGSw 3.8s ease-in-out infinite}" +
    "#t-test .ik-g2h{position:absolute;left:50%;top:44%;width:min(104px,82%);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;z-index:4;background:conic-gradient(from 0deg,transparent 0,rgba(255,226,150,.95) 12%,transparent 30%,transparent 50%,rgba(255,226,150,.8) 62%,transparent 80%);-webkit-mask:radial-gradient(circle,transparent 61%,#000 63%,#000 71%,transparent 73%);mask:radial-gradient(circle,transparent 61%,#000 63%,#000 71%,transparent 73%);animation:ikG2Sp 5s linear infinite}" +
    "@keyframes ikG2Sp{to{transform:translate(-50%,-50%) rotate(360deg)}}" +
    "#t-test .ik-g2s{position:absolute;left:50%;top:44%;width:min(64px,50%);transform:translate(-50%,-50%);z-index:5;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5));animation:ikG2Fl 2.6s ease-in-out infinite}" +
    "@keyframes ikG2Fl{50%{transform:translate(-50%,-54%) scale(1.06) rotate(3deg)}}" +
    "#t-test .ik-g2s svg{display:block;width:100%;height:auto}" +
    "#t-test .ik-g2k{stroke-dasharray:130;stroke-dashoffset:130}" +
    "#t-test .ik-g2o{position:absolute;width:12px;height:12px;background:#ffe9a8;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);z-index:4;filter:drop-shadow(0 0 4px #f5b83d);animation:ikGTw 2s ease-in-out infinite}" +
    "#t-test .ik-g2o:nth-of-type(1){left:13%;top:15%}#t-test .ik-g2o:nth-of-type(2){right:12%;top:28%;animation-delay:.6s;width:9px;height:9px}#t-test .ik-g2o:nth-of-type(3){left:17%;bottom:26%;animation-delay:1.1s;width:10px;height:10px}#t-test .ik-g2o:nth-of-type(4){right:16%;bottom:30%;animation-delay:.3s}" +
    "#t-test .ik-g2 .ik-gt{color:#05302a;background:linear-gradient(#fff1bd,#f5b83d);border:1px solid rgba(122,82,15,.5)}" +
    "#t-test .ik-g2.ik-gifted{animation:ikG2Bob 3.2s ease-in-out infinite}@keyframes ikG2Bob{50%{transform:translateY(-3px) scale(1.012)}}" +
    "#t-test .ik-g2.ik-gifted.ik-nudge{animation:ikG2Nd .6s ease-in-out}@keyframes ikG2Nd{0%,100%{transform:none}30%{transform:scale(.96)}60%{transform:scale(1.04)}}" +
    "#t-test .ik-g2.ik-gifted.ik-opening{animation:ikG2Pop 1.3s .3s ease-out both}@keyframes ikG2Pop{0%{transform:none}40%{transform:scale(1.06);box-shadow:0 0 0 3px rgba(93,220,185,.75),0 0 36px rgba(245,184,61,.7)}100%{transform:none}}" +
    "#t-test .ik-opening .ik-g2x,#t-test .ik-opening .ik-g2h,#t-test .ik-opening .ik-g2o{animation:ikG2Out .22s forwards}@keyframes ikG2Out{to{opacity:0;transform:scale(.6)}}" +
    "#t-test .ik-opening .ik-g2h{animation:ikG2OutH .22s forwards}@keyframes ikG2OutH{to{opacity:0;transform:translate(-50%,-50%) scale(.6)}}" +
    "#t-test .ik-opening .ik-g2p::after{display:none}" +
    "#t-test .ik-opening .ik-g2p{animation:ikG2Bg .05s .3s forwards}@keyframes ikG2Bg{to{background-color:transparent;box-shadow:none}}" +
    "#t-test .ik-opening .ik-g2s{animation:ikG2Seal .62s cubic-bezier(.5,-.3,.6,1) forwards}@keyframes ikG2Seal{0%{transform:translate(-50%,-50%) scale(1)}35%{transform:translate(-50%,-50%) scale(1.14) rotate(-6deg)}100%{transform:translate(-50%,-50%) scale(1.9) rotate(40deg);opacity:0}}" +
    "#t-test .ik-opening .ik-g2k{animation:ikG2Kr .3s ease-out forwards}@keyframes ikG2Kr{to{stroke-dashoffset:0}}" +
    "#t-test .ik-opening .ik-g2w{animation:ikG2W .95s .34s cubic-bezier(.6,0,.2,1) forwards}#t-test .ik-opening .ik-g2w:nth-child(even){animation-delay:.4s}" +
    "@keyframes ikG2W{to{transform:translate(var(--tx),var(--ty)) rotate(var(--rt)) scale(.85);opacity:0}}" +
    "#t-test .ik-g2r{position:absolute;left:50%;top:44%;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:3px solid rgba(255,226,150,.95);opacity:0;z-index:6}" +
    "#t-test .ik-opening .ik-g2r{animation:ikG2Rg .85s .28s ease-out forwards}@keyframes ikG2Rg{0%{transform:scale(.3);opacity:1}100%{transform:scale(7);opacity:0;border-width:1px}}" +
    "#t-test .ik-g2y{position:absolute;left:50%;top:44%;width:190%;aspect-ratio:1;margin:0;transform:translate(-50%,-50%) scale(.2);border-radius:50%;opacity:0;z-index:2;background:repeating-conic-gradient(rgba(255,232,160,.75) 0 6deg,transparent 6deg 18deg);-webkit-mask:radial-gradient(circle,#000 0,transparent 62%);mask:radial-gradient(circle,#000 0,transparent 62%)}" +
    "#t-test .ik-opening .ik-g2y{animation:ikG2Ry 1.3s .25s ease-out forwards}@keyframes ikG2Ry{0%{opacity:0;transform:translate(-50%,-50%) scale(.2) rotate(0)}30%{opacity:.95}100%{opacity:0;transform:translate(-50%,-50%) scale(1) rotate(50deg)}}" +
    "#t-test .ik-g2.ik-opening .ik-gc span{width:11px;height:11px;border-radius:0;top:-5px;left:-5px;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)}" +
    "#t-test .ik-g2.ik-gifted.ik-opening .ik-ph,#t-test .ik-g2.ik-gifted.ik-opening .ik-rn{animation:ikG2Rv .95s .72s cubic-bezier(.2,.8,.2,1) both}@keyframes ikG2Rv{0%{opacity:0;clip-path:circle(0 at 50% 44%);filter:brightness(2.2) blur(4px)}100%{opacity:1;clip-path:circle(150% at 50% 44%);filter:none}}" +
    /* ===== غلاف هدية الحصري: صندوق مخملي بغطاء يُفتح على مفصّل، وقفل ذهبي نجمي، وأشعة تخرج ثم تصعد البطاقة ===== */
    "#t-test .ik-g3w{perspective:640px}" +
    "#t-test .ik-g3b{position:absolute;left:0;right:0;top:27%;bottom:0;z-index:1;overflow:hidden;border-radius:3px 3px 16px 16px;background:linear-gradient(90deg,transparent 40.5%,#c58f26 40.5%,#ffe9a8 44%,#f5b83d 50%,#ffe9a8 56%,#c58f26 59.5%,transparent 59.5%),radial-gradient(circle at 50% 0,rgba(255,255,255,.18),transparent 55%),repeating-linear-gradient(45deg,transparent 0 11px,rgba(245,184,61,.24) 11px 12px),repeating-linear-gradient(-45deg,transparent 0 11px,rgba(245,184,61,.24) 11px 12px),linear-gradient(165deg,#7a3db3,#451a74 55%,#2b0f4d);box-shadow:inset 0 0 18px rgba(0,0,0,.5)}" +
    "#t-test .ik-g3b::after{content:'';position:absolute;inset:0;background:linear-gradient(112deg,transparent 40%,rgba(255,255,255,.3) 50%,transparent 60%);transform:translateX(-120%);animation:ikGSw 3.6s ease-in-out infinite}" +
    "#t-test .ik-g3l{position:absolute;left:0;right:0;top:0;height:31%;z-index:3;transform-origin:50% 0;overflow:hidden;border-radius:68px 68px 3px 3px;background:linear-gradient(90deg,transparent 40.5%,#c58f26 40.5%,#ffe9a8 44%,#f5b83d 50%,#ffe9a8 56%,#c58f26 59.5%,transparent 59.5%),radial-gradient(circle at 50% 0,rgba(255,255,255,.22),transparent 60%),repeating-linear-gradient(45deg,transparent 0 11px,rgba(245,184,61,.26) 11px 12px),repeating-linear-gradient(-45deg,transparent 0 11px,rgba(245,184,61,.26) 11px 12px),linear-gradient(160deg,#9055cc,#5a2688 70%);box-shadow:0 6px 9px -2px rgba(0,0,0,.6)}" +
    "#t-test .ik-g3l::after{content:'';position:absolute;left:0;right:0;bottom:0;height:9px;background:linear-gradient(180deg,#ffe9a8,#c58f26 55%,#8a5d12)}" +
    "#t-test .ik-g3k{position:absolute;left:50%;top:31%;width:min(72px,54%);transform:translate(-50%,-50%);z-index:5;filter:drop-shadow(0 3px 4px rgba(0,0,0,.55));animation:ikG3Fl 2.6s ease-in-out infinite}" +
    "@keyframes ikG3Fl{50%{transform:translate(-50%,-52%) scale(1.07) rotate(-3deg)}}" +
    "#t-test .ik-g3k svg{display:block;width:100%;height:auto}" +
    "#t-test .ik-g3y{position:absolute;left:50%;top:30%;width:210%;aspect-ratio:1;transform:translate(-50%,-50%) scale(.2);border-radius:50%;opacity:0;z-index:0;background:repeating-conic-gradient(rgba(255,232,160,.8) 0 5deg,transparent 5deg 15deg);-webkit-mask:radial-gradient(circle,#000 0,transparent 60%);mask:radial-gradient(circle,#000 0,transparent 60%)}" +
    "#t-test .ik-g3f{position:absolute;inset:0;border-radius:inherit;z-index:4;opacity:0;background:radial-gradient(circle at 50% 30%,rgba(255,244,200,.98),rgba(245,184,61,.5) 42%,transparent 72%)}" +
    "#t-test .ik-g3 .ik-gt{color:#2a0b45;background:linear-gradient(#fff1bd,#f5b83d);border:1px solid rgba(122,82,15,.5)}" +
    "#t-test .ik-g3.ik-gifted{animation:ikG3Bob 3.1s ease-in-out infinite}@keyframes ikG3Bob{50%{transform:translateY(-3px) rotate(-.6deg)}}" +
    "#t-test .ik-g3.ik-gifted.ik-nudge{animation:ikG3Nd .6s ease-in-out}@keyframes ikG3Nd{0%,100%{transform:none}25%{transform:translateY(-6px) rotate(-2deg)}50%{transform:translateY(0) rotate(2deg)}75%{transform:translateY(-2px) rotate(-1deg)}}" +
    "#t-test .ik-g3.ik-gifted.ik-opening{animation:ikG3Pop 1.5s .3s ease-out both}@keyframes ikG3Pop{0%{transform:none}40%{transform:scale(1.06);box-shadow:0 0 0 3px rgba(190,140,255,.7),0 0 38px rgba(245,184,61,.7)}100%{transform:none}}" +
    "#t-test .ik-opening .ik-g3k{animation:ikG3K .55s cubic-bezier(.5,-.3,.6,1) forwards}@keyframes ikG3K{0%{transform:translate(-50%,-50%) scale(1)}35%{transform:translate(-50%,-50%) scale(1.25) rotate(-12deg)}100%{transform:translate(-50%,-50%) scale(.2) rotate(120deg);opacity:0}}" +
    "#t-test .ik-opening .ik-g3l{animation:ikG3L 1.05s .18s cubic-bezier(.55,-.2,.3,1) forwards}@keyframes ikG3L{0%{transform:rotateX(0);opacity:1}55%{transform:rotateX(-112deg);opacity:1}100%{transform:rotateX(-128deg) translateY(-10%);opacity:0}}" +
    "#t-test .ik-opening .ik-g3b{animation:ikG3B .85s .5s cubic-bezier(.6,0,.9,.5) forwards}@keyframes ikG3B{0%{transform:none;opacity:1}100%{transform:translateY(112%);opacity:0}}" +
    "#t-test .ik-opening .ik-g3b::after{display:none}" +
    "#t-test .ik-opening .ik-g3f{animation:ikG3Fh .95s .25s ease-out both}@keyframes ikG3Fh{0%{opacity:0}35%{opacity:1}100%{opacity:0}}" +
    "#t-test .ik-opening .ik-g3y{animation:ikG3Ry 1.5s .2s ease-out forwards}@keyframes ikG3Ry{0%{opacity:0;transform:translate(-50%,-50%) scale(.2) rotate(0)}28%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(1) rotate(45deg)}}" +
    "#t-test .ik-g3.ik-gifted.ik-opening .ik-ph,#t-test .ik-g3.ik-gifted.ik-opening .ik-rn{animation:ikG3Rv 1s .62s cubic-bezier(.2,.8,.2,1) both}@keyframes ikG3Rv{0%{opacity:0;transform:translateY(26%) scale(.8);filter:brightness(2) blur(5px)}100%{opacity:1;transform:none;filter:none}}" +
    "#t-test .ik-g3.ik-opening .ik-gc span{width:10px;height:10px;top:-5px;left:-5px;border-radius:0;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)}" +
    "@media(prefers-reduced-motion:reduce){#t-test .ik-g3.ik-gifted,#t-test .ik-g3k,#t-test .ik-g3b::after{animation:none!important}}" +
    "@media(prefers-reduced-motion:reduce){#t-test .ik-gifted,#t-test .ik-gb,#t-test .ik-gp::after,#t-test .ik-gst,#t-test .ik-gt i,#t-test .ik-g2p::after,#t-test .ik-g2h,#t-test .ik-g2s,#t-test .ik-g2o{animation:none!important}#t-test .ik-opening .ik-gw{opacity:0;transition:opacity .3s}#t-test .ik-opening .ik-ph,#t-test .ik-opening .ik-rn{animation:none!important;clip-path:none!important}}" +
    "#t-test .ik-ay.mq{font-size:inherit;line-height:normal;text-align:initial;max-height:none;overflow:visible;min-height:0;padding:0}" +
    "#t-test .ik-ay.mq.ok .mushaf-frame{border-color:var(--ok)}#t-test .ik-ay.mq.bad .mushaf-frame{border-color:#d93025}" +
    "#t-test .ik-ay.mq{padding-inline:0}#t-test .ik-ay.mq .mushaf-sheet{border:0;border-radius:14px;padding:0}#t-test .ik-ay.mq .mushaf-frame{border:1.5px solid var(--pgline);border-radius:12px;box-shadow:none;padding:6px 3px 8px}" +
    "#t-test .ikq .mq-l{display:flex;justify-content:space-between;align-items:center;column-gap:.22em;white-space:nowrap;direction:rtl;height:1.95em;line-height:1;font-family:var(--qf),'Amiri Quran',serif}" +
    "#t-test .ikq .mq-l.c{justify-content:center;column-gap:.3em}#t-test .ikq .aya-t{display:contents}" +
    "#t-test .ikq .mq-ban{display:flex;align-items:center;justify-content:center;height:2.2em;margin:.15em 0;border:2px solid var(--pgline);border-radius:.3em;font-size:.62em;line-height:1}" +
    "#t-test .ikq .mq-ban b{font-weight:400;font-family:SurahNames;font-size:3em;line-height:.62;white-space:nowrap}" +
    "#t-test .ikq .mq-bsm{display:flex;align-items:center;justify-content:center;height:2.1em;font-family:'Amiri Quran','Amiri',serif;font-size:.62em;line-height:1}" +
    "#t-test .ikq .ikg{display:block;flex:none;border-radius:.22em;transition:background .1s,box-shadow .1s}" +
    "#t-test .ikq .ikg.off{visibility:hidden}" +
    "#t-test .ikq .ikg i{display:block;font-style:normal}" +
    "#t-test .ikq .ikg:not(.on):not(.off){background:var(--acc2,#e3edff);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--acc) 38%,transparent)}#t-test .ikq .ikg:not(.on) i{opacity:0}" +
    "#t-test .ikq .ikg:not(.on).nx{animation:ikNx 1.4s ease-in-out infinite}" +
    "#t-test .ikq .ikg.on i{animation:ikIn .15s ease-out both}" +
    "#t-test .ikq .ikg.on.x{background:rgba(217,48,37,.16);box-shadow:0 0 0 1.5px rgba(217,48,37,.65)}" +
    "#t-test .ik-tm{margin-top:10px;height:8px}" +
    "#t-test .ik-row{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}" +
    "#t-test .ik-row:last-child{border-bottom:0}" +
    "#t-test .ik-no{flex:none;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff;background:var(--ok)}" +
    "#t-test .ik-row.bad .ik-no{background:#d93025}" +
    "#t-test .ik-ft{display:flex;flex-wrap:wrap;column-gap:10px}#t-test .ik-ft>div{flex:1 1 190px;min-width:0}#t-test .ik-ft select,#t-test .ik-ft input{width:100%}" +
    "#t-test #ikScope{flex-wrap:nowrap}#t-test #ikScope button{flex:1 1 auto;min-width:0;padding:6px 2px;white-space:nowrap;font-size:14px}" +
    "#t-test .ik-ex{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#t-test .ik-ex button{font-size:14px}" +
    "#t-test .ik-big{font-size:44px;font-weight:800;text-align:center;line-height:1.3;margin:6px 0}" +
    "#t-test .ik-mcs{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}" +
    "#t-test .ik-mc{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;margin:0;padding:8px 4px;border:1.5px solid rgba(185,138,46,.6);border-radius:16px;background:radial-gradient(circle at 50% 0,#12306b,#041029 80%);color:#f5b83d;font:inherit;cursor:pointer}" +
    "#t-test .ik-mc[aria-pressed=true]{border-color:#f5b83d;box-shadow:0 0 0 2px rgba(245,184,61,.6)}" +
    "#t-test .ik-mp{position:relative;display:flex;align-items:center;justify-content:center;width:54px;height:54px;border-radius:50%;overflow:hidden;border:1px solid rgba(245,184,61,.6);background:#1a3d82}" +
    "#t-test .ik-mp b{font-size:22px}#t-test .ik-mp img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 10%}" +
    "#t-test .ik-mn{font-size:12px;font-weight:700;line-height:1.4;text-align:center}#t-test .ik-mc small{font-size:11px;color:#c5d0e6}#t-test .ik-more{border-style:dashed}" +
    "#t-test .ik-chips{display:flex;gap:6px;overflow-x:auto;padding:2px 0 6px;scrollbar-width:thin}" +
    "#t-test .ik-chips button{flex:none;margin:0;min-height:34px;padding:4px 12px;border-radius:99px;font-size:13px;border:1px solid var(--acc);background:transparent;opacity:.55}" +
    "#t-test .ik-chips button[aria-pressed=true]{opacity:1;font-weight:700;background:var(--acc2)}" +
    "#t-test #ikAdS{width:100%;margin-top:6px;font-size:14px}#t-test .ik-get{width:100%;margin-top:8px}" +
    "#t-test .ik-rcs{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin:6px 0 4px}" +
    /* ===== كل الأجهزة: بطاقات القرّاء تظهر واحدة واحدة ويُقلَّب بينها بالسحب أو بالأسهم ===== */
    "#t-test .ik-rcs.ik-car{--cw:min(64vw,250px);display:flex;gap:14px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;scrollbar-width:none;padding:16px 0 18px;margin:2px -4px 0;touch-action:pan-x pan-y}" +
    "#t-test .ik-car::-webkit-scrollbar{display:none}" +
    "#t-test .ik-car::before,#t-test .ik-car::after{content:'';flex:0 0 calc((100% - var(--cw)) / 2 - 14px)}" +
    "#t-test .ik-car .ik-rc{flex:0 0 var(--cw);width:var(--cw);scroll-snap-align:center;scroll-snap-stop:always;transition:transform .3s,opacity .3s,box-shadow .2s,border-color .2s}" +
    "#t-test .ik-car .ik-rc:not(.ik-ctr){transform:scale(.9);opacity:.55}" +
    "#t-test .ik-car .ik-rc.ik-ctr{opacity:1}" +
    "#t-test .ik-nav{display:flex;align-items:center;justify-content:center;gap:14px;margin:0 0 10px}" +
    "#t-test .ik-dots{display:flex;justify-content:center;gap:8px}" +
    "#t-test .ik-ar{width:34px;height:34px;border-radius:50%;border:1.5px solid rgba(245,184,61,.65);background:rgba(245,184,61,.08);color:#f5b83d;display:flex;align-items:center;justify-content:center;font-size:24px;line-height:1;padding:0;cursor:pointer;user-select:none;-webkit-user-select:none;transition:background .2s,opacity .2s}#t-test .ik-ar svg{width:18px;height:18px;display:block;pointer-events:none}" +
    "#t-test .ik-ar:hover{background:rgba(245,184,61,.22)}#t-test .ik-ar:focus-visible{outline:2px solid #f5b83d;outline-offset:2px}#t-test .ik-ar.off{opacity:.3;pointer-events:none}" +
    "#t-test .ik-dots i{width:8px;height:8px;border-radius:99px;background:rgba(245,184,61,.32);transition:width .25s,background .25s;cursor:pointer}" +
    "#t-test .ik-dots i.on{width:22px;background:#f5b83d}" +
    "#t-test .ik-rc{display:flex;flex-direction:column;align-items:center;gap:8px;padding:9px 9px 12px;margin:0;border:2px solid #b98a2e;border-radius:70px 70px 18px 18px;background:radial-gradient(circle at 50% 0,#12306b,#041029 78%);color:#f5b83d;cursor:pointer;font:inherit;transition:transform .2s,box-shadow .2s,border-color .2s}" +
    "#t-test .ik-rc[aria-pressed=true]{border-color:#f5b83d;box-shadow:0 0 0 2px rgba(245,184,61,.55),0 8px 22px rgba(245,184,61,.25);transform:translateY(-2px)}" +
    "#t-test .ik-rc:not([aria-pressed=true]){opacity:.82}" +
    "#t-test .ik-ph{position:relative;display:flex;align-items:center;justify-content:center;width:100%;aspect-ratio:1/1.08;border-radius:60px 60px 10px 10px;overflow:hidden;background:linear-gradient(#1a3d82,#0b1f4a);border:1px solid rgba(245,184,61,.5)}" +
    "#t-test .ik-ph b{font-size:46px;font-weight:800;color:#f5b83d}" +
    "#t-test .ik-ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 10%;image-rendering:auto;-webkit-user-drag:none;user-select:none;pointer-events:none}" +
    "#t-test .ik-car{cursor:grab}#t-test .ik-car.ik-dragging{cursor:grabbing;scroll-snap-type:none!important;user-select:none;-webkit-user-select:none}#t-test .ik-car.ik-dragging .ik-rc{cursor:grabbing}" +
    "#t-test .ik-rn{font-size:15px;font-weight:800;line-height:1.5;text-align:center;color:#f5b83d}" +
    "#t-test .ik-rn i{display:block;font-style:normal;font-size:12px;font-weight:500;color:#c5d0e6}" +
    "#t-test .ik-rc[aria-pressed=true] .ik-rn::before{content:'✦ ';font-size:12px}";
  /* ===== هدية بطاقة محمد اللحيدان: تظهر مغلّفة أول مرة فقط، وتُفتح بالضغط مرتين ===== */
  var GIFT_KEYS = { luhaidan: "ikGiftLu", haitham: "ikGiftHa", husary: "ikGiftHu" };   /* لكل قارئ مهدى مفتاح خاص، فتظهر هديته مرة واحدة فقط */
  function giftOn(r) {
    var k = GIFT_KEYS[r.id];
    if (!k || CFG.r === r.id) return false;
    try { return localStorage.getItem(k) !== "1"; } catch (e) { return false; }
  }
  function giftHTML2() {
    var seal = '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="ikg2a" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#f5b83d"/><stop offset="1" stop-color="#a8741a"/></radialGradient></defs>' +
      '<circle cx="50" cy="50" r="47" fill="url(#ikg2a)" stroke="#7a520f" stroke-width="1.5"/><circle cx="50" cy="50" r="41" fill="none" stroke="#fff3c4" stroke-opacity=".85" stroke-width="1.3" stroke-dasharray="1.5 4.2" stroke-linecap="round"/>' +
      '<g fill="#0b4a40" stroke="#7a520f" stroke-width=".9"><rect x="29" y="29" width="42" height="42" rx="2"/><rect x="29" y="29" width="42" height="42" rx="2" transform="rotate(45 50 50)"/></g>' +
      '<circle cx="50" cy="50" r="10.5" fill="url(#ikg2a)" stroke="#7a520f" stroke-width="1"/><path d="M20 40 A33 33 0 0 1 42 19" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path class="ik-g2k" d="M50 4 L43 30 L57 45 L45 62 L53 96" fill="none" stroke="#2a1a05" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    return '<span class="ik-gw" aria-hidden="true"><span class="ik-g2p"><i class="ik-g2w"></i><i class="ik-g2w"></i><i class="ik-g2w"></i><i class="ik-g2w"></i><i class="ik-g2w"></i><i class="ik-g2w"></i><i class="ik-g2w"></i><i class="ik-g2w"></i><i class="ik-g2x"></i></span>' +
      '<b class="ik-g2y"></b><i class="ik-g2o"></i><i class="ik-g2o"></i><i class="ik-g2o"></i><i class="ik-g2o"></i><span class="ik-g2h"></span><span class="ik-g2s">' + seal + '</span><span class="ik-g2r"></span>' +
      '<span class="ik-gt">اضغط مرتين <i>👆</i></span><span class="ik-gc"></span></span>';
  }
  function giftHTML3() {
    var clasp = '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="ikg3a" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff3c4"/><stop offset=".55" stop-color="#f5b83d"/><stop offset="1" stop-color="#a8741a"/></radialGradient><radialGradient id="ikg3g" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ffd9f6"/><stop offset=".5" stop-color="#b54be0"/><stop offset="1" stop-color="#4a1470"/></radialGradient></defs>' +
      '<g fill="url(#ikg3a)" stroke="#7a520f" stroke-width="1.6" stroke-linejoin="round"><rect x="17" y="17" width="66" height="66" rx="5"/><rect x="17" y="17" width="66" height="66" rx="5" transform="rotate(45 50 50)"/></g>' +
      '<circle cx="50" cy="50" r="20" fill="#3a1360" stroke="#7a520f" stroke-width="2"/><circle cx="50" cy="50" r="14" fill="url(#ikg3g)" stroke="#fff3c4" stroke-width="1.2"/><path d="M41 43 A11 11 0 0 1 49 38" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2.2" stroke-linecap="round"/></svg>';
    return '<span class="ik-gw ik-g3w" aria-hidden="true"><span class="ik-g3y"></span><span class="ik-g3b"></span><span class="ik-g3l"></span><span class="ik-g3f"></span>' +
      '<i class="ik-g2o"></i><i class="ik-g2o"></i><i class="ik-g2o"></i><i class="ik-g2o"></i><span class="ik-g3k">' + clasp + '</span>' +
      '<span class="ik-gt">اضغط مرتين <i>👆</i></span><span class="ik-gc"></span></span>';
  }
  function giftHTML(r) {
    if (r && r.id === "haitham") return giftHTML2();
    if (r && r.id === "husary") return giftHTML3();
    var bow = '<svg viewBox="0 0 100 72" aria-hidden="true"><defs><linearGradient id="ikgG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1bd"/><stop offset=".5" stop-color="#f5b83d"/><stop offset="1" stop-color="#b8821e"/></linearGradient></defs>' +
      '<path d="M46 46 L28 70 L41 64 L49 72 L53 48Z" fill="url(#ikgG)" stroke="#8a5d12" stroke-width="1.1"/><path d="M54 46 L72 70 L59 64 L51 72 L47 48Z" fill="url(#ikgG)" stroke="#8a5d12" stroke-width="1.1"/>' +
      '<path d="M50 40 C30 6 3 8 5 31 C7 53 34 49 50 40Z" fill="url(#ikgG)" stroke="#8a5d12" stroke-width="1.2"/><path d="M50 40 C70 6 97 8 95 31 C93 53 66 49 50 40Z" fill="url(#ikgG)" stroke="#8a5d12" stroke-width="1.2"/>' +
      '<path d="M45 37 C33 19 17 18 16 29" fill="none" stroke="#fff8d8" stroke-opacity=".8" stroke-width="2.2" stroke-linecap="round"/><path d="M55 37 C67 19 83 18 84 29" fill="none" stroke="#fff8d8" stroke-opacity=".8" stroke-width="2.2" stroke-linecap="round"/>' +
      '<ellipse cx="50" cy="40" rx="9.5" ry="8.5" fill="url(#ikgG)" stroke="#8a5d12" stroke-width="1.2"/><path d="M46 37 Q50 34 54 37" fill="none" stroke="#fff8d8" stroke-opacity=".85" stroke-width="1.6" stroke-linecap="round"/></svg>';
    return '<span class="ik-gw" aria-hidden="true"><span class="ik-gp"><span class="ik-gh l"></span><span class="ik-gh r"></span><span class="ik-gf"></span></span>' +
      '<span class="ik-gst">✦</span><span class="ik-gst">✦</span><span class="ik-gst">✦</span><span class="ik-gst">✦</span>' +
      '<span class="ik-gb">' + bow + '</span><span class="ik-gt">اضغط مرتين <i>👆</i></span><span class="ik-gc"></span></span>';
  }
  function giftOpen(b) {
    if (b.classList.contains("ik-opening")) return;
    var gw = b.querySelector(".ik-gw"), gc = gw && gw.querySelector(".ik-gc"), i, a, d, sp, cols = ["#f5b83d", "#ffe9a8", "#d93a52", "#ffffff", "#5b8dee"],
        calm = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
    var two = b.dataset.r === "haitham", three = b.dataset.r === "husary";
    if (two) cols = ["#f5b83d", "#ffe9a8", "#5ddcb9", "#ffffff", "#2bb08e"];
    if (three) cols = ["#f5b83d", "#ffe9a8", "#b58cff", "#ffffff", "#7a3db3"];
    try { localStorage.setItem(GIFT_KEYS[b.dataset.r] || "ikGiftLu", "1"); } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate([16, 50, 26]); } catch (e) {}
    if (gc && !calm) for (i = 0; i < (two ? 28 : 30); i++) {
      a = two ? Math.PI * 2 * (i / 28) + Math.random() * .2 : Math.PI * (1.12 + Math.random() * 0.76); d = (two ? 55 : 70) + Math.random() * (two ? 80 : 95);   /* انفجار نحو الأعلى ثم تهبط القصاصات؛ وهدية هيثم تنفجر في كل الاتجاهات */
      sp = document.createElement("span");
      sp.style.cssText = "background:" + cols[i % cols.length] + ";--dx:" + (Math.cos(a) * d * 1.15).toFixed(0) + "px;--dy:" + (Math.sin(a) * d + (two ? 0 : 70 + Math.random() * 60)).toFixed(0) + "px;--r:" + ((Math.random() - .5) * 900).toFixed(0) + "deg;--d:" + (0.38 + Math.random() * 0.22).toFixed(2) + "s" + (two || i % 3 ? "" : ";border-radius:50%;width:7px;height:7px");
      gc.appendChild(sp);
    }
    b.classList.add("ik-opening"); b.removeAttribute("aria-label");
    setTimeout(function () { b.classList.remove("ik-gifted", "ik-opening", "ik-nudge"); if (gw && gw.parentNode) gw.parentNode.removeChild(gw); }, calm ? 380 : (three ? 2700 : two ? 2400 : 2000));
  }
  function giftTap(b, e) {
    var now = Date.now();
    if (e.detail === 0 || (b._gt && now - b._gt < 450)) { b._gt = 0; return giftOpen(b); }   /* مفتاح لوحة المفاتيح يفتحها مباشرة */
    b._gt = now; b.classList.remove("ik-nudge"); void b.offsetWidth; b.classList.add("ik-nudge");
    setTimeout(function () { b.classList.remove("ik-nudge"); }, 600);
  }
  function css() { if ($("ikCss")) return; var s = document.createElement("style"); s.id = "ikCss"; s.textContent = CSS; document.head.appendChild(s); }

  var root = function () { return $("t-test"); };
  /* تشخيص مؤقت: يُفعَّل بخمس نقرات على عنوان «اختباري»، ولا يظهر لغير من فعّله */
  var DBG = [], DT = Date.now(), taps = 0, tapT = 0;
  function dbgOn() { try { return localStorage.getItem("ikDbg") === "1"; } catch (e) { return false; } }
  function dbg(m) {
    if (!dbgOn()) return;
    DBG.push(((Date.now() - DT) / 1000).toFixed(1) + " " + m); if (DBG.length > 30) DBG.shift();
    var e = $("ikDbg");
    if (!e) { e = document.createElement("pre"); e.id = "ikDbg"; e.dir = "ltr"; e.style.cssText = "position:fixed;left:4px;right:4px;top:4px;max-height:45vh;overflow:auto;z-index:9999;margin:0;padding:6px;font:11px/1.35 monospace;white-space:pre-wrap;background:rgba(0,0,0,.85);color:#7f7;pointer-events:none"; document.body.appendChild(e); }
    e.textContent = DBG.join("\n"); e.scrollTop = e.scrollHeight;
  }
  function dbgBox(tag) {
    var b = $("ikAy"); if (!dbgOn() || !b) return;
    var q = b.querySelectorAll(".ikg:not(.off), .ikw"), r = b.getBoundingClientRect(), f = q[0] && q[0].getBoundingClientRect(), c = q[0] && getComputedStyle(q[0]);
    dbg(tag + " boxes=" + q.length + " area=" + Math.round(r.width) + "x" + Math.round(r.height) + "@" + Math.round(r.top) + (f ? " first=" + Math.round(f.width) + "x" + Math.round(f.height) + "@" + Math.round(f.top) + " " + c.display + "/" + c.visibility + " bg=" + c.backgroundColor : "") + " cls=" + b.className);
  }
  G.addEventListener && G.addEventListener("error", function (e) { dbg("ERROR " + e.message + " " + String(e.filename || "").split("/").pop() + ":" + e.lineno); });
  G.addEventListener && G.addEventListener("unhandledrejection", function (e) { dbg("REJECT " + ((e.reason && (e.reason.stack || e.reason.message)) || e.reason)); });
  document.addEventListener("click", function (e) {
    var h = e.target.closest && e.target.closest("#t-test h2"); if (!h) return;
    var n = Date.now(); taps = n - tapT < 1500 ? taps + 1 : 1; tapT = n;
    if (taps < 5) return;
    taps = 0; var on = !dbgOn(); try { localStorage.setItem("ikDbg", on ? "1" : "0"); } catch (x) {}
    if (on) { DBG = []; dbg("diag on | " + navigator.userAgent); } else if ($("ikDbg")) $("ikDbg").remove();
  });
  function setSt(t) { var e = $("ikSt"); if (e) e.textContent = t; }
  function setBar(id, pct) { var e = $(id); if (e) e.style.width = Math.max(0, Math.min(100, pct)) + "%"; }

  function field(id, label, t, v) {
    var h = "", i;
    if (t === "p") h = '<input type="number" inputmode="numeric" min="1" max="604" id="' + id + '" value="' + v + '">';
    else { for (i = 1; i <= maxOf(t); i++) h += '<option value="' + i + '"' + (i === v ? " selected" : "") + ">" + esc((t === "s" ? AR(i) + ". " : "") + unitName(t, i)) + "</option>"; h = '<select id="' + id + '">' + h + "</select>"; }
    return '<div><label for="' + id + '">' + label + "</label>" + h + "</div>";
  }
  function scopeHTML() {
    var t = CFG.sc, h = '<label>على ماذا تريد الاختبار؟</label><div class="seg" id="ikScope">', r, w;
    [["mine", "كل محفوظي"], ["s", "سور"], ["j", "أجزاء"], ["h", "أحزاب"], ["p", "صفحات"]].forEach(function (x) { h += '<button data-sc="' + x[0] + '" aria-pressed="' + (t === x[0]) + '">' + x[1] + "</button>"; });
    h += "</div>";
    if (t === "mine") return h;
    r = CFG.rg[t]; w = { s: "سورة", j: "جزء", h: "حزب", p: "صفحة" }[t];
    h += '<div class="ik-ft">' + field("ikA", "من " + w, t, r[0]) + field("ikB", "إلى " + w, t, r[1]) + "</div>" +
      '<p class="sub">لاختيار ' + { s: "سورة واحدة", j: "جزء واحد", h: "حزب واحد", p: "صفحة واحدة" }[t] + " اجعل «من» و«إلى» متماثلين.</p>";
    if (CFG.ex.length) h += '<div class="ik-ex">' + CFG.ex.map(function (x, i) { return '<button data-ex="' + i + '" aria-label="حذف ' + esc(rangeLabel(x)) + '">' + esc(rangeLabel(x)) + " ✕</button>"; }).join("") + "</div>";
    return h + '<div class="row"><button id="ikAdd">＋ أضف هذا النطاق واختر غيره</button></div>';
  }
  /* ملخّص النطاق تحت الاختيار، وتفعيل زر البدء */
  function paintScope() {
    var R = scopeRange(), e = $("ikSum"), go = $("ikGo"); if (go) go.disabled = !R; if (!e) return;
    e.className = R ? "sub" : "warn";
    if (!R && fullScope()) { e.textContent = "السور المختارة" + " ليست في هذه التلاوة، فاختر غيرها أو قارئًا آخر." + naNote(); return; }
    if (CFG.sc === "mine") e.textContent = R ? "من محفوظك: " + (G.MPlan && G.MPlan.summary ? G.MPlan.summary() : AR(R.pages) + " صفحة") + "." : "حدّد حفظك أولًا من «اليوم ← تعديل موضع حفظي»، أو اختر سورًا أو أجزاءً أو أحزابًا أو صفحات.";
    else e.textContent = R ? "ستُختبر في: " + chosen().map(rangeLabel).join("، ") + " (عدد الآيات: " + AR(R.list.length) + ")." : "لا توجد آيات كاملة في هذا النطاق.";
    if (R) e.textContent += naNote();
  }
  function renderScope() { var e = $("ikScBox"); if (e) { e.innerHTML = scopeHTML(); paintScope(); } }
  /* تغيير «من» أو «إلى»: يبقى النطاق صحيحًا، واختيار «من» وحده لنطاق مفرد ينقل «إلى» معه */
  function setRange(which, v) {
    var t = CFG.sc, r = CFG.rg[t]; if (!r) return;
    v = Math.round(+v); v = v >= 1 ? Math.min(maxOf(t), v) : r[which];
    if (which === 0) { if (r[1] === r[0] || r[1] < v) r[1] = v; r[0] = v; }
    else { r[1] = v; if (r[0] > v) r[0] = v; }
    $("ikA").value = r[0]; $("ikB").value = r[1]; saveCfg(); paintScope();
  }

  /* ===== كل الأجهزة: عرض القرّاء كشريط يُقلَّب بالسحب أو بالأسهم، بطاقة واحدة في المنتصف ===== */
  function carCenter(box, c, smooth) {
    var bc = box.getBoundingClientRect(), r = c.getBoundingClientRect(), dx = (r.left + r.width / 2) - (bc.left + bc.width / 2);
    if (smooth) {   /* التمرير البرمجي يقف عند كل بطاقة بسبب scroll-snap-stop، فنعطّل الالتصاق حتى ينتهي ثم نعيده */
      var done = function () { box._prog = 0; box.style.scrollSnapType = ""; };
      try { box._prog = 1; box.style.scrollSnapType = "none"; clearTimeout(box._pt); box._pt = setTimeout(done, 300); box.scrollBy({ left: dx, behavior: "smooth" }); return; } catch (e) { done(); }
    }
    box.scrollLeft += dx;
  }
  /* أسهم SVG بدل الحرفين ‹ ›: هذان الحرفان ينعكسان تلقائيًا في الصفحات العربية فكانت الأسهم تُظهر عكس اتجاهها */
  var ARW = {
    r: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    l: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'
  };
  /* اعتماد القارئ فورًا دون إعادة رسم الشريط (يبقى موضع التمرير كما هو) */
  function pickR(box, R) {
    var tk = box._pk = (box._pk || 0) + 1;
    var apply = function () {
      if (box._pk !== tk || !document.body.contains(box)) return;
      CFG.r = R.id; saveCfg();
      [].forEach.call(box.querySelectorAll(".ik-rc"), function (c) { c.setAttribute("aria-pressed", c.dataset.r === R.id); });
      var n = $("ikRN"); if (n) n.textContent = R.name;
      paintScope();
    };
    if (R.kind !== "sura") return apply();
    loadTimings(R).then(apply, function () { if (box._pk === tk) renderSetup("جدول توقيت آيات «" + R.name + "» غير موجود بعد (" + R.tm + ")، فبقي القارئ السابق."); });
  }
  function carSetup(el) {
    var box = el.querySelector("#ikR"); if (!box || CFG.na || CFG.off) return;   /* بدون قارئ: لا أسهم ولا نقاط */
    var cards = [].slice.call(box.querySelectorAll(".ik-rc")), dots = document.createElement("div"), nav = document.createElement("div"), tk = 0, cur = 0, i,
        pv = document.createElement("span"), nx = document.createElement("span");
    box.classList.add("ik-car");
    dots.className = "ik-dots"; dots.setAttribute("aria-hidden", "true");
    for (i = 0; i < cards.length; i++) dots.appendChild(document.createElement("i"));
    nav.className = "ik-nav";
    pv.className = "ik-ar"; pv.innerHTML = ARW.r; pv.setAttribute("role", "button"); pv.setAttribute("tabindex", "0"); pv.setAttribute("aria-label", "القارئ السابق");
    nx.className = "ik-ar"; nx.innerHTML = ARW.l; nx.setAttribute("role", "button"); nx.setAttribute("tabindex", "0"); nx.setAttribute("aria-label", "القارئ التالي");
    nav.appendChild(pv); nav.appendChild(dots); nav.appendChild(nx);
    box.parentNode.insertBefore(nav, box.nextSibling);
    function usr() { box._usr = 1; clearTimeout(box._ut); box._ut = setTimeout(function () { box._usr = 0; }, 1500); }   /* حركة صادرة من المستخدم (لا إعادة التموضع التلقائية) */
    function go(d) { var k = Math.max(0, Math.min(cards.length - 1, cur + d)); if (k !== cur) { usr(); carCenter(box, cards[k], true); } }
    [[pv, -1], [nx, 1]].forEach(function (a) {
      a[0].addEventListener("click", function () { go(a[1]); });
      a[0].addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(a[1]); } });
    });
    ["pointerdown", "wheel", "touchstart"].forEach(function (t) { box.addEventListener(t, usr, { passive: true }); });
    box.addEventListener("keydown", function (e) {   /* الواجهة من اليمين لليسار: السهم الأيسر يذهب للتالي */
      if (e.key === "ArrowLeft") { e.preventDefault(); go(1); } else if (e.key === "ArrowRight") { e.preventDefault(); go(-1); }
    });
    function mark() {
      var bc = box.getBoundingClientRect(), mid = bc.left + bc.width / 2, best = 0, bd = 1e9;
      cards.forEach(function (c, k) { var r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = k; } });
      cards.forEach(function (c, k) { c.classList.toggle("ik-ctr", k === best); dots.children[k].className = k === best ? "on" : ""; });
      var changed = best !== cur;
      cur = best; pv.classList.toggle("off", best === 0); nx.classList.toggle("off", best === cards.length - 1);
      /* السحب إلى شيخ = اختياره، دون ضغط. والبطاقة المغلّفة (هدية) تُفتح تلقائيًا عند وصولها إلى المنتصف بحركة الهدية نفسها */
      if (changed && box._usr && cards[best].getAttribute("aria-pressed") !== "true") {
        if (cards[best].classList.contains("ik-gifted")) giftOpen(cards[best]);
        pickR(box, recOf(cards[best].dataset.r));
      }
    }
    box.addEventListener("scroll", function () {
      clearTimeout(tk); tk = setTimeout(mark, 70);
      if (box._prog) { clearTimeout(box._pt); box._pt = setTimeout(function () { box._prog = 0; box.style.scrollSnapType = ""; }, 160); }   /* انتهى التمرير البرمجي */
    }, { passive: true });
    [].forEach.call(dots.children, function (d, k) { d.addEventListener("click", function () { usr(); carCenter(box, cards[k], true); }); });
    /* سحب بالفأرة على الحاسوب (اللمس يسحب أصلًا): يتبع المؤشر ثم يلتصق بأقرب بطاقة */
    var dr = null;
    box.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      dr = { x: e.clientX, sl: box.scrollLeft, on: false, id: e.pointerId };
    });
    box.addEventListener("pointermove", function (e) {
      if (!dr || e.pointerId !== dr.id) return;
      var dx = e.clientX - dr.x;
      if (!dr.on) { if (Math.abs(dx) < 6) return; dr.on = true; box.classList.add("ik-dragging"); try { box.setPointerCapture(e.pointerId); } catch (x) {} }
      box.scrollLeft = dr.sl - dx; usr();
    });
    function endDrag(e) {
      if (!dr || e.pointerId !== dr.id) return;
      var was = dr.on; dr = null;
      if (!was) return;
      box._moved = 1; setTimeout(function () { box._moved = 0; }, 60);   /* لا نحسب إفلات السحب ضغطة على بطاقة */
      box.classList.remove("ik-dragging"); usr();
      var bc = box.getBoundingClientRect(), mid = bc.left + bc.width / 2, bk = 0, bd = 1e9;
      cards.forEach(function (c, k) { var r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; bk = k; } });
      carCenter(box, cards[bk], true);
    }
    box.addEventListener("pointerup", endDrag); box.addEventListener("pointercancel", endDrag);
    box.addEventListener("click", function (e) { if (box._moved) { e.stopPropagation(); e.preventDefault(); } }, true);
    box.addEventListener("dragstart", function (e) { e.preventDefault(); });
    var sel = box.querySelector('[aria-pressed="true"]') || cards[0];
    [0, 80, 300, 800].forEach(function (ms) { setTimeout(function () { if (box.offsetWidth) { carCenter(box, sel, false); mark(); } }, ms); });   /* قد يكون التبويب مخفيًا لحظة الرسم */
  }
  function renderSetup(msg) {
    css(); var el = root(); if (!el) return;
    var seg1 = "", seg2 = "", i, cl = ["آية", "آيتان", "٣ آيات", "٤ آيات", "٥ آيات"], pm = CFG.m === "page";
    for (i = 5; i <= 10; i++) seg1 += '<button data-n="' + i + '" aria-pressed="' + (CFG.n === i) + '">' + AR(i) + "</button>";
    for (i = 1; i <= 5; i++) seg2 += '<button data-c="' + i + '" aria-pressed="' + (CFG.c === i) + '">' + cl[i - 1] + "</button>";
    el.innerHTML = '<div class="card"><h2>اختباري</h2>' +
      '<p class="sub">تُتلى عليك آية بصوت الشيخ <span id="ikRN">' + esc(rec().name) + '</span>، ثم ' + gn("أكمل", "أكملي") + ' ما بعدها من حفظك، الآيات التالية كلها دفعة واحدة، فإن أصبتَ ظهرت كلها، ثم تأتي آية جديدة.</p>' +
      (msg ? '<p class="warn" role="alert">' + esc(msg) + "</p>" : "") +
      '<label>طريقة السؤال</label><div class="seg"><button data-na="0" aria-pressed="' + (!CFG.na && !CFG.off) + '">بصوت القارئ</button><button data-na="1" aria-pressed="' + !!CFG.na + '">بدون قارئ (مكتوبة)</button><button data-na="2" aria-pressed="' + !!CFG.off + '">بصوت قارئ (بلا إنترنت)</button></div>' +
      (CFG.na ? '<label>ماذا يظهر لك؟</label><div class="seg"><button data-sh="full" aria-pressed="' + (CFG.sh !== "first") + '">الآية كاملة</button><button data-sh="first" aria-pressed="' + (CFG.sh === "first") + '">الكلمة الأولى</button></div>' : "") +
      (CFG.off ? '<div id="ikEng"></div><div id="ikDl"></div>' : "") +
      '<label' + (CFG.na || CFG.off ? ' style="display:none"' : "") + '>القارئ</label><div class="ik-rcs" id="ikR"' + (CFG.na || CFG.off ? ' style="display:none"' : "") + '>' + RECS.map(function (r) {
        var g = giftOn(r);
        return '<button type="button" class="ik-rc' + (g ? " ik-gifted" + (r.id === "haitham" ? " ik-g2" : r.id === "husary" ? " ik-g3" : "") : "") + '" data-r="' + r.id + '" aria-pressed="' + (CFG.r === r.id) + '"' + (g ? ' aria-label="هدية: اضغط مرتين لفتح بطاقة ' + esc(r.name) + '"' : "") + '><span class="ik-ph"><b>' + r.ini + '</b>' + (r.img ? '<img src="' + r.img + '" alt="" decoding="async" draggable="false">' : "") + '</span><span class="ik-rn">' + esc(r.name) + "<i>" + esc(r.sub) + "</i></span>" + (g ? giftHTML(r) : "") + "</button>";
      }).join("") + "</div>" +
      (D && !CFG.off ? '<div id="ikScBox">' + scopeHTML() + '</div><p id="ikSum" role="status"></p>' : "") +
      '<label>عدد الاختبارات</label><div class="seg" id="ikN">' + seg1 + "</div>" +
      '<label>نطاق الإكمال بعد الآية</label><div class="seg" id="ikM"><button data-m="count" aria-pressed="' + !pm + '">عدد من الآيات</button><button data-m="page" aria-pressed="' + pm + '">إلى آخر الصفحة</button></div>' +
      '<div id="ikCBox"' + (pm ? ' class="hide"' : "") + '><label>عدد الآيات المطلوب إكمالها دفعة واحدة</label><div class="seg" id="ikC">' + seg2 + "</div></div>" +
      (CFG.off ? '<p class="sub">التسميع بمحرك Tilawa المنزَّل على جهازك.</p>' : "") +
      '<label' + (CFG.off ? ' class="hide"' : "") + '>محرك التسميع</label><div class="seg' + (CFG.off ? " hide" : "") + '" id="ikE"><button data-e="tilawa" aria-pressed="' + (CFG.e === "tilawa") + '">Tilawa</button><button data-e="browser" aria-pressed="' + (CFG.e === "browser") + '">المتصفح</button></div>' +
      '<p class="sub" id="ikEH"></p>' +
      '<div class="row"><button class="p" id="ikGo" disabled>ابدأ الاختبار</button></div>' +
      '<p class="sub" style="font-size:11px;margin-top:12px">توقيت الآيات: <a href="https://qud.dev" target="_blank" rel="noopener" style="color:inherit"><bdi>QUD Technologies - Qur\'anic Universal Audio (https://qud.dev)</bdi></a> · <a href="data/timings/LICENSE.txt" target="_blank" rel="noopener" style="color:inherit">الرخصة</a></p>' +
      '</div>';
    if (D) paintScope();
    engHint();
    carSetup(el);
    probe();
    if (CFG.off) { paintDL(); scanDL(); checkEng(); }
    [].forEach.call(el.querySelectorAll(".ik-ph img"), function (im) { im.addEventListener("error", function () { im.remove(); }); });   /* بلا صورة: يبقى الحرف الأول */
  }

  function engHint() {
    var h = $("ikEH"); if (!h) return;
    var T0 = G.MTilawa;
    if (ENGERR) { h.textContent = "آخر خطأ في المحرك المنزَّل: " + ENGERR; return; }
    h.textContent = !CFG.off && CFG.e === "tilawa" && T0 && T0.supported() && !T0.installed() ? "محرك Tilawa غير مُنزَّل بعد: ستظهر لك رسالة لتنزيله عند بدء الاختبار، أو نزّله من «الإعدادات»." : "";
  }
  document.addEventListener("mtilawa", function () { engHint(); });

  function renderRun() {
    css();
    root().innerHTML = '<div class="card"><div class="ik-top"><b id="ikNo"></b><span class="sub" id="ikSc"></span></div>' +
      '<div class="bar"><i id="ikPg" style="width:0"></i></div>' +
      '<p class="ik-st" id="ikSt" role="status" aria-live="polite"></p>' +
      '<div id="ikQ" dir="rtl" style="font-family:\'Amiri Quran\',serif;font-size:26px;line-height:2.2;text-align:center;margin:8px 0"></div>' +
      '<div class="ik-ay" id="ikAy" dir="rtl"></div>' +
      '<div class="bar ik-tm"><i id="ikTm" style="width:0"></i></div>' +
      '<div class="row"><button id="ikSk">لا أعرف</button><button id="ikQt">إنهاء الاختبار</button></div></div>';
  }

  /* ===== عرض الآيات بشكل المصحف: خط الصفحة (QPC) وأسطرها وألوان التجويد وعلامة رقم الآية ===== */
  var PALI = { lazim: [3], wajib: [9], jawaz: [4], madd2: [5], ghunna: [6], gray: [1, 2, 15], tafkhim: [7], qalqala: [8] }, FFC = {};
  function fontOf(pg, cb) {
    if (typeof G.tjFont === "function") { try { return G.tjFont(pg, cb); } catch (e) {} }
    var st = FFC[pg]; if (st === 1) return cb(true); if (st && st.push) { st.push(cb); return; }
    FFC[pg] = [cb];
    function fin(ok) { var q = FFC[pg]; FFC[pg] = ok ? 1 : null; q.forEach(function (f) { f(ok); }); }
    fetch(new URL("fonts/p" + pad3(pg) + ".woff", location.href).href).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(function (b) { var ff = new FontFace("QPC" + pg, b); return ff.load().then(function () { document.fonts.add(ff); fin(true); }); })
      .catch(function () { fin(false); });
  }
  function fonts(pgs) {
    return Promise.all(pgs.map(function (p) { return new Promise(function (r) { fontOf(p, r); }); })).then(function (a) {
      return a.every(Boolean);
    });
  }
  function LY() { var c = C(); return c && c.layout ? c.layout() : null; }
  /* صفحات «مصحفي» (بتخطيطه المختار) التي تقع فيها الآيات المطلوبة */
  function pagesFor(k1, cnt) {
    var out = [], p, Y = D && LY(); if (!Y) return out;
    for (p = Y.pageOfWord(D.as[k1]); p <= Y.pageOfWord(D.ae[k1 + cnt - 1] - 1); p++) out.push(p);
    return out;
  }
  /* خطوط الكلمات في تلك الصفحات */
  function fontPages(pgs) {
    var out = [], Y = LY(), seen = {};
    function add(p) { if (p && !seen[p]) { seen[p] = 1; out.push(p); } }
    pgs.forEach(function (pg) {
      var w, end = pg < 604 ? Y.X.ps[pg] : D.V.W.length;
      add(pg); for (w = Y.X.ps[pg - 1]; w < end; w++) add(D.pw[w]);
    });
    return out;
  }
  function wordAy() {   /* رقم الآية لكل كلمة في المصحف */
    if (D.wa) return D.wa;
    var wa = new Uint16Array(D.V.W.length), k, w;
    for (k = 0; k < D.as.length; k++) for (w = D.as[k]; w < D.ae[k]; w++) wa[w] = k;
    return (D.wa = wa);
  }
  function palette(pgs, ref) {
    var rs = getComputedStyle(ref), ink = rs.getPropertyValue("--ink").trim() || "#111", map = { 0: ink }, oc = [], css = "", r, i, col, st = $("ikPal"),
      plain = !!(LY() || {}).plain;
    for (r in PALI) { col = plain ? ink : (rs.getPropertyValue("--tj-" + r).trim() || ink); PALI[r].forEach(function (ix) { map[ix] = col; }); }
    for (i in map) oc.push(i + " " + map[i]);
    pgs.forEach(function (p) { css += "@font-palette-values --ikq" + p + "{font-family:QPC" + p + ";base-palette:0;override-colors:" + oc.join(",") + "}"; });
    if (!st) { st = document.createElement("style"); st.id = "ikPal"; document.head.appendChild(st); }
    st.textContent = css;
  }
  /* مقاس «مصحفي» نفسه: يُضبط الخط على أطول سطر في الصفحة كلها، ثم تُخفى الأسطر التي لا تخص الأسئلة */
  function fit(tx) {
    if (!tx || !tx.isConnected) return;
    var cs = getComputedStyle(tx), W = tx.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (W <= 0) return;
    [].forEach.call(tx.querySelectorAll(".ik-pg"), function (page) {
      var mx = 0, rows = page.children;
      [].forEach.call(rows, function (l) { l.style.display = ""; });
      page.style.fontSize = "40px";
      [].forEach.call(page.querySelectorAll(".mq-l"), function (l) {
        var w = 0, n = 0; [].forEach.call(l.querySelectorAll(".qw"), function (x) { w += x.getBoundingClientRect().width; n++; });
        if (n) { w += (n - 1) * .22 * 40; if (w > mx) mx = w; }
      });
      if (mx) page.style.fontSize = Math.min(40 * W / mx, 64).toFixed(2) + "px";
      [].forEach.call(rows, function (l) { if (l.getAttribute("data-r") !== "1") l.style.display = "none"; });
    });
  }
  /* لا يُقاس الخط إلا بعد أن يصبح خط الصفحة فعّالًا، وإلا يُقاس بخط بديل أضيق فيخرج النص كبيرًا ومتداخلًا */
  function fitSoon(tx, pgs) {
    fit(tx);
    try {
      Promise.all(pgs.map(function (p) { return document.fonts.load("40px QPC" + p, "\uFB50"); })).then(function () { fit(tx); }, function () {});
      document.fonts.ready.then(function () { fit(tx); });
      if (window.ResizeObserver) { var w = tx.clientWidth; new ResizeObserver(function () { if (Math.abs(tx.clientWidth - w) > 1) { w = tx.clientWidth; fit(tx); } }).observe(tx); }
    } catch (e) {}
    setTimeout(function () { fit(tx); }, 150); setTimeout(function () { fit(tx); }, 700); setTimeout(function () { fit(tx); }, 1800);
  }
  /* العرض المصحفي: كل كلمة تقابلها كلمة من خط الصفحة، وتنكشف بحسب تقدّم القارئ */
  function mushView(P, k1, cnt, box, pgs) {
    var wa = wordAy(), Y = LY(), items = [], dsp = [], tx, all = document.createElement("div"), fp = fontPages(pgs);
    P.ends.forEach(function (e, ix) {
      var off = ix ? P.ends[ix - 1] : 0;
      dsp.push(P.disp.filter(function (x) { return !x.mark && x.a >= off && x.b <= e; }));
    });
    pgs.forEach(function (pg) {
      var page = document.createElement("div"), w = Y.X.ps[pg - 1], head = [];
      page.className = "ik-pg"; page.style.setProperty("--qf", "QPC" + pg);
      page.innerHTML = Y.html(pg);
      [].forEach.call(page.children, function (line) {
        if (!/\bmq-l\b/.test(line.className)) { if (!/\bmq-e\b/.test(line.className)) head.push(line); return; }
        /* لوحة السورة والبسملة تظهران حين تبدأ الأسئلة من أول السورة */
        if (w === D.as[k1] && D.a[k1] === 1) head.forEach(function (h) { h.setAttribute("data-r", "1"); });
        head = [];
        [].forEach.call(line.querySelectorAll(".qw"), function (el) {
          var k = wa[w], isM = w === D.ae[k] - 1, ix = k - k1, d, g, j, m, i = document.createElement("i");
          while (el.firstChild) i.appendChild(el.firstChild);
          el.appendChild(i);
          el.classList.add("ikg"); el.style.fontPalette = "--ikq" + D.pw[w];
          if (!el.style.fontFamily && D.pw[w] !== pg) el.style.fontFamily = "QPC" + D.pw[w];
          if (k < k1 || k >= k1 + cnt) el.classList.add("off");
          else {
            line.setAttribute("data-r", "1");
            if (isM) { el.classList.add("aya-num"); items.push({ thr: P.ends[ix], a: 0, b: 0, mark: true, el: el }); }
            else {
              d = dsp[ix]; if (!d.length) throw new Error("no words");
              g = D.ae[k] - D.as[k] - 1; j = w - D.as[k];
              m = d.length === g ? j : Math.min(d.length - 1, Math.floor((j + .5) * d.length / g));
              items.push({ thr: d[m].b, a: d[m].a, b: d[m].b, mark: false, el: el });
            }
          }
          w++;
        });
      });
      all.appendChild(page);
    });
    box.className = "ik-ay mq";
    box.innerHTML = '<div class="mushaf-sheet"><div class="mushaf-frame"><div class="mushaf-text ikq"></div></div></div>';
    tx = box.querySelector(".ikq");
    while (all.firstChild) tx.appendChild(all.firstChild);
    palette(fp, tx); fitSoon(tx, fp);
    return items;
  }
  /* الاحتياط إن تعذّر خط الصفحة: النص العادي */
  function build(P) {
    return P.disp.map(function (w, i) { return '<span class="ikw' + (w.mark ? " mk" : "") + '" data-i="' + i + '">' + esc(w.raw) + "</span>"; }).join(" ");
  }
  function textView(P, box) {
    box.className = "ik-ay tv"; box.innerHTML = '<div class="mushaf-sheet"><div class="mushaf-frame"><div class="ikt">' + build(P) + "</div></div></div>";
    var els = box.querySelectorAll(".ikw");
    return P.disp.map(function (w, i) { return { el: els[i], thr: w.b, a: w.a, b: w.b, mark: !!w.mark }; });
  }
  /* يُعرض المطلوب فورًا: بشكل المصحف إن كانت خطوط الصفحات جاهزة، وإلا نصًا عاديًا يتحوّل إلى شكل المصحف حين تُحمَّل الخطوط (دون فقد ما كُشف) */
  var VT = 0;
  function showView(P, k1, cnt, items0) {
    var box = $("ikAy"); if (!box) return Promise.resolve(items0 || []);
    var pgs = pagesFor(k1, cnt), fp = pgs.length ? fontPages(pgs) : [], items = items0 || [], ready = fonts(fp), tok = ++VT;
    function put(arr) { items.length = 0; Array.prototype.push.apply(items, arr); }
    function swap() {
      var b = $("ikAy"); if (tok !== VT || !b || !D || b.classList.contains("ok") || b.classList.contains("bad")) return;
      try { put(mushView(P, k1, cnt, b, pgs)); if (items.onSwap) items.onSwap(); } catch (e) {}
    }
    if (D && !box.querySelector(".ikg,.ikw")) { box.className = "ik-ay"; box.innerHTML = '<div class="ik-ld">جارٍ تجهيز صفحة المصحف…</div>'; }
    /* الخطوط تُجهَّز أثناء تلاوة الشيخ فتكون جاهزة غالبًا؛ ننتظرها قليلًا حتى تظهر الآيات بشكل المصحف مباشرة، وإلا نعرضها بإطار المصحف نصًّا ثم تتحول حين يجهز الخط */
    return Promise.race([ready, wait(1000).then(function () { return "late"; })]).then(function (r) {
      box = $("ikAy"); if (!box) return items;
      if (r === true && D) { try { put(mushView(P, k1, cnt, box, pgs)); return items; } catch (e) {} }
      put(textView(P, box));
      if (r === "late" && D) ready.then(function (ok) {
        if (ok) return swap();
        wait(1500).then(function () { return fonts(fp); }).then(function (ok2) { if (ok2) swap(); });   /* إعادة محاولة تحميل الخط مرة */
      });
      return items;
    });
  }
  function paint(items, eng, mark, box) {
    var i, j, it, first = -1, bad, hi = eng.hi != null ? eng.hi : eng.p;   /* hi: أبعد كلمة بلغها القارئ، وp: موضعه الآن (يتراجع عند إعادة القراءة) */
    for (i = 0; i < items.length; i++) {
      it = items[i]; if (!it.el) continue;
      if (it.thr <= hi && !it.el.classList.contains("on")) it.el.classList.add("on");
      if (first < 0 && it.thr > eng.p && !it.mark) first = i;
      if (!it.mark && it.el.classList.contains("on")) { bad = false; for (j = it.a; j < it.b; j++) if (mark[j] === 2) bad = true; it.el.classList.toggle("x", bad); }   /* الكلمة المصحَّحة تزول علامة خطئها وحدها */
    }
    [].forEach.call(box.querySelectorAll(".nx"), function (e) { e.classList.remove("nx"); });
    if (first >= 0) { items[first].el.classList.add("nx"); try { var rc = items[first].el.getBoundingClientRect(); if (rc.top < 110 || rc.bottom > (window.innerHeight || 700) - 150) items[first].el.scrollIntoView({ block: "center", behavior: "auto" }); } catch (e) {} }
  }
  /* عند الانتهاء: تُكشف الكلمات الباقية تباعًا (بالأحمر إن أخطأ) */
  function revealRest(items, box, ok) {
    var d = 0;
    [].forEach.call(box.querySelectorAll(".nx"), function (e) { e.classList.remove("nx"); });
    items.forEach(function (it) {
      if (!it.el || it.el.classList.contains("on")) return;
      it.el.classList.add("on");   /* الكلمة التي لم تُقرأ تُكشف عادية: الأحمر لما أخطأ فيه القارئ فعلًا فقط */
    });
  }

  /* حارس العرض: بعد أن يُنهي الشيخ تلاوته يجب أن تظهر خانات الآيات المطلوبة. إن بقي المربع فارغًا لأي سبب (تعذّر الخط أو العرض المصحفي) نرسم النص العادي فورًا،
     ونعيد الفحص بعد لحظات لأن إعادة رسم الصفحة أو الخطوط قد تمسح المربع. */
  function ensureShown(P, k1, cnt, items) {
    var box = $("ikAy");
    function ok() { var b = $("ikAy"), e = b && b.querySelector(".ikw,.ikg:not(.off)"), r; if (!e) return false; r = e.getBoundingClientRect(); return r.width > 3 && r.height > 3; }
    if (box && !ok()) { var arr = textView(P, box); items.length = 0; Array.prototype.push.apply(items, arr); }
    [300, 800, 1600, 3000].forEach(function (ms) { setTimeout(function () {
      var b = $("ikAy"); if (!b || ok() || !T || b.classList.contains("ok") || b.classList.contains("bad")) return;
      var arr2 = textView(P, b); items.length = 0; Array.prototype.push.apply(items, arr2);
    }, ms); });
    try { var bx = $("ikAy"); if (bx && bx.scrollIntoView) bx.scrollIntoView({ block: "nearest" }); } catch (e) {}
    return items;
  }

  /* فرصة القارئ لإكمال آية: تُرجع true إن أكملها صحيحة. الإصغاء والمطابقة كلمةً كلمة بمحرّك المسمّع الآلي نفسه */
  function chance(sid, keys, label, k1, pre) {
    var P0 = (pre && pre.P) || prepMulti(keys), items = (pre && pre.items) || [], vp, run, b0 = $("ikAy");
    setSt("🎤 " + label);
    if (b0) b0.style.visibility = "";   /* كانت مرسومة مخفية أثناء تلاوة الشيخ */
    vp = (pre && pre.v) ? pre.v : showView(P0, k1, keys.length, items);
    run = chanceRun(sid, keys, label, P0, items);   /* الإصغاء يبدأ فورًا بعد انتهاء الشيخ، لا بعد جاهزية خطوط الصفحة */
    vp.then(function () {
      if (dead(sid)) return;
      ensureShown(P0, k1, keys.length, items);
      if (items.onSwap) items.onSwap();
    });
    return run;
  }
  /* الإصغاء بمحرك Tilawa: الآيات المطلوبة معروفة مسبقًا، فيتابع موضع القارئ ويؤكد أخطاءه */
  function tilRun(sid, keys, P, items) {
    return new Promise(function (resolve) {
      var n = P.E.length, words = {}, done = false, ending = false, iv = null, endT = null, mark = [], eng = { p: 0, hi: 0, err: 0 }, bad = {}, pend = {}, allw = [], widx = {}, hw = -1, lw = -1, rrFrom = -1,
        step = "mic", start = Date.now(), lim = Math.min(300000, 15000 + 1500 * n), lastT = start, seen = false, ses = null, wide = null, til0 = null, evN = 0, chunks = 0, peak = 0, voiceAt = 0, listenAt = 0, stage = 0;
      keys.forEach(function (key, ix) {
        var off = ix ? P.ends[ix - 1] : 0;
        words[+key.split(":")[1]] = P.disp.filter(function (x) { return !x.mark && x.a >= off && x.b <= P.ends[ix]; });
      });
      allw = P.disp.filter(function (x) { return !x.mark; }); allw.forEach(function (x, i) { widx[x.a] = i; });
      var surah = +keys[0].split(":")[0], ayahs = keys.map(function (k) { return +k.split(":")[1]; });
      var box = $("ikAy"); paint(items, eng, mark, box);
      items.onSwap = function () { if (!done) paint(items, eng, mark, $("ikAy")); };
      function wordAt(r) { var w = r && r.surah === surah && words[r.ayah]; return w && w.length ? w[Math.max(0, Math.min(w.length - 1, r.word - 1))] : null; }
      /* كل كلمة تُحاسَب وحدها: خطأ كلمة لا يمسّ جارتها، وتصحيحها يزيل خطأها وحده */
      function fixW(w) { if (!w || !bad[w.a]) return; delete bad[w.a]; eng.err--; for (var j2 = w.a; j2 < w.b; j2++) mark[j2] = 1; }
      /* بلغ القارئ آخر الكلمات: إن بقي خطأ يُسقطه، أو شكّ لم يُحسم، أمهلناه ليعيد القراءة ويصحّح قبل الحكم */
      function checkEnd() {
        if (done || ending) return;
        clearTimeout(endT); endT = null;
        if (eng.hi < n) return;
        endT = setTimeout(close, (eng.err > allowed(n) || Object.keys(pend).length) ? 3500 : 250);
      }
      function onEvent(e) {
        if (done) return;
        var w, j, wi, x;
        evN++; if (evN <= 14 || e.type === "position") dbg("ev " + e.type + "/" + e.state + (e.observed && e.observed[0] && e.observed[0].word ? " " + e.observed[0].word.surah + ":" + e.observed[0].word.ayah + ":" + e.observed[0].word.word : ""));
        if (e.type === "position" && e.state === "locked" && e.observed && e.observed[0]) {
          w = wordAt(e.observed[0].word); if (!w) { dbg("word not on page"); return; }
          seen = true; wi = widx[w.a];
          if (w.b > eng.hi || wi !== lw) lastT = Date.now();   /* نشاط حقيقي: تقدّم أو انتقال لكلمة أخرى (إعادة قراءة) */
          lw = wi;
          if (w.b > eng.hi) { eng.hi = w.b; eng.p = w.b; hw = wi; rrFrom = -1; }
          else {
            eng.p = w.b;
            if (wi < hw) rrFrom = rrFrom < 0 ? wi : Math.min(rrFrom, wi);   /* أعاد القارئ من موضع أقدم */
          }
          if (rrFrom >= 0) { for (x = rrFrom; x < wi; x++) fixW(allw[x]); if (wi >= hw) rrFrom = -1; }   /* ما أعاده صحيحًا يزول خطؤه */
        } else if (e.type === "checker" && e.state === "suspected") {
          if (e.id) pend[e.id] = 1; checkEnd(); return;
        } else if (e.type === "checker" && e.state === "confirmed") {
          if (e.id) delete pend[e.id];
          if (G.MTilawa && G.MTilawa.accept && !G.MTilawa.accept(e)) { checkEnd(); return; }   /* خطأ طفيف يتجاوز عنه مستوى التدقيق المختار */
          w = wordAt(e.location); if (!w || bad[w.a]) { checkEnd(); return; }
          bad[w.a] = 1; eng.err++; for (j = w.a; j < w.b; j++) mark[j] = 2; beep(); lastT = Date.now();
        } else if (e.type === "checker" && (e.state === "resolved" || e.state === "uncertain")) {   /* resolved: أعاد القارئ الكلمة فصحّحها */
          if (e.id) delete pend[e.id];
          if (e.state === "resolved") { fixW(wordAt(e.location)); lastT = Date.now(); } else { checkEnd(); return; }
        } else return;
        paint(items, eng, mark, $("ikAy"));
        checkEnd();
      }

      function finish(ok) {
        if (done) return; done = true; clearInterval(iv); clearTimeout(endT); if (MIC) MIC.listen(null); if (ses) ses.dispose(); if (wide) { try { wide.dispose(); } catch (x) {} wide = null; } CUR = null;
        if (!dead(sid)) { box = $("ikAy"); box.classList.remove("ok", "bad"); box.classList.add(ok ? "ok" : "bad"); revealRest(items, box, ok); }
        resolve({ ok: ok, done: ok ? keys.length : P.ends.filter(function (x) { return x <= eng.hi; }).length });
      }
      function judge() { finish(eng.hi >= n && eng.err <= allowed(n)); }
      /* ننهي الجلسة ليحسم المحرك ما بقي (آخر الكلمات والأخطاء المعلّقة) ثم نحكم */
      function close() {
        if (done || ending) return; ending = true; if (MIC) MIC.listen(null);
        if (!ses) return judge();
        setTimeout(judge, 1200);
        ses.end().then(judge, judge);
      }
      /* Tilawa لم يلتقط شيئًا أو تعطّل: نكمل هذا الاختبار والباقي بتعرّف المتصفح بدل أن تبقى الكلمات مخفية. الميكروفون يُغلق ليتفرّغ للمتصفح */
      function toBrowser() {
        if (done || dead(sid) || isOff() || !C() || !(G.SpeechRecognition || G.webkitSpeechRecognition)) return false;
        dbg("-> browser engine");
        done = true; clearInterval(iv); clearTimeout(endT); if (MIC) MIC.listen(null); try { if (ses) ses.dispose(); } catch (x) {} try { if (wide) wide.dispose(); } catch (x) {} wide = null; CUR = null; T.til = false;
        closeMic();
        resolve(chanceRun(sid, keys, "", P, items)); return true;
      }
      /* شبكة أوسع: تلاوة حرة بلا نطاق محدد، تكشف الآية والكلمة أينما كان القارئ، ونعرض ما يقع منها في الآيات المطلوبة */
      function wideOpen() {
        if ((G.MTilawa.weak && G.MTilawa.weak()) || wide || done || ending || !til0) return;
        try { wide = til0.startFreeRecitation({}); wide.subscribe(onEvent); dbg("wide session opened"); } catch (x) { wide = null; dbg("wide failed " + x); }
      }
      function fail(e) {
        var perm = e && (e.name === "NotAllowedError" || e.name === "SecurityError");
        dbg("fail " + ((e && (e.name || e.message)) || e));
        /* السبب الحقيقي والمرحلة التي فشل فيها المحرك، ليمكن تشخيصه من صورة الشاشة */
        if (!perm) ENGERR = "[" + step + "] " + String((e && e.name) || "") + ": " + String((e && e.message) || e || "").slice(0, 220) +
          " {cr" + ((String((G.navigator && G.navigator.userAgent) || "").match(/Chrome\/(\d+)/) || [])[1] || "?") + " weak" + (G.MTilawa && G.MTilawa.weak && G.MTilawa.weak() ? 1 : 0) + "}";
        if (!perm && toBrowser()) return;
        if (T) T.fatal = e && (e.name === "NotAllowedError" || e.name === "SecurityError") ? "اسمح للموقع باستخدام الميكروفون ثم أعد المحاولة." : "تعذّر تشغيل محرك التسميع المنزَّل" + (isOff() ? " وأنت بلا إنترنت." : ".") + " أرسل صورة لهذه الرسالة مع السبب: " + ENGERR; finish(false); }
      CUR = { finish: finish };
      /* الشريط والإصغاء يبدآن فورًا: الصوت يُخزَّن مؤقتًا حتى تجهز الجلسة ثم يُمرَّر كله، فلا تضيع كلمة ولا ينتظر المستخدم تجهيز المحرك */
      var q = [];
      function tick() {
        var el = Date.now() - start; setBar("ikTm", 100 - el / lim * 100);
        if (el > lim || (seen && Date.now() - lastT > (n > 40 ? 7000 : 5500))) close();
        if (!seen && !ending && !done) watch();
      }
      /* مراقب: ما دام لم يُكشف شيء نسجّل حال الميكروفون والمحرك، ونتدرّج: شبكة أوسع ثم تعرّف المتصفح */
      var lastLog = 0;
      function watch() {
        var now = Date.now(), since = now - listenAt;
        if (now - lastLog >= 2000) { lastLog = now; dbg("mic chunks=" + chunks + " peak=" + peak.toFixed(3) + " ses=" + !!ses + " events=" + evN + " q=" + q.length); }
        if (stage === 0 && ses && voiceAt && now - voiceAt > 6000) { stage = 1; dbg("no position after voice: widen"); wideOpen(); }
        if (stage < 2 && ((voiceAt && now - voiceAt > 13000) || (!chunks && since > 9000))) { stage = 2; if (!toBrowser()) dbg("no browser fallback available"); }
      }
      listenAt = start = lastT = Date.now();
      iv = setInterval(tick, 250); tick();
      MIC.listen(function (pcm, rate) {
        if (done || ending) return;
        chunks++; var pk = 0, i2; for (i2 = 0; i2 < pcm.length; i2 += 8) { var a2 = pcm[i2] < 0 ? -pcm[i2] : pcm[i2]; if (a2 > pk) pk = a2; }
        if (pk > peak) peak = pk; if (pk > .03 && !voiceAt) { voiceAt = Date.now(); dbg("voice detected"); }
        if (wide) wide.pushAudio(pcm, rate).catch(function () {});
        if (ses) ses.pushAudio(pcm, rate).catch(function (x) { step = "audio"; dbg("pushAudio err " + ((x && x.message) || x)); if (!done && !ending) fail(x); });
        else if (q.length < 300) q.push([pcm, rate]);
      });
      MIC.ready.then(function () { dbg("mic ready"); step = "load"; return G.MTilawa.load(); }).then(function (til) {
        if (done) return; til0 = til; step = "session"; dbg("engine ready, session " + surah + ":" + Math.min.apply(null, ayahs) + "-" + Math.max.apply(null, ayahs));
        ses = til.startMemorization({ surah: surah, fromAyah: Math.min.apply(null, ayahs), toAyah: Math.max.apply(null, ayahs) }, G.MTilawa.policy());
        ses.subscribe(onEvent);
        q.splice(0).forEach(function (c) { ses.pushAudio(c[0], c[1]).catch(function () {}); });
      }).catch(function (e) { fail(e); });
    });
  }
  function chanceRun(sid, keys, label, P, items) {
    dbg("view ready items=" + items.length); dbgBox("now"); setTimeout(function () { dbgBox("after2s"); }, 2000);
    if (T.til) return tilRun(sid, keys, P, items);
    return new Promise(function (resolve) {
      var n = P.E.length, allow = allowed(n), start = Date.now(), lim = Math.min(300000, 15000 + 1500 * n),
        lastT = Date.now(), seen = false, done = false, rec = null, iv = null, mark = [], core = C(), eng = new core.Engine(P.EO, { start: 0 });
      var box = $("ikAy"); paint(items, eng, mark, box);
      items.onSwap = function () { if (!done) paint(items, eng, mark, $("ikAy")); };
      function good() { return eng.hi >= n && eng.err <= allow; }
      function finish(ok) {
        if (done) return; done = true; clearInterval(iv); if (rec) rec.stop(); CUR = null;
        if (!dead(sid)) { box.classList.remove("ok", "bad"); box.classList.add(ok ? "ok" : "bad"); revealRest(items, box, ok); }
        resolve({ ok: ok, done: ok ? keys.length : P.ends.filter(function (e) { return e <= eng.hi; }).length });
      }
      CUR = { finish: finish };
      rec = listen(function (T0, from, fin) {
        if (done) return { used: 0 };
        var out = eng.feed(T0, from, fin);
        if (T0.length > from) { seen = true; lastT = Date.now(); }
        out.ev.forEach(function (v) { mark[v.i] = v.ok ? 1 : 2; if (!v.ok) beep(); });
        paint(items, eng, mark, box);
        if (eng.done && eng.err <= allow) finish(good());   /* إن بقي خطأ يُسقط الاختبار فنُمهل القارئ ليعيد القراءة ويصحّح (تنهيه مهلة السكوت أدناه) */
        return out;
      }, function (err) {
        if (err === "network") NETBAD = true;
        T && (T.fatal = err === "network" && canLocal() ? "انقطع الإنترنت. اضغط «ابدأ الاختبار» مرة أخرى ليعمل المحرك المنزَّل على جهازك." : err === "not-allowed" || err === "service-not-allowed" ? "اسمح للموقع باستخدام الميكروفون ثم أعد المحاولة."
          : "تعذّر التعرّف الصوتي. تأكد من اتصالك بالإنترنت ثم أعد المحاولة.");
        finish(false);
      });
      if (!rec) { T && (T.fatal = "هذا المتصفح لا يدعم التعرّف الصوتي. استخدم Chrome أو Edge أو Safari."); return finish(false); }
      iv = setInterval(function () {
        var el = Date.now() - start; setBar("ikTm", 100 - el / lim * 100);
        if (el > lim || (seen && Date.now() - lastT > (eng.done ? 3500 : (n > 40 ? 7000 : 5500)))) finish(good());
      }, 250);
    });
  }

  async function runTest(sid, i) {
    var pr = T.prompts[i], keys = [], d, res, done, pass, failK;
    $("ikNo").textContent = "الاختبار " + AR(i + 1) + " من " + AR(T.prompts.length);
    $("ikSc").textContent = "الصحيح: " + AR(T.score) + " من " + AR(i);
    setBar("ikPg", i / T.prompts.length * 100); setBar("ikTm", 0);
    $("ikAy").className = "ik-ay"; $("ikAy").innerHTML = "";
    if (!CFG.na) setSt("🎧 " + gn("استمع", "استمعي") + " إلى الآية…");
    var first = CFG.na && CFG.sh === "first", from = first ? pr.k : pr.k + 1;   /* مع الكلمة الأولى يقرأ الآية نفسها من أولها */
    $("ikQ").textContent = "";
    for (d = first ? 0 : 1; d <= pr.len; d++) keys.push(keyOf(pr.k + d));
    fonts(fontPages(pagesFor(from, keys.length))).catch(function () {});
    if (T.til) G.MTilawa.load().catch(function () {});   /* تجهيز خطوط الصفحات أثناء تلاوة الآية، فتظهر الخانات المخفية فور انتهاء الشيخ */
    dbg("play start " + keyOf(pr.k) + " reciter=" + CFG.r + " engine=" + CFG.e);
    var dw = setInterval(function () { if (dead(sid)) return clearInterval(dw); if (AU) dbg("audio t=" + AU.currentTime.toFixed(1) + "/" + (+AU.duration || 0).toFixed(1) + " paused=" + AU.paused + " ready=" + AU.readyState + " err=" + (AU.error && AU.error.code)); }, 3000);
    var P0 = prepMulti(keys), items0 = [], box0 = $("ikAy"), v0 = null;
    if (box0) { box0.style.visibility = "hidden"; try { v0 = showView(P0, from, keys.length, items0); } catch (e) { v0 = null; } }   /* تجهيز الخانات أثناء التلاوة فتظهر فور انتهاء الشيخ */
    var heard = true;
    if (CFG.na) {
      var W = prep(keyOf(pr.k)).disp;
      $("ikQ").textContent = first ? W[0].raw + " …" : "﴿ " + W.map(function (w) { return w.raw; }).join(" ") + " ﴾";
      if (first) {   /* نذكر السورة فقط دون رقم الآية */
        var sn = D.s[pr.k], tag = document.createElement("span");
        tag.textContent = "من سورة " + surahName(sn);
        tag.style.cssText = "display:block;width:max-content;max-width:100%;margin:0 auto 8px;padding:4px 16px;border:1px solid var(--acc);border-radius:99px;color:var(--acc);font:700 15px Cairo,Tahoma,sans-serif";
        $("ikQ").insertBefore(tag, $("ikQ").firstChild);
      }
      if (box0) box0.style.visibility = "";
    } else heard = await play(pr.k); clearInterval(dw); dbg("play done heard=" + heard + " dead=" + dead(sid)); if (dead(sid)) return;
    if (!heard) {   /* تعذّر الصوت: نعرض نص الآية ليستمر الاختبار */
      v0 = null; if (box0) box0.style.visibility = "";
      setSt("تعذّر تشغيل الصوت، هذه هي الآية:");
      var pi = await showView(prepMulti([keyOf(pr.k)]), pr.k, 1); if (dead(sid)) return;
      pi.forEach(function (it) { if (it.el) it.el.classList.add("on"); }); $("ikAy").classList.add("ok");
      await wait(4500); if (dead(sid)) return;
    }
    /* الآيات التالية كلها دفعة واحدة، لا آية آية */
    res = await chance(sid, keys, first ? gn("أكمل", "أكملي") + " القراءة من أول هذه الآية" : pr.len > 1 ? gn("أكمل", "أكملي") + " الآيات التي بعدها كلها (" + (pr.len === 2 ? "آيتان" : AR(pr.len) + (pr.len > 10 ? " آية" : " آيات")) + ") دفعة واحدة" : gn("أكمل", "أكملي") + " الآية التي بعدها", pr.k + 1, v0 ? { P: P0, items: items0, v: v0 } : null);
    if (dead(sid) || T.fatal) return;
    done = res.done; pass = res.ok;
    T.res.push({ k: pr.k, len: pr.len, done: done, ok: pass });
    if (pass) { T.score++; setSt("✓ " + gn("أحسنتَ", "أحسنتِ") + "! " + gn("أتممتَ", "أتممتِ") + " الاختبار"); }
    else {
      setSt("✗ هذه هي الآية الصحيحة، " + gn("استمع", "استمعي") + " إليها");
      failK = from + Math.min(done, keys.length - 1);
      if (CFG.na) { setSt("✗ هذه هي الآية الصحيحة"); await wait(4000); } else await play(failK); if (dead(sid)) return;
    }
    $("ikSc").textContent = "الصحيح: " + AR(T.score) + " من " + AR(i + 1);
    await wait(pass ? 1500 : 500);   /* بعد الإجابة الصحيحة تبقى الآيات ظاهرة لحظة قبل الاختبار التالي */
  }

  async function runSession() {
    var sid = ++SID;
    for (var i = 0; i < T.prompts.length; i++) {
      await runTest(sid, i);
      if (dead(sid)) return;
      if (T.fatal) { var m = T.fatal; endSession(); return renderSetup(m); }
    }
    renderSummary();
    silence(); closeMic(); T = null;
  }

  function endSession() { SID++; silence(); if (CUR) { var c = CUR; CUR = null; c.finish(false); } closeMic(); T = null; }

  function renderSummary() {
    var r = T.res, n = r.length, sc = T.score, rows = r.map(function (x, i) {
      var k = x.k;
      return '<div class="ik-row' + (x.ok ? "" : " bad") + '"><span class="ik-no">' + (x.ok ? "✓" : "✗") + "</span><div><b>سورة " + esc(sName(D.s[k])) + " — الآية " + AR(D.a[k]) + "</b><br><span class=\"sub\">صفحة " + AR(pageOf(k)) + " · " + gn("أكملتَ", "أكملتِ") + " " + AR(x.done) + " من " + AR(x.len) + " آيات</span></div></div>";
    }).join("");
    var pc = n ? sc / n : 0, msg = pc === 1 ? "ما شاء الله! حفظ متقن." : (pc >= .7 ? "ممتاز، حفظك جيد. راجع المواضع المعلّمة." : "تحتاج مراجعة أكثر للمواضع المعلّمة، وفقك الله.");
    root().innerHTML = '<div class="card"><h2>نتيجة الاختبار</h2><div class="ik-big">' + AR(sc) + " / " + AR(n) + '</div><p class="sub" style="text-align:center">' + msg + "</p>" +
      '<div style="margin-top:10px">' + rows + "</div>" +
      '<div class="row"><button class="p" id="ikAgain">اختبار جديد</button><button id="ikBack">تغيير الإعدادات</button></div></div>';
  }

  function start() {
    var off = isOff(), local = !!CFG.off || off || (NETBAD && canLocal());
    if (off && !CFG.na && !CFG.off) return renderSetup("أنت بلا إنترنت. اختر «بصوت قارئ (بلا إنترنت)» أو «بدون قارئ».");
    if (local && !canLocal()) {
      if (!off && G.MTilawa && G.MTilawa.supported()) return G.MTilawa.ask().then(function (r) {
        if (r === "downloaded" || r === "ready") renderSetup("تم تنزيل المحرك ✓ اضغط «ابدأ الاختبار» للبدء.");
      });
      return renderSetup("التسميع بلا إنترنت يحتاج «محرك التسميع الذكي». اتصل بالإنترنت ونزّله من «الإعدادات» مرة واحدة.");
    }
    var R = scopeRange(); if (!R && fullScope()) return renderSetup("السور المختارة ليست في تلاوة هذا الشيخ، فاختر غيرها أو قارئًا آخر.");
    if (!R) return renderSetup(CFG.sc === "mine" || useMine() ? "حدّد حفظك أولًا من «اليوم ← تعديل موضع حفظي»." : "لا توجد آيات كاملة في هذا النطاق.");
    var br = !local && CFG.e === "tilawa" && !!G.MTilawa && !!G.MTilawa.tip && G.MTilawa.tip();   /* لم يُنزَّل المحرك: محرك المتصفح مع تنبيه */
    if (!local && !br && needTil()) {   /* لم يُنزَّل المحرك بعد: نسأل المستخدم. إن اختار المتصفح بدأنا به، وإن نزّله ضغط «ابدأ» مجددًا (الميكروفون يشترط نقرة جديدة) */
      return G.MTilawa.ensure().then(function (r) {
        if (r === "browser" || r === "ready") start();
        else if (r === "downloaded") renderSetup("تم تنزيل المحرك ✓ اضغط «ابدأ الاختبار» للبدء.");
      });
    }
    /* تهيئة الصوت داخل نقرة المستخدم (تشترطه بعض المتصفحات) */
    if (!AU) { AU = new Audio(); AU.preload = "auto"; try { AU.setAttribute("playsinline", ""); AU.setAttribute("webkit-playsinline", ""); } catch (e) {} }
    try { AU.src = "data:audio/wav;base64,UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"; var pp = AU.play(); if (pp && pp.catch) pp.catch(function () {}); } catch (e) {}
    ac();   /* تهيئة صافرة الخطأ داخل النقرة */
    closeMic(); var til = local || useTil(); if (til) MIC = G.MTilawa.openMic(); if (til) G.MTilawa.load().catch(function () {});   /* يُجهَّز المحرك الآن لا عند بدء الإصغاء */
    if (!C()) return renderSetup("تعذّر تحميل محرّك الإصغاء. أعد فتح التطبيق ثم حاول مجددًا.");
    loadText(function (ok) {
      if (!ok) return renderSetup("ملف النص غير موجود: ضع data/quran-text.json.");
      var pr = pick(CFG.n, CFG.c, R, CFG.m);
      if (!pr.length) return renderSetup(CFG.off && !useMine() ? "اختر سورة منزَّلة أطول." : CFG.sc === "mine" ? "محفوظك قليل لإجراء اختبار. أضف صفحات أكثر ثم أعد المحاولة." : "النطاق المختار قصير جدًا لإجراء اختبار. وسّعه ثم أعد المحاولة.");
      function begin() { T = { prompts: pr, res: [], score: 0, fatal: "", til: til, local: local }; renderRun(); runSession(); }
      begin();   /* لا انتظار: المحرك يُنزَّل ويُجهَّز في الخلفية منذ فتح التطبيق، ويلتقطه الاختبار حين يحتاجه */
    });
  }

  /* ===== الأحداث ===== */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#t-test button"); if (!b) return;
    if (b.dataset.e) { CFG.e = b.dataset.e; saveCfg(); [].forEach.call($("ikE").children, function (x) { x.setAttribute("aria-pressed", x === b); }); engHint(); return; }
    if (b.dataset.na) { CFG.na = b.dataset.na === "1"; CFG.off = b.dataset.na === "2"; saveCfg(); return renderSetup(); }
    if (b.dataset.dr) { CFG.or = b.dataset.dr; GETMSG = ""; saveCfg(); return paintDL(); }
    if (b.dataset.more) {   /* إلى صفحة تنزيل التلاوات */
      if (G.Mushafi) { G.Mushafi.open(); if (G.MQOffline && G.MQOffline.show) G.MQOffline.show(); }
      return;
    }
    if (b.dataset.om) { CFG.om = b.dataset.om === "1"; saveCfg(); return paintDL(); }
    if (b.dataset.grab) return grab();
    if (b.dataset.ds) { CFG.dx[b.dataset.ds] = !CFG.dx[b.dataset.ds]; saveCfg(); b.setAttribute("aria-pressed", String(!CFG.dx[b.dataset.ds])); $("ikGo").disabled = !scopeRange(); return; }
    if (b.dataset.sh) { CFG.sh = b.dataset.sh; saveCfg(); return renderSetup(); }
    if (b.dataset.n) { CFG.n = +b.dataset.n; saveCfg(); [].forEach.call($("ikN").children, function (x) { x.setAttribute("aria-pressed", x === b); }); return; }
    if (b.dataset.m) { CFG.m = b.dataset.m === "page" ? "page" : "count"; saveCfg(); [].forEach.call($("ikM").children, function (x) { x.setAttribute("aria-pressed", x === b); }); $("ikCBox").classList.toggle("hide", CFG.m === "page"); return; }
    if (b.dataset.c) { CFG.c = +b.dataset.c; saveCfg(); [].forEach.call($("ikC").children, function (x) { x.setAttribute("aria-pressed", x === b); }); return; }
    if (b.dataset.r) {
      if (b.parentNode.classList.contains("ik-car") && !b.classList.contains("ik-ctr")) return (b.parentNode._usr = 1, carCenter(b.parentNode, b, true));   /* على الآيفون: الضغط على بطاقة جانبية يُحضرها للمنتصف أولًا */
      if (b.classList.contains("ik-gifted")) return giftTap(b, e);   /* ما دامت مغلّفة: لا تُختار حتى تُفتح بضغطتين */
      var R = recOf(b.dataset.r);
      if (R.kind !== "sura") { CFG.r = R.id; saveCfg(); return renderSetup(); }
      b.disabled = true;   /* قارئ بملف سورة: نتأكد من وجود جدول توقيت آياته قبل اعتماده */
      return loadTimings(R).then(function () { CFG.r = R.id; saveCfg(); renderSetup(); }, function () { renderSetup("جدول توقيت آيات «" + R.name + "» غير موجود بعد (" + R.tm + ")، فبقي القارئ السابق."); });
    }
    if (b.dataset.sc) { CFG.sc = b.dataset.sc; saveCfg(); return renderScope(); }
    if (b.dataset.ex) { CFG.ex.splice(+b.dataset.ex, 1); saveCfg(); return renderScope(); }
    if (b.id === "ikAdd") { CFG.ex = chosen(); saveCfg(); return renderScope(); }
    if (b.id === "ikGo" || b.id === "ikAgain") return start();
    if (b.id === "ikBack") return renderSetup();
    if (b.id === "ikSk") { if (CUR) CUR.finish(false); return; }
    if (b.id === "ikQt") { endSession(); return renderSetup(); }
  });

  document.addEventListener("change", function (e) {
    var id = e.target && e.target.id;
    if (id === "ikAdS") { WANT = +e.target.value; GETMSG = ""; return paintDL(); }
    if ((id === "ikA" || id === "ikB") && e.target.closest("#t-test")) setRange(id === "ikA" ? 0 : 1, e.target.value);
  });

  /* مشغّل آية مستقل يستعمله «مصحفي» بقرّاء «اختباري» أنفسهم */
  var PA = null, PB = null, PT = 0, PIV = 0, PAUSED = false;
  var QUIET = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==";
  function mkAu() { var x = new Audio(); x.preload = "auto"; x.setAttribute("playsinline", ""); return x; }
  function ayStop() { PT++; PAUSED = false; clearInterval(PIV); [PA, PB].forEach(function (x) { if (x) { x.onended = x.onerror = x.onloadedmetadata = null; x.pause(); x.muted = false; } }); }
  /* تلاوة متواصلة من الآية (s,a): مشغّلان، أحدهما يتلو والآخر يحمّل المقطع التالي مسبقًا. one = آية واحدة فقط */
  /* إيقاف مؤقت واستئناف من الموضع نفسه */
  function ayPause(on) {
    if (!PA) return;
    PAUSED = !!on;
    if (on) PA.pause(); else { var p = PA.play(); if (p && p.catch) p.catch(function () {}); }
  }
  /* opt (اختياري): to = آخر آية {s,a}؛ times = عدد مرات تلاوة النطاق (٠ = بلا توقف)؛ onRound(n) عند بدء كل مرة */
  function ayPlay(id, s, a, count, one, onAyah, done, only, opt) {
    ayStop();
    var to = opt && opt.to, times = opt && opt.times !== undefined ? opt.times : 1, round = 1;
    var R = recOf(id), tok = PT, sura = R.kind === "sura", TM = null;
    if (!PA) { PA = mkAu(); PB = mkAu(); }
    function fin(ok) { if (tok !== PT) return; ayStop(); if (done) done(ok); }
    if (lacks(R, s)) return fin("na");
    /* b = البسملة قبل أول السورة (لملفات الآيات فقط) */
    function seg(s, a, b) { return { s: s, a: a, b: b, url: sura ? R.url(s) : R.base + (b ? "001001" : pad3(s) + pad3(a)) + ".mp3" }; }
    function open(s) { return seg(s, 1, !sura && s !== 1 && s !== 9); }
    function after(g) {
      if (one) return null;
      if (g.b) return seg(g.s, 1);
      if (to && (g.s > to.s || (g.s === to.s && (sura || g.a >= to.a)))) return again();
      if (!sura && g.a < count(g.s)) return seg(g.s, g.a + 1);
      return !only && g.s < 114 && !lacks(R, g.s + 1) ? open(g.s + 1) : (to ? again() : null);   /* only = تتوقف بنهاية السورة */
    }
    /* أول النطاق من جديد إن بقي تكرار */
    function again() {
      if (times && round >= times) return null;
      var g = a === 1 ? open(s) : seg(s, a); g.r = 1; return g;
    }
    function run(g) {
      var last = -1, still = 0, shown = 0, at = g.a, end = 0, stop = 0, ready = !sura, nx = after(g);
      function show(n) { if (n !== shown) { shown = n; onAyah(g.s, n); } }
      function next() {
        if (tok !== PT) return;
        clearInterval(PIV); PA.onended = PA.onerror = PA.onloadedmetadata = null; PA.pause();
        if (!nx) return fin(true);
        if (nx.r && opt.onRound) opt.onRound(++round); else if (nx.r) round++;
        var x = PA; PA = PB; PB = x; run(nx);
      }
      PA.muted = sura && (g.a > 1 || one);
      PA.onended = next; PA.onerror = function () { fin(false); };
      if (PA.getAttribute("src") !== g.url) PA.src = g.url;
      else try { PA.currentTime = 0; } catch (e) {}
      var p = PA.play(); if (p && p.catch) p.catch(function () { fin(false); });
      show(g.a);
      if (nx && nx.url !== g.url) { PB.src = nx.url; PB.load(); }
      PIV = setInterval(function () {
        if (PAUSED) return;
        if (PA.currentTime === last) { if (++still > 200) return fin(false); } else { still = 0; last = PA.currentTime; }
        if (!sura || !ready || PA.seeking) return;
        if (one) { if (PA.currentTime >= end - .02) fin(true); return; }
        if (stop && PA.currentTime >= stop - .02) { next(); return; }   /* نهاية النطاق داخل ملف السورة */
        while (at < count(g.s) && TM[at] !== undefined && PA.currentTime >= TM[at]) at++;
        show(at);
      }, 100);
      if (sura) loadTimings(R).then(function (tm) {
        if (tok !== PT) return;
        TM = tm[g.s]; if (!TM) return fin(false);
        var st = TM[g.a - 1]; end = TM[g.a];
        if (to && g.s === to.s && to.a < count(g.s)) { stop = TM[to.a]; var te = tm._e && tm._e[g.s + ":" + to.a]; if (te > TM[to.a - 1]) stop = te; }
        if (tm._e && tm._e[g.s + ":" + g.a] > st) end = tm._e[g.s + ":" + g.a];
        function seek() { PA.onloadedmetadata = null; if (g.a > 1 || one) PA.currentTime = st; PA.muted = false; ready = true; }
        if (PA.readyState >= 1) seek(); else PA.onloadedmetadata = seek;
      }).catch(function () { fin(false); });
    }
    /* تفعيل المشغّل الثاني داخل اللمسة نفسها (شرط في الآيفون) */
    PB.src = QUIET; var q = PB.play(); if (q && q.catch) q.catch(function () {});
    run(a === 1 && !one ? open(s) : seg(s, a));
  }
  G.IkAudio = { play: ayPlay, stop: ayStop, pause: ayPause, list: function () { return RECS.map(function (r) { return { id: r.id, name: r.name, img: r.img, tm: r.tm, no: r.no }; }); },
    /* روابط ملفات سورة (للتنزيل). قارئ الآيات: البسملة ثم كل آية */
    files: function (id, s, n) { var R = recOf(id), a, out = []; if (R.kind === "sura") return [R.url(s)]; if (s !== 1 && s !== 9) out.push(R.base + "001001.mp3"); for (a = 1; a <= n; a++) out.push(R.base + pad3(s) + pad3(a) + ".mp3"); return out; } };

  G.Ikhtibar = {
    /* لهدية الشيوخ الجدد: قائمتهم، واعتماد من يختاره المستخدم */
    reciters: function (ids) { return ids.map(function (id) { var r = recOf(id); return { id: r.id, name: r.name, sub: r.sub, img: r.img }; }); },
    choose: function (id) { CFG.r = recOf(id).id; CFG.na = false; CFG.off = false; saveCfg(); if (!T && $("ikR")) renderSetup(); },
    open: function () { if (!D) D = buildMap(); if (D && CFG.off) scanDL(); probe(); if (!T) renderSetup(D ? "" : "تعذّر تحميل بيانات المصحف."); try { if (useTil()) G.MTilawa.prefetch(); if (!(G.MTilawa && G.MTilawa.weak && G.MTilawa.weak())) loadText(function () {}); } catch (e) {} },
    leave: function () { if (!T) closeMic(); if (T) { endSession(); renderSetup(); } },
    _t: { state: function () { return T; }, prep: prep, prepMulti: prepMulti, pick: pick, buildMap: function () { D = buildMap(); return D; }, memRange: memRange, scopeRange: scopeRange, span: span, cfg: CFG, HIZB: HIZB, setText: function (q) { Q = q; }, pageOf: pageOf, keyOf: keyOf, play: function (k) { return play(k); }, playOnce: function (k) { return playOnce(k); }, renderRun: renderRun, initAU: function () { if (!AU) { AU = new Audio(); AU.preload = "auto"; } }, setSID: function () { return SID; }, auErr: function () { return AUERR; } }
  };
})(typeof window !== "undefined" ? window : globalThis);
