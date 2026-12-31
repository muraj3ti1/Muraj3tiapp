/* مصحفي — قراءة المصحف كاملًا على الشاشة، مع شريط إعدادات وبحث في الآيات.
   يعتمد على بيانات الصفحات المضمّنة في الصفحة (window.QV4) وخطوط fonts/pNNN.woff ونص data/quran-text.json للبحث.
   لا يكتب في التخزين إلا مفتاحين جديدين: mshf_set (الإعدادات) وmshf_pg (آخر صفحة)، ولا يمسّ أي مفتاح قائم. */
(function (G) {
  "use strict";
  var NODE = typeof module !== "undefined" && module.exports;
  var EN = !NODE && G.LANG === "en";
  var AD = "٠١٢٣٤٥٦٧٨٩";
  function num(n) { n = String(n); return EN ? n : n.replace(/\d/g, function (d) { return AD.charAt(+d); }); }

  var TX = {
    ar: { menu: "القائمة", fill: "ملء الشاشة بلا فراغات", lay: "تخطيط المصحف وترتيب الصفحات", layA: "الأساسي", layB: "مصحف المدينة ١٤٠٥هـ (١٥ سطرًا)", layC: "مصحف الأحكام (أسماء التجويد فوق الكلمات)", layNote: "يغيّر توزيع الكلمات على الأسطر وحدود بعض الصفحات. نص الآيات واحد في الاثنين.", seg1: "قرآني", seg2: "مصحفي", back: "رجوع", search: "بحث", settings: "الإعدادات", juz: "الجزء", page: "صفحة", ayah: "آية",
      title: "المصحف", zin: "تكبير", zout: "تصغير", zreset: "إعادة الحجم الأصلي", sTitle: "إعدادات المصحف", colors: "ألوان التجويد", bg: "خلفية الصفحة", paper: "ورقي", white: "أبيض", night: "ليلي", black: "أسود",
      view: "عرض الصفحة", full: "كاملة على الشاشة", scroll: "ملء العرض", info: "إظهار رأس الصفحة وتذييلها", awake: "إبقاء الشاشة مضيئة", reset: "إعادة الضبط", done: "تم",
      ph: "ابحث عن كلمة في القرآن…", res: "نتيجة", more: "عرض المزيد", none: "لا توجد نتائج", min: "اكتب حرفين على الأقل", prep: "جارٍ تجهيز البحث…",
      loadFail: "تعذّر تحميل نص القرآن للبحث. تحقق من الاتصال ثم أعد المحاولة.", fontFail: "تعذّر تحميل خط هذه الصفحة. تحقق من الاتصال.", retry: "إعادة المحاولة",
      surah: "السورة", juzSel: "الجزء", prev: "الصفحة السابقة", next: "الصفحة التالية", slider: "رقم الصفحة", close: "إغلاق",
      auto: "تلقائي", frame: "لون الإطار", size: "حجم الخط", lsp: "تباعد الأسطر", big: "كبير", mid: "متوسط", sml: "صغير", tight: "متقارب", norm: "عادي", loose: "متباعد", none: "بدون",
      green: "أخضر", gold: "ذهبي", blue: "أزرق", brown: "بني", cream: "ورقي", sand: "بيج", mint: "أخضر فاتح", gray: "رمادي",
      noteQ: "قرآني: للمراجعة والحفظ والتسميع، بألوان التجويد ومهامك اليومية.", noteM: "مصحفي: للقراءة فقط، صفحة كاملة على الشاشة مع بحث وإعدادات.",
      autoTurn: "قلب الصفحة تلقائيًا عند إنهاء القراءة", turning: "ننتقل إلى الصفحة التالية…", tilReady: "المحرك جاهز. اضغط الميكروفون للبدء.", mRead: "قراءة", mStudy: "حفظ", mReview: "مراجعة", mTasmee: "تسميع", today: "مهام اليوم", guide: "دليل التجويد", goto: "الانتقال إلى", hifzPos: "موضع حفظي", rvPos: "موضع مراجعتي", lastRead: "آخر قراءة", go: "اذهب", pageNo: "رقم الصفحة", rep: "التكرار", repAdd: "+١ تكرار", repHint: "كرّر الصفحة ٩ مرات للحفظ", repDone: "اكتملت ٩ تكرارات", ayah: "آية", robotDef: "المسمّع الآلي", micHintF: "اضغطي الميكروفون وسمّعي من حفظك",  showAll: "أظهر الكل", hideAll: "أخفِ الكل", nextAya: "الآية التالية", revealPage: "اكشف", okBtn: "بلا خطأ", badBtn: "أخطأت", lastTas: "آخر تسميع", tasOk: "بلا خطأ", tasBad: "بأخطاء", mic: "ابدأ", micStop: "إيقاف", from: "ابدأ من", anyPos: "اقرأ من أي موضع في الصفحة وسأتابعك من حيث تبدأ…", micHint: "اضغط الميكروفون وسمّع من حفظك", listening: "أسمعك… ", words: "كلمة", errs: "أخطاء", stopped: "تم الإيقاف", doneOk: "أحسنت! أتممت الصفحة بلا أخطاء ✓", doneErr: "أتممت الصفحة، وعدد الأخطاء: %n", noSR: "متصفحك لا يدعم التعرّف على الصوت. جرّب Chrome، أو استخدم التسميع اليدوي.", micDenied: "لم يُسمح باستخدام الميكروفون. فعّله من إعدادات المتصفح.", srErr: "تعذّر التعرّف على الصوت. تحقق من الإنترنت، أو نزّل محرك التسميع الذكي من «الإعدادات» ليعمل بلا إنترنت.", prepText: "جارٍ تجهيز النص…", textFail: "تعذّر تحميل نص القرآن اللازم للتسميع الآلي.", finStudy: "أنهيت حفظي", finReview: "أنهيت مراجعتي", finTasmee: "أنهيت تسميعي", wPart: "كم أنهيت؟", wRead: "قراءة", wAuto: "مع المسمّع الآلي", wTitle: "ورد اليوم", wFin: "أنهيت وردي", wUndo: "إلغاء", wDone: "سُجّل وردك اليوم", wLast: "أتممت صفحات وردك — اضغط «أنهيت وردي»", wHint: "اقرأ بصوتك وسأتابعك كلمةً كلمة", wGo: "اذهب إلى وردي", wPg: "صفحة", wOf: "من", wMap: "خريطة الحصاد", wMore: "متابعة القراءة", wSec: "وردك الموسمي", finUndo: "إلغاء", yourSec: "هذا قسمك الحالي", optional: "اختياري", recorded: "سُجّل", dayDone: "وأنهيت يومك كاملًا 🎉", noPlan: "لم تضبط موضع حفظك بعد، فلا توجد مهام لليوم.", taskRead: "اقرأ", taskReview: "راجع", taskTasmee: "سمّع", taskAuto: "آلي", kahfSet: "تذكير سورة الكهف كل جمعة", kahfT: "جمعة مباركة", kahfH: "قال ﷺ: «مَنْ قَرَأَ سُورَةَ الْكَهْفِ يَوْمَ الْجُمُعَةِ أَضَاءَ لَهُ مِنَ النُّورِ مَا بَيْنَ الْجُمُعَتَيْنِ»", kahfSrc: "رواه الحاكم والبيهقي وصححه الألباني", kahfGo: "اقرأها الآن", kahfLater: "لاحقًا" },
    en: { menu: "Menu", fill: "Fill the screen (no gaps)", lay: "Mushaf layout and page order", layA: "Default", layB: "Madinah Mushaf (1405 AH), 15 lines", layC: "Tajweed rule names above words", layNote: "Changes how words are split into lines and where some pages begin. The verse text is the same in both.", seg1: "Quran", seg2: "My Mushaf", back: "Back", search: "Search", settings: "Settings", juz: "Juz", page: "Page", ayah: "Verse",
      title: "Mushaf", zin: "Zoom in", zout: "Zoom out", zreset: "Reset zoom", sTitle: "Mushaf settings", colors: "Tajweed colours", bg: "Page background", paper: "Paper", white: "White", night: "Night", black: "Black",
      view: "Page view", full: "Whole page", scroll: "Full width", info: "Show page header and footer", awake: "Keep screen on", reset: "Reset", done: "Done",
      ph: "Search a word in the Quran…", res: "results", more: "Show more", none: "No results", min: "Type at least two letters", prep: "Preparing search…",
      loadFail: "Could not load the Quran text for search. Check your connection and try again.", fontFail: "Could not load this page's font. Check your connection.", retry: "Retry",
      surah: "Surah", juzSel: "Juz", prev: "Previous page", next: "Next page", slider: "Page number", close: "Close",
      auto: "Auto", frame: "Frame colour", size: "Text size", lsp: "Line spacing", big: "Large", mid: "Medium", sml: "Small", tight: "Tight", norm: "Normal", loose: "Loose", none: "None",
      green: "Green", gold: "Gold", blue: "Blue", brown: "Brown", cream: "Cream", sand: "Sand", mint: "Mint", gray: "Gray",
      noteQ: "Qurani: for review, memorisation and recitation, with tajweed colours and your daily tasks.", noteM: "My Mushaf: for reading only, a full page on screen with search and settings.",
      autoTurn: "Turn the page automatically when I finish reading", turning: "Moving to the next page…", tilReady: "Engine ready. Tap the mic to start.", mRead: "Read", mStudy: "Memorize", mReview: "Review", mTasmee: "Recite", today: "Today's tasks", guide: "Tajweed guide", goto: "Go to", hifzPos: "My memorization spot", rvPos: "My review spot", lastRead: "Last read", go: "Go", pageNo: "Page number", rep: "Repetitions", repAdd: "+1 rep", repHint: "Repeat the page 9 times to memorize", repDone: "9 repetitions done", ayah: "Verse", robotDef: "Auto Reciter", micHintF: "Tap the mic and recite from memory",  showAll: "Show all", hideAll: "Hide all", nextAya: "Next verse", revealPage: "Reveal", okBtn: "No mistakes", badBtn: "Mistakes", lastTas: "Last recital", tasOk: "No mistakes", tasBad: "With mistakes", mic: "Start", micStop: "Stop", from: "Start from", anyPos: "Read from anywhere on the page and I will follow you from where you start…", micHint: "Tap the mic and recite from memory", listening: "Listening… ", words: "words", errs: "Mistakes", stopped: "Stopped", doneOk: "Well done! Page completed with no mistakes ✓", doneErr: "Page completed. Mistakes: %n", noSR: "Your browser does not support speech recognition. Try Chrome, or use manual recital.", micDenied: "Microphone access was denied. Enable it in browser settings.", srErr: "Speech recognition failed. Check your connection.", prepText: "Preparing text…", textFail: "Could not load the Quran text needed for auto recital.", finStudy: "I finished memorizing", finReview: "I finished reviewing", finTasmee: "I finished reciting", wPart: "How much did I read?", wRead: "Read", wAuto: "With Auto Reciter", wTitle: "Today's portion", wFin: "I finished my portion", wUndo: "Undo", wDone: "Today's portion recorded", wLast: "You reached the end of your portion — tap “I finished my portion”", wHint: "Read aloud and I will follow you word by word", wGo: "Go to my portion", wPg: "Page", wOf: "of", wMap: "Harvest map", wMore: "Keep reading", wSec: "Seasonal portion", finUndo: "Undo", yourSec: "your current section", optional: "optional", recorded: "Recorded", dayDone: "and you finished your whole day 🎉", noPlan: "You have not set your memorization spot yet, so there are no tasks today.", taskRead: "Read", taskReview: "Review", taskTasmee: "Recite", taskAuto: "Auto", kahfSet: "Friday reminder for Surat Al-Kahf", kahfT: "Blessed Friday", kahfH: "The Prophet ﷺ said: whoever reads Surat Al-Kahf on Friday, a light will shine for him between the two Fridays.", kahfSrc: "Narrated by Al-Hakim and Al-Bayhaqi", kahfGo: "Read it now", kahfLater: "Later" }
  };
  var T = EN ? TX.en : TX.ar;

  /* ===== 1) منطق نقيّ: تطبيع النص، الفهرس، بناء الصفحة، البحث ===== */
  /* هيكل الكلمة للبحث: بلا تشكيل ولا ألف، فيتطابق «الرحمن» مع «ٱلرَّحۡمَٰنِ» و«الصلاة» مع «ٱلصَّلَوٰةَ» */
  function norm(s) {
    return String(s || "")
      .replace(/\u0648\u0670/g, "\u0627")
      .replace(/[\u0640\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
      .replace(/[\u0671\u0622\u0623\u0625]/g, "\u0627")
      .replace(/[\u0649\u06CC]/g, "\u064A").replace(/\u06A9/g, "\u0643")
      .replace(/\u0629/g, "\u0647").replace(/\u0624/g, "\u0648").replace(/\u0626/g, "\u064A").replace(/\u0621/g, "")
      .replace(/[^\u0621-\u064A ]/g, " ")
      .replace(/\u0627/g, "")
      .replace(/\s+/g, " ").trim();
  }
  function juzOf(p) { return Math.min(30, p < 22 ? 1 : Math.floor((p - 2) / 20) + 1); }
  function juzStart(j) { return j <= 1 ? 1 : 20 * j - 18; }

  function pageOfWord(X, w) {
    var ps = X.ps, lo = 0, hi = ps.length - 1, mid;
    while (lo < hi) { mid = (lo + hi + 1) >> 1; if (ps[mid] <= w) lo = mid; else hi = mid - 1; }
    return lo + 1;
  }
  function makeIndex(QV) {
    var n = QV.W.length, s = new Uint8Array(n), a = new Uint16Array(n), m = new Uint8Array(n), ps = [], id = 0, i, k, c, S = 1, A = 0, first = [], keys = {};
    for (i = 0; i < QV.AY.length; i++) {
      A++; if (A > QV.SU[S - 1]) { S++; A = 1; }
      c = QV.AY[i]; first.push(id); keys[S + ":" + A] = i;
      for (k = 0; k < c; k++) { s[id + k] = S; a[id + k] = A; }
      m[id + c - 1] = 1; id += c;
    }
    id = 0; QV.L.forEach(function (L) { ps.push(id); L.forEach(function (v) { if (v > 0) id += v; }); });
    var X = { s: s, a: a, m: m, ps: ps, first: first, keys: keys, spage: [0] };
    for (i = 1; i <= 114; i++) X.spage[i] = pageOfWord(X, first[keys[i + ":1"]]);
    return X;
  }
  function pageOfAyah(X, s, a) { var k = X.keys[s + ":" + a]; return k === undefined ? 1 : pageOfWord(X, X.first[k]); }
  function surahOfPage(X, pg) { for (var i = 114; i >= 1; i--) if (X.spage[i] <= pg) return i; return 1; }
  /* اسم السورة بخط عادي: رموز الرسم العثماني في QV.NM لا تدعمها خطوط الواجهة فتتقطّع الحروف (خط اللوحة في أول السورة منفصل ولا يتأثر) */
  function surahName(QV, s) { return (G.SN && G.SN[s - 1]) || QV.NM[s - 1].replace(/^\u0633\u064F\u0648\u0631\u064E\u0629\u064F\s*/, "").replace(/\u0671/g, "\u0627").replace(/\u06E1/g, "\u0652").replace(/[\u0640\u0670]/g, ""); }

  /* الفاتحة وأول صفحة من البقرة: تُحذف الأسطر الفارغة حول المحتوى ليقع في منتصف الشاشة تمامًا */
  function rowsOf(QV, pg) {
    var L = QV.L[pg - 1]; if (pg > 2) return L;
    var a = 0, b = L.length; while (a < b && L[a] === 0) a++; while (b > a && L[b - 1] === 0) b--;
    return L.slice(a, b);
  }
  /* صفحة المصحف: أسطرها كما في المطبوع (15 موضعًا: سطر كلمات، أو فراغ، أو لوحة سورة، أو بسملة) */
  function pageHTML(QV, X, pg) {
    var L = rowsOf(QV, pg), id = X.ps[pg - 1], mxw = 0, h = "", i;
    L.forEach(function (v) { if (v > mxw) mxw = v; });
    var alt = altLay(), X1 = alt ? idx0() : null, li = -1, ov = null;
    L.forEach(function (v) {
      li++;
      if (v === 0) { h += '<div class="mq-e"></div>'; return; }
      if (v === -1) { h += '<div class="mq-ban"><b role="img" aria-label="' + QV.NM[X.s[id] - 1] + '">' + String.fromCharCode(0xE000 + X.s[id]) + '</b></div>'; return; }
      if (v === -2) { h += '<div class="mq-bsm">\u0628\u0650\u0633\u06E1\u0645\u0650 \u0671\u0644\u0644\u0651\u064E\u0647\u0650 \u0671\u0644\u0631\u0651\u064E\u062D\u06E1\u0645\u064E\u0670\u0646\u0650 \u0671\u0644\u0631\u0651\u064E\u062D\u0650\u064A\u0645\u0650</div>'; return; }
      var end = id + v, cur = "", row = "", last = end - 1,
        center = (pg < 3) || (X.m[last] && X.a[last] === QV.SU[X.s[last] - 1] && v <= mxw * 0.6);
      if (alt && pg > 2) { LAY2C.forEach(function (c) { if (c[0] === pg && c[1] === li) center = !!c[2]; }); }
      for (i = id; i < end; i++) {
        var key = X.s[i] + ":" + X.a[i];
        if (X.m[i]) {
          if (cur) { row += "</span>"; cur = ""; }
          var op2 = alt ? pageOfWord(X1, i) : pg;
          row += '<span class="qw mq-n" role="img" aria-label="' + T.ayah + " " + num(X.a[i]) + '" data-a="' + key + '"' + (op2 !== pg ? ' style="font-family:QPC' + op2 + ',\'Amiri Quran\',serif"' : "") + ">" + QV.W[i] + "</span>";
          continue;
        }
        if (cur !== key) { if (cur) row += "</span>"; row += '<span class="aya-t" data-a="' + key + '">'; cur = key; }
        var op = alt ? pageOfWord(X1, i) : pg;   /* كلمة من صفحة أخرى في التخطيط الأساسي: تُرسم بخط تلك الصفحة */
        row += '<span class="qw"' + (op !== pg ? ' style="font-family:QPC' + op + ',\'Amiri Quran\',serif"' : "") + ">" + QV.W[i] + "</span>";
      }
      if (cur) row += "</span>";
      h += '<div class="mq-l' + (center ? " c" : "") + '">' + row + "</div>"; id = end;
    });
    return h;
  }

  /* فهرس البحث: كل آية بكلماتها الأصلية وهيكلها المطبَّع، مع إسقاط البسملة المدمجة في أول آية */
  function buildSearch(raw) {
    var recs = [];
    Object.keys(raw).forEach(function (k) {
      var p = k.split(":"), s = +p[0], a = +p[1]; if (!s || !a) return;
      var tk = String(raw[k] || "").trim().split(/\s+/).filter(Boolean);
      if (a === 1 && s !== 1 && s !== 9 && tk.length > 4 && norm(tk.slice(0, 4).join(" ")) === "بسم لله لرحمن لرحيم") tk = tk.slice(4);
      var parts = [], map = [], offs = [], lens = [], off = 0;
      tk.forEach(function (t, ix) { var n = norm(t); if (!n) return; parts.push(n); map.push(ix); offs.push(off); lens.push(n.length); off += n.length + 1; });
      recs.push({ s: s, a: a, tk: tk, j: parts.join(" "), map: map, offs: offs, lens: lens });
    });
    recs.sort(function (x, y) { return x.s - y.s || x.a - y.a; });
    return recs;
  }
  function search(recs, q) {
    var qn = norm(q); if (qn.length < 2) return null;
    var out = [], i, ix;
    for (i = 0; i < recs.length; i++) { ix = recs[i].j.indexOf(qn); if (ix >= 0) out.push({ r: recs[i], ix: ix }); }
    return { q: qn, list: out };
  }
  function hitTokens(h, qlen) {
    var r = h.r, set = {}, e = h.ix + qlen;
    r.map.forEach(function (tix, k) { var st = r.offs[k], en = st + r.lens[k]; if (st < e && en > h.ix) set[tix] = 1; });
    return set;
  }

  /* ===== التسميع الآلي: مطابقة ما يُسمع بكلمات الصفحة (منطق نقيّ، يُختبر خارج المتصفح) ===== */
  /* تشابه كلمتين مطبَّعتين: 1 = متطابقتان، 0 = مختلفتان تمامًا (مسافة ليفنشتاين) */
  function wsim(a, b) {
    if (a === b) return 1; if (!a || !b) return 0;
    var n = a.length, m = b.length, p = [], c, i, j, t;
    for (j = 0; j <= m; j++) p[j] = j;
    for (i = 1; i <= n; i++) {
      c = [i];
      for (j = 1; j <= m; j++) { t = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1; c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + t); }
      p = c;
    }
    return 1 - p[m] / Math.max(n, m);
  }
  function tokenize(s) { var n = norm(s); return n ? n.split(" ") : []; }
  var BSMN = "بسم لله لرحمن لرحيم";
  /* السور التي تبدأ بحروف مقطّعة: يقرؤها القارئ أسماءً (ألف لام ميم) فلا تُطابَق بحرفها */
  var MQS = { 2: 1, 3: 1, 7: 1, 10: 1, 11: 1, 12: 1, 13: 1, 14: 1, 15: 1, 19: 1, 20: 1, 26: 1, 27: 1, 28: 1, 29: 1, 30: 1, 31: 1, 32: 1, 36: 1, 38: 1, 40: 1, 41: 1, 42: 1, 43: 1, 44: 1, 45: 1, 46: 1, 50: 1, 68: 1 };
  var LETTER = {};
  ["الف", "لام", "ميم", "صاد", "را", "كاف", "ها", "يا", "عين", "طا", "سين", "حا", "قاف", "نون", "الم", "طه", "يس", "حم", "عسق", "كهيعص"].forEach(function (x) { LETTER[norm(x)] = 1; });

  /* كلمات صفحة المصحف بالترتيب (بلا علامات نهاية الآيات) مع هيكل كل كلمة من نص القرآن.
     إن اختلف عدد كلمات الآية في النص عن عدد رموزها في الخط، تُوزَّع بالنسبة وتُعلَّم «غامضة» فيُتسامح معها. */
  function buildE(QV, X, pg, tokOf) {
    var w0 = X.ps[pg - 1], w1 = pg < 604 ? X.ps[pg] : QV.W.length, E = [], i, s, a, key, k, cnt, off, tk, n, fz;
    for (i = w0; i < w1; i++) {
      if (X.m[i]) continue;
      s = X.s[i]; a = X.a[i]; key = s + ":" + a; k = X.keys[key]; cnt = QV.AY[k] - 1; off = i - X.first[k]; tk = tokOf && tokOf[key]; fz = false; n = "";
      if (tk && tk.length) {
        if (tk.length === cnt) n = tk[off]; else { n = tk[Math.min(tk.length - 1, Math.floor(off * tk.length / cnt))]; fz = true; }
      } else fz = true;
      E.push({ i: i, s: s, a: a, key: key, n: n || "", af: off === 0, fz: fz, mq: off === 0 && !!MQS[s] && (a === 1 || (s === 42 && a === 2)) });
    }
    return E;
  }

  /* ===== المحرّك: يستقبل كلمات مسموعة ويقدّم مؤشّر الكلمة المتوقَّعة =====
     feed(T, from, fin) يعالج T[from..] ويعيد {used: كم رمزًا استُهلك، ev: [{i, ok, fix}]}.
     النتائج المؤقتة (fin=false) لا تُحاسَب على خطأ إلا بعد أن تتأكد الكلمات التي تليها، وتُعاد دراسة الباقي مع النتيجة النهائية.

     المبدأ: لا نقارن كلمة بكلمة بالتتابع (فتضيع الكلمات حين يدمج التعرّف كلمتين أو يُسقط كلمة قصيرة)،
     بل نحاذي الكلمات المسموعة القريبة بالمتوقَّعة بالبرمجة الديناميكية، فنختار أقل تفسير كلفة:
       M  تطابق            W  تطابق ضعيف (يُقبل إن تلته كلمة صحيحة)     S  كلمة مغايرة = خطأ
       D  كلمة متوقعة لم تُسمع: القصيرة (من، في، لا، ما …) يُسقطها التعرّف في السرعة فلا خطأ، والطويلة = خطأ
       I  كلمة مسموعة زائدة: القصيرة ضجيج، والطويلة بين كلمتين صحيحتين = زيادة من القارئ فتُعدّ خطأً
       G  كلمتان أو ثلاث دمجها التعرّف في واحدة      P  كلمة فصلها التعرّف إلى جزأين أو ثلاثة
     وإن أعاد القارئ من موضع أقدم (من أول الآية أو من كلمة سابقة) رجع المؤشّر إليه، وزال خطأ كل كلمة يعيدها صحيحة. */
  /* أصوات يخلط فيها التعرّف كثيرًا (ظ/ض، ذ/ز، ث/س، ص/س، ط/ت): تُعدّ متطابقة. لا نضمّ ق/ك ولا ح/ه كي لا نقبل كلمة قرآنية أخرى (قل/كل) */
  var CONF = { "ظ": "ض", "ذ": "ز", "ث": "س", "ص": "س", "ط": "ت" };
  function phon(s) { return s.replace(/[ظذثصط]/g, function (c) { return CONF[c]; }); }
  function wsimP(a, b) { var s = wsim(a, b); return s >= 1 ? s : Math.max(s, wsim(phon(a), phon(b))); }
  /* دمج كلمات: تطابق تام إن قصر المجموع، وتشابه عالٍ إن طال */
  function mgOk(c, t) { if (c === t) return c.length >= 3; return Math.max(c.length, t.length) >= 6 && wsimP(c, t) >= .86; }
  function shortE(e) { return !!e && !e.mq && !!e.n && e.n.length <= 2; }

  function Engine(E, o) { o = o || {}; this.E = E; this.p = o.start || 0; this.hi = this.p; this.err = 0; this.bad = {}; this.tol = o.tol || .75; this.done = this.p >= E.length; this.ng = 0; }
  /* 2 = تطابق، 1 = قريب (يُقبل إن أكّدته الكلمة التي تليه)، 0 = مغايرة */
  Engine.prototype.str = function (e, t) {
    var s, tol = this.tol;
    if (!e || !t) return 0;
    if (!e.n) return 2;
    s = wsimP(e.n, t);
    if (s >= (e.fz ? tol - .12 : tol)) return 2;
    if (s >= .6 && e.n.length === 3 && t.length === 3) return 1;   /* كلمة من ثلاثة حروف تغيّر فيها حرف واحد: يُقبل إن تلتها كلمة صحيحة */
    if (s >= .5 && e.n.length <= 2 && t.length <= 3) return 1;       /* كلمة قصيرة جدًا (من، في، ما …) شوّهها التعرّف في السرعة */
    return 0;
  };
  /* المحاذاة: أقل تفسير كلفة لأول كلمات مسموعة (حتى ٩) مقابل الكلمات المتوقَّعة التالية. يُرجع قائمة عمليات متتابعة */
  Engine.prototype.plan = function (T, j, lim) {
    var E = this.E, p = this.p, me = this, tol = this.tol, A = Math.min(T.length - j, 9, lim || 9), B = Math.min(E.length - p, A + 5), INF = 1e9,
      D = [], K = [], a, b, c, s, t, e, ic, pe, ne, h2, h3, bb, bc, ops = [], k, y;
    for (a = 0; a <= A; a++) { D[a] = []; K[a] = []; for (b = 0; b <= B; b++) { D[a][b] = INF; K[a][b] = null; } }
    D[0][0] = 0;
    function rl(a2, b2, c2, a1, b1, kind, x) { if (c2 < D[a2][b2] - 1e-9) { D[a2][b2] = c2; K[a2][b2] = { a: a1, b: b1, k: kind, x: x }; } }
    for (a = 0; a <= A; a++) for (b = 0; b <= B; b++) {
      c = D[a][b]; if (c >= INF) continue;
      t = a < A ? T[j + a] : ""; e = b < B ? E[p + b] : null;
      if (e && t) {
        s = me.str(e, t);
        if (s === 2) rl(a + 1, b + 1, c, a, b, "M");
        else { if (s === 1) rl(a + 1, b + 1, c + .35, a, b, "W"); rl(a + 1, b + 1, c + 1, a, b, "S"); }
        if (b + 1 < B && E[p + b + 1].n && e.n && mgOk(e.n + E[p + b + 1].n, t)) rl(a + 1, b + 2, c + .1, a, b, "G");
        if (b + 2 < B && E[p + b + 1].n && E[p + b + 2].n && e.n && mgOk(e.n + E[p + b + 1].n + E[p + b + 2].n, t)) rl(a + 1, b + 3, c + .15, a, b, "G");
        if (e.n && a + 1 < A) { h2 = t + T[j + a + 1]; if (mgOk(h2, e.n)) rl(a + 2, b + 1, c + .1, a, b, "P"); if (a + 2 < A) { h3 = h2 + T[j + a + 2]; if (mgOk(h3, e.n)) rl(a + 3, b + 1, c + .15, a, b, "P"); } }
      }
      if (e) rl(a, b + 1, c + (shortE(e) ? .25 : 1), a, b, "D");
      if (t) {
        pe = b > 0 ? E[p + b - 1] : (p > 0 ? E[p - 1] : null); ne = e;
        ic = 0;
        for (y = 1; y <= 3; y++) if (b + y < B && E[p + b + y].n && me.str(E[p + b + y], t) === 2 && !(ne && me.str(ne, t) === 2)) { ic = 1.5; break; }   /* هي كلمة تالية تخطّى القارئ ما قبلها: لا تُعدّ زيادة */
        if (!ic) {
          if (t.length <= 2 || LETTER[t]) ic = .12;                                                                  /* ضجيج قصير */
          else if ((pe && pe.n && wsimP(pe.n, t) >= tol) || (ne && ne.n && wsimP(ne.n, t) >= tol)) ic = .1;         /* تكرار كلمة (تردّد) */
          else ic = .8;                                                                                               /* كلمة زائدة */
        }
        rl(a + 1, b, c + ic, a, b, "I", ic);
      }
    }
    bb = 0; bc = INF; for (b = 0; b <= B; b++) if (D[A][b] < bc - 1e-9) { bc = D[A][b]; bb = b; }
    a = A; b = bb;
    while (a > 0 || b > 0) { k = K[a][b]; if (!k) break; ops.unshift({ k: k.k, a: k.a, b: k.b, na: a - k.a, nb: b - k.b, ic: k.x }); a = k.a; b = k.b; }
    return ops;
  };
  /* إعادة قراءة: إن تطابقت الكلمات المسموعة تطابقًا قويًا مع موضع أقدم (أو بعيد جدًا للأمام) انتقل المؤشّر إليه. يُرجع الموضع أو -1 */
  Engine.prototype.restart = function (T, j, pe, mb) {
    var E = this.E, p = Math.min(pe == null ? this.p : pe, E.length), me = this, best = -1, bm = 0, q, m, l, r0 = 0, st;
    function ok(e, t) { return !!e && !!e.n && me.str(e, t) === 2; }
    if (j >= T.length) return -1;
    while (r0 < 3 && p + r0 < E.length && j + r0 < T.length && ok(E[p + r0], T[j + r0])) r0++;
    for (q = 0; q < E.length; q++) {
      if (q === p) continue;
      if (mb && q > p - mb) continue;                       /* فحص داخل النافذة: لا نعدّ إعادةً إلا ما يرجع للوراء ٣ كلمات فأكثر */
      if (q > p && q < p + 14) continue;                    /* للأمام وقريب: كلمات تخطّاها القارئ، تتولاها المحاذاة */
      m = 0; l = 0;
      while (m < 5 && q + m < E.length && j + m < T.length && ok(E[q + m], T[j + m])) { l += T[j + m].length; m++; }
      if (m <= r0) continue;
      st = q > p ? (m >= 4 && l >= 10) : ((m >= 3 && l >= 6) || (m >= 2 && l >= 8) || (m >= 2 && l >= 4 && E[q].af));   /* أول الآية يكفيه كلمتان */
      if (!st) continue;
      if (m > bm || (m === bm && Math.abs(q - p) < Math.abs(best - p))) { best = q; bm = m; }
    }
    return best;
  };
  /* كل كلمة تُحاسَب وحدها: الخطأ يخصّ الكلمة المخطوءة فقط، وتصحيحها بإعادة قراءتها يزيل خطأها وحده.
     ev: [{i, ok}] وfix = true إن كانت كلمة مخطوءة أعادها القارئ صحيحة */
  Engine.prototype.feed = function (T, from, fin) {
    var E = this.E, ev = [], j = from, me = this, guard = 0, ops, o, k, x, q, e, p0, j0, stop, first, h, hs, lim, err;
    function good(i) { me.ng++; if (me.bad[i]) { delete me.bad[i]; me.err--; ev.push({ i: i, ok: true, fix: true }); } else ev.push({ i: i, ok: true }); }
    function wrong(i) { if (!me.bad[i]) { me.bad[i] = 1; me.err++; ev.push({ i: i, ok: false }); } }
    function miss(i) { if (me.p < me.hi && !me.bad[i]) good(i); else wrong(i); }   /* أثناء إعادة القراءة لا تُعاقَب كلمة سبق أن قُرئت صحيحة */
    function mv(n) { me.p += n; if (me.p > me.hi) me.hi = me.p; }
    function isG(op) { return !!op && (op.k === "M" || op.k === "G" || op.k === "P"); }
    function noise(op) { return op.k === "I" && op.ic <= .12; }
    function conf(i) {   /* كم كلمة صحيحة متتالية تلي العملية i (تأكيد للحكم) */
      var c = 0, y;
      for (y = i + 1; y < ops.length; y++) { if (isG(ops[y]) || ops[y].k === "W") c++; else if (noise(ops[y])) continue; else break; }
      return c;
    }
    while (j < T.length && guard++ < 300) {
      if (this.p >= E.length) { q = this.restart(T, j); if (q < 0) break; this.p = q; continue; }   /* بلغ الآخر: يبقى مستعدًّا لإعادة القراءة */
      e = E[this.p];
      if (e.af && e.a === 1 && T.length - j >= 4 && T.slice(j, j + 4).join(" ") === BSMN) { j += 4; continue; }          /* بسملة قبل أول آية */
      if (!e.n) { good(this.p); mv(1); continue; }                                                                       /* لا نص لهذه الكلمة: تمرّ */
      if (e.mq) { good(this.p); mv(1); j++; while (j < T.length && LETTER[T[j]]) j++; continue; }                        /* الحروف المقطّعة */
      p0 = this.p; j0 = j;
      /* إن بدأ القارئ إعادة قراءة لاحقًا في هذه النافذة فلا نحاذي كلماتها مع الموضع الحالي (يفسد الحكم): نحاذي ما قبلها فقط */
      hs = -1; lim = Math.min(T.length - j, 9);
      if (this.p > 0 || this.hi > 0) for (h = j + 1; h < j + lim; h++) { if (this.restart(T, h, this.p + (h - j), 3) >= 0) { hs = h; break; } }
      ops = this.plan(T, j, hs >= 0 ? hs - j : 0);
      if (!ops.length) break;
      /* أول عملية حقيقية ليست تطابقًا: ربما أعاد القارئ من موضع أقدم */
      first = null; for (k = 0; k < ops.length; k++) if (!noise(ops[k])) { first = ops[k]; break; }
      if (first && !isG(first) && (this.p > 0 || this.hi > 0)) {
        q = this.restart(T, j);
        if (q >= 0) { this.p = q; if (q > this.hi) this.hi = q; continue; }
      }
      stop = false; err = false;
      for (k = 0; k < ops.length && !stop && !err && this.p < E.length; k++) {
        o = ops[k];
        if (o.k === "M" || o.k === "G") { for (x = 0; x < o.nb; x++) good(this.p + x); mv(o.nb); j += o.na; }
        else if (o.k === "P") { good(this.p); mv(1); j += o.na; }
        else if (o.k === "W" && (conf(k) >= 1 || (fin && k === ops.length - 1))) { good(this.p); mv(1); j++; }   /* تشبه المتوقعة وتليها كلمة صحيحة */
        else if (o.k === "D" && shortE(E[this.p])) {                                                              /* كلمة قصيرة أسقطها التعرّف: لا خطأ */
          if (fin || conf(k) >= 1) { good(this.p); mv(1); } else stop = true;
        }
        else if (o.k === "D" || o.k === "S" || o.k === "W") {                                                      /* كلمة متوقعة لم تُنطق، أو نُطقت مغايرة */
          if (fin || conf(k) >= 2) { miss(this.p); mv(1); if (o.k !== "D") j++; err = true; } else stop = true;
        }
        else if (o.k === "I") {
          if (o.ic <= .12 || o.ic === .1) { if (fin || conf(k) >= 1) j++; else stop = true; }                      /* ضجيج أو تردّد: يُتجاوز بصمت */
          else if (fin || conf(k) >= 2) {                                                                          /* كلمة زائدة بين كلمتين صحيحتين: خطأ على الكلمة التي قبلها */
            if (this.ng > 0 && this.p > 0 && (k > 0 ? isG(ops[k - 1]) : true) && isG(ops[k + 1])) { x = this.p - 1; if (!this.bad[x] && E[x].n) { this.bad[x] = 1; this.err++; ev.push({ i: x, ok: false }); } }
            j++; err = true;
          } else stop = true;
        }
        else stop = true;
      }
      if (this.p === p0 && j === j0) break;
    }
    this.done = this.p >= E.length;
    return { used: j - from, ev: ev };
  };

  /* ===== أسماء أحكام التجويد («مصحف الأحكام») — رواية حفص، تُستخرج بقواعد من ضبط النص العثماني ===== */
/* آيات يختلف فيها عدد كلمات النص عن كلمات الخط: s = كلمة في النص يقابلها رسمان، m = كلمتان في النص يقابلهما رسم واحد */
var TJFIX = { "2:72": ["m", 3], "15:7": ["s", 0], "27:20": ["s", 3], "36:22": ["s", 0], "37:130": ["m", 2], "37:164": ["s", 0], "41:47": ["s", 24] };
var TJ_MARK = /[\u064B-\u065F\u0670\u06D6-\u06ED]/, TJ_HAMZA = /[\u0621-\u0626\u0654\u0655]/;
function tjLetters(w) {   /* الحروف مع علاماتها؛ الهمزة المحمولة على التطويل حرف مستقل */
  var out = [], i, c;
  for (i = 0; i < w.length; i++) {
    c = w[i];
    if (c === "\u0654" && (w[i - 1] === "\u0640" || !out.length || /[\u064E-\u0650\u0670\u06E1]/.test(out[out.length - 1].m))) out.push({ c: "\u0621", m: "" });
    else if (/[\u0621-\u063A\u0641-\u064A\u0671]/.test(c)) out.push({ c: c, m: "" });
    else if (c === "\u06E5" || c === "\u06E6") out.push({ c: c, m: "", small: true });
    else if (c === "\u0640") continue;
    else if (out.length && TJ_MARK.test(c)) out[out.length - 1].m += c;
  }
  return out;
}
function tjIsHamza(l) { return !!l && (TJ_HAMZA.test(l.c) || /[\u0654\u0655]/.test(l.m)); }
/* words: كلمات الآية. يُرجع لكل كلمة قائمة أسماء أحكامها */
function tajweedOfAyah(words, key) {
  var L = words.map(tjLetters), res = words.map(function () { return []; });
  var muq = /^(1?[0-9]+):1$/.test(key || "") && L[0] && L[0].length <= 5 && /\u0653/.test(words[0]) && !/[\u064B-\u0651]/.test(words[0]) || key === "42:2" || key === "27:1" || key === "36:1" || key === "68:1" || key === "20:1";
  function add(w, t) { if (res[w].indexOf(t) < 0) res[w].push(t); }
  L.forEach(function (ls, w) {
    var i, l, nx, nw, j, tan, noon, meem, bare, first = w === 0 && muq;
    for (i = 0; i < ls.length; i++) {
      l = ls[i];
      /* الحرف التالي: في الكلمة نفسها أو أول الكلمة التي بعدها */
      nw = w; j = i + 1;
      tan = /[\u064B-\u064D\u0656\u0657\u065E]/.test(l.m);
      if (tan) while (j < ls.length && (ls[j].c === "\u0627" || ls[j].c === "\u0649") && !/[\u064E-\u0650]/.test(ls[j].m)) j++;
      if (j >= ls.length) { nw = w + 1; j = 0; }
      nx = L[nw] && L[nw][j];
      /* المدود */
      if (/\u0653/.test(l.m)) {
        var after = ls[i + 1], k2 = i + 1;
        while (after && (after.c === "\u0627" || after.c === "\u0648") && !/[\u064B-\u0651\u0653\u06E1]/.test(after.m)) after = ls[++k2];
        if (first) add(w, "مد لازم");
        else if (i <= 2 && /^(?:وَ)?(?:يَـٰٓ|هَـٰٓ)/.test(words[w])) add(w, "مد منفصل");
        else if (after && tjIsHamza(after)) add(w, "مد متصل");
        else if (after && (/\u0651/.test(after.m) || /[\u0652\u06E1]/.test(after.m))) add(w, "مد لازم");
        else if (tjIsHamza(l)) add(w, "مد متصل");
        else if (!after && L[w + 1] && tjIsHamza(L[w + 1][0])) add(w, "مد منفصل");
        else if (!after && !L[w + 1]) add(w, "مد منفصل");
        else if (after) add(w, "مد لازم");
      }
      if (first) continue;
      bare = !/[\u064B-\u0652\u0656\u0657\u065E\u06E1]/.test(l.m);
      /* غنة المشدد */
      if ((l.c === "\u0646" || l.c === "\u0645") && /\u0651/.test(l.m)) add(w, "غنة");
      /* النون الساكنة والتنوين */
      noon = l.c === "\u0646" && !/\u0651/.test(l.m) && (/\u06E1/.test(l.m) || (bare && !/[\u06DF\u06E0]/.test(l.m)));
      if ((noon || tan || /[\u06E2\u06ED]/.test(l.m)) && nx && nx.c !== "\u0671" && !/\u06DC/.test(l.m) && !(key === "75:27" && noon)) {
        if (/[\u06E2\u06ED]/.test(l.m) || nx.c === "\u0628") add(w, "إقلاب");
        else if (tjIsHamza(nx) || /[\u0622\u0647\u0639\u062D\u063A\u062E]/.test(nx.c)) add(w, "إظهار");
        else if (/[\u064A\u0646\u0645\u0648]/.test(nx.c)) add(w, nw === w || key === "36:1" || key === "68:1" ? "إظهار مطلق" : "إدغام بغنة");
        else if (/[\u0644\u0631]/.test(nx.c)) add(w, "إدغام بلا غنة");
        else add(w, "إخفاء");
      }
      /* الميم الساكنة */
      meem = l.c === "\u0645" && !/\u0651/.test(l.m) && !/[\u06E2\u06ED]/.test(l.m) && (/\u06E1/.test(l.m) || bare);
      if (meem && nx) add(w, nx.c === "\u0628" ? "إخفاء شفوي" : nx.c === "\u0645" ? "إدغام شفوي" : "إظهار شفوي");
      /* القلقلة: ساكن في الوصل، أو آخر الآية عند الوقف */
      if (/[\u0642\u0637\u0628\u062C\u062F]/.test(l.c)) {
        var lastL = w === L.length - 1 && i === ls.length - 1;
        if (/\u06E1/.test(l.m) || (lastL && !/[\u064B\u0657]/.test(l.m))) add(w, "قلقلة");
      }
    }
    /* المد العارض للسكون عند الوقف على آخر الآية */
    if (w === L.length - 1 && ls.length > 1 && !muq) {
      var p = ls[ls.length - 2], q = ls[ls.length - 3], z = ls[ls.length - 1];
      if (q && !/[\u0651\u06E1]/.test(p.m.replace(/\u0651/, "")) && !/[\u064E-\u0650\u0651]/.test(p.m) && !/\u0653/.test(p.m) && !/[\u0627\u0649]/.test(z.c) &&
          ((p.c === "\u0627" && /\u064E/.test(q.m)) || (p.c === "\u0648" && /\u064F/.test(q.m)) || (p.c === "\u064A" && /\u0650/.test(q.m)))) add(w, "مد عارض");
    }
  });
  return res;
}
/* أحكام الآية مرتّبة على كلمات الخط (n = عددها) */
function tajweedForGlyphs(text, key, n) {
  var words = String(text || "").split(/\s+/).filter(function (x) { return /[\u0621-\u064A\u0671]/.test(x); });
  var r = tajweedOfAyah(words, key), f = TJFIX[key];
  if (f) { if (f[0] === "s") r.splice(f[1], 0, []); else r.splice(f[1], 2, r[f[1]].concat(r[f[1] + 1])); }
  return r.length === n ? r : null;
}
if (!NODE) G.MushafiCore = { Engine: Engine, wsim: wsim, wsimP: wsimP, tokenize: tokenize, norm: norm };   /* المحرّك نفسه يستعمله «اختباري» فيتساوى الإصغاء في الاثنين */
  if (NODE) { module.exports = { tajweedForGlyphs: tajweedForGlyphs, Engine: Engine, buildE: buildE, wsim: wsim, wsimP: wsimP, tokenize: tokenize, norm: norm, makeIndex: makeIndex, pageOfAyah: pageOfAyah, surahOfPage: surahOfPage, surahName: surahName, pageHTML: pageHTML, rowsOf: rowsOf, buildSearch: buildSearch, search: search, hitTokens: hitTokens, juzOf: juzOf, juzStart: juzStart }; return; }

  /* ===== 2) الواجهة ===== */
  var D = document, QV = G.QV4;
  if (!QV || !QV.W) return;
  function g(id) { return D.getElementById(id); }
  function el(tag, cls, txt) { var e = D.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
  var X = null; function idx() { return X || (X = makeIndex(QV)); }
  /* تخطيط مصحف المدينة (طبعة ١٤٠٥هـ، ١٥ سطرًا) من ملف qpc-v1-15-lines: عدد كلمات كل سطر لكل صفحة (-١ لوحة السورة، -٢ بسملة). الكلمات نفسها، تتغير أسطرها وحدود صفحاتها فقط. */
  var LAY2S = "0,0,0,0,0,-1,5,5,7,6,6,4,3,0,0;0,0,0,0,0,-1,-2,8,7,8,9,6,3,0,0;9,10,8,10,8,9,10,9,10,10,10,10,9,8,8;9,10,11,9,9,10,10,9,9,9,10,10,9,10,8;8,9,10,8,10,8,8,8,9,11,7,6,9,10,9;9,9,10,9,9,11,9,10,9,9,10,10,9,11,12;10,10,9,9,8,11,9,8,8,8,8,10,9,12,11;8,7,9,9,9,10,8,8,8,10,11,8,7,9,8;10,8,7,10,8,7,9,10,11,9,7,9,7,8,9;7,9,10,8,10,9,9,9,9,10,10,14,9,11,8;13,12,10,9,10,8,10,10,10,11,9,9,9,9,9;10,9,8,10,9,9,10,10,7,7,8,9,6,7,7;8,8,7,7,7,5,9,9,9,9,8,8,9,7,10;10,8,9,8,12,7,11,8,11,6,8,7,7,6,8;10,8,9,8,10,10,10,7,8,8,9,8,9,9,8;9,6,8,11,8,10,8,10,8,9,8,6,9,9,8;11,14,9,9,9,9,8,10,11,8,10,11,7,9,11;8,9,10,10,11,9,9,10,10,8,11,9,8,8,9;11,10,13,10,9,9,12,10,11,9,9,7,11,12,10;9,9,10,9,7,9,10,11,9,10,9,10,7,10,11;10,10,9,8,11,11,8,10,9,9,6,10,10,11,9;10,10,7,8,10,10,10,9,7,9,10,9,10,8,9;8,9,10,9,11,9,10,8,9,8,7,6,8,8,9;11,8,7,11,8,9,10,11,10,8,8,10,8,10,11;8,11,11,7,8,10,11,10,9,9,10,9,10,9,10;13,8,8,12,9,9,8,13,10,8,9,8,6,9,10;9,8,8,7,7,8,9,9,10,9,10,7,9,8,13;11,10,8,8,10,9,10,7,8,9,9,7,6,9,7;9,9,7,10,10,8,9,8,8,7,9,9,7,8,8;8,10,10,11,12,8,11,11,10,11,12,13,13,11,10;9,10,8,7,7,6,7,8,8,6,7,10,9,8,9;8,11,8,9,11,8,11,7,8,7,7,9,8,11,8;11,12,8,10,9,8,11,9,11,9,9,10,10,8,11;9,11,9,11,8,9,8,8,7,8,8,8,8,8,8;9,8,10,8,8,9,9,7,9,9,9,9,7,8,8;10,10,11,8,12,10,10,9,9,10,12,11,12,12,10;8,8,10,9,11,9,10,10,8,11,9,10,11,10,11;7,9,9,10,8,9,8,9,11,10,9,9,10,8,10;7,9,8,7,8,9,7,7,8,9,11,7,10,10,7;12,10,8,10,8,8,9,9,10,7,8,8,7,7,9;8,10,10,8,8,8,9,7,7,6,6,8,6,7,7;10,8,9,9,11,10,13,10,12,12,10,8,11,8,10;9,6,8,10,10,10,9,10,11,11,11,8,6,7,11;10,10,10,10,9,10,9,12,9,8,10,8,9,8,9;7,8,8,9,10,9,8,7,8,9,10,6,9,8,9;10,8,7,7,8,9,7,9,7,6,6,8,8,7,8;9,9,10,11,8,11,7,9,9,12,9,8,9,9,11;9,7,8,10,11,8,8,8,10,9,10,7,8,8,8;9,9,8,11,10,9,10,9,9,8,10,10,10,11,7;-1,-2,13,10,11,12,10,12,10,10,10,12,12,11,11;9,10,9,8,8,10,7,9,8,6,6,8,9,8,7;9,6,5,11,10,9,9,10,9,8,9,7,6,7,8;11,10,10,9,10,9,10,12,10,10,9,11,9,12,10;11,10,11,9,11,9,10,11,12,10,9,8,9,10,13;11,9,10,9,10,11,10,8,7,8,9,9,9,9,10;8,11,13,6,10,9,7,9,11,8,8,9,8,9,8;8,7,9,8,9,9,8,8,8,9,11,12,12,6,8;13,10,9,11,10,7,9,8,11,11,10,9,9,8,8;8,9,9,11,11,12,9,9,11,11,8,11,9,10,8;7,8,12,10,9,9,9,9,9,8,8,9,8,9,6;10,6,9,9,10,8,9,8,8,10,10,9,9,9,11;11,10,11,8,10,10,11,9,10,11,10,10,10,9,10;8,10,11,8,10,9,9,9,8,9,9,8,9,10,10;11,8,7,7,7,9,12,8,8,9,10,7,6,8,8;9,10,10,8,8,9,10,10,8,9,11,8,8,10,8;9,9,9,9,9,8,11,10,10,10,11,9,8,8,7;7,7,6,8,8,9,8,8,10,8,8,9,9,8,9;8,9,9,10,11,9,8,10,9,9,11,9,11,8,9;7,6,8,8,8,6,7,8,7,7,8,7,5,7,8;10,8,10,12,13,9,9,9,8,11,9,12,10,10,10;11,11,9,11,10,10,11,10,10,10,11,6,9,9,12;9,11,9,8,10,9,10,10,9,10,10,9,9,10,8;9,10,9,10,11,9,10,10,11,11,11,9,10,11,9;11,8,8,9,9,9,8,9,8,7,9,7,6,7,9;9,8,9,10,9,10,7,8,7,10,10,9,9,9,11;10,9,8,7,10,10,9,9,12,9,9,8,7,7,-1;-2,11,10,11,10,11,12,11,11,11,10,10,10,8,9;8,10,8,7,9,8,9,7,9,10,9,12,10,10,10;8,9,8,9,8,9,10,8,9,10,8,6,6,7,7;6,7,9,7,8,9,9,7,7,9,8,10,8,6,9;7,7,8,6,8,9,6,5,6,5,6,8,6,6,10;7,10,7,7,10,9,7,7,6,6,8,8,9,8,8;8,10,7,8,8,10,8,9,6,10,7,9,8,5,9;8,7,8,5,7,9,9,10,8,6,6,10,7,6,7;7,10,10,12,9,10,9,9,9,10,11,10,7,12,8;10,8,8,10,10,10,9,10,13,10,12,10,11,6,9;12,12,10,8,11,10,8,8,9,9,10,13,10,12,9;10,9,9,10,7,7,9,8,8,9,8,6,9,8,8;10,11,10,8,10,6,8,8,10,12,9,9,8,7,10;10,9,11,10,9,12,10,11,11,10,10,10,13,12,10;10,8,9,10,11,9,10,8,8,10,10,9,10,11,12;12,10,9,12,9,9,9,10,9,8,10,8,11,6,8;10,8,10,7,7,8,7,7,6,9,10,7,7,7,8;9,9,10,9,10,10,10,8,9,11,11,11,12,11,11;8,7,7,7,7,9,9,9,8,7,8,9,10,9,9;10,10,8,12,8,9,9,10,9,10,11,8,8,7,10;10,9,9,10,8,12,10,9,8,7,5,7,8,8,8;5,9,10,9,11,9,8,9,10,9,8,9,9,6,11;10,8,8,8,8,7,9,10,9,10,11,11,8,11,9;8,9,11,11,8,9,8,10,12,10,7,11,11,10,9;11,9,8,9,9,9,11,11,8,9,10,7,8,8,8;11,12,10,8,6,9,8,9,8,10,9,9,9,9,11;8,10,9,10,11,13,12,11,9,9,10,8,10,7,9;10,6,6,8,9,7,10,9,8,9,11,9,10,9,11;8,10,9,10,10,9,8,6,8,7,6,11,10,7,9;9,11,12,9,10,-1,-2,8,12,11,10,9,8,9,10;10,7,10,9,8,9,9,10,10,11,10,8,9,8,10;8,6,7,12,9,7,7,6,7,11,8,7,9,9,7;6,7,9,8,7,8,7,6,5,8,8,6,7,11,8;7,8,7,6,7,6,7,8,6,6,9,10,8,6,11;8,10,8,9,11,11,9,9,10,10,9,9,8,8,9;10,9,10,8,8,10,9,11,10,10,8,9,9,9,8;10,9,7,8,8,8,8,8,9,10,8,8,8,10,10;9,7,10,10,12,8,8,8,8,5,8,9,10,10,8;6,9,7,8,9,8,8,7,7,9,9,7,6,8,9;11,9,8,11,8,8,9,9,10,7,10,9,13,9,10;9,12,9,12,10,9,8,12,9,12,11,10,11,11,11;10,12,13,12,9,10,12,9,9,9,10,10,11,10,9;8,8,9,9,10,10,11,8,10,10,8,9,9,8,8;9,9,9,8,11,8,10,10,8,7,10,6,8,9,10;9,9,8,8,8,7,7,8,9,8,7,8,6,8,6;10,10,11,9,10,7,8,11,10,10,8,8,10,8,9;9,9,9,11,9,9,9,10,10,10,11,12,11,11,11;9,10,7,8,12,10,11,9,8,8,11,11,9,12,10;11,10,9,10,9,9,11,7,12,12,8,7,10,12,10;10,12,8,8,6,9,7,8,10,9,9,8,10,9,9;11,9,11,10,10,11,13,12,12,10,11,12,9,12,12;-1,-2,8,9,11,10,10,10,11,12,8,9,10,12,11;8,8,8,9,10,8,9,10,11,11,9,10,9,12,10;13,10,13,8,10,12,10,12,11,11,11,12,10,12,11;14,11,11,10,11,10,11,9,10,8,11,9,10,11,9;9,12,11,11,11,10,9,10,10,10,9,9,8,9,11;10,10,10,10,10,8,10,10,11,11,9,11,9,10,8;8,9,8,9,10,7,13,9,11,10,10,7,10,10,12;9,8,10,9,11,11,10,11,12,11,9,11,10,10,9;9,7,8,11,10,9,10,12,8,10,8,8,7,9,7;9,9,7,12,10,11,10,10,7,9,10,11,7,9,9;9,8,10,7,8,7,8,7,7,9,11,8,11,9,9;14,11,9,11,9,9,10,13,11,6,10,8,9,9,9;10,10,8,9,10,9,9,10,9,8,11,9,9,9,12;10,9,8,10,8,7,12,10,9,11,10,9,11,9,9;8,12,8,8,10,8,8,8,9,9,9,10,11,9,11;11,11,9,8,10,9,7,10,9,8,8,8,12,7,9;10,8,8,9,9,9,8,9,12,9,9,7,9,8,10;8,8,7,8,8,7,9,8,7,7,7,6,5,5,9;9,8,8,8,7,7,8,10,8,7,6,9,8,7,10;8,8,8,8,8,8,9,11,11,10,12,8,8,9,8;9,8,11,8,10,10,9,9,8,8,9,7,7,9,10;11,8,9,8,8,8,9,8,8,9,9,11,8,9,9;11,12,12,10,12,10,12,11,9,11,13,12,9,8,11;-1,-2,11,9,11,10,12,7,9,8,8,8,10,8,9;14,12,11,11,10,10,10,10,10,10,12,9,9,9,11;11,9,10,10,9,9,9,10,10,11,11,8,9,8,8;9,12,10,9,12,12,12,9,10,10,8,12,9,10,10;11,11,8,11,9,9,10,9,9,7,8,11,10,12,9;12,12,11,9,10,9,12,9,9,10,9,11,7,7,8;9,10,11,11,9,9,10,8,9,9,8,8,9,11,7;10,8,11,10,11,9,9,11,8,8,9,12,10,8,9;9,9,9,8,9,9,9,6,10,7,8,9,9,8,10;8,7,9,7,7,10,7,8,10,7,8,8,9,9,9;9,7,8,7,8,9,6,7,7,7,8,6,8,8,9;8,11,12,14,12,10,10,8,10,9,7,11,8,9,9;9,8,9,9,9,9,9,8,9,8,9,7,10,8,9;11,11,10,11,10,10,9,9,10,10,9,7,10,10,8;10,11,9,8,12,10,10,8,8,8,8,11,6,8,7;9,10,10,9,7,8,10,8,8,9,9,6,8,9,7;9,10,12,9,7,7,7,7,8,9,8,11,9,9,8;8,8,9,8,8,10,10,8,8,8,9,11,7,10,7;10,9,10,9,9,8,9,8,10,9,9,8,11,11,11;9,9,7,8,7,6,7,7,7,9,8,10,8,5,9;8,7,9,7,7,7,8,7,5,9,7,7,8,7,8;11,9,10,8,12,10,8,8,6,8,9,10,12,8,9;10,10,10,10,11,10,7,9,8,9,8,8,8,9,8;9,12,10,9,9,8,9,10,10,12,10,10,13,10,12;13,9,10,9,9,9,9,11,9,9,10,6,10,10,10;10,8,9,10,8,9,8,9,10,12,8,8,9,10,8;-1,-2,9,8,9,9,7,9,8,9,10,9,8,9,9;8,9,11,9,9,8,10,8,8,9,7,9,9,10,8;9,8,10,7,11,10,9,8,10,10,8,8,9,8,8;8,7,8,8,8,9,8,10,8,9,11,9,9,9,9;9,8,8,7,8,8,8,8,7,8,10,7,8,9,9;9,7,9,10,7,7,8,10,9,7,9,7,9,9,7;8,9,7,11,8,8,11,9,8,9,8,7,9,9,9;12,9,8,8,11,9,10,8,11,10,9,8,10,9,11;10,8,9,10,9,8,9,9,10,9,11,9,10,10,10;11,10,9,11,7,9,11,9,9,9,7,9,10,8,12;-1,10,9,10,10,9,9,9,9,10,6,8,9,8,11;7,8,8,9,7,8,10,9,7,9,8,8,7,6,9;6,7,10,10,10,9,8,8,9,9,8,9,12,9,10;8,10,8,7,9,6,6,7,10,8,7,6,10,8,7;11,7,8,9,8,10,9,8,8,6,7,6,7,7,8;9,9,8,7,7,7,6,9,8,8,9,8,9,5,8;9,9,9,7,11,7,9,7,8,9,9,8,7,5,8;6,10,9,7,8,10,7,7,8,8,7,8,8,7,8;9,8,10,5,7,8,9,8,9,8,8,9,9,8,9;9,9,8,8,10,11,9,8,8,6,8,8,9,7,10;7,9,10,6,10,8,8,8,9,6,6,7,7,6,9;8,6,7,7,7,9,5,7,7,7,6,9,8,8,9;7,7,9,11,10,10,10,8,9,10,9,8,6,7,10;11,9,8,8,12,10,10,9,9,12,9,10,9,9,9;9,8,6,9,10,8,8,10,9,9,10,8,9,7,10;9,8,8,7,8,8,7,9,8,11,9,8,7,10,10;6,8,8,8,9,8,8,12,9,10,10,10,7,8,10;7,8,9,11,10,7,10,12,9,10,7,8,7,7,9;4,4,6,9,8,9,8,12,10,12,9,11,6,9,9;9,9,12,9,8,10,9,9,9,10,8,9,7,10,8;8,9,10,8,8,8,9,9,9,9,7,6,10,9,-1;-2,9,11,10,10,12,9,9,9,8,9,8,9,10,8;9,9,8,7,9,9,8,7,9,10,11,8,9,8,9;9,11,12,11,9,9,9,8,8,11,9,7,8,10,8;12,10,12,9,10,10,10,9,9,10,10,7,10,8,11;8,10,10,10,9,9,10,9,10,10,9,10,10,9,10;12,12,12,12,14,12,10,11,11,11,9,11,9,11,10;9,10,10,11,11,10,9,10,14,10,11,12,9,8,11;11,8,12,11,8,9,10,10,11,9,10,12,10,12,12;10,8,9,9,10,9,8,10,8,8,10,9,10,10,7;12,8,10,11,10,8,9,10,12,9,8,11,10,9,10;10,11,12,9,10,9,11,11,9,9,8,7,9,9,10;8,8,8,12,9,8,10,9,11,12,8,10,8,9,10;10,9,11,9,9,10,10,9,9,8,13,10,10,10,12;10,11,9,9,10,11,-1,-2,11,12,11,11,13,8,10;11,9,7,8,8,11,9,9,9,8,9,8,9,11,11;9,10,11,10,10,10,10,10,9,11,9,8,8,9,10;10,10,8,10,9,7,7,8,11,11,11,9,10,12,9;11,9,10,10,10,12,8,10,12,12,8,10,12,9,9;9,11,9,11,10,10,11,9,10,10,11,8,9,10,10;12,12,13,9,9,9,11,10,10,10,10,8,8,9,9;11,9,12,11,10,12,10,10,10,12,10,12,10,11,12;10,10,9,9,8,9,8,10,7,12,8,11,9,11,8;10,10,10,10,11,11,10,10,9,10,14,14,10,10,9;8,8,9,10,7,8,6,8,10,7,11,9,12,9,11;9,12,9,10,9,9,8,8,8,8,9,8,12,8,9;8,9,9,8,9,12,10,11,10,10,10,10,11,10,10;12,9,8,10,10,10,10,10,9,8,10,10,9,9,7;10,10,9,11,9,9,9,9,-1,-2,10,8,9,10,9;10,8,8,11,10,9,11,10,10,9,12,9,9,9,8;10,9,9,8,9,10,9,9,8,8,8,9,8,9,8;9,10,10,9,7,9,12,10,10,10,11,9,7,9,11;9,10,12,10,9,10,10,10,11,9,10,10,9,10,10;8,12,8,8,9,11,10,8,8,10,8,8,9,7,10;9,10,9,7,10,10,12,13,10,11,10,10,10,10,12;10,11,11,9,9,9,9,9,10,12,10,9,8,10,8;10,10,7,9,10,10,12,11,11,8,9,11,9,9,9;9,9,8,11,10,10,9,9,9,11,9,10,10,10,8;11,8,9,11,12,9,9,10,9,10,8,8,8,9,10;8,12,10,8,10,8,10,10,8,8,8,9,6,9,9;10,12,10,9,9,10,11,11,11,10,9,8,8,10,8;11,8,9,10,10,10,10,10,8,9,8,10,10,7,8;-1,-2,10,11,10,9,10,10,10,8,9,9,10,7,9;7,9,9,11,10,9,8,9,10,13,13,8,7,7,10;12,12,11,9,11,11,10,12,9,12,10,10,8,11,9;13,10,11,9,8,10,8,12,10,11,11,11,12,10,9;7,11,8,12,12,10,11,11,11,9,11,12,10,13,11;9,8,7,11,11,9,13,10,11,9,10,10,9,10,11;8,8,-1,-2,8,9,10,7,8,9,9,8,7,7,9;8,8,5,8,7,11,10,8,8,9,10,8,7,10,8;10,11,8,10,8,7,9,6,8,9,8,9,8,10,9;10,10,8,11,9,10,9,10,8,7,8,7,9,11,8;9,7,10,9,7,12,8,9,9,8,14,7,9,9,8;9,8,9,10,10,11,8,8,13,11,9,8,9,8,8;8,9,9,8,8,7,8,7,10,9,8,8,9,9,10;-1,-2,9,8,8,11,9,10,10,11,11,9,10,10,10;8,10,8,11,11,9,9,9,8,11,12,10,10,8,10;12,10,10,11,11,8,9,10,9,10,9,10,10,9,9;11,11,8,10,9,11,9,9,10,8,10,9,8,10,10;11,8,10,10,9,9,8,9,10,9,9,9,11,9,9;7,10,8,10,10,9,-1,-2,9,11,11,7,9,7,9;9,8,8,9,10,8,7,8,7,8,9,8,7,7,6;9,7,10,10,9,11,9,8,11,10,7,9,9,8,9;8,9,8,10,10,7,10,9,10,9,8,9,11,7,10;11,11,10,10,8,8,8,11,10,9,9,10,12,9,8;10,10,8,10,10,11,12,9,11,9,9,12,11,11,10;8,10,9,10,12,12,9,12,9,8,9,11,9,10,8;13,11,11,8,12,12,10,11,11,13,10,9,9,8,8;11,9,11,10,9,9,9,10,9,8,11,8,6,9,11;10,7,8,9,7,7,8,8,8,9,11,7,9,7,10;9,9,9,8,8,7,5,9,8,9,8,10,11,9,9;9,9,11,10,9,9,8,9,10,8,8,8,10,9,6;8,7,10,9,7,10,8,8,7,8,7,8,7,8,8;9,10,7,9,7,7,8,8,8,11,9,9,11,11,9;10,10,11,8,10,11,8,9,9,8,10,9,9,9,10;-1,-2,8,10,8,9,10,9,10,9,9,7,9,6,9;10,10,9,10,9,9,8,8,10,10,10,11,11,9,11;12,9,8,9,10,8,11,9,9,9,10,10,9,9,8;11,10,10,11,9,10,11,9,11,10,9,12,10,11,11;12,9,10,11,13,11,11,10,9,10,11,12,10,9,10;11,9,9,7,11,9,12,8,10,11,9,8,9,9,10;10,9,11,9,9,8,10,8,10,8,7,8,9,8,10;12,10,11,10,10,10,8,9,7,9,10,8,9,8,10;7,10,10,9,9,11,9,9,11,9,11,11,10,10,11;11,10,10,11,11,10,9,9,12,10,12,12,7,8,9;11,9,8,9,10,9,11,10,9,10,10,8,8,10,10;10,10,14,10,8,12,9,13,13,-1,-2,12,9,8,10;11,9,10,10,10,9,11,10,9,10,8,9,11,8,10;9,10,9,9,11,9,8,8,7,9,10,8,7,8,9;9,9,10,7,7,8,11,9,11,11,9,10,11,10,10;8,9,11,11,9,8,8,10,11,9,9,9,10,11,10;11,10,10,11,12,13,11,8,11,11,12,11,12,9,11;7,11,9,11,9,8,10,10,11,8,8,9,8,9,9;10,10,9,9,7,10,11,10,10,9,10,7,9,9,10;10,11,9,12,9,11,11,13,11,11,10,11,11,11,11;12,11,10,9,11,10,9,10,8,10,9,10,8,11,9;13,11,12,13,11,12,12,12,11,11,12,12,11,11,10;14,11,9,10,10,11,11,9,11,11,9,13,13,13,11;-1,-2,8,11,8,8,10,8,11,9,9,11,10,9,9;8,10,10,10,9,10,11,10,10,9,7,9,9,11,9;10,9,9,11,11,10,9,9,9,10,12,13,8,11,10;12,11,12,13,11,10,10,9,9,10,9,10,11,10,11;11,11,10,10,11,12,10,9,8,10,10,12,11,13,11;8,11,10,8,9,11,12,9,11,10,11,12,9,8,9;8,10,10,10,8,10,11,9,11,9,8,10,12,9,9;7,8,9,12,-1,-2,10,10,11,10,12,10,10,11,10;13,8,10,11,8,11,10,8,11,11,12,12,12,12,10;12,11,10,11,10,11,9,13,12,11,10,11,11,11,12;12,10,11,10,9,9,8,10,10,10,9,9,9,8,10;13,11,11,12,11,12,8,8,12,10,11,12,13,9,11;10,11,10,10,9,10,11,9,10,11,9,8,10,9,9;9,11,12,9,11,11,10,10,9,9,7,11,9,9,12;12,10,11,8,12,10,9,10,10,12,11,9,10,9,11;10,10,12,7,10,12,9,9,9,10,10,8,11,8,11;10,10,11,11,10,10,10,11,10,9,12,9,9,9,8;-1,-2,8,10,8,8,9,9,9,9,10,9,9,7,9;9,10,9,11,8,11,10,10,10,8,10,12,11,11,11;12,9,8,9,9,10,9,7,11,9,8,9,11,9,8;8,7,8,8,9,9,8,8,10,8,9,8,9,9,7;9,9,8,9,9,8,8,9,9,11,10,10,12,8,9;8,10,11,9,8,8,9,8,9,10,8,10,7,9,8;7,7,8,9,8,9,8,8,9,8,7,8,7,9,10;7,8,9,9,8,7,7,11,10,7,7,10,7,7,7;7,7,7,7,8,8,8,8,8,10,7,9,8,10,8;8,7,6,8,9,10,8,8,9,8,10,8,11,10,-1;-2,8,8,8,8,11,10,10,11,10,10,7,9,9,9;13,12,12,12,9,11,12,9,10,10,9,8,12,11,10;9,8,7,13,10,7,11,9,10,10,9,10,8,8,8;9,9,8,10,9,6,9,9,8,9,7,7,9,7,7;11,10,10,11,8,10,10,8,8,11,8,10,8,9,12;9,10,10,8,8,9,7,8,11,7,8,7,9,10,10;8,9,9,11,8,8,12,9,9,9,8,9,10,10,9;7,8,7,9,8,6,8,10,9,9,10,9,10,10,9;13,10,8,8,8,10,10,8,11,11,13,10,6,8,9;8,10,8,9,8,9,10,6,6,9,10,9,8,9,-1;-2,10,9,9,9,10,8,8,9,12,7,8,10,9,10;11,10,10,10,10,9,12,12,11,11,11,9,9,9,9;12,11,12,11,13,9,11,9,10,10,11,11,10,7,9;12,10,10,8,9,8,9,10,10,10,10,10,13,11,10;11,10,11,13,10,12,8,12,10,10,8,8,9,10,9;10,8,11,11,10,9,10,9,11,10,8,9,10,9,9;11,12,9,8,10,10,10,10,11,10,11,9,8,8,9;10,9,10,10,9,8,10,12,11,8,11,10,12,10,-1;-2,9,11,12,11,11,10,10,12,11,9,11,10,11,10;12,11,11,9,9,10,11,10,10,11,11,10,10,10,9;9,8,12,11,8,10,9,9,9,11,6,6,9,8,9;11,10,10,10,7,11,7,9,8,7,10,10,9,9,8;8,10,10,8,10,10,10,10,8,9,9,11,11,12,9;12,8,10,9,10,9,11,10,16,11,10,11,11,13,10;11,13,12,11,9,10,10,11,11,10,11,9,9,9,10;11,9,10,6,9,9,9,7,9,8,9,11,9,8,10;8,9,9,7,8,10,10,8,8,7,7,7,9,7,7;9,10,7,8,10,8,8,11,10,10,-1,-2,9,10,11;9,9,12,9,7,9,9,8,10,9,8,7,11,10,8;11,9,10,9,9,9,8,10,10,9,7,8,8,6,7;9,10,9,10,8,9,9,9,10,10,7,9,9,10,8;9,8,8,9,8,7,8,9,10,8,9,10,8,9,9;10,12,10,10,9,9,10,9,9,9,8,10,10,10,11;10,12,10,9,10,10,9,10,11,8,8,7,9,9,9;10,11,9,9,8,10,9,8,9,8,7,7,10,8,-1;-2,10,12,11,11,13,12,12,11,9,11,9,11,12,8;11,11,11,10,11,10,11,9,11,11,11,9,9,8,10;11,12,12,9,10,10,12,8,10,13,10,10,10,10,8;10,11,9,10,11,10,11,10,11,10,9,10,9,10,8;11,12,14,9,13,10,11,10,12,14,10,12,11,12,8;12,13,11,11,10,12,10,13,10,12,8,9,10,9,11;11,11,11,11,11,11,9,9,10,11,11,11,8,10,9;12,11,11,10,12,10,10,11,12,10,12,10,12,8,10;9,11,9,10,10,12,11,10,13,10,9,10,9,8,10;12,11,9,11,8,10,10,11,11,9,10,10,8,10,-1;-2,9,8,11,9,10,12,10,12,11,12,13,11,13,10;8,9,11,9,11,9,11,8,10,9,7,11,7,9,11;9,8,9,10,10,10,9,11,12,10,11,11,10,8,9;11,9,12,10,13,12,12,11,12,12,11,13,11,10,9;10,8,7,9,11,8,9,7,8,7,9,7,7,7,10;9,8,8,10,9,8,9,11,9,9,9,6,9,9,9;10,10,12,10,11,9,11,9,11,10,10,10,11,11,10;9,10,11,11,9,10,11,10,10,11,10,10,12,10,11;12,9,11,10,9,11,10,-1,-2,9,9,8,8,9,7;8,9,10,9,8,6,10,10,10,8,9,9,9,9,9;9,9,10,10,11,12,10,9,9,12,11,12,10,9,11;10,10,7,10,10,11,8,10,9,8,11,8,10,8,10;9,10,8,10,9,9,10,10,8,8,10,9,9,8,8;10,9,10,10,9,10,8,9,7,7,7,8,8,8,7;11,8,9,8,9,9,8,8,9,10,10,11,9,9,10;8,11,13,8,8,9,10,10,9,11,8,8,10,10,7;10,10,11,9,10,10,8,10,8,10,8,9,9,11,9;11,9,9,9,9,8,8,8,10,9,9,13,9,8,11;12,11,9,9,10,9,8,11,9,8,11,9,10,11,9;10,12,9,9,11,11,11,-1,-2,11,10,8,10,11,10;7,8,11,9,7,12,10,10,7,8,8,7,8,10,8;6,9,9,9,10,8,10,9,11,9,11,9,11,8,9;10,10,10,8,6,9,10,8,9,8,8,6,8,9,8;8,8,10,8,9,10,8,8,8,8,9,6,7,6,7;6,7,9,8,8,7,7,7,10,8,7,9,9,7,9;9,9,8,7,10,10,9,9,8,11,8,8,8,7,7;7,8,8,10,9,10,8,10,10,9,8,11,11,11,10;10,9,11,8,9,8,11,9,9,-1,-2,11,8,8,9;11,11,10,10,9,10,7,8,9,9,10,9,6,8,7;8,8,8,9,9,11,9,7,10,6,9,8,7,9,9;10,11,9,10,9,10,7,7,10,10,10,7,8,8,9;11,10,8,10,10,12,11,8,10,12,9,9,9,10,9;11,9,13,9,10,9,9,10,9,9,10,11,11,10,11;9,11,11,9,12,10,9,9,11,9,8,10,9,10,9;-1,-2,9,8,10,9,10,9,11,9,10,10,12,10,10;10,11,10,8,10,11,9,9,11,11,11,10,12,12,9;13,10,12,12,8,9,10,10,9,9,11,11,9,11,10;12,10,12,12,10,10,10,9,10,12,8,9,10,11,-1;-2,10,11,10,9,13,10,11,8,11,11,8,10,10,10;8,8,10,8,8,9,9,7,8,12,10,9,10,10,9;7,10,9,9,8,9,9,10,9,10,9,8,11,7,-1;-2,10,9,11,11,8,8,8,9,8,9,8,8,8,7;9,9,8,10,9,10,7,8,9,11,9,12,10,10,11;11,13,13,10,10,9,9,9,10,9,8,12,11,10,9;10,10,7,12,9,9,8,7,9,10,6,9,9,8,9;8,9,9,10,8,7,8,8,9,5,5,4,4,5,8;12,11,10,10,10,10,10,14,11,10,11,10,10,8,8;10,8,10,9,9,8,10,8,8,9,8,10,9,7,8;10,10,8,11,11,11,10,10,8,8,8,8,9,11,11;11,9,10,9,9,10,6,9,8,10,9,7,9,9,10;11,10,11,10,9,8,10,11,10,9,10,8,9,5,8;-1,-2,12,11,11,9,10,10,9,7,8,10,10,10,10;12,11,9,10,10,10,9,8,11,11,9,9,10,9,11;10,10,8,9,10,9,9,8,10,9,10,11,11,9,12;12,10,9,11,10,10,11,8,8,8,10,9,9,8,8;7,11,8,9,9,11,11,9,11,10,10,10,8,11,9;9,10,9,10,11,12,11,11,9,10,9,8,12,14,12;12,11,11,10,9,10,11,-1,-2,9,13,12,12,11,10;11,11,10,10,9,11,11,11,11,11,8,9,11,12,13;9,8,9,8,8,8,9,9,8,10,9,12,12,8,9;9,11,13,11,11,7,10,12,8,7,9,10,7,7,7;10,10,8,8,7,10,10,10,10,10,8,9,9,9,8;11,10,10,12,11,9,11,10,10,10,10,11,11,11,10;9,8,9,-1,-2,10,10,10,11,9,9,10,8,8,10;9,9,11,12,9,9,9,10,8,11,9,9,10,9,10;11,11,11,9,11,9,8,9,8,8,10,8,9,10,10;10,12,12,11,11,11,12,10,9,9,10,11,7,10,9;10,10,11,10,9,9,9,9,8,8,7,7,9,12,10;11,9,8,9,9,11,10,10,10,10,8,10,11,9,-1;-2,9,10,10,11,12,9,11,11,13,10,12,11,10,10;12,11,12,12,10,11,10,10,10,11,11,10,11,10,11;11,11,11,10,11,10,9,9,11,11,10,9,8,9,8;11,12,9,11,10,11,11,12,10,11,9,12,10,11,11;10,10,10,9,10,8,9,7,8,7,8,8,8,10,8;9,11,10,10,10,9,10,10,11,8,10,8,8,9,9;12,11,10,11,14,11,13,10,10,11,9,10,9,9,-1;-2,12,12,10,11,11,12,14,11,9,10,10,9,11,12;12,9,9,9,11,10,12,10,11,9,11,10,10,11,11;11,11,8,9,9,10,10,9,11,13,10,10,12,11,10;10,11,10,8,9,10,10,9,9,12,10,9,11,12,12;12,11,14,11,13,15,11,9,10,11,13,12,12,9,8;10,13,12,-1,-2,10,9,8,11,12,10,9,8,7,9;10,8,11,11,10,10,9,11,12,10,10,10,10,9,10;13,12,13,10,11,11,10,8,9,11,11,12,11,10,9;11,10,9,8,11,11,9,9,10,10,10,11,8,11,9;8,9,8,9,8,8,7,13,10,8,11,9,8,7,9;8,9,8,9,9,9,9,9,8,9,9,8,10,11,11;10,10,11,11,9,8,10,10,9,11,10,9,8,9,11;10,10,9,7,9,8,9,11,7,9,10,9,10,6,7;10,12,8,8,11,9,9,7,9,9,7,9,7,8,9;8,10,-1,-2,10,11,11,9,8,7,9,9,8,8,9;8,7,7,9,8,7,8,10,9,8,10,9,10,12,11;10,9,9,9,9,10,9,10,11,8,8,7,8,8,8;9,10,9,10,8,9,8,11,9,12,10,10,11,10,14;10,10,9,9,9,10,9,8,8,9,7,9,10,9,8;8,9,11,11,9,8,9,9,8,8,7,9,9,10,9;7,9,9,9,9,7,8,7,7,9,8,7,8,7,7;9,8,7,8,9,7,11,8,8,6,7,9,9,11,9;12,7,9,8,12,9,7,8,11,12,10,10,8,9,9;9,10,11,8,7,8,7,9,9,10,8,10,10,10,10;-1,-2,9,9,9,10,11,8,8,9,9,10,11,11,11;10,8,9,10,11,10,12,9,9,9,9,8,9,12,8;9,10,9,11,8,9,8,10,11,10,9,9,12,10,8;9,7,8,8,10,10,9,10,10,10,9,7,8,7,9;10,11,11,13,11,12,13,11,9,8,9,9,8,10,9;10,11,9,12,10,10,10,10,9,9,10,10,10,11,11;-1,-2,11,12,8,7,10,10,10,12,10,12,12,11,10;8,8,8,10,10,10,10,10,11,10,9,8,9,8,10;10,8,9,9,8,10,9,11,11,9,10,8,7,6,10;11,11,13,12,10,9,8,9,11,11,9,10,9,9,12;11,11,11,13,11,9,9,10,10,11,12,9,11,12,10;7,9,8,10,12,13,10,10,9,9,9,9,10,12,9;11,11,10,12,-1,-2,9,8,7,10,10,8,8,8,8;10,8,10,9,12,9,9,9,9,9,8,9,12,9,10;12,10,9,10,9,10,10,9,11,11,9,8,9,9,8;8,9,10,9,10,8,9,10,10,8,10,10,9,8,11;10,9,10,9,10,12,12,6,8,6,8,8,13,10,10;9,9,9,9,10,8,10,8,9,9,7,8,8,8,9;11,10,10,10,11,11,8,9,10,10,8,10,9,10,10;-1,-2,9,11,12,8,11,9,9,9,11,11,9,8,12;12,12,10,10,10,9,10,10,10,9,11,10,11,9,9;10,11,9,9,9,9,10,10,7,8,7,8,10,7,-1;-2,12,11,11,11,11,11,12,11,11,12,11,11,11,10;10,9,10,8,8,11,9,10,11,9,8,9,7,8,9;12,11,12,14,12,12,12,8,14,10,9,10,10,13,12;12,11,11,10,10,8,-1,-2,11,9,10,12,11,10,11;11,11,11,13,11,15,13,9,10,12,9,8,9,10,10;8,10,10,10,10,10,9,10,11,10,12,9,11,9,11;10,12,10,12,9,9,12,10,9,9,9,10,9,10,9;9,9,10,10,10,11,10,11,10,12,10,10,11,10,-1;-2,10,11,11,11,11,12,10,11,10,10,11,9,11,12;10,9,12,11,12,13,11,13,10,12,10,9,11,10,7;9,9,9,10,10,9,7,10,10,9,8,7,8,7,10;7,9,8,11,9,9,11,12,9,9,7,7,9,9,9;-1,-2,13,9,11,8,9,9,9,5,9,9,9,7,6;10,11,8,8,11,14,10,9,10,8,9,7,7,10,10;10,9,11,11,10,10,9,8,9,8,7,10,11,10,12;10,11,7,9,9,10,9,8,7,10,8,8,10,9,9;10,9,10,8,10,8,-1,-2,11,11,9,10,9,9,8;11,10,10,12,10,7,10,8,12,8,9,11,13,9,10;11,9,10,10,10,10,10,11,9,8,7,11,12,11,9;-1,-2,10,11,11,11,9,10,11,10,9,10,10,11,12;11,12,12,12,11,11,13,12,11,12,12,11,11,10,12;11,11,10,9,10,9,10,10,9,11,10,-1,-2,9,11;12,11,12,11,11,11,10,10,11,9,12,10,10,10,10;11,11,11,11,10,11,12,12,13,9,11,9,9,12,12;13,12,9,11,12,10,9,-1,-2,10,9,12,9,11,10;9,11,10,9,8,9,12,9,11,10,11,9,10,11,9;12,10,12,9,11,10,12,10,13,10,11,11,10,11,-1;-2,12,13,12,12,13,11,14,10,11,11,11,12,10,12;10,14,13,13,11,10,9,11,11,10,13,11,11,11,11;12,12,11,11,11,12,10,10,-1,-2,9,7,8,9,10;9,10,10,10,11,11,11,10,11,11,11,11,12,11,10;11,11,9,12,11,9,9,9,11,11,11,11,9,11,12;9,8,10,11,-1,-2,8,8,7,9,8,9,8,7,10;10,11,9,10,12,10,13,10,9,9,10,10,8,11,9;8,10,11,11,11,11,10,10,9,10,9,8,9,9,8;10,10,9,11,9,11,-1,-2,10,10,9,9,8,11,9;10,10,11,12,11,11,10,10,10,10,12,11,10,9,9;12,10,11,10,10,11,9,10,10,10,10,10,8,8,9;11,9,9,10,11,11,11,12,9,12,-1,-2,12,10,10;10,13,12,10,12,8,10,10,11,10,12,10,10,11,11;9,10,9,10,11,10,8,11,9,10,11,9,11,7,9;8,8,8,9,9,9,10,9,8,11,10,11,9,9,10;7,7,9,10,7,8,7,8,9,8,9,8,11,10,11;-1,-2,11,10,10,8,10,10,11,10,8,10,10,9,10;13,11,14,14,10,9,11,9,8,10,8,10,9,10,10;10,12,11,9,12,11,12,10,11,10,12,9,10,10,10;9,8,8,7,9,11,-1,-2,11,11,9,10,8,9,10;11,9,10,10,11,12,9,9,10,7,9,9,9,9,8;8,8,11,8,8,9,10,8,10,9,9,9,10,10,10;9,8,11,9,8,9,8,7,11,11,6,6,9,10,-1;-2,9,10,11,9,11,8,10,10,11,12,9,12,11,11;12,12,11,12,10,10,10,9,8,13,10,10,11,9,11;10,11,7,10,10,11,-1,-2,11,10,11,8,9,8,10;12,13,11,12,11,10,12,11,12,10,11,11,12,10,10;-1,-2,11,10,8,11,11,10,8,10,10,10,10,8,9;9,11,8,9,11,12,-1,-2,10,8,11,10,8,9,10;10,7,11,9,10,7,8,7,9,8,9,10,9,11,-1;-2,12,11,9,8,11,11,11,8,14,12,10,10,9,8;6,9,11,8,10,8,7,6,8,10,6,9,9,8,-1;-2,8,8,9,11,10,8,9,11,12,11,9,9,13,11;9,10,9,10,12,12,9,11,11,12,9,10,13,10,13;-1,-2,12,11,11,11,11,11,8,11,8,9,8,10,11;10,7,10,8,11,7,8,8,8,9,8,11,8,8,8;-1,-2,12,10,11,12,10,8,9,12,12,14,15,8,10;11,11,10,11,11,10,11,11,12,12,11,11,10,11,12;10,11,11,11,12,-1,-2,11,11,9,11,10,10,12,9;12,11,10,11,13,13,12,12,13,12,11,14,12,12,10;11,9,13,11,12,12,10,13,-1,-2,12,9,8,9,11;9,12,12,10,9,10,11,11,11,10,12,12,12,11,12;14,12,13,13,11,12,11,11,-1,-2,11,9,11,11,10;10,10,12,11,12,10,9,12,11,12,10,11,11,11,11;13,11,11,11,-1,-2,12,12,9,13,13,9,7,11,10;9,13,11,10,10,10,12,10,11,11,10,12,11,9,9;-1,-2,12,12,12,12,12,12,9,10,12,12,12,11,11;8,9,9,11,13,12,14,13,11,10,10,11,11,12,10;-1,-2,13,12,14,11,11,9,10,10,10,10,10,10,10;12,12,11,9,11,11,13,-1,-2,12,10,12,11,11,12;15,14,13,14,12,10,11,12,15,12,14,12,13,10,11;10,11,12,10,12,-1,-2,11,13,13,11,14,13,12,12;12,14,14,12,13,13,15,12,-1,-2,12,9,10,8,8;11,10,13,13,10,12,10,12,11,10,12,9,12,11,11;9,9,8,11,12,11,-1,-2,9,11,10,12,12,9,9;13,10,11,9,12,12,10,12,10,11,10,11,10,10,8;-1,-2,12,12,9,10,9,11,12,9,10,12,10,10,9;11,13,10,10,12,11,11,-1,-2,8,10,9,10,12,11;13,13,11,12,14,10,10,10,10,13,12,11,13,13,-1;-2,13,12,14,14,12,14,14,13,13,11,12,11,10,12;-1,-2,10,9,10,10,11,11,11,13,11,13,13,11,-1;-2,10,10,10,11,10,12,12,13,11,-1,-2,10,10,11;13,11,14,13,12,12,11,12,9,8,10,10,9,10,9;11,-1,-2,11,11,11,9,12,12,15,10,12,9,10,10;-1,-2,9,12,11,11,10,10,9,11,12,12,12,12,-1;-2,13,13,13,15,13,11,-1,-2,12,10,14,11,11,14;10,9,-1,-2,9,12,14,11,13,9,10,10,9,10,11;-1,-2,11,14,12,10,10,10,10,12,10,7,10,10,8;11,10,12,-1,-2,13,12,12,10,11,13,12,9,10,-1;-2,11,11,10,11,10,7,9,-1,-2,13,12,10,13,11;10,11,12,-1,-2,12,9,9,10,11,-1,-2,10,13,12;-1,-2,10,11,11,10,-1,-2,13,14,13,15,15,11,10;-1,-2,12,10,13,-1,-2,9,11,11,11,9,9,11,9;10,12,-1,-2,8,10,9,8,9,-1,-2,8,11,10,11;11,-1,-2,9,7,6,8,8,9,-1,-2,9,10,8,9;-1,-2,10,7,-1,-2,10,10,11,11,-1,-2,11,9,8;-1,-2,7,8,6,-1,-2,7,9,8,8,-1,-2,8,5;-1,-2,9,12,11,-1,-2,8,9,5,-1,-2,11,8,9;-1,-2,10,9,-1,-2,11,9,8,-1,-2,9,8,5,4";
  var LAY2C = [[76, 13, 0], [600, 8, 1], [602, 4, 1], [604, 8, 1], [604, 13, 1]];   /* أسطر يُجبَر توسيطها أو عدمه: [صفحة، موضع السطر، ١ أو ٠] */
  /* التخطيط الأساسي (QV0) والتخطيط الثاني (QV2): الكلمات والآيات واحدة، وتختلف مصفوفة الأسطر L فقط. الخط لكل كلمة يتبع صفحتها في التخطيط الأساسي */
  var QV0 = QV, QV2 = null, X0 = null;
  function idx0() { return X0 || (X0 = makeIndex(QV0)); }
  function layoutQV(y) {
    if (!y) return QV0;
    if (!QV2) { QV2 = {}; for (var k in QV0) QV2[k] = QV0[k]; QV2.L = LAY2S.split(";").map(function (r) { return r.split(",").map(Number); }); }
    return QV2;
  }
  function altLay() { return QV !== QV0; }
/* «اختباري» يرسم صفحته من هنا: التخطيط المختار في «مصحفي» نفسه وبالرسّام نفسه */
G.MushafiCore.layout = function () {
  var st = {}; try { st = JSON.parse(localStorage.getItem("mshf_set") || "{}") || {}; } catch (e) {}
  var q = layoutQV(st.y ? 1 : 0), x = makeIndex(q);
  return { X: x, plain: st.c === 0, pageOfWord: function (w) { return pageOfWord(x, w); },
    html: function (pg) { var keep = QV; QV = q; try { return pageHTML(q, x, pg); } finally { QV = keep; } } };
};
  /* صفحات الخط الأخرى التي تحتاجها كلمات هذه الصفحة في التخطيط الثاني (حيث تختلف حدود الصفحات) */
  function foreignPages(pg) {
    if (!altLay()) return [];
    var X = idx(), X1 = idx0(), w0 = X.ps[pg - 1], w1 = pg < 604 ? X.ps[pg] : QV.W.length, a = pageOfWord(X1, w0), b = pageOfWord(X1, w1 - 1), o = [], i, q;
    if (a === pg && b === pg) return o;
    for (i = w0; i < w1; i++) { q = pageOfWord(X1, i); if (q !== pg && o.indexOf(q) < 0) o.push(q); }
    return o;
  }

  /* ألوان الصفحة هي نفسها خيارات «شكل صفحات المصحف» في إعدادات التطبيق، فيتبدّل «قرآني» و«مصحفي» معًا */
  var THEMES = {
    cream: { bg: "#f6edd6", ink: "#2b2417", bar: "#eadfbf", line: "#d4c394", acc: "#2f7d4a", hl: "rgba(184,146,58,.42)", dark: 0 },
    white: { bg: "#ffffff", ink: "#111111", bar: "#eef1f6", line: "#d3d9e4", acc: "#1d5fd1", hl: "rgba(255,196,0,.38)", dark: 0 },
    sand: { bg: "#f3e6c8", ink: "#2b2417", bar: "#e6d6ac", line: "#cdb985", acc: "#2f7d4a", hl: "rgba(184,146,58,.42)", dark: 0 },
    mint: { bg: "#e6f2e3", ink: "#14301c", bar: "#d4e6d0", line: "#b4cfae", acc: "#2f7d4a", hl: "rgba(184,146,58,.40)", dark: 0 },
    gray: { bg: "#e9edf2", ink: "#111827", bar: "#dbe1e9", line: "#c0c9d6", acc: "#1d5fd1", hl: "rgba(255,196,0,.38)", dark: 0 },
    night: { bg: "#0b1b3a", ink: "#eaf1ff", bar: "#14274d", line: "#27406d", acc: "#6ea0ff", hl: "rgba(255,200,60,.30)", dark: 1 },
    black: { bg: "#000000", ink: "#e9e9e9", bar: "#161616", line: "#2b2b2b", acc: "#7db0ff", hl: "rgba(255,200,60,.30)", dark: 1 }
  };
  var FRAMES = { green: "#3f9a5f", gold: "#c9a24a", blue: "#4a7fd4", brown: "#a56a2e", none: "transparent" };
  var SWATCH = { cream: "#f6edd6", white: "#ffffff", sand: "#f3e6c8", mint: "#e6f2e3", gray: "#e9edf2", night: "#0b1b3a", black: "#000000" };
  function isDark() { var r2 = D.documentElement, t = r2.getAttribute("data-theme"); return t === "dark" || (!t && G.matchMedia && matchMedia("(prefers-color-scheme:dark)").matches); }
  /* إعدادات الشكل المشتركة مع التطبيق (data-mp / data-mf / data-ms / data-ml) */
  function pref() { var r = D.documentElement; return { p: r.getAttribute("data-mp") || "", f: r.getAttribute("data-mf") || "", s: "", l: "" }; }
  function themeKey() { var p = pref().p; return THEMES[p] ? p : (isDark() ? "night" : "cream"); }
  function setPref(k, v) { if (G.MPREF) G.MPREF.set(k, v); }
  var TJL = { lazim: "#8f0d24", wajib: "#e0282d", jawaz: "#e56a00", madd2: "#a36b00", ghunna: "#1e8a3c", gray: "#8f8f8f", tafkhim: "#1e3a8a", qalqala: "#1f7fd0" };
  var TJD = { lazim: "#ff6b81", wajib: "#ff5a5f", jawaz: "#ff9a3c", madd2: "#e0b04a", ghunna: "#4fd47a", gray: "#a3a3a3", tafkhim: "#7da2ff", qalqala: "#5db5ff" };
  var PALIDX = { lazim: [3], wajib: [9], jawaz: [4], madd2: [5], ghunna: [6], gray: [1, 2, 15], tafkhim: [7], qalqala: [8] };

  var S = { fw: 0, c: 1, m: "full", i: 1, w: 0, k: 1, t: 1, y: 0, h: 1 };
  function loadSet() {
    try { var r = JSON.parse(localStorage.getItem("mshf_set") || "null"); if (r) { if (r.c === 0 || r.c === 1) S.c = r.c; if (r.m === "full" || r.m === "scroll") S.m = r.m; if (r.i === 0 || r.i === 1) S.i = r.i; if (r.w === 0 || r.w === 1) S.w = r.w; if (r.k === 0 || r.k === 1) S.k = r.k; if (r.t === 0 || r.t === 1) S.t = r.t; if (r.y === 0 || r.y === 1 || r.y === 2) S.y = r.y; if (r.h === 0 || r.h === 1) S.h = r.h; S.tj = r.tj === 1 ? 1 : 0; } } catch (e) {}
    var q = layoutQV(S.y); if (q !== QV) { QV = q; X = null; AU.eng = null; }
  }
  function saveSet() { try { localStorage.setItem("mshf_set", JSON.stringify(S)); } catch (e) {} }
  function lastPage() { try { var p = +localStorage.getItem("mshf_pg"); if (p >= 1 && p <= 604) return p; } catch (e) {} var tp = G.tjState && G.tjState.pg; return tp >= 1 && tp <= 604 ? tp : 1; }
  function saveLast(p) { try { localStorage.setItem("mshf_pg", String(p)); } catch (e) {} }

  var CSS = [
    ".mq-seg{margin:0 0 12px}",
    "#mqSeg button[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:#fff;font-weight:600}",
    ".mq{display:none;position:fixed;inset:0;z-index:100;background:var(--mq-bg);color:var(--mq-ink);font-family:Cairo,Tahoma,sans-serif;overflow:hidden;-webkit-tap-highlight-color:transparent}",
    ".mq.on{display:block}body.mq-open{overflow:hidden}",
    ".mq *{box-sizing:border-box}",
    ".mq button{font:inherit;color:inherit;background:transparent;border:0;border-radius:12px;padding:0;margin:0;min-width:0;cursor:pointer}",
    ".mq select,.mq input[type=search]{font:inherit;font-size:15px;color:var(--mq-ink);background:var(--mq-bar);border:1px solid var(--mq-line);border-radius:12px;padding:9px 10px;min-width:0;max-width:100%}",
    ".mq-st{position:absolute;inset:0;display:flex;flex-direction:column;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px);touch-action:pan-y;user-select:none;-webkit-user-select:none}",
    ".mq-meta{flex:none;height:26px;display:flex;justify-content:space-between;align-items:center;padding:0 16px;font-size:13px;opacity:.72}",
    ".mq-meta.ft{justify-content:center}",
    ".mq-bd{flex:1;min-height:0;display:flex;justify-content:center;align-items:center;overflow:hidden;padding:0 8px}",
    ".mq-bd.sc{overflow-y:auto;align-items:flex-start;-webkit-overflow-scrolling:touch}",
    ".mq-pg{flex:none;display:grid;direction:rtl;font-family:var(--qf),'Amiri Quran',serif;font-palette:--mshf;color:var(--mq-ink);transition:opacity .15s}",
    ".mq-pg.ld{opacity:.35}",
    ".mq{touch-action:pan-y}.mq-pg *{pointer-events:none}.mq-pg .mq-n,.mq-pg .mq-msg,.mq-pg .mq-msg *{pointer-events:auto}.mq .mq-cl,.mq .mq-cl *{pointer-events:none!important}",
    ".mq.sliding{background:#4a4a4a}.mq.sliding .mq-st{background:var(--mq-bg);will-change:transform}",
    ".mq #mqFw[aria-pressed=true]{background:var(--mq-line)}",
    ".mq-l{display:flex;justify-content:space-between;align-items:center;column-gap:.22em;white-space:nowrap;direction:rtl;height:100%;line-height:1}",
    ".mq-l.c{justify-content:center;column-gap:.3em}",
    ".mq-pg .aya-t{display:contents}.mq-pg .qw{display:block}",
    ".mq-pg .qw[data-tj]::after{content:attr(data-tj);position:absolute;bottom:100%;left:50%;transform:translate(-50%,-1.5em);white-space:pre;text-align:center;font:700 .27em/1.05 Cairo,Tahoma,sans-serif;color:var(--tjl);-webkit-text-stroke:0;pointer-events:none}",
    ".mq-pg.mq-tjm .mq-l{align-items:flex-end;box-sizing:border-box;padding-bottom:.08em}",
    ".mq-pg .qw{position:relative}.mq-pg .mq-tj{position:absolute;bottom:88%;left:50%;transform:translateX(-50%);font:700 .22em/1.2 Cairo,Tahoma,sans-serif;font-style:normal;white-space:nowrap;color:var(--mq-ink);opacity:.8;-webkit-text-stroke:0}",
    ".mq-pg .mq-hlw{background:var(--mq-hl);box-shadow:0 0 0 .11em var(--mq-hl);border-radius:.15em}",
    ".mq-bsm{display:flex;align-items:center;justify-content:center;font-family:'Amiri Quran','Amiri',serif;font-size:.62em;line-height:1}",
    ".mq-bar{position:absolute;left:0;right:0;z-index:3;background:var(--mq-bar);border:solid var(--mq-line);transition:transform .22s ease,opacity .22s ease}",
    ".mq-top{top:0;border-width:0 0 1px;padding:calc(env(safe-area-inset-top,0px) + 6px) 8px 6px;display:flex;align-items:center;gap:4px;transform:translateY(-105%);opacity:0}",
    ".mq-bot{bottom:0;border-width:1px 0 0;padding:8px 12px calc(env(safe-area-inset-bottom,0px) + 8px);direction:rtl;transform:translateY(105%);opacity:0}",
    ".mq.bars .mq-top,.mq.bars .mq-bot{transform:none;opacity:1}",
    ".mq-ic{width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;flex:none}",
    ".mq-ic:active{background:var(--mq-line)}",
    ".mq-ic svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
    ".mq-tt{flex:1;min-width:0;text-align:center;line-height:1.25}.mq-tt b{display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mq-tt small{opacity:.75;font-size:12.5px}",
    ".mq-r1{display:flex;align-items:center;gap:6px}.mq-r1 select{flex:1}",
    ".mq-row.col{flex-direction:column;align-items:stretch;gap:8px}.mq-row.col .mq-ths{flex-wrap:wrap}",
    ".mq-sh,.mq-sea{position:absolute;z-index:5;background:var(--mq-bg);color:var(--mq-ink)}",
    ".mq-sh{left:0;right:0;bottom:0;border-top:1px solid var(--mq-line);border-radius:18px 18px 0 0;padding:14px 16px calc(env(safe-area-inset-bottom,0px) + 16px);box-shadow:0 -10px 30px rgba(0,0,0,.25);max-height:80%;overflow-y:auto;display:none}",
    ".mq-sh.on{display:block}",
    ".mq-sh.mq-way{top:0;max-height:none;border-radius:0;border:0;z-index:8;padding:calc(env(safe-area-inset-top,0px) + 22px) 20px calc(env(safe-area-inset-bottom,0px) + 20px);line-height:1.9;text-align:start}",
    ".mq-way>*{max-width:560px;margin-inline:auto}",
    ".mq-sh.mq-way h3{font-size:28px;margin-bottom:0}",
    ".mq-way .way-lead{font-size:18px;margin:18px auto;padding:14px 16px;border:1px solid var(--mq-line);border-radius:14px}",
    ".mq-way h4{font-size:17px;margin:26px auto 6px}",
    ".mq-way p{margin-block:6px}",
    ".mq-way ul{padding:0;list-style:none;margin-block:4px 18px}",
    ".mq-way li{padding:12px 0;border-bottom:1px solid var(--mq-line)}",
    ".mq-way li b{display:block}",
    ".mq-sh h3{margin:0 0 12px;font-size:17px}",
    ".mq-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 0;border-bottom:1px solid var(--mq-line)}",
    ".mq-row:last-of-type{border-bottom:0}.mq-lb{font-size:15px}",
    ".mq-sw{width:48px;height:28px;border-radius:99px;background:var(--mq-line);position:relative;flex:none;transition:background .15s}",
    ".mq-sw::after{content:'';position:absolute;top:3px;right:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .15s}",
    ".mq-sw[aria-checked=true]{background:var(--mq-acc)}.mq-sw[aria-checked=true]::after{transform:translateX(-20px)}",
    ".mq-ths{display:flex;gap:8px}.mq-th{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px;padding:4px}",
    ".mq-th i{width:34px;height:34px;border-radius:50%;border:2px solid var(--mq-line);display:block}",
    ".mq-th[aria-pressed=true] i{border-color:var(--mq-acc);box-shadow:0 0 0 2px var(--mq-acc)}",
    "#mqLy{flex-wrap:wrap}#mqLy button{flex:1 1 40%;line-height:1.5}.mq-nt{opacity:.72;font-size:12.5px;line-height:1.7}",
    ".mq-sg{display:flex;gap:6px}.mq-sg button{padding:8px 10px;border:1px solid var(--mq-line);font-size:13.5px}",
    ".mq-sg button[aria-pressed=true]{background:var(--mq-acc);border-color:var(--mq-acc);color:#fff}",
    ".mq-ft{display:flex;gap:8px;margin-top:12px}.mq-ft button{flex:1;padding:11px;border:1px solid var(--mq-line);font-weight:600}",
    ".mq-ft button.p{background:var(--mq-acc);border-color:var(--mq-acc);color:#fff}",
    ".mq-sea{inset:0;display:none;flex-direction:column;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}.mq-sea.on{display:flex}",
    ".mq{overflow:clip}.mq .mq-st{will-change:transform}.mq-pg .mq-n{font-palette:--mshfn}",
    ".mq-ask{position:absolute;z-index:8;display:flex;flex-direction:column;gap:6px;align-items:center;padding:8px;border-radius:14px;background:var(--mq-bar);border:1px solid var(--mq-acc);box-shadow:0 8px 24px rgba(0,0,0,.3);font-size:13px;white-space:nowrap}.mq .mq-ask button{padding:9px 16px;font-size:15px;font-weight:700;background:var(--mq-acc);color:var(--mq-bg)}.mq .mq-ask button:disabled{opacity:.75}",
    ".mq .mq-st{-webkit-touch-callout:none}.mq-gl{font-style:normal;width:22px;text-align:center}",
    ".mq-hint{margin:-6px 0 12px;font-size:13px;line-height:1.7;opacity:.75}",
    ".mq-fav{display:flex;align-items:center;gap:8px;margin-bottom:8px;padding:10px 12px;border:1px solid var(--mq-line);border-radius:14px;background:var(--mq-bar)}.mq .mq-go{flex:1;min-width:0;text-align:right}.mq-ft{display:block;font-family:'Amiri Quran','Amiri',serif;font-size:19px;line-height:2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mq .mq-del{font-size:13px;padding:8px;color:#e5484d}",
    ".mq .mq-rule{display:flex;align-items:center;gap:12px;width:100%;text-align:right;padding:9px 12px;margin-bottom:6px;border:1.5px solid var(--mq-line)}.mq .mq-rule[aria-pressed=true]{border-color:var(--mq-acc);background:var(--mq-bar)}.mq-rule i{width:22px;height:22px;flex:none;border-radius:50%}.mq-rule b,.mq-rule small{display:block}.mq-rule small{font-size:12px;opacity:.72}",
    ".mq .mq-solo,.mq-toast{position:absolute;left:50%;transform:translateX(-50%);z-index:4;white-space:nowrap;max-width:94%;overflow:hidden;text-overflow:ellipsis;padding:8px 16px;border-radius:99px;background:var(--mq-bar);border:1px solid var(--mq-acc);font-size:14px}.mq .mq-solo{bottom:calc(env(safe-area-inset-bottom,0px) + 30px)}.mq .mq-solo[hidden]{display:none}.mq-toast{top:calc(env(safe-area-inset-top,0px) + 70px);z-index:9}",
    ".mq-sh0{flex:none;display:flex;align-items:center;gap:8px;padding:10px 12px 4px}.mq-stt{font-size:18px}",
    ".mq-box{flex:none;display:flex;align-items:center;gap:8px;margin:6px 14px;padding:0 14px;border:1.5px solid var(--mq-line);border-radius:16px;background:var(--mq-bar)}.mq-box:focus-within{border-color:var(--mq-acc)}",
    ".mq-box svg{width:20px;height:20px;flex:none;fill:none;stroke:var(--mq-acc);stroke-width:2}.mq .mq-box input{flex:1;border:0;background:transparent;outline:0;font-size:17px;padding:13px 0}",
    ".mq-sc{flex:none;display:flex;margin:4px 14px;padding:3px;gap:3px;border-radius:13px;background:var(--mq-bar)}.mq .mq-sc button{flex:1;padding:8px;font-size:14px;border-radius:10px}.mq .mq-sc button[aria-pressed=true]{background:var(--mq-acc);color:var(--mq-bg);font-weight:700}",
    ".mq-cnt{flex:none;padding:6px 18px;font-size:13px;opacity:.8}",
    ".mq-lst{flex:1;min-height:0;overflow-y:auto;padding:0 14px 20px;-webkit-overflow-scrolling:touch}",
    ".mq .mq-r{display:block;width:100%;text-align:right;direction:rtl;padding:12px 14px;margin:0 0 10px;border:1px solid var(--mq-line);border-radius:16px;background:var(--mq-bar);content-visibility:auto;contain-intrinsic-size:auto 130px}",
    ".mq-rh{display:flex;align-items:center;gap:9px;padding-bottom:8px;margin-bottom:6px;border-bottom:1px solid var(--mq-line);font-size:14px}.mq-rh i{font-style:normal;min-width:30px;height:30px;display:grid;place-items:center;border-radius:50%;border:1.5px solid var(--mq-acc);font-size:12.5px}.mq-rh span{margin-inline-start:auto;font-size:12px;opacity:.7}",
    ".mq-rt{font-family:'Amiri Quran','Amiri','Noto Naskh Arabic',serif;font-size:21px;line-height:2.1;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}",
    ".mq-rt mark{background:var(--mq-hl);color:inherit;border-radius:4px;padding:0 2px}",
    ".mq-idle h4{margin:16px 2px 8px;font-size:13px;opacity:.75}.mq-chips{display:flex;flex-wrap:wrap;gap:8px}.mq .mq-chips button{padding:8px 16px;border:1px solid var(--mq-line);border-radius:99px;font-size:14px}",
    ".mq-msg{padding:24px 16px;text-align:center;opacity:.85;line-height:1.8}",
    ".mq-more{display:block;margin:6px auto 0;padding:10px 18px!important;border:1px solid var(--mq-line)!important}",
    ".mq-wn{display:block;font-style:normal;font-size:11.5px;color:#1e8a3c;white-space:normal;line-height:1.4}.mq-fin:has(.mq-wn) span{white-space:normal}",
    ".mq-pu{animation:mqPulse 1.3s ease-in-out infinite}",
    ".mq-wc{position:absolute;inset:0;z-index:30;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px}.mq-wcb{background:var(--card,#fff);color:var(--ink,#0b1a33);border-radius:20px;padding:18px 16px;max-width:340px;width:100%;text-align:center;box-shadow:0 14px 40px rgba(0,0,0,.35)}.mq-wcb svg{display:block;margin:0 auto 6px}.mq-wcb b{display:block;font-size:16px;line-height:1.7;margin-bottom:12px}.mq-wcr{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}",
    ".mq-note{margin:0 0 12px;font-size:12.5px;line-height:1.7;color:var(--mut);opacity:.9}",
    ".mq-kh{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);transform:translate(-50%,-150%);width:min(480px,calc(100% - 20px));box-sizing:border-box;z-index:210;background:var(--card);color:var(--ink);border:2px solid var(--acc);border-radius:18px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.3);transition:transform .5s cubic-bezier(.22,1.25,.36,1),opacity .3s;opacity:0;font-family:Cairo,Tahoma,sans-serif}",
    ".mq-kh.on{transform:translate(-50%,0);opacity:1}.mq-kh b{display:block;font-size:15px;margin-bottom:2px}",
    ".mq-kh p{margin:0;font-size:14px;line-height:1.9}.mq-kh small{display:block;margin-top:2px;font-size:12px;color:var(--mut)}",
    ".mq-kh .kb{display:flex;gap:8px;margin-top:10px}.mq-kh .kb button{flex:1;padding:9px 10px;border:1px solid var(--line);border-radius:12px;font:inherit;font-weight:600;background:var(--card);color:var(--ink);cursor:pointer}",
    ".mq-kh .kb button.p{background:var(--acc);border-color:var(--acc);color:#fff}",
    ".mq-md{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;padding:5px 2px!important;border-radius:12px;font-size:11.5px;font-weight:600;line-height:1.3;opacity:.78}",
    ".mq-md svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
    ".mq-md[aria-pressed=true]{background:var(--mq-acc);color:#fff;opacity:1}",
    ".mq-modes{display:flex;gap:4px;margin-bottom:6px}",
    ".mq-act{display:none;align-items:center;gap:4px;flex-wrap:wrap;margin-bottom:4px}.mq.tr .mq-act{display:flex}.mq.tr .mq-r1{display:none}",
    ".mq-mid{flex:1;min-width:0;display:flex;gap:4px;justify-content:center;align-items:center;flex-wrap:nowrap}.mq-act .mq-ic{width:34px;flex:none}",
    ".mq .mq-b{padding:6px 9px;border:1px solid var(--mq-line);font-size:13px;font-weight:600;border-radius:12px;display:inline-flex;align-items:center;gap:6px;line-height:1.3}",
    ".mq .mq-b.p{background:var(--mq-acc);border-color:var(--mq-acc);color:#fff}",
    ".mq .mq-b.ok{border-color:#1e8a3c;color:#1e8a3c}.mq .mq-b.bad{border-color:#d93025;color:#d93025}",
    ".mq .mq-b svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}",
    ".mq-rp{font-size:13.5px}.mq-rp b{font-size:16px}",
    ".mq-mic.rec{animation:mqPulse 1.3s ease-in-out infinite}@keyframes mqPulse{50%{box-shadow:0 0 0 6px rgba(217,48,37,.28)}}",
    ".mq-as{flex-basis:100%;font-size:12.5px;line-height:1.6;text-align:center;opacity:.92;min-height:1.6em}.mq-as.bad{color:#d93025}.mq-as.warn{color:#c2410c}.mq-as.ok{color:#1e8a3c}",
    ".mq-fin{display:none;align-items:center;justify-content:space-between;gap:8px;padding:4px 8px 4px 6px;margin-bottom:6px;border:1px solid var(--mq-line);border-radius:12px;font-size:13px}.mq-fin span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".mq .mq-act select{max-width:130px;padding:7px 8px;font-size:13px}",
    ".mq-mnl{display:none;position:absolute;top:100%;inset-inline-end:8px;min-width:220px;background:var(--mq-bar);border:1px solid var(--mq-line);border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.28);padding:6px;z-index:6}",
    ".mq-mnl.on{display:block}",
    ".mq .mq-mi{display:flex;align-items:center;gap:10px;width:100%;padding:11px 12px;font-size:15px;text-align:start;border-radius:10px;color:var(--mq-ink)}.mq .mq-mi:active,.mq .mq-mi:hover{background:var(--mq-line)}",
    ".mq-mi svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.mq-mi b{width:20px;text-align:center;font-size:18px;flex:none}",
    ".mq-top .mq-ic{width:40px}.mq-tt{cursor:pointer}.mq-tt small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".mq.tr.bars .mq-st{padding-top:var(--mq-th,0px);padding-bottom:var(--mq-bh,0px)}",
    ".mq.hid .mq-pg .aya-t:not(.rev) .qw{visibility:hidden}",
    ".mq.hid .mq-pg .aya-t .qw.on{visibility:visible}",
    ".mq-rb{display:none;align-items:center;gap:8px;margin-bottom:6px;padding:4px 8px;border:1px solid var(--mq-line);border-radius:14px}",
    ".mq-rbi{flex:none;width:34px;height:34px}.mq-rbi .rb{width:34px;height:34px}",
    ".mq-rbt{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.4}.mq-rbt b{font-size:13px}",
    ".mq-rbt .mq-as{flex-basis:auto;min-height:0;font-size:11.5px;text-align:start}",
    ".mq-rb select{max-width:78px;padding:6px 6px;font-size:12.5px}",
    ".mq.hid .mq-pg .mq-n{cursor:pointer}",
    ".mq-pg .qw.x{background:rgba(217,48,37,.2);box-shadow:0 0 0 .1em rgba(217,48,37,.65);border-radius:.15em}",
    ".mq-pg .qw{position:relative}",
    /* الكلمات المخفية: أشرطة هادئة تحل محلها، والكلمة المنتظرة تنبض بالذهبي */
    ".mq.hid .mq-pg .aya-t:not(.rev) .qw:not(.on)::before{content:'';position:absolute;inset:.32em -.03em .2em;border-radius:.3em;background:var(--mq-hl);opacity:.3;visibility:visible}",
    ".mq.hid .mq-pg .aya-t:not(.rev) .qw.nx:not(.on)::before{opacity:.75;animation:mqNx 1.3s ease-in-out infinite}",
    "@keyframes mqNx{0%,100%{box-shadow:0 0 0 0 rgba(212,160,23,0)}50%{box-shadow:0 0 0 .09em rgba(212,160,23,.9)}}",
    /* ظهور الكلمة: تنبثق بتوهّج ذهبي ثم تستقر */
    ".mq.hid .mq-pg .aya-t.rev .qw{animation:mqIn .5s ease both}",
    ".mq.hid .mq-pg .aya-t .qw.on:not(.x){animation:mqIn .65s cubic-bezier(.22,1.25,.36,1) both}",
    "@keyframes mqIn{0%{opacity:0;transform:translateY(.12em) scale(.82);filter:blur(.05em)}55%{opacity:1;filter:drop-shadow(0 0 .16em rgba(212,160,23,.8))}100%{opacity:1;transform:none;filter:none}}",
    /* وضع الحفظ: النص ظاهر، والمسمّع يظلّل ما قرأتَه */
    ".mq.ast .mq-pg .qw.on:not(.x){background:var(--mq-hl);border-radius:.15em;animation:mqIn .5s ease both}",
    ".mq.ast .mq-pg .qw.nx:not(.on){box-shadow:0 0 0 .08em rgba(212,160,23,.75);border-radius:.15em}",
    ".mq-ps{flex-basis:100%;display:flex;justify-content:center;margin-top:2px}.mq .mq-pos{padding:5px 12px;font-size:12.5px}.mq .mq-pos svg{width:16px;height:16px}",
    ".mq-tk{border:1px solid var(--mq-line);border-radius:14px;padding:10px 12px;margin:0 0 10px}.mq-tk.done{opacity:.7}.mq-tkh small{display:block;opacity:.75;font-size:12.5px;line-height:1.6}.mq-tkb{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.mq-tkb .mq-b{flex:1;justify-content:center}",
    "body.mq-open .tjg{z-index:130}",
    /* تقريب المصحف: قرصة بإصبعين، أو نقرتان، أو Ctrl+عجلة؛ ويُتنقَّل داخل الصفحة المقرَّبة بالسحب */
    ".mq.fillp .mq-bd{padding:0}.mq.fillp .mq-meta{display:none}",
    ".mq-bd.zm{overflow:auto;align-items:flex-start;justify-content:flex-start;-webkit-overflow-scrolling:touch}" +
    ".mq-bd.zm .mq-pg{margin:auto}" +
    ".mq.zoomed .mq-st{touch-action:pan-x pan-y}" +
    ".mq-zc{position:absolute;z-index:4;left:10px;top:calc(env(safe-area-inset-top,0px) + var(--mq-th,0px) + 34px);display:none;align-items:center;gap:2px;background:var(--mq-bar);border:1px solid var(--mq-line);border-radius:99px;padding:2px;box-shadow:0 4px 14px rgba(0,0,0,.22);direction:ltr}" +
    ".mq.zoomed .mq-zc{display:flex}.mq-zc button{width:36px;height:36px;font-size:21px;line-height:1;border-radius:99px;display:inline-flex;align-items:center;justify-content:center}.mq-zc button.v{width:auto;min-width:50px;padding:0 6px;font-size:13px;font-weight:700}" +
    /* الهاتف في العرض أثناء الحفظ والمراجعة والتسميع: نص كبير بعرض الشاشة والأشرطة فوقه دون أن تزيحه */
    "@media(orientation:landscape) and (max-height:520px){.mq.tr .mq-meta{display:none}.mq.tr.bars .mq-st{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}.mq.tr .mq-bd{padding:0 4px}}" +
    "@media(prefers-reduced-motion:reduce){.mq-mic.rec,.mq.hid .mq-pg .qw,.mq.ast .mq-pg .qw.on,.mq.hid .mq-pg .qw.nx::before{animation:none!important}}",
    "@media(prefers-reduced-motion:reduce){.mq-kh{transition:none}}"
  ].join("\n");

  var ICON = {
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    set: '<svg viewBox="0 0 24 24"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-6-5.6-6-10.2A6 6 0 0 1 18 10.8C18 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/></svg>',
    mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    read: '<svg viewBox="0 0 24 24"><path d="M12 6C9.5 4.5 6 4.5 3 5.5v13c3-1 6.5-1 9 .5 2.5-1.5 6-1.5 9-.5v-13c-3-1-6.5-1-9 .5zM12 6v13"/></svg>',
    study: '<svg viewBox="0 0 24 24"><path d="M17 2l3 3-3 3M3 11V9a4 4 0 0 1 4-4h13M7 22l-3-3 3-3M21 13v2a4 4 0 0 1-4 4H4"/></svg>',
    review: '<svg viewBox="0 0 24 24"><path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 9 6 9 6a15 15 0 0 1-3 3.5M6.5 7.6A15 15 0 0 0 3 12s4 6 9 6a9 9 0 0 0 3.4-.7M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
    tasmee: '<svg viewBox="0 0 24 24"><path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg>',
    list: '<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    guide: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="15.5" cy="10" r="1.2"/><path d="M12 21c-1.5 0-2-1-2-2 0-2 3-1.5 3-3.5 0-1-1-1.5-1-1.5"/></svg>'
  };

  var ov, stage, bodyEl, pageEl, tTitle, tSub, mJuz, mSur, mNum, selS, selJ, shEl, seaEl, seaIn, seaCnt, seaLst, palEl;
  var on = false, cur = 1, req = 0, hlKey = null, wl = null, built = false, closing = false;
  var ZM = { z: 1, max: 4 };   /* تقريب المصحف باللمس: 1 = الحجم الأصلي */
  var FL = { hold: 0, raf: 0 };   /* متابعة القراءة: hold = إيقاف مؤقت حين يمرّر المستخدم بيده */

  function css() { var s = el("style"); s.id = "mqCss"; s.textContent = CSS + "#mqZc{display:none!important}.mq-bd{touch-action:pan-y}"; D.head.appendChild(s); }

  function build() {
    if (built) return; built = true; css();
    ov = el("div", "mq nt"); ov.id = "mq"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", T.title); ov.dir = EN ? "ltr" : "rtl";
    var h = '';
    h += '<div class="mq-st" id="mqSt"><div class="mq-meta" id="mqMt"><span id="mqJuz"></span><span id="mqSurH"></span></div>' +
      '<div class="mq-bd" id="mqBd"><div class="mq-pg" id="mqPg" dir="rtl"></div></div>' +
      '<div class="mq-meta ft" id="mqMb"><span id="mqNum"></span></div></div>';
    h += '<div class="mq-bar mq-top" id="mqTop"><button type="button" class="mq-ic" id="mqX" aria-label="' + T.back + '">' + ICON.x + '</button>' +
      '<div style="flex:1;min-width:0;display:flex;flex-direction:column;align-items:center"><div class="mq-tt" id="mqTtl" role="button" tabindex="0" aria-label="' + T.goto + '"><b id="mqTt"></b><small id="mqTs"></small></div></div>' +
      '<button type="button" class="mq-ic" id="mqFw" aria-pressed="false" aria-label="' + (EN ? "Full width" : "عرض بكامل الشاشة") + '" title="' + (EN ? "Full width" : "عرض بكامل الشاشة") + '"><svg viewBox="0 0 24 24"><path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/></svg></button>' +
      '<button type="button" class="mq-ic" id="mqTk" aria-label="' + T.today + '">' + ICON.list + '</button>' +
      '<button type="button" class="mq-ic" id="mqDl" aria-label="' + (EN ? "Download recitation" : "تنزيل التلاوة") + '"><svg viewBox="0 0 24 24"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg></button>' +
      '<button type="button" class="mq-ic" id="mqSb" aria-label="' + T.search + '">' + ICON.search + '</button>' +
      '<button type="button" class="mq-ic" id="mqMn" aria-haspopup="true" aria-expanded="false" aria-controls="mqMnl" aria-label="' + T.menu + '">' + ICON.menu + '</button>' +
      '<div class="mq-mnl" id="mqMnl" role="menu"><button type="button" class="mq-mi" id="mqGb" role="menuitem">' + ICON.set + '<span>' + T.sTitle + '</span></button></div></div>';
    h += '<div class="mq-bar mq-bot" id="mqBot"><div class="mq-modes" id="mqMd" role="group">' +
      [["read", T.mRead, ICON.read], ["study", T.mStudy, ICON.study], ["review", T.mReview, ICON.review], ["tasmee", T.mTasmee, ICON.tasmee] ].map(function (o) {
        return '<button type="button" class="mq-md" data-m="' + o[0] + '" aria-pressed="' + (o[0] === "read") + '">' + o[2] + '<span>' + o[1] + '</span></button>'; }).join("") + '</div>' +
      '<div class="mq-rb" id="mqRb"></div><div class="mq-fin" id="mqFn"></div><div class="mq-act" id="mqAc"></div>' +
      '<div class="mq-au" id="mqAu"><button type="button" id="mqAuRb" aria-label="' + (EN ? "Repeat options" : "خيارات التكرار") + '"></button>' +
      '<button type="button" id="mqAuX" aria-label="' + (EN ? "Stop" : "إيقاف") + '"></button><div class="mq-ai"><select id="mqAuR" aria-label="' + (EN ? "Reciter" : "الشيخ") + '"></select><small id="mqAuI" aria-live="polite"></small></div>' +
      '<button type="button" id="mqAuP" aria-label="' + (EN ? "Previous ayah" : "الآية السابقة") + '"></button><button type="button" id="mqAuB"></button><button type="button" id="mqAuN" aria-label="' + (EN ? "Next ayah" : "الآية التالية") + '"></button></div>' +
      '<div class="mq-r1"><button type="button" class="mq-ic" id="mqPv" aria-label="' + T.prev + '">' + ICON.prev + '</button>' +
      '<select id="mqSs" aria-label="' + T.surah + '"></select><select id="mqSj" aria-label="' + T.juzSel + '"></select>' +
      '<button type="button" class="mq-ic" id="mqNx" aria-label="' + T.next + '">' + ICON.next + '</button></div></div>';
    h += '<div class="mq-zc" id="mqZc"><button type="button" data-z="out" aria-label="' + T.zout + '">\u2212</button><button type="button" class="v" data-z="reset" id="mqZv" aria-label="' + T.zreset + '">1\u00D7</button><button type="button" data-z="in" aria-label="' + T.zin + '">+</button></div>';
    h += '<div class="mq-sh" id="mqSh" role="dialog" aria-label="' + T.sTitle + '"></div><div class="mq-sh" id="mqSh2" role="dialog" aria-label="' + T.today + '"></div><div class="mq-sh" id="mqSh3" role="dialog" aria-label="' + T.goto + '"></div>';
    h += '<div class="mq-sea" id="mqSea"><div class="mq-sh0"><button type="button" class="mq-ic" id="mqSx" aria-label="' + T.close + '">' + ICON.x + '</button>' +
      '<b class="mq-stt">' + (EN ? "Search the Mushaf" : "البحث في المصحف") + '</b></div>' +
      '<div class="mq-box">' + ICON.search + '<input type="search" id="mqSi" dir="rtl" placeholder="' + T.ph + '" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false"></div>' +
      '<div class="mq-sc" id="mqSc"><button type="button" data-v="0" aria-pressed="true">' + (EN ? "Whole Quran" : "كل القرآن") + '</button><button type="button" data-v="1" aria-pressed="false">' + (EN ? "This surah" : "السورة الحالية") + '</button></div>' +
      '<div class="mq-cnt" id="mqCn"></div><div class="mq-lst" id="mqLs"></div></div>';
    ov.innerHTML = h; D.body.appendChild(ov);

    stage = g("mqSt"); bodyEl = g("mqBd"); pageEl = g("mqPg"); sndInit(); tTitle = g("mqTt"); tSub = g("mqTs"); mJuz = g("mqJuz"); mSur = g("mqSurH"); mNum = g("mqNum");
    selS = g("mqSs"); selJ = g("mqSj"); shEl = g("mqSh"); seaEl = g("mqSea"); seaIn = g("mqSi"); seaCnt = g("mqCn"); seaLst = g("mqLs");
    palEl = el("style"); palEl.id = "mqPal"; D.head.appendChild(palEl);
    topEl = g("mqTop"); botEl = g("mqBot"); modeEl = g("mqMd"); MODES4 = modeEl.innerHTML; actEl = g("mqAc"); finEl = g("mqFn"); rbEl = g("mqRb"); try { G.MRobot && G.MRobot.css && G.MRobot.css(); } catch (e) {} sh2 = g("mqSh2"); sh3 = g("mqSh3");

    var i, o;
    for (i = 1; i <= 114; i++) { o = el("option", "", num(i) + ". " + surahName(QV, i)); o.value = i; selS.appendChild(o); }
    for (i = 1; i <= 30; i++) { o = el("option", "", T.juz + " " + num(i)); o.value = i; selJ.appendChild(o); }

    wire(); buildSettings(); wire2();
    try { new ResizeObserver(function () { clearTimeout(build.rt); build.rt = setTimeout(fit, 60); }).observe(bodyEl); } catch (e) {}
  }

  function segH(id, items) { return '<div class="mq-sg" id="' + id + '">' + items.map(function (o) { return '<button type="button" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join("") + '</div>'; }
  /* ===== أسماء أحكام التجويد فوق الكلمات (حفص)، تُستخرج من رسم نص المصحف نفسه ===== */
function tjNames(words) {
  var LET = /[\u0621-\u064A\u0671]/, HZ = "ءأإؤئ\u0654\u0655", TW = /[\u064B-\u064D\u0656\u0657\u065E]/;
  function units(w) {   /* كل حرف مع حركاته */
    var u = [], i, c;
    for (i = 0; i < w.length; i++) { c = w[i]; if (LET.test(c) && c !== "\u0640") u.push({ c: c, m: "" }); else if (u.length) u[u.length - 1].m += c; }
    return u;
  }
  var U = words.map(units);
  return U.map(function (u, i) {
    var out = [], nx = U[i + 1] && U[i + 1][0], muq = !/[\u064B-\u0652\u06E1\u0656\u0657\u065E]/.test(words[i]);
    function add(n) { if (out.indexOf(n) < 0) out.push(n); }
    function hamza(x) { return !!x && (HZ.indexOf(x.c) >= 0 || x.c === "آ" || /[\u0654\u0655]/.test(x.m)); }
    function noon(x) {   /* حكم النون الساكنة والتنوين بحسب الحرف التالي */
      if (!x || x.c === "\u0671") return;
      if (hamza(x) || "هعحغخ".indexOf(x.c) >= 0) add("إظهار");
      else if ("ينمو".indexOf(x.c) >= 0) add("إدغام بغنة");
      else if ("لر".indexOf(x.c) >= 0) add("إدغام");
      else if (x.c === "ب") add("إقلاب");
      else if (x.c !== "ا") add("إخفاء");
    }
    u.forEach(function (x, k) {
      var n = u[k + 1], last = k === u.length - 1, rest = u.slice(k + 1).every(function (y) { return (y.c === "ا" || y.c === "ى") && !/[\u064E-\u0650]/.test(y.m); });
      if (/\u0653/.test(x.m)) {
        if (muq) add("مدّ لازم");
        else if (n && /\u0651/.test(n.m) || n && /\u06E1/.test(n.m)) add("مدّ لازم");
        else if (hamza(n)) add(k <= 1 && /^[يه]\u064E?[\u0640]?\u0670/.test(words[i]) ? "مدّ منفصل" : "مدّ متصل");
        else if (rest && hamza(nx)) add("مدّ منفصل");
        else if (hamza(x)) add("مدّ متصل");
      }
      if (muq) return;
      if ((x.c === "ن" || x.c === "م") && /\u0651/.test(x.m)) add("غنّة");
      if (TW.test(x.m)) { if (/[\u06E2\u06ED]/.test(x.m)) add("إقلاب"); else if (rest) noon(nx); }
      else if (x.c === "ن" && /[\u06E2\u06ED]/.test(x.m)) add("إقلاب");
      else if (x.c === "ن" && !/[\u064E-\u0652\u0656\u0657\u065E\u06DC]/.test(x.m)) {
        if (!last) { if (!/\u06E1/.test(x.m)) noon(n); else if (hamza(n) || "هعحغخ".indexOf(n.c) >= 0) add("إظهار"); }
        else noon(nx);
      }
      if (x.c === "م" && last && !/[\u064B-\u0651]/.test(x.m) && nx) { if (nx.c === "ب") add("إخفاء شفوي"); else if (nx.c === "م") add("إدغام شفوي"); }
      if ("قطبجد".indexOf(x.c) >= 0 && /\u06E1/.test(x.m)) add("قلقلة");
    });
    return out.join(" · ");
  });
}
function tjPaint() {
  if (!pageEl) return;
  [].forEach.call(pageEl.querySelectorAll(".mq-tj"), function (e) { e.remove(); });
  if (!S.tj) return;
  var pg = cur;
  loadText(function (ok) {
    if (!ok || pg !== cur || !S.tj || pageEl.querySelector(".mq-tj")) return;
    (G.MQText ? G.MQText.get() : fetch("data/quran-text.json").then(function (r) { return r.json(); })).then(function (j) {
      if (pg !== cur || !S.tj || pageEl.querySelector(".mq-tj")) return;
      var x = idx(), id = x.ps[pg - 1], seen = {};
      [].forEach.call(pageEl.querySelectorAll(".qw"), function (el) {
        var w = id++, key = x.s[w] + ":" + x.a[w];
        if (x.m[w]) return;
        if (!seen[key]) {
          var t = String(j[key] || "").split(/\s+/).filter(function (v) { return /[\u0621-\u064A\u0671]/.test(v); });
          var f = w; while (f > 0 && !x.m[f - 1]) f--;
          var z = w; while (!x.m[z]) z++;
          seen[key] = { f: f, n: t.length === z - f ? tjNames(t) : [] };   /* إن اختلف تقسيم الكلمات لا نكتب شيئًا */
        }
        var name = seen[key].n[w - seen[key].f];
        if (name) { var s = D.createElement("i"); s.className = "mq-tj"; s.textContent = name; el.appendChild(s); }
      });
    }).catch(function () {});
  });
}
  function buildSettings() {
    var h = '<h3>' + T.sTitle + '</h3>' +
      '<div class="mq-row"><span class="mq-lb">' + T.colors + '</span><button type="button" class="mq-sw" id="mqC" role="switch" aria-checked="true"></button></div>' +
      '<div class="mq-row"><span class="mq-lb">' + (EN ? "Tajweed rule names" : "أسماء أحكام التجويد") + '</span><button type="button" class="mq-sw" id="mqTj" role="switch" aria-checked="false"></button></div>' +
      '<div class="mq-row col"><span class="mq-lb">' + T.bg + '</span><div class="mq-ths" id="mqTh"></div></div>' +
      '<div class="mq-row col"><span class="mq-lb">' + T.frame + '</span><div class="mq-ths" id="mqFr"></div></div>' +
      '<div class="mq-row"><span class="mq-lb">' + T.size + '</span>' + segH("mqSz", [["", T.big], ["md", T.mid], ["sm", T.sml]]) + '</div>' +
      '<div class="mq-row"><span class="mq-lb">' + T.lsp + '</span>' + segH("mqLs2", [["tight", T.tight], ["", T.norm], ["loose", T.loose]]) + '</div>' +
      '<div class="mq-row col"><span class="mq-lb">' + T.lay + '</span><div class="mq-sg" id="mqLy"><button type="button" data-y="0">' + T.layA + '</button><button type="button" data-y="1">' + T.layB + '</button><button type="button" data-y="2">' + T.layC + '</button></div><small class="mq-nt">' + T.layNote + '</small></div>' +
      '<div class="mq-row"><span class="mq-lb">' + T.view + '</span><div class="mq-sg" id="mqVw"><button type="button" data-m="full">' + T.full + '</button><button type="button" data-m="scroll">' + T.scroll + '</button></div></div>' +
      '<div class="mq-row"><span class="mq-lb">' + T.info + '</span><button type="button" class="mq-sw" id="mqI" role="switch" aria-checked="true"></button></div>' +
      '<div class="mq-row"><span class="mq-lb">' + T.fill + '</span><button type="button" class="mq-sw" id="mqH" role="switch" aria-checked="false"></button></div>' +
      '<div class="mq-row"><span class="mq-lb">' + T.awake + '</span><button type="button" class="mq-sw" id="mqW" role="switch" aria-checked="false"></button></div>' +
      '<div class="mq-row"><span class="mq-lb">' + T.autoTurn + '</span><button type="button" class="mq-sw" id="mqT" role="switch" aria-checked="true"></button></div>' +
      '<div class="mq-row"><span class="mq-lb">' + T.kahfSet + '</span><button type="button" class="mq-sw" id="mqK" role="switch" aria-checked="true"></button></div>' +
      '<div class="mq-ft"><button type="button" id="mqRs">' + T.reset + '</button><button type="button" class="p" id="mqDn">' + T.done + '</button></div>';
    shEl.innerHTML = h;
    /* إعدادات أُزيلت من القائمة وتبقى على وضعها الافتراضي */
    ["mqSz", "mqLs2", "mqVw", "mqH", "mqW"].forEach(function (id) { g(id).closest(".mq-row").style.display = "none"; });
    /* حافة بيضاء للحروف السوداء فقط، على الخلفية السوداء */
    var ths = g("mqTh"), frs = g("mqFr");
    [""].concat(Object.keys(THEMES)).forEach(function (k) {
      var b = el("button", "mq-th"); b.type = "button"; b.dataset.v = k; b.setAttribute("aria-pressed", "false");
      var sw = el("i"); sw.style.background = k ? SWATCH[k] : "linear-gradient(135deg,#f6edd6 50%,#0b1b3a 50%)"; b.appendChild(sw); b.appendChild(el("span", "", k ? T[k] || k : T.auto)); ths.appendChild(b);
    });
    [""].concat(Object.keys(FRAMES)).forEach(function (k) {
      var b = el("button", "mq-th"); b.type = "button"; b.dataset.v = k; b.setAttribute("aria-pressed", "false");
      var sw = el("i"); sw.style.background = "var(--mq-bg)"; sw.style.border = "4px solid " + (k ? FRAMES[k] : "var(--mq-acc)"); b.appendChild(sw); b.appendChild(el("span", "", k ? T[k] : T.auto)); frs.appendChild(b);
    });
    g("mqTj").addEventListener("click", function () { S.tj = S.tj ? 0 : 1; applySet(); saveSet(); render(cur, true); });
    g("mqC").addEventListener("click", function () { S.c = S.c ? 0 : 1; applySet(); saveSet(); render(cur, true); });
    g("mqI").addEventListener("click", function () { S.i = S.i ? 0 : 1; applySet(); saveSet(); fit(); });
    g("mqH").addEventListener("click", function () { S.h = S.h ? 0 : 1; applySet(); saveSet(); if (on) fit(); });
    g("mqW").addEventListener("click", function () { S.w = S.w ? 0 : 1; applySet(); saveSet(); wake(!!S.w); });
    g("mqT").addEventListener("click", function () { S.t = S.t ? 0 : 1; applySet(); saveSet(); });
    g("mqK").addEventListener("click", function () { S.k = S.k ? 0 : 1; applySet(); saveSet(); if (S.k) kahfAsk(); });
    ths.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) setPref("p", b.dataset.v); });
    frs.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) setPref("f", b.dataset.v); });
    g("mqSz").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) setPref("s", b.dataset.v); });
    g("mqLs2").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) setPref("l", b.dataset.v); });
    g("mqLy").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) setLay(+b.dataset.y); });
    g("mqVw").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; S.m = b.dataset.m; applySet(); saveSet(); fit(); });
    g("mqRs").addEventListener("click", function () { if (S.y) setLay(0); S.c = 1; S.m = "full"; S.i = 1; S.w = 0; S.k = 1; S.t = 1; S.h = 1; S.tj = 0; if (G.MPREF) G.MPREF.reset(); applySet(); saveSet(); wake(false); render(cur, true); });
    g("mqDn").addEventListener("click", function () { closePanels(); });
  }
  /* تبديل التخطيط: نبقى عند الكلمة نفسها التي كانت في أول الصفحة */
  function setLay(y) {
    y = y === 1 || y === 2 ? y : 0; if ((S.y || 0) === y) return;
    var w = idx().ps[cur - 1];
    autoStop(true); AU.eng = null; AU.pg = 0; revSet = {};
    S.y = y; QV = layoutQV(y); X = null; saveSet(); applySet();
    go(pageOfWord(idx(), w), hlKey);
  }
  function applySet() {
    S.m = "full"; S.h = 0; S.w = 0;
    ov.classList.toggle("blk", themeKey() === "black");
    var th = THEMES[themeKey()], pf = pref();
    ov.style.setProperty("--mq-bg", th.bg); ov.style.setProperty("--mq-ink", th.ink); ov.style.setProperty("--mq-bar", th.bar);
    ov.style.setProperty("--mq-line", th.line); ov.style.setProperty("--mq-acc", th.acc); ov.style.setProperty("--mq-hl", th.hl);
    ov.style.setProperty("--mq-fr", FRAMES[pf.f] || th.acc); ov.classList.toggle("nofr", pf.f === "none");
    ov.style.colorScheme = th.dark ? "dark" : "light";
    g("mqC").setAttribute("aria-checked", S.c ? "true" : "false");
    g("mqI").setAttribute("aria-checked", S.i ? "true" : "false");
    g("mqTj").setAttribute("aria-checked", S.tj ? "true" : "false");
    g("mqW").setAttribute("aria-checked", S.w ? "true" : "false");
    g("mqH").setAttribute("aria-checked", S.h ? "true" : "false"); ov.classList.toggle("fillp", !!S.h);
    g("mqK").setAttribute("aria-checked", S.k ? "true" : "false");
    g("mqT").setAttribute("aria-checked", S.t ? "true" : "false");
    [].forEach.call(g("mqTh").children, function (b) { b.setAttribute("aria-pressed", b.dataset.v === pf.p ? "true" : "false"); });
    [].forEach.call(g("mqFr").children, function (b) { b.setAttribute("aria-pressed", b.dataset.v === pf.f ? "true" : "false"); });
    [].forEach.call(g("mqSz").children, function (b) { b.setAttribute("aria-pressed", b.dataset.v === pf.s ? "true" : "false"); });
    [].forEach.call(g("mqLs2").children, function (b) { b.setAttribute("aria-pressed", b.dataset.v === pf.l ? "true" : "false"); });
    [].forEach.call(g("mqLy").children, function (b) { b.setAttribute("aria-pressed", +b.dataset.y === (S.y || 0) ? "true" : "false"); });
    [].forEach.call(g("mqVw").children, function (b) { b.setAttribute("aria-pressed", b.dataset.m === S.m ? "true" : "false"); });
    g("mqMt").style.display = S.i ? "" : "none"; g("mqMb").style.display = S.i ? "" : "none";
    bodyEl.classList.toggle("sc", S.m === "scroll");
  }

  var palSig = "", PALD = {}, SOLO = null;
  function palette(pg) {
    var th = THEMES[themeKey()], cols = th.dark ? TJD : TJL, map = { 0: th.ink }, r, oc = [], i;
    for (r in PALIDX) PALIDX[r].forEach(function (ix) { map[ix] = (SOLO ? r === SOLO : S.c) ? cols[r] : th.ink; });
    for (i in map) oc.push(i + " " + map[i]);
    var sig = oc.join(","), dk = th.dark ? ",13 " + th.ink + ",14 " + th.ink : "";   /* طبقات النص السوداء تظهر بلون الحبر */
    if (sig !== palSig) { palSig = sig; PALD = {}; palEl.textContent = ""; }
    var css = "";
    [pg, pg - 1, pg + 1].filter(function (p) { return p >= 1 && p <= 604; }).concat(foreignPages(pg)).forEach(function (f) {
      if (PALD[f]) return; PALD[f] = 1;
      css += "@font-palette-values --mshf{font-family:QPC" + f + ";base-palette:0;override-colors:" + sig + dk + "}" +
        "@font-palette-values --mshfn{font-family:QPC" + f + ";base-palette:0;override-colors:" + sig.replace("0 " + th.ink, "0 #000000") + "}";
    });
    if (css) palEl.appendChild(D.createTextNode(css));
  }

  /* ===== الخط والعرض ===== */
  var FF = {};
  function font(pg, done0) {
    var cb = function (ok) { if (ok) FF[pg] = 1; done0(ok); };
    if (typeof G.tjFont === "function") { try { return G.tjFont(pg, cb); } catch (e) {} }
    var st = FF[pg]; if (st === 1) return cb(true); if (st && st.push) { st.push(cb); return; }
    FF[pg] = [cb];
    var u = new URL("fonts/p" + ("00" + pg).slice(-3) + ".woff", location.href).href;
    function done(ok) { var q = FF[pg]; FF[pg] = ok ? 1 : null; q.forEach(function (f) { f(ok); }); }
    fetch(u).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(function (buf) { var ff = new FontFace("QPC" + pg, buf); return ff.load().then(function () { D.fonts.add(ff); done(true); }); })
      .catch(function () { done(false); });
  }

  function go(pg, hl) {
    pg = Math.max(1, Math.min(604, Math.round(+pg) || 1));
    if (DR) slideDone(true);
    var tok = ++req; if (pg !== cur) revSet = {}; cur = pg; hlKey = hl || null;
    meta(pg); trMeta();
    if (pageEl.firstChild) pageEl.classList.add("ld");
    var need = [pg].concat(foreignPages(pg)), left = need.length, good = true;
    need.forEach(function (fp) {
      font(fp, function (ok) {
        if (ok) FF[fp] = 1;
        if (!ok) good = false;
        if (--left) return;
        if (tok !== req) return;
        if (!good) { fontError(pg); return; }
        render(pg);
      });
    });
    warm(pg);
  }
  function fontError(pg) {
    pageEl.classList.remove("ld"); pageEl.innerHTML = ""; pageEl.style.cssText = "";
    var m = el("div", "mq-msg", T.fontFail), b = el("button", "mq-more", T.retry); b.type = "button"; b.onclick = function () { go(pg, hlKey); };
    m.appendChild(el("br")); m.appendChild(b); pageEl.style.display = "block"; pageEl.appendChild(m);
  }
  /* ===== سماع الآيات ===== */
  var SND = false, PSD = false, PK = null, PSEL = null, ROUND = 1;   /* PK = الآية المتلوة، PSEL = النطاق الجاري */
  function recId() { try { return localStorage.getItem("mshf_rec") || "minshawi"; } catch (e) { return "minshawi"; } }
  function L(a, e) { return EN ? e : a; }
  var PIC = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5.6v12.8c0 .8.9 1.3 1.6.9l10-6.4c.6-.4.6-1.4 0-1.8l-10-6.4c-.7-.4-1.6.1-1.6.9z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4.2" height="14" rx="1.3"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.3"/></svg>',
    stop: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2.4"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M6 5h2.4v14H6zM19 6.2v11.6c0 .8-.9 1.3-1.6.8l-8-5.8c-.5-.4-.5-1.2 0-1.6l8-5.8c.7-.5 1.6 0 1.6.8z"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M15.600 5H18v14h-2.400zM5 6.2v11.6c0 .8.9 1.3 1.6.8l8-5.800c.5-.4.5-1.2 0-1.600l-8-5.800C5.900 4.900 5 5.400 5 6.2z"/></svg>',
    rep: '<svg viewBox="0 0 24 24" class="ln"><path d="M17 2.5 20.500 6 17 9.500M3.500 11V9.500A3.500 3.500 0 0 1 7 6h13M7 21.500 3.500 18 7 14.500M20.500 13v1.500A3.500 3.500 0 0 1 17 18H4"/></svg>'
  };
  function repGet() { var o = null; try { o = JSON.parse(localStorage.getItem("mshf_rep") || "null"); } catch (e) {} return o && o.t ? o : { t: "cont", n: 1 }; }
  function repSet(o) { try { localStorage.setItem("mshf_rep", JSON.stringify(o)); } catch (e) {} }
  function times(n) { return n ? "×" + num(n) : "∞"; }
  function sName(n) { return L("سورة ", "") + surahName(QV, n); }
  function rangeText(o) {
    if (o.t === "sura") return o.a === o.b ? sName(o.a) : surahName(QV, o.a) + L(" ← ", " → ") + surahName(QV, o.b);
    if (o.t === "page") return o.a === o.b ? L("صفحة ", "Page ") + num(o.a) : L("ص ", "p. ") + num(o.a) + "–" + num(o.b);
    return L("تلاوة متواصلة من هذه الصفحة", "Continuous from this page");
  }
  function sndUI() {
    var b = g("mqAuB"); if (!b) return;
    var o = SND && PSEL ? PSEL : repGet(), sub;
    b.innerHTML = SND && !PSD ? PIC.pause : PIC.play;
    b.setAttribute("aria-label", SND && !PSD ? L("إيقاف مؤقت", "Pause") : L("تشغيل التلاوة", "Play"));
    g("mqAuX").hidden = g("mqAuP").hidden = g("mqAuN").hidden = !SND;
    g("mqAu").classList.toggle("on", SND);
    if (SND && PK) {
      sub = sName(+PK.split(":")[0]) + " · " + L("آية ", "Ayah ") + num(+PK.split(":")[1]);
      if (o.t !== "cont" && o.n !== 1) sub += " · " + L("المرة ", "Round ") + num(ROUND) + (o.n ? L(" من ", " of ") + num(o.n) : "");
    } else sub = rangeText(o) + (o.t !== "cont" && o.n !== 1 ? " · " + times(o.n) : "");
    g("mqAuI").textContent = sub;
    g("mqAuRb").classList.toggle("set", o.t !== "cont");
    g("mqAuRn").textContent = o.t !== "cont" && o.n !== 1 ? times(o.n) : "";
  }
  function sndStop() { if (G.IkAudio) G.IkAudio.stop(); if (SND) { SND = false; hlKey = null; hlClear(); } PSD = false; PK = null; PSEL = null; sndUI(); }
  function ayOfWord(i) { var x = idx(); return { s: x.s[i], a: x.a[i] }; }
  /* أول النطاق وآخره آيتين */
  function bounds(o) {
    var x = idx();
    if (o.t === "sura") return { from: { s: o.a, a: 1 }, to: { s: o.b, a: QV.SU[o.b - 1] } };
    if (o.t === "page") return { from: ayOfWord(x.ps[o.a - 1]), to: ayOfWord((o.b < 604 ? x.ps[o.b] : x.s.length) - 1) };
    return { from: ayOfWord(x.ps[cur - 1]), to: null };
  }
  /* تبدأ من الآية k؛ one = آية واحدة؛ o = النطاق وتكراره (بدونه تستمر حتى الإيقاف) */
  function sndPlay(k, one, o, round) {
    if (!G.IkAudio) return;
    var p = k.split(":"), rg = o && o.t !== "cont" ? bounds(o) : null, opt = null, first = k;
    SND = true; PSD = false; PK = k; PSEL = one ? null : o || { t: "cont", n: 1 }; ROUND = round || 1; sndUI();
    function onAyah(s, a) {
      if (!on) return sndStop();
      var x = idx(), key = s + ":" + a, pg = pageOfWord(x, x.first[x.keys[key]]);
      /* آية تبدأ في الصفحة السابقة وتكمل في أول النطاق: نبقى في صفحة النطاق */
      if (o && o.t === "page" && pg < o.a) pg = o.a;
      PK = key;
      if (pg !== cur) go(pg, key);
      hlClear();
      [].forEach.call(pageEl.querySelectorAll('[data-a="' + key + '"] .qw, .qw[data-a="' + key + '"]'), function (w) { w.classList.add("mq-hlw"); });
      hlKey = key; sndUI();
    }
    function done(ok) {
      /* بعد «السابقة/التالية» نبدأ من وسط النطاق: عند انتهائه نعيده من أوله إن بقي تكرار */
      var fr = rg && rg.from.s + ":" + rg.from.a;
      if (ok === true && rg && first !== fr && (!o.n || ROUND < o.n)) return sndPlay(fr, false, o, ROUND + 1);
      sndStop();
      if (ok === "na") toast(L("هذه السورة غير متوفرة في تلاوة هذا الشيخ", "This surah isn't available from this reciter"));
      else if (!ok) toast(L("تعذّر تشغيل الصوت، تحقّق من الإنترنت", "Couldn't play, check your connection"));
    }
    if (rg) opt = { to: rg.to, times: first === rg.from.s + ":" + rg.from.a ? (o.n ? o.n - ROUND + 1 : 0) : 1, onRound: function () { ROUND++; sndUI(); } };
    G.IkAudio.play(recId(), +p[0], +p[1], function (s) { return QV.SU[s - 1]; }, one, onAyah, done, false, opt);
  }
  function sndStart() { var o = repGet(), b = bounds(o); sndPlay(b.from.s + ":" + b.from.a, false, o, 1); }
  /* الآية السابقة (d=-1) أو التالية (d=1) دون الخروج من النطاق */
  function sndStep(d) {
    if (!SND || !PK) return;
    var x = idx(), i = x.keys[PK] + d, o = PSEL, k, rg, lo, hi;
    if (i < 0 || i >= x.first.length) return;
    k = ayOfWord(x.first[i]); k = k.s + ":" + k.a;
    if (o && o.t !== "cont") { rg = bounds(o); lo = x.keys[rg.from.s + ":" + rg.from.a]; hi = x.keys[rg.to.s + ":" + rg.to.a]; if (i < lo || i > hi) return; }
    sndPlay(k, !o, o, ROUND);
  }
  /* ===== لوحة خيارات التكرار ===== */
  function repOpen() {
    var sh = g("mqRep"), o = repGet(), x = idx(), sp = surahOfPage(x, cur), i, opts = "";
    var v = { t: o.t, n: o.n, sa: o.t === "sura" ? o.a : sp, sb: o.t === "sura" ? o.b : sp, pa: o.t === "page" ? o.a : cur, pb: o.t === "page" ? o.b : cur };
    closePanels();
    for (i = 1; i <= 114; i++) opts += '<option value="' + i + '">' + num(i) + ". " + surahName(QV, i) + "</option>";
    function seg(id, items) { return '<div class="mq-rg" id="' + id + '">' + items.map(function (q) { return '<button type="button" data-v="' + q[0] + '">' + q[1] + "</button>"; }).join("") + "</div>"; }
    function pg(id, lab) { return '<label>' + lab + '<span class="mq-rs"><button type="button" data-d="-1" data-for="' + id + '">−</button><input id="' + id + '" type="text" inputmode="numeric" maxlength="3" autocomplete="off"><button type="button" data-d="1" data-for="' + id + '">+</button></span></label>'; }
    sh.innerHTML = '<div class="mq-rh"><b>' + L("التلاوة والتكرار", "Recitation & repeat") + '</b><button type="button" id="mqRepX" aria-label="' + L("إغلاق", "Close") + '">✕</button></div>' +
      seg("mqRt", [["cont", L("متواصلة", "Continuous")], ["sura", L("سور", "Surahs")], ["page", L("صفحات", "Pages")]]) +
      '<p id="mqRc">' + L("تبدأ من أول الصفحة الحالية وتستمر حتى توقفها.", "Starts at the top of this page and continues until you stop it.") + "</p>" +
      '<div id="mqRsu" class="mq-rf"><label>' + L("من سورة", "From surah") + '<select id="mqRa">' + opts + '</select></label><label>' + L("إلى سورة", "To surah") + '<select id="mqRb2">' + opts + "</select></label></div>" +
      '<div id="mqRpg" class="mq-rf">' + pg("mqPa", L("من صفحة", "From page")) + pg("mqPb", L("إلى صفحة", "To page")) + "</div>" +
      '<div id="mqRnb"><p>' + L("عدد مرات التلاوة", "Times") + "</p>" + seg("mqRn", [[1, num(1)], [2, num(2)], [3, num(3)], [5, num(5)], [10, num(10)], [0, "∞"]]) + "</div>" +
      '<button type="button" id="mqRgo">' + PIC.play + "<span></span></button>";
    var A = g("mqRa"), B = g("mqRb2"), PA = g("mqPa"), PB = g("mqPb");
    A.value = v.sa; B.value = v.sb; PA.value = v.pa; PB.value = v.pb;
    function toPg(t) { var n = parseInt(String(t).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/\D/g, ""), 10); return Math.max(1, Math.min(604, n || cur)); }
    function pick() { if (v.t === "cont") return { t: "cont", n: 1 }; return v.t === "sura" ? { t: "sura", a: +A.value, b: +B.value, n: v.n } : { t: "page", a: toPg(PA.value), b: toPg(PB.value), n: v.n }; }
    function paint() {
      [].forEach.call(g("mqRt").children, function (b) { b.setAttribute("aria-pressed", b.dataset.v === v.t); });
      [].forEach.call(g("mqRn").children, function (b) { b.setAttribute("aria-pressed", +b.dataset.v === v.n); });
      g("mqRc").hidden = v.t !== "cont"; g("mqRsu").hidden = v.t !== "sura"; g("mqRpg").hidden = v.t !== "page"; g("mqRnb").hidden = v.t === "cont";
      var q = pick(); g("mqRgo").lastChild.textContent = L("ابدأ: ", "Start: ") + (q.t === "cont" ? L("متواصلة", "continuous") : rangeText(q) + (q.n !== 1 ? " " + times(q.n) : ""));
    }
    /* اختيار «من» يجعل «إلى» مثلها (تكرار سورة أو صفحة واحدة)، ثم يغيّرها إن أراد مدى */
    A.onchange = function () { B.value = A.value; paint(); };
    B.onchange = function () { if (+A.value > +B.value) A.value = B.value; paint(); };
    PA.onchange = function () { PA.value = toPg(PA.value); PB.value = PA.value; paint(); };
    PB.onchange = function () { PB.value = toPg(PB.value); if (+PA.value > +PB.value) PA.value = PB.value; paint(); };
    sh.onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.id === "mqRepX") return sh.classList.remove("on");
      if (b.id === "mqRgo") { var q = pick(); repSet(q); sh.classList.remove("on"); sndStop(); sndStart(); return; }
      if (b.dataset.d) { var f = g(b.dataset["for"]); f.value = toPg(toPg(f.value) + +b.dataset.d); f.onchange(); return; }
      if (b.parentNode.id === "mqRt") v.t = b.dataset.v;
      else if (b.parentNode.id === "mqRn") v.n = +b.dataset.v;
      paint();
    };
    paint(); sh.classList.add("on");
  }
  var PCSS = ".mq-au{display:flex;align-items:center;gap:6px;direction:ltr;margin:0 0 8px;padding:7px 8px;border:1px solid var(--mq-line);border-radius:18px;background:var(--mq-bg);color:var(--mq-ink);box-shadow:0 4px 14px rgba(0,0,0,.12)}" +
    ".mq.tr .mq-au{display:none}.mq-au [hidden],#mqRep [hidden]{display:none!important}" +
    ".mq-au button{flex:none;display:grid;place-items:center;width:36px;height:36px;padding:0;border:0;border-radius:50%;background:transparent;color:inherit;font:inherit;position:relative}" +
    ".mq-au svg,#mqRgo svg{width:20px;height:20px;fill:currentColor}.mq-au svg.ln{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
    ".mq-au #mqAuB{width:46px;height:46px;background:var(--mq-acc);color:var(--mq-bg);box-shadow:0 3px 10px rgba(0,0,0,.22)}.mq-au #mqAuB svg{width:24px;height:24px}" +
    ".mq-au button:active{transform:scale(.93)}.mq-au #mqAuRb.set{color:var(--mq-acc)}#mqAuRn{position:absolute;top:-2px;right:-3px;font:700 10px/1.5 Cairo,Tahoma,sans-serif;background:var(--mq-acc);color:var(--mq-bg);border-radius:9px;padding:0 4px}#mqAuRn:empty{display:none}" +
    ".mq-au .mq-ai{flex:1;min-width:0;text-align:center;direction:" + (EN ? "ltr" : "rtl") + "}.mq-au select{display:block;width:100%;border:0;background:transparent;color:inherit;font:700 13px/1.7 Cairo,Tahoma,sans-serif;text-align:center;text-align-last:center;padding:0;text-overflow:ellipsis}.mq-au select option{color:#111;background:#fff}" +
    ".mq-au small{display:block;font:600 11px/1.6 Cairo,Tahoma,sans-serif;opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".mq-au.on{flex-wrap:wrap;justify-content:center;column-gap:16px;row-gap:2px}.mq-au.on .mq-ai{order:-1;flex:0 0 100%}.mq-au.on #mqAuP{order:1}.mq-au.on #mqAuB{order:2}.mq-au.on #mqAuN{order:3}.mq-au.on #mqAuX{order:4}.mq-au.on #mqAuRb{order:0}" +
    "#mqRep{max-height:85%;overflow:auto;font-family:Cairo,Tahoma,sans-serif;text-align:center}.mq-rh{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}#mqRepX{border:0;background:transparent;color:inherit;font-size:18px;width:36px;height:36px}" +
    "#mqRep p{font-size:13px;opacity:.75;margin:10px 0 6px}.mq-rg{display:flex;gap:6px}.mq-rg button{flex:1;font:700 14px Cairo,Tahoma,sans-serif;padding:8px 0;border-radius:12px;border:1px solid var(--mq-line);background:transparent;color:inherit}.mq-rg button[aria-pressed=true]{background:var(--mq-acc);border-color:var(--mq-acc);color:var(--mq-bg)}" +
    ".mq-rf{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.mq-rf label{display:block;font-size:12px;min-width:0}.mq-rf select,.mq-rf input{font:700 14px Cairo,Tahoma,sans-serif;width:100%;min-width:0;padding:7px 4px;border-radius:10px;border:1px solid var(--mq-line);background:var(--mq-bg);color:var(--mq-ink);text-align:center;margin-top:4px}" +
    ".mq-rs{display:flex;gap:4px;align-items:flex-end;direction:ltr}.mq-rs button{flex:none;width:32px;height:38px;border-radius:10px;border:1px solid var(--mq-line);background:transparent;color:inherit;font-size:18px}" +
    "#mqRgo{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:14px;padding:12px;border:0;border-radius:14px;background:var(--mq-acc);color:var(--mq-bg);font:700 15px Cairo,Tahoma,sans-serif}";
  function sndInit() {
    var s = g("mqAuR"), b = g("mqAuB");
    if (!G.IkAudio) { g("mqAu").hidden = true; return; }
    g("mqAuRb").innerHTML = PIC.rep + '<span id="mqAuRn"></span>'; g("mqAuX").innerHTML = PIC.stop; g("mqAuP").innerHTML = PIC.prev; g("mqAuN").innerHTML = PIC.next;
    G.IkAudio.list().forEach(function (r) { var o = el("option", "", r.name); o.value = r.id; s.appendChild(o); });
    s.value = recId();
    var sh = el("div", "mq-sh"); sh.id = "mqRep"; sh.setAttribute("role", "dialog"); sh.setAttribute("aria-label", L("التلاوة والتكرار", "Recitation & repeat")); ov.appendChild(sh);
    if (G.MQOffline) G.MQOffline.init({ root: ov, button: g("mqDl"), en: EN, name: function (n) { return surahName(QV, n); }, count: function (n) { return QV.SU[n - 1]; }, current: function () { var o = repGet(); return o.t === "sura" ? o.a : 0; }, words: function (s, a) { return QV.AY[idx().keys[s + ":" + a]] || 10; },
      pages: function (n) { var x = idx(), out = [], p; function at(k) { return pageOfWord(x, x.first[x.keys[k]]); } for (p = at(n + ":1"); p <= at(n + ":" + QV.SU[n - 1]); p++) out.push(p); return out; } });
    /* تغيير الشيخ أثناء التلاوة: يكمل من الآية نفسها */
    s.onchange = function () { try { localStorage.setItem("mshf_rec", s.value); } catch (e) {} if (SND && PK) sndPlay(PK, !PSEL, PSEL, ROUND); };
    b.onclick = function () { if (!SND) return sndStart(); PSD = !PSD; G.IkAudio.pause(PSD); sndUI(); };
    g("mqAuX").onclick = sndStop;
    g("mqAuP").onclick = function () { sndStep(-1); };
    g("mqAuN").onclick = function () { sndStep(1); };
    g("mqAuRb").onclick = repOpen;
    ov.addEventListener("click", function (e) { var t = e.target.closest && e.target.closest("[data-m]"); if (t && t.dataset.m !== "read") sndStop(); }, true);
    var st = D.createElement("style"); st.textContent = PCSS; D.head.appendChild(st);
    sndUI();
  }
  function meta(pg) {
    var s = surahOfPage(idx(), pg), nm = surahName(QV, s);
    tTitle.textContent = (EN ? T.surah + " " : "سورة ") + nm;
    tSub.textContent = T.juz + " " + num(juzOf(pg)) + " · " + T.page + " " + num(pg);
    mSur.parentNode.dir = "ltr"; mSur.parentNode.style.justifyContent = "space-between"; mSur.parentNode.insertBefore(mSur, mJuz); mJuz.textContent = T.juz + " " + num(juzOf(pg)); mSur.textContent = (EN ? T.surah + " " : "سورة ") + nm; mNum.textContent = num(pg);
    selS.value = s; selJ.value = juzOf(pg);
  }
  function render(pg, keep) {
    palette(pg);
    pageEl.style.cssText = ""; pageEl.classList.remove("ld");
    pageEl.style.setProperty("--qf", "QPC" + pg);
    pageEl.innerHTML = pageHTML(QV, idx(), pg);
    if (render.last !== pg) { render.last = pg; bodyEl.scrollTop = 0; bodyEl.scrollLeft = 0; }   /* صفحة جديدة: نبدأ من أولها */
    fit(); hlApply(); trRender(); tjLabels(pg); tjPaint();
    try { if (D.fonts) { D.fonts.load("40px QPC" + pg, "\uFB50").then(fit, function () {}); D.fonts.ready.then(fit); } } catch (e) {}
    setTimeout(fit, 150); setTimeout(fit, 700);
    if (!keep) saveLast(pg);
  }
  /* «مصحف الأحكام»: اسم الحكم بخط صغير فوق كلمته */
  var TJQ = null, TJCACHE = {};
  var TJCOL = { "إخفاء": "ghunna", "إخفاء شفوي": "ghunna", "إقلاب": "ghunna", "غنة": "ghunna", "إدغام بغنة": "ghunna", "إدغام شفوي": "ghunna", "إدغام بلا غنة": "gray", "قلقلة": "qalqala", "مد لازم": "lazim", "مد متصل": "wajib", "مد منفصل": "jawaz", "مد عارض": "madd2" };
  function tjLabels(pg) {
    if (S.y !== 2) return;
    if (!TJQ) {
      (G.MQText ? G.MQText.get() : fetch("data/quran-text.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }))
        .then(function (j) { TJQ = j; if (on) tjLabels(cur); }).catch(function () {});
      return;
    }
    if (pg !== cur) return;
    var x = idx(), id = x.ps[pg - 1], end = pg < 604 ? x.ps[pg] : QV.W.length, els = pageEl.querySelectorAll(".qw"), cols = THEMES[themeKey()].dark ? TJD : TJL, i, w, key, a, r, names;
    if (els.length !== end - id) return;
    for (i = 0; i < els.length; i++) {
      w = id + i; if (x.m[w]) continue;
      key = x.s[w] + ":" + x.a[w]; a = x.first[x.keys[key]];
      if (!(key in TJCACHE)) TJCACHE[key] = tajweedForGlyphs(TJQ[key], key, QV.AY[x.keys[key]] - 1);
      r = TJCACHE[key]; names = r && r[w - a];
      if (!names || !names.length) continue;
      els[i].setAttribute("data-tj", names.join("\n"));
      els[i].style.setProperty("--tjl", cols[TJCOL[names[0]]] || "inherit");
    }
  }
  var MX = {};
  function fit() {
    if (!on || !pageEl.firstChild || !pageEl.querySelector(".mq-l")) return;
    var sc = 1, lf = 1; ZM.z = 1;
    var tjm = S.y === 2; pageEl.classList.toggle("mq-tjm", tjm);
    var z = ZM.z, trk = ov.classList.contains("tr"), wide = wideOn(), scrollL = wide || landShort();   /* في العرض أثناء التسميع: تخطيط بعرض الشاشة يُمرَّر معه */
    var fill = !scrollL, W = (bodyEl.clientWidth - (wide ? 48 : 14)) * sc * z, H = bodyEl.clientHeight - (fill ? 0 : 6);   /* ملء الشاشة: الصفحة بكامل ارتفاع الشاشة بلا فراغ فوق ولا تحت */
    if (W <= 0 || H <= 0) return;
    var rows = rowsOf(QV, cur).length, mx = 0;
    pageEl.style.width = W + "px"; pageEl.style.fontSize = "40px"; pageEl.style.height = "auto"; pageEl.style.gridTemplateRows = "";
    var mk = (S.y || 0) + ":" + cur; mx = MX[mk] || 0;
    if (!mx) [].forEach.call(pageEl.querySelectorAll(".mq-l"), function (l) {
      var w = 0, n = 0; [].forEach.call(l.querySelectorAll(".qw"), function (x) { w += x.getBoundingClientRect().width; n++; });
      if (n) { w += (n - 1) * 0.22 * 40; if (w > mx) mx = w; }
    });
    if (!mx) return;
    try { if (FF[cur] === 1 && D.fonts.check("40px QPC" + cur, "\uFB50")) MX[mk] = mx; } catch (e) {}
    pageEl.style.alignContent = "center";
    var fsW = 40 * W / mx, fs, rowH;
    var need = false;
    if (!scrollL) {
      fs = Math.min(fsW, (H / Math.max(rows, 15)) / (tjm ? 2.1 : isTab() ? 1.8 : 1.45), 90);   /* التاب: مسافة أوسع بين الأسطر فلا تتداخل */
      if (fill) { rowH = H / Math.max(rows, 15); need = false; }
      else if (lf > 1 && cur > 2) { rowH = fs * 2.15 * lf; need = rowH * rows > H + 1; }   /* التباعد الواسع يتجاوز الشاشة فتصير الصفحة قابلة للتمرير */
      else rowH = Math.min(H / rows, fs * 2.15 * Math.min(lf, 1));
    } else if (wide) { fs = fsW; rowH = fs * (isTab() ? (tjm ? 2.75 : 2.3) : (tjm ? 2.4 : 1.95)); }
    else { fs = Math.min(fsW, (trk && landShort() && z === 1 ? 54 : 70) * z); rowH = fs * (tjm ? 2.4 : 1.95) * lf; }
    bodyEl.classList.toggle("sc", scrollL || need); bodyEl.classList.toggle("zm", z > 1); ov.classList.toggle("zoomed", z > 1); zoomChip();
    pageEl.style.fontSize = fs.toFixed(2) + "px";
    pageEl.style.width = Math.min(W, mx * fs / 40).toFixed(1) + "px";
    pageEl.style.gridTemplateRows = "repeat(" + rows + "," + rowH.toFixed(1) + "px)";
    pageEl.style.height = (rows * rowH).toFixed(1) + "px";
    if (AU.active) followSoon();
  }
  function hlClear() { [].forEach.call(pageEl.querySelectorAll(".mq-hlw"), function (w) { w.classList.remove("mq-hlw"); }); }
  function hlApply() {
    hlClear(); if (!hlKey) return;
    [].forEach.call(pageEl.querySelectorAll('[data-a="' + hlKey + '"] .qw, .qw[data-a="' + hlKey + '"]'), function (w) { w.classList.add("mq-hlw"); });
  }

  /* ===== تقريب المصحف باللمس ===== */
  function zoomChip() { var v = g("mqZv"); if (v) v.textContent = num(ZM.z.toFixed(1)).replace(".", EN ? "." : "\u066B") + "\u00D7"; }
  /* z: الحجم الجديد، m: نقطة التقريب على الشاشة (تبقى تحت الإصبع)، r0: مستطيل الصفحة قبل التقريب */
  function zoomTo(z, m, r0) {
    return;   /* التقريب ملغى: الصفحة ثابتة بمقاس الشاشة */
    z = Math.max(1, Math.min(ZM.max, z)); if (z < 1.06) z = 1; z = Math.round(z * 100) / 100;
    if (z === ZM.z) return;
    var br = bodyEl.getBoundingClientRect(), r1;
    m = m || { x: br.left + br.width / 2, y: br.top + br.height / 2 }; r0 = r0 || pageEl.getBoundingClientRect();
    var fx = r0.width ? (m.x - r0.left) / r0.width : .5, fy = r0.height ? (m.y - r0.top) / r0.height : .5;
    ZM.z = z; fit();
    if (z === 1) { bodyEl.scrollLeft = 0; if (!bodyEl.classList.contains("sc")) bodyEl.scrollTop = 0; }
    else { r1 = pageEl.getBoundingClientRect(); bodyEl.scrollLeft += (r1.left + fx * r1.width) - m.x; bodyEl.scrollTop += (r1.top + fy * r1.height) - m.y; }
    zoomChip();
  }

  /* ===== متابعة القراءة: تنزل الشاشة مع القارئ (الحفظ والمراجعة والتسميع) ===== */
  function landShort() { try { return !!(G.matchMedia && G.matchMedia("(orientation:landscape) and (max-height:520px)").matches); } catch (e) { return false; } }
  function followSoon() { if (FL.raf) return; FL.raf = requestAnimationFrame(function () { FL.raf = 0; follow(); }); }
  function follow() {
    if (!on || !AU.active || !bodyEl.classList.contains("sc") || Date.now() < FL.hold) return;
    var t = pageEl.querySelector(".qw.nx"), ons;
    if (!t) { ons = pageEl.querySelectorAll(".qw.on:not(.x)"); t = ons[ons.length - 1]; }
    if (!t) return;
    var br = bodyEl.getBoundingClientRect(), r = t.getBoundingClientRect(), vw = bodyEl.clientWidth, vh = bodyEl.clientHeight, top0 = 0, bot0 = vh;
    if (landShort() && ov.classList.contains("bars")) {   /* الأشرطة تغطي جزءًا من الشاشة في العرض: نبقي السطر في الجزء الظاهر */
      top0 = Math.max(0, topEl.getBoundingClientRect().bottom - br.top); bot0 = Math.min(vh, botEl.getBoundingClientRect().top - br.top);
      if (bot0 - top0 < 70) { top0 = 0; bot0 = vh; }
    }
    var rows = pageEl.children.length || 15, rowH = pageEl.offsetHeight / rows,
      dy = (r.top + r.bottom) / 2 - br.top - (top0 + (bot0 - top0) * 0.4),
      dx = (r.left + r.right) / 2 - br.left - vw / 2,
      sy = bodyEl.scrollHeight > vh + 4 && Math.abs(dy) > rowH * 0.75 ? dy : 0,
      sx = bodyEl.scrollWidth > vw + 4 && Math.abs(dx) > vw * 0.3 ? dx : 0;
    if (!sx && !sy) return;
    var ty = Math.max(0, Math.min(bodyEl.scrollHeight - vh, bodyEl.scrollTop + sy)), calm = false;
    try { calm = !!(G.matchMedia && G.matchMedia("(prefers-reduced-motion:reduce)").matches); } catch (e) {}
    try { bodyEl.scrollTo({ top: ty, left: bodyEl.scrollLeft + sx, behavior: calm ? "auto" : "smooth" }); }
    catch (e) { bodyEl.scrollTop = ty; bodyEl.scrollLeft += sx; }
  }

  /* ===== التنقل والأشرطة واللوحات ===== */
  var barTm = 0;
  function bars(v, auto) {
    clearTimeout(barTm); ov.classList.toggle("bars", !!v);
    if (v && auto) barTm = setTimeout(function () { if (!panelOpen()) ov.classList.remove("bars"); }, auto);
  }
  function panelOpen() { return !!ov.querySelector(".mq-sh.on") || seaEl.classList.contains("on") || menuOpen(); }
  function menuOpen() { var m = g("mqMnl"); return !!m && m.classList.contains("on"); }
  function menuToggle(v) { var m = g("mqMnl"), b = g("mqMn"); if (!m) return; v = v === undefined ? !m.classList.contains("on") : !!v; m.classList.toggle("on", v); if (b) b.setAttribute("aria-expanded", v ? "true" : "false"); if (v) bars(true); }
  function closePanels() { menuToggle(false); [].forEach.call(ov.querySelectorAll(".mq-sh"), function (x) { x.classList.remove("on"); }); seaEl.classList.remove("on"); try { seaIn.blur(); } catch (e) {} }
  /* ===== قلب الصفحات: صفحتان متجاورتان تنزلقان مع الإصبع ===== */
  var DR = null, GAP = 10;
  function ready(p) { return [p].concat(foreignPages(p)).every(function (f) { return FF[f] === 1; }); }
  function warm(pg) {   /* تجهيز خطوط الصفحتين قبل وبعد */
    [pg - 1, pg + 1, pg - 2, pg + 2].forEach(function (p) { if (p >= 1 && p <= 604) [p].concat(foreignPages(p)).forEach(function (f) { font(f, function () {}); }); });
    (G.requestIdleCallback || setTimeout)(function () { if (on && !DR) palette(cur); });
  }
  function draw(n) {   /* معاينة الصفحة المجاورة أثناء السحب: بلا حفظ ولا تغيير للحالة */
    pageEl.style.cssText = ""; pageEl.classList.remove("ld"); bodyEl.scrollTop = 0;
    if (!ready(n)) {
      pageEl.innerHTML = '<div class="mq-msg">\u2026</div>'; pageEl.style.display = "block";
      [n].concat(foreignPages(n)).forEach(function (f) { font(f, function () { if (DR && DR.n === n && ready(n)) draw(n); }); });
      return;
    }
    palette(n); pageEl.style.setProperty("--qf", "QPC" + n); pageEl.innerHTML = pageHTML(QV, idx(), n); fit(); tjLabels(n); tjPaint();
  }
  function slideStart(d) {
    var n = cur + d; if (n < 1 || n > 604) return false;
    var st = stage, top = bodyEl.scrollTop, c = st.cloneNode(true), keep = D.createDocumentFragment();
    c.removeAttribute("id"); [].forEach.call(c.querySelectorAll("[id]"), function (x) { x.removeAttribute("id"); });
    c.classList.add("mq-cl"); c.style.transform = "";
    DR = { d: d, from: cur, n: n, c: c, top: top, css: pageEl.style.cssText, keep: keep, w: st.offsetWidth + GAP, anim: false, tm: 0 };
    ov.classList.add("sliding");
    st.parentNode.insertBefore(c, st.nextSibling); c.querySelector(".mq-bd").scrollTop = top;
    while (pageEl.firstChild) keep.appendChild(pageEl.firstChild);
    req++; cur = n; meta(n); draw(n); slideMove(0); return true;
  }
  function slideMove(x) { DR.x = x; DR.c.style.transform = "translate3d(" + x + "px,0,0)"; stage.style.transform = "translate3d(" + (x - DR.d * DR.w) + "px,0,0)"; }
  function slideEnd(ok, v) {
    var r = DR; if (!r || r.anim) return; r.anim = true; r.ok = ok;
    var left = ok ? r.w - Math.abs(r.x) : Math.abs(r.x), ms = Math.round(Math.max(160, Math.min(320, left / Math.max(Math.abs(v || 0), 1.3) * 1.6)));
    r.c.style.transition = stage.style.transition = "transform " + ms + "ms cubic-bezier(.22,.8,.3,1)"; void stage.offsetWidth;
    slideMove(ok ? r.d * r.w : 0);
    r.tm = setTimeout(slideDone, ms + 20);
  }
  function slideDone(abort) {
    var r = DR; if (!r) return; DR = null; clearTimeout(r.tm);
    var ok = !abort && r.ok;
    r.c.remove(); stage.style.transition = stage.style.transform = ""; ov.classList.remove("sliding");
    cur = r.from;
    if (ok) {
      if (!ready(r.n) || !pageEl.querySelector(".mq-l")) { render.last = 0; go(r.n); return; }
      req++; cur = render.last = r.n; revSet = {}; hlKey = null; meta(cur); trMeta(); hlApply(); trRender(); tjLabels(cur); tjPaint(); saveLast(cur);
      setTimeout(function () { warm(cur); }, 60); return;
    }
    /* تراجع: نعيد عناصر الصفحة نفسها فلا يضيع ما كُشف من الآيات */
    pageEl.innerHTML = ""; pageEl.appendChild(r.keep); pageEl.style.cssText = r.css; meta(cur); palette(cur); bodyEl.scrollTop = r.top;
    if (!pageEl.querySelector(".mq-l")) go(cur, hlKey);
  }
  function flip(d) {
    if (DR) slideDone(!DR.anim);
    var n = cur + d; if (n < 1 || n > 604) return;
    if (slideStart(d)) slideEnd(true, 0);
  }

  /* ===== عرض الصفحة على كامل عرض الشاشة (للكمبيوتر والتاب) ===== */
  function isPC() { try { return !!G.matchMedia("(hover:hover) and (pointer:fine)").matches; } catch (e) { return false; } }
  /* التاب: شاشة لمس أقصر أضلاعها ٦٠٠ بكسل فأكثر (لا يشمل الهاتف) */
  function isTab() { try { return !isPC() && G.matchMedia("(pointer:coarse)").matches && Math.min(G.screen.width, G.screen.height) >= 600; } catch (e) { return false; } }
  function wideOn() { return !!S.fw && (isPC() || isTab()); }
  function wideBtn() {
    var b = g("mqFw"); if (!b) return;
    b.style.display = isPC() || isTab() ? "" : "none"; b.setAttribute("aria-pressed", wideOn() ? "true" : "false");
  }

  function wire() {
    var down = null, lastTap = null, pinch = null, wz = 1, wp = null, wraf = 0;
    function inPage(t) { return t === ov || !!(t.closest && t.closest(".mq-st")); }
    function release(e, cancelled) {
      if (!down || e.pointerId !== down.id) return;
      var d0 = down, dx = e.clientX - d0.x, dy = e.clientY - d0.y; down = null;
      if (DR && !DR.anim) {
        var s0 = d0.s[0], v = (e.clientX - s0.x) / Math.max(16, Date.now() - s0.t), vd = v * DR.d;
        slideEnd(!cancelled && (vd > 0.3 || (dx * DR.d > DR.w * 0.45 && vd > -0.3)), v); return;
      }
      if (d0.drag) { stage.style.transition = "transform .2s ease"; stage.style.transform = ""; setTimeout(function () { if (!DR) stage.style.transition = ""; }, 220); return; }   /* أول المصحف أو آخره */
      if (cancelled) return;
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
        var nn = d0.el.closest && d0.el.closest(".mq-n");
        if (nn && (M === "review" || M === "tasmee")) { toggleRev(nn.dataset.a); return; }
        if (panelOpen()) closePanels(); else bars(!ov.classList.contains("bars"));
      }
    }
    ov.addEventListener("pointerdown", function (e) {
      if (e.button > 0 || !inPage(e.target)) return;
      if (e.isPrimary === false) return;
      if (DR) slideDone(!DR.anim);
      down = { id: e.pointerId, x: e.clientX, y: e.clientY, el: e.target, drag: false, s: [{ x: e.clientX, t: Date.now() }] };
    });
    ov.addEventListener("pointerup", function (e) { release(e, false); });
    ov.addEventListener("pointercancel", function (e) { release(e, true); });
    /* لا تقريب: نمنع قرصة المتصفح وCtrl+العجلة */
    stage.addEventListener("touchmove", function (e) { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
    stage.addEventListener("wheel", function (e) { if (e.ctrlKey || e.metaKey) e.preventDefault(); }, { passive: false });
    /* قلب الصفحات: الصفحة تتبع الإصبع وتظهر المجاورة معها، في كل الأوضاع */
    ov.addEventListener("pointermove", function (e) {
      if (!down || e.pointerId !== down.id || panelOpen()) return;
      if (e.pointerType === "mouse" && !e.buttons) { release(e, true); return; }
      var dx = e.clientX - down.x, dy = e.clientY - down.y, now = Date.now();
      if (!down.drag) {
        if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { down = null; return; }   /* تمرير رأسي */
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
        down.drag = true; try { stage.setPointerCapture(e.pointerId); } catch (x) {}
      }
      down.s.push({ x: e.clientX, t: now }); while (down.s.length > 2 && now - down.s[0].t > 90) down.s.shift();
      var d = dx > 0 ? 1 : -1;
      if (DR && DR.d !== d && dx !== 0) slideDone(true);
      if (!DR && dx !== 0 && !slideStart(d)) { stage.style.transform = "translate3d(" + dx * 0.22 + "px,0,0)"; return; }
      if (DR) slideMove(d > 0 ? Math.max(0, Math.min(DR.w, dx)) : Math.min(0, Math.max(-DR.w, dx)));
    });
    g("mqZc").addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button"); if (!b) return;
      zoomTo(b.dataset.z === "in" ? ZM.z * 1.3 : b.dataset.z === "out" ? ZM.z / 1.3 : 1);
    });
    /* إن لمس المستخدم الصفحة ليمرّر بنفسه فلا ننازعه المتابعة الآلية لبضع ثوانٍ */
    ["touchmove", "wheel"].forEach(function (ev) { bodyEl.addEventListener(ev, function () { FL.hold = Date.now() + 3500; }, { passive: true }); });
    g("mqX").addEventListener("click", function () { close(); });
    g("mqFw").addEventListener("click", function () { S.fw = wideOn() ? 0 : 1; saveSet(); wideBtn(); bodyEl.scrollTop = 0; fit(); });
    g("mqPv").addEventListener("click", function () { flip(-1); });
    g("mqNx").addEventListener("click", function () { flip(1); });
    selS.addEventListener("change", function () { go(idx().spage[+selS.value]); });
    selJ.addEventListener("change", function () { go(juzStart(+selJ.value)); });
    extras(function () { down = null; });
    g("mqMn").addEventListener("click", function (e) { e.stopPropagation(); menuToggle(); });
    g("mqMnl").addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("button"); if (b && b.id !== "mqGb") menuToggle(false); });
    g("mqGb").addEventListener("click", function () { menuToggle(false); showSheet(shEl); });
    g("mqSb").addEventListener("click", openSearch);
    g("mqSc").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; SCOPE = +b.dataset.v;
      [].forEach.call(this.children, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); runSearch();
    });
    if (G.visualViewport) G.visualViewport.addEventListener("resize", function () { if (on && !DR && !seaEl.classList.contains("on")) settle(); });
    g("mqSx").addEventListener("click", function () { seaEl.classList.remove("on"); try { seaIn.blur(); } catch (e) {} });
    D.addEventListener("keydown", function (e) {
      if (!on) return;
      var t = e.target && e.target.tagName;
      if (e.key === "Escape") { if (D.querySelector(".tjg:not(.hide)")) return; if (panelOpen()) closePanels(); else close(); return; }
      if (t === "INPUT" || t === "SELECT" || t === "TEXTAREA") return;
      if (e.key === "+" || e.key === "=") { zoomTo(ZM.z * 1.25); return; }
      if (e.key === "-" || e.key === "_") { zoomTo(ZM.z / 1.25); return; }
      if (e.key === "0") { zoomTo(1); return; }
      if (wideOn() && (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === " ")) { e.preventDefault(); bodyEl.scrollBy({ top: (e.key === "ArrowUp" ? -1 : 1) * bodyEl.clientHeight * 0.6, behavior: "smooth" }); return; }
      if (e.key === "ArrowLeft") flip(1); else if (e.key === "ArrowRight") flip(-1);
    });
    G.addEventListener("popstate", function () { if (on) close(true); });
    D.addEventListener("visibilitychange", function () { if (on && S.w && D.visibilityState === "visible") wake(true); });
  }

  function wake(v) {
    try {
      if (v && navigator.wakeLock) navigator.wakeLock.request("screen").then(function (l) { wl = l; }).catch(function () {});
      else if (wl) { wl.release(); wl = null; }
    } catch (e) {}
  }

  /* ===== محفوظاتي وأحكام التجويد ===== */
  var RULES = [["lazim", "المد اللازم", "يُمدّ ست حركات"], ["wajib", "المد الواجب", "أربع أو خمس حركات"], ["jawaz", "المد الجائز", "حركتان أو أربع أو ست"], ["madd2", "المد الطبيعي", "حركتان"], ["ghunna", "الغنّة", "صوت من الأنف بقدر حركتين"], ["tafkhim", "التفخيم", "نطق الحرف غليظًا"], ["qalqala", "القلقلة", "اهتزاز الصوت في: ق ط ب ج د"], ["gray", "ما لا يُلفظ", "حرف يُكتب ولا يُنطق أو يُدغم"]];
  function favs() { try { return JSON.parse(localStorage.getItem("mshf_fav") || "[]"); } catch (e) { return []; } }
  function setFavs(l) { try { localStorage.setItem("mshf_fav", JSON.stringify(l)); return true; } catch (e) { return false; } }
  function toast(msg) {
    var t = el("div", "mq-toast", msg); t.setAttribute("role", "status"); ov.appendChild(t); setTimeout(function () { t.remove(); }, 1800);
  }
  function saveAt(x, y) {
    var hit = [].filter.call(pageEl.querySelectorAll(".qw"), function (w) { var b = w.getBoundingClientRect(); return x >= b.left - 3 && x <= b.right + 3 && y >= b.top && y <= b.bottom; })[0];
    var h = hit && hit.closest("[data-a]"); if (!h) return false;
    askSave(h.dataset.a, x, y);
    try { navigator.vibrate(30); } catch (e) {}
    return true;
  }
  function closeAsk() { var p = g("mqAsk"); if (p) { p.remove(); hlClear(); hlApply(); } }
  function askSave(k, x, y) {
    closeAsk(); hlClear();
    [].forEach.call(pageEl.querySelectorAll('[data-a="' + k + '"] .qw, .qw[data-a="' + k + '"]'), function (w) { w.classList.add("mq-hlw"); });
    var label = surahName(QV, +k.split(":")[0]) + " · " + T.ayah + " " + num(+k.split(":")[1]), has = favs().indexOf(k) >= 0;
    var p = el("div", "mq-ask"), b = el("button", "", has ? "★ محفوظة في محفوظاتي" : "☆ أضف إلى محفوظاتي"); p.id = "mqAsk"; p.dir = "rtl"; b.type = "button"; b.disabled = has;
    p.appendChild(el("span", "", label)); p.appendChild(b);
    var pb = el("button", "mq-tfb", "▶ استمع للآية"); pb.type = "button"; p.appendChild(pb);
    pb.onclick = function () { closeAsk(); sndPlay(k, true); };
    var tb = el("button", "mq-tfb", "📖 تفسير الآية"); tb.type = "button"; p.appendChild(tb);
    var sb = el("button", "mq-tfb", "📤 مشاركة الآية"); sb.type = "button"; p.appendChild(sb); ov.appendChild(p);
    sb.onclick = function () { closeAsk(); window.AyahShare.open(k, surahName(QV, +k.split(":")[0])); };
    tb.onclick = function () { closeAsk(); window.Tafsir.open(ov, k, surahName(QV, +k.split(":")[0])); };
    p.style.left = Math.max(8, Math.min(ov.clientWidth - p.offsetWidth - 8, x - p.offsetWidth / 2)) + "px";
    p.style.top = (y - p.offsetHeight - 36 > 8 ? y - p.offsetHeight - 36 : y + 36) + "px";
    b.onclick = function () {
      var l = favs(); if (l.indexOf(k) < 0) l.unshift(k);
      var ok = setFavs(l); closeAsk(); toast(ok ? "أُضيفت إلى محفوظاتي: " + label : "تعذّر الحفظ على هذا الجهاز");
    };
  }
  function sheetHead(sh, title, note) { sh.innerHTML = ""; sh.appendChild(el("h3", "", title)); sh.appendChild(el("p", "mq-hint", note)); }
  function fillFavs(sh) {
    var l = favs();
    sheetHead(sh, "محفوظاتي", l.length ? "اضغط على الآية لفتح صفحتها" : "اضغط مطولًا على أي آية، ثم اضغط «أضف إلى محفوظاتي»");
    l.forEach(function (k) {
      var s1 = +k.split(":")[0], a = +k.split(":")[1], row = el("div", "mq-fav"), b = el("button", "mq-go"), x = el("button", "mq-del", "حذف"), t = el("span", "mq-ft");
      b.type = x.type = "button";
      b.appendChild(el("b", "", "سورة " + surahName(QV, s1) + " · " + T.ayah + " " + num(a))); b.appendChild(t);
      b.onclick = function () { sh.classList.remove("on"); jump(s1, a); };
      x.onclick = function () { setFavs(favs().filter(function (v) { return v !== k; })); fillFavs(sh); };
      loadText(function (ok) { if (!ok) return; var r = RECS.filter(function (v) { return v.s === s1 && v.a === a; })[0]; if (r) t.textContent = r.tk.join(" "); });
      row.appendChild(b); row.appendChild(x); sh.appendChild(row);
    });
  }
  function solo(k) {
    SOLO = k; palette(cur);
    var c = g("mqSolo"), r = RULES.filter(function (v) { return v[0] === k; })[0];
    c.hidden = !r; if (r) c.textContent = "الملوَّن الآن: " + r[1] + "  ✕";
  }
  function fillRules(sh) {
    var cols = THEMES[themeKey()].dark ? TJD : TJL;
    sheetHead(sh, "أحكام التجويد", "اختر حكمًا ليبقى وحده ملوَّنًا في الصفحة، فتعرف موضعه دون التباس");
    var gd = el("button", "mq-rule"), gt = el("span", ""); gd.type = "button"; gd.id = "mqTjg";
    gt.appendChild(el("b", "", "📖 دليل التجويد")); gt.appendChild(el("small", "", "معاني الألوان وشرح الأحكام")); gd.appendChild(gt);
    gd.onclick = function () { sh.classList.remove("on"); bars(false); var b = document.getElementById("tjGuideBtn"); if (b) b.click(); };
    sh.appendChild(gd);
    [[null, "كل الأحكام", ""]].concat(RULES).forEach(function (r) {
      var b = el("button", "mq-rule"), i = el("i", ""), t = el("span", ""); b.type = "button"; b.setAttribute("aria-pressed", SOLO === r[0] ? "true" : "false");
      if (r[0]) i.style.background = cols[r[0]];
      t.appendChild(el("b", "", r[1])); if (r[2]) t.appendChild(el("small", "", r[2]));
      b.appendChild(i); b.appendChild(t); b.onclick = function () { solo(r[0]); sh.classList.remove("on"); bars(false); };
      sh.appendChild(b);
    });
  }
  function fillWay(sh) {
    sheetHead(sh, "الطريقة", "كيف تحفظ وتراجع");
    sh.classList.add("mq-way"); sh.scrollTop = 0;
    var t = D.getElementById("methodTpl"); if (t) sh.appendChild(t.content.cloneNode(true));
    var f = el("div", "mq-ft"), x = el("button", "p", T.done); x.type = "button";
    x.onclick = function () { sh.classList.remove("on"); }; f.appendChild(x); sh.appendChild(f);
  }
  function extras(cancelTap) {
    var menu = g("mqMnl");
    [["mqWay", "الطريقة", "❂", fillWay], ["mqFav", "محفوظاتي", "★", fillFavs], ["mqRul", "أحكام التجويد", "◉", fillRules]].forEach(function (d) {
      var sh = el("div", "mq-sh"); sh.setAttribute("role", "dialog"); sh.setAttribute("aria-label", d[1]); sh.dir = "rtl"; ov.appendChild(sh);
      var b = el("button", "mq-mi"); b.type = "button"; b.id = d[0]; b.appendChild(el("i", "mq-gl", d[2])); b.appendChild(el("span", "", d[1]));
      b.onclick = function () { menuToggle(false); d[3](sh); showSheet(sh); }; menu.appendChild(b);
    });
    var chip = el("button", "mq-solo"); chip.type = "button"; chip.id = "mqSolo"; chip.hidden = true; chip.onclick = function () { solo(null); }; ov.appendChild(chip);
    var tm = 0, sx = 0, sy = 0;
    function stop() { clearTimeout(tm); }
    ov.addEventListener("pointerdown", function (e) {
      stop();
      if (g("mqAsk")) { if (e.target.closest("#mqAsk")) return; closeAsk(); if (pageEl.contains(e.target) || e.target.closest(".mq-bd")) { cancelTap(); return; } }
      if (e.isPrimary === false || e.button > 0 || !pageEl.contains(e.target) && !(e.target.closest && e.target.closest(".mq-bd")) || panelOpen()) return;
      sx = e.clientX; sy = e.clientY;
      tm = setTimeout(function () { if (!DR && saveAt(sx, sy)) cancelTap(); }, 550);
    });
    ov.addEventListener("pointermove", function (e) { if (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10) stop(); });
    ov.addEventListener("pointerup", stop); ov.addEventListener("pointercancel", stop);
    ov.addEventListener("contextmenu", function (e) { if (e.target.closest(".mq-st")) e.preventDefault(); });
  }

  /* ===== البحث ===== */
  var SCOPE = 0, RECS = null, loading = false, lastRes = null, shown = 0, sTm = 0;
  function loadText(cb) {
    if (RECS) return cb(true);
    (G.MQText ? G.MQText.get() : fetch("data/quran-text.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }))
      .then(function (j) { RECS = buildSearch(j); cb(true); }).catch(function () { cb(false); });
  }
  function openSearch() {
    shEl.classList.remove("on"); seaEl.classList.add("on");
    setTimeout(function () { try { seaIn.focus(); } catch (e) {} }, 60);
    if (!RECS && !loading) {
      loading = true; seaCnt.textContent = T.prep;
      loadText(function (ok) { loading = false; if (!ok) { seaCnt.textContent = ""; seaLst.innerHTML = ""; var m = el("div", "mq-msg", T.loadFail), b = el("button", "mq-more", T.retry); b.type = "button"; b.onclick = openSearch; m.appendChild(el("br")); m.appendChild(b); seaLst.appendChild(m); return; } seaCnt.textContent = ""; runSearch(); });
    } else runSearch();
  }
  function runSearch() {
    if (!RECS) return;
    var q = seaIn.value; seaLst.innerHTML = ""; lastRes = null; shown = 0;
    if (!q.trim()) { seaCnt.textContent = ""; idle(); return; }
    var r = search(RECS, q);
    if (!r) { seaCnt.textContent = T.min; return; }
    if (SCOPE) { var cs = surahOfPage(idx(), cur); r = { q: r.q, list: r.list.filter(function (h) { return h.r.s === cs; }) }; }
    lastRes = r;
    if (!r.list.length) { seaCnt.textContent = ""; seaLst.appendChild(el("div", "mq-msg", T.none)); return; }
    seaCnt.textContent = num(r.list.length) + " " + T.res;
    more();
  }
  function recent() { try { return JSON.parse(localStorage.getItem("mshf_q") || "[]"); } catch (e) { return []; } }
  function keepQ(q) { q = q.trim(); if (!q) return; try { localStorage.setItem("mshf_q", JSON.stringify([q].concat(recent().filter(function (x) { return x !== q; })).slice(0, 6))); } catch (e) {} }
  function idle() {
    var h = recent(), w = el("div", "mq-idle");
    function group(title, list) {
      if (!list.length) return; w.appendChild(el("h4", "", title));
      var d = el("div", "mq-chips"); list.forEach(function (t) { var b = el("button", "", t); b.type = "button"; b.onclick = function () { seaIn.value = t; runSearch(); }; d.appendChild(b); }); w.appendChild(d);
    }
    group(EN ? "Recent searches" : "عمليات البحث الأخيرة", h);
    group(EN ? "Try" : "جرّب البحث عن", ["الصبر", "الرحمن", "الجنة", "التقوى", "استغفروا"]);
    seaLst.appendChild(w);
  }
  function more() {
    var old = seaLst.querySelector(".mq-more"); if (old) old.remove();
    var r = lastRes, end = Math.min(r.list.length, shown + 30), i;
    for (i = shown; i < end; i++) seaLst.appendChild(row(r.list[i], r.q.length));
    shown = end;
    if (shown < r.list.length) { var b = el("button", "mq-more", T.more); b.type = "button"; b.onclick = more; seaLst.appendChild(b); }
  }
  function row(h, qlen) {
    var r = h.r, b = el("button", "mq-r"); b.type = "button"; b.dataset.s = r.s; b.dataset.a = r.a;
    var hd = el("div", "mq-rh"), p = pageOfAyah(idx(), r.s, r.a);
    hd.appendChild(el("i", "", num(r.a)));
    hd.appendChild(el("b", "", (EN ? T.surah + " " : "سورة ") + surahName(QV, r.s)));
    hd.appendChild(el("span", "", T.page + " " + num(p) + " · " + T.juz + " " + num(juzOf(p))));
    b.appendChild(hd);
    var tx = el("div", "mq-rt"), set = hitTokens(h, qlen);
    r.tk.forEach(function (t, k) {
      if (k) tx.appendChild(D.createTextNode(" "));
      if (set[k]) tx.appendChild(el("mark", "", t)); else tx.appendChild(D.createTextNode(t));
    });
    b.appendChild(tx); return b;
  }
  function jump(s, a) {
    keepQ(seaIn.value); seaEl.classList.remove("on"); try { seaIn.blur(); } catch (e) {}
    slideDone(true); settle(); render.last = 0;
    go(pageOfAyah(idx(), s, a), s + ":" + a); bars(false);
    setTimeout(settle, 350);
  }
  function settle() {
    ov.scrollTop = ov.scrollLeft = stage.scrollLeft = bodyEl.scrollLeft = 0;
    if (!DR) { stage.style.transition = stage.style.transform = ""; fit(); }
  }

  /* ===== فتح الشاشة وإغلاقها ===== */
  function open(pg, opts) {
    build();
    var md = (opts && opts.mode) || "read";
    if (on) { if (pg >= 1 && pg <= 604) go(pg); setMode(md); return; }
    loadSet(); applySet(); wideBtn();
    on = true; ov.classList.add("on"); D.body.classList.add("mq-open");
    try { history.pushState({ mshf: 1 }, ""); } catch (e) {}
    closePanels(); go(pg >= 1 && pg <= 604 ? pg : lastPage()); setMode(md); if (S.w) wake(true);
  }
  function close(fromPop) {
    if (!on) return; sndStop(); if (DR) slideDone(true); on = false; req++; clearTimeout(barTm);
    ov.classList.remove("on", "bars", "zoomed"); D.body.classList.remove("mq-open"); closePanels(); wake(false);
    ZM.z = 1; FL.hold = 0; bodyEl && bodyEl.classList.remove("zm"); pageEl && (pageEl.style.transform = "");
    autoStop(true); clearTimeout(AU.tm); AU.resume = false; AU.eng = null; AU.pg = 0; TASK = null; WR = null; M = "read"; revSet = {};
    if (MODES4) modeEl.innerHTML = MODES4;
    ov.classList.remove("tr", "hid", "ast"); modeEl && [].forEach.call(modeEl.children, function (b) { b.setAttribute("aria-pressed", b.dataset.m === "read" ? "true" : "false"); });
    if (!fromPop) { try { if (history.state && history.state.mshf) history.back(); } catch (e) {} }
  }

  /* ===== المصحف الموحَّد: قراءة | حفظ | مراجعة | تسميع | آلي — في شريط واحد داخل شاشة المصحف ===== */
  var M = "read", TASK = null, WR = null, MODES4 = "", revSet = {}, topEl, botEl, modeEl, actEl, finEl, rbEl, sh2, sh3, textQ = [], textBusy = false;
  function isRB() { return M !== "read" && !(M === "wird" && !(WR && WR.auto)); }   /* المسمّع الآلي يظهر في الحفظ والمراجعة والتسميع */
  function isF() { try { return G.MRobot && G.MRobot.who().g === "f"; } catch (e) { return false; } }
  var AU = { rec: null, active: false, E: null, W: null, eng: null, st: 0, pg: 0, mark: [], cons: {}, ac: null, bt: 0, tokOf: null, msg: "", cls: "", resume: false, tm: 0 };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function A() { return G.S || null; }
  function todayKey() { return G.dkey ? G.dkey(new Date()) : ""; }

  /* القسم الذي تنتمي إليه الصفحة من خطة اليوم (نفس منطق زر «أنهيت…» القديم في قرآني) */
  function section(pg, mode) {
    var a = A(); if (!a || !a.log) return null;
    var dn = a.log[todayKey()] || {}, pr = dn.pr || {}, id, c;
    for (id in pr) { if (dn[id] && pg >= pr[id][0] && pg <= pr[id][1] && (mode === "study" || id !== "new")) return { id: id, t: pr[id][2], lo: pr[id][0], hi: pr[id][1] }; }
    c = (G.TK || []).filter(function (t) { return t.pgs ? t.pgs.indexOf(pg) >= 0 : (pg >= t.lo && pg <= t.hi); })[0];
    return c ? { id: c.id, t: c.t, lo: c.lo, hi: c.hi, pgs: c.pgs } : null;
  }
  /* الصفحة التالية داخل المهمة (قد لا تكون متتالية إن كان المحفوظ متفرقًا) */
  function nextInTask(t, p) { var i, q; if (!t) return 0; if (t.pgs) { q = t.pgs.slice().sort(function (a, b) { return a - b; }); for (i = 0; i < q.length; i++) if (q[i] > p) return q[i]; return 0; } return p < t.hi ? p + 1 : 0; }
  function taskOf(id) { return (G.TK || []).filter(function (t) { return t.id === id; })[0] || null; }
  /* الصفحة التي يجب أن يحفظها الآن: أول صفحة من «الحفظ الجديد» في خطة اليوم، وإلا الصفحة التي بعد آخر محفوظه */
  function hifzPage() {
    var a = A(), t, p; if (!a) return 0;
    t = taskOf("new"); if (t && t.lo >= 1 && t.lo <= 604) return t.lo;
    if (G.MPlan) { p = G.MPlan.next(); if (p >= 1 && p <= 604) return p; return G.MPlan.last() || 0; }
    return a.dir === "fwd" ? Math.min(604, Math.max(1, a.a + a.N)) : Math.min(604, Math.max(1, a.b - a.N));
  }
  /* الصفحة التي تبدأ منها مراجعة اليوم */
  function reviewPage() {
    var t = taskOf("old") || taskOf("rec"), p; if (!t) return 0;
    p = (t.pgs && t.pgs.length) ? t.pgs[0] : t.lo; return p >= 1 && p <= 604 ? p : 0;
  }

  /* ----- تبديل الأوضاع ----- */
  function setMode(m) {
    if (!ov) return;
    autoStop(true); AU.eng = null; AU.pg = 0;
    if (m !== "wird" && WR) { WR = null; modeEl.innerHTML = MODES4; }
    M = m; revSet = {}; clearTimeout(AU.tm); AU.resume = false;
    var tr = m !== "read";
    ov.classList.toggle("tr", tr); ov.classList.toggle("hid", m === "review" || m === "tasmee"); ov.classList.toggle("ast", m === "study" || (m === "wird" && !!(WR && WR.auto)));
    if (m === "wird") wirdBar();
    else [].forEach.call(modeEl.children, function (b) { b.setAttribute("aria-pressed", b.dataset.m === m ? "true" : "false"); });
    [].forEach.call(pageEl.querySelectorAll(".aya-t.rev,.qw.on,.qw.x"), function (x) { x.classList.remove("rev", "on", "x"); });
    if (tr) bars(true); else bars(true, 2800);
    AU.msg = ""; AU.cls = "";
    trMeta();
    if (isRB()) { autoPrepare(); autoWarm(); }
  }
  /* تحضير مسبق عند دخول وضع التسميع، حتى يبدأ الإصغاء فور الضغط: فهرس الكلمات + المحرك المُنزَّل */
  function autoWarm() {
    if (G.MTilawa && G.MTilawa.weak && G.MTilawa.weak()) return;   /* جهاز ضعيف: لا تحضير مسبق ثقيل */
    loadTextQ(function (ok) { if (ok) { try { tokMap(); } catch (e) {} } });
    try { if (G.MTilawa && G.MTilawa.usable && G.MTilawa.usable()) G.MTilawa.prefetch(); } catch (e) {}
  }
  function trMeta() { if (!built) return; renderAct(); renderFin(); measure(); }
  function measure() {
    if (!on || !ov) return;
    var tr = ov.classList.contains("tr");
    ov.style.setProperty("--mq-th", tr ? topEl.offsetHeight + "px" : "0px"); ov.style.setProperty("--mq-bh", tr ? botEl.offsetHeight + "px" : "0px");
    clearTimeout(measure.t); measure.t = setTimeout(fit, 30);
  }
  /* بعد رسم الصفحة: أعد حالة الإخفاء/الكشف */
  function trRender() {
    if (M === "read") return;
    Object.keys(revSet).forEach(function (k) { [].forEach.call(pageEl.querySelectorAll('.aya-t[data-a="' + k + '"]'), function (n) { n.classList.add("rev"); }); });
    if (isRB()) autoOnRender();
    trMeta();
  }

  /* ----- كشف الآيات (مراجعة وتسميع يدوي) ----- */
  function toggleRev(key) {
    var has = !!revSet[key];
    [].forEach.call(pageEl.querySelectorAll('.aya-t[data-a="' + key + '"]'), function (n) { n.classList.toggle("rev", !has); });
    if (has) delete revSet[key]; else { revSet[key] = 1; try { holdReveal(key); } catch (e) {} }
    renderAct();
  }
  function ayaKeys() { var o = [], seen = {}; [].forEach.call(pageEl.querySelectorAll(".aya-t"), function (n) { var k = n.dataset.a; if (!seen[k]) { seen[k] = 1; o.push(k); } }); return o; }
  function allShown() { var ks = ayaKeys(); return ks.length > 0 && ks.every(function (k) { return revSet[k]; }); }
  function revealAll(v) { ayaKeys().forEach(function (k) { if (!!revSet[k] !== v) toggleRev(k); }); renderAct(); }
  function revealNext() { var ks = ayaKeys(), i; for (i = 0; i < ks.length; i++) if (!revSet[ks[i]]) { toggleRev(ks[i]); return; } }

  /* ----- شريط الإجراءات حسب الوضع ----- */
  function renderAct() {
    if (!actEl) return;
    renderRb();
    if (M === "read") { actEl.innerHTML = ""; return; }
    var a = A(), pv = '<button type="button" class="mq-ic" data-a="pv" aria-label="' + T.prev + '">' + ICON.prev + "</button>",
      nx = '<button type="button" class="mq-ic" data-a="nx" aria-label="' + T.next + '">' + ICON.next + "</button>", mid = "", foot = "", q;
    if (M === "wird" && WR) {
      var wi = cur >= WR.lo && cur <= WR.hi;
      mid = wi ? '<span class="mq-rp">' + T.wPg + " <b>" + num(cur - WR.lo + 1) + "</b> " + T.wOf + " <b>" + num(WR.hi - WR.lo + 1) + "</b></span>" : '<button type="button" class="mq-b p" data-a="wgo">' + T.wGo + "</button>";
    } else if (M === "study") {
      var r = (a && a.rep && a.rep[cur]) || 0;
      mid = '<span class="mq-rp" title="' + T.repHint + '">' + (r >= 9 ? "✓ " + T.repDone : T.rep + " <b>" + num(r) + "</b> / " + num(9)) + '</span><button type="button" class="mq-b p" data-a="rep">' + T.repAdd + "</button>";
    } else if (M === "review") {
      mid = '<button type="button" class="mq-b p" data-a="nextaya">' + T.nextAya + '</button><button type="button" class="mq-b" data-a="toggleall">' + (allShown() ? T.hideAll : T.showAll) + "</button>";
    } else if (M === "tasmee") {
      mid = '<button type="button" class="mq-b" data-a="reveal">' + T.revealPage + '</button><button type="button" class="mq-b ok" data-a="ok">✓ ' + T.okBtn + '</button><button type="button" class="mq-b bad" data-a="bad">✗ ' + T.badBtn + "</button>";
      q = a && a.tas && a.tas[cur];
      if (q) foot = T.lastTas + ": " + (q.ok ? T.tasOk : T.tasBad);
    }
    var pos = "";
    if (M === "study" && hifzPage()) pos = '<button type="button" class="mq-b mq-pos" data-a="hifz">' + ICON.pin + T.hifzPos + "</button>";
    else if (M === "review" && reviewPage()) pos = '<button type="button" class="mq-b mq-pos" data-a="rvpos">' + ICON.pin + T.rvPos + "</button>";
    actEl.innerHTML = pv + '<div class="mq-mid">' + mid + "</div>" + nx + (pos ? '<div class="mq-ps">' + pos + "</div>" : "") + (foot ? '<div class="mq-as">' + esc(foot) + "</div>" : "");
  }
  /* المسمّع الآلي: الروبوت يظهر في المراجعة والتسميع، ويستمع إليك ويكشف الكلمات الصحيحة ويصفّر للخطأ */
  function rbHint() { if (M === "wird") return T.wHint; return isF() ? T.micHintF : T.micHint; }
  function renderRb() {
    if (!rbEl) return;
    if (!isRB()) { rbEl.style.display = "none"; rbEl.innerHTML = ""; return; }
    var R = G.MRobot, gg = "m", nm = T.robotDef, av = "🤖";
    try { if (R) { gg = R.who().g; nm = R.name(gg); av = R.svg(gg, 40, AU.active ? "rb-live" : ""); } } catch (e) {}
    rbEl.style.display = "flex";
    rbEl.innerHTML = '<div class="mq-rbi">' + av + '</div><div class="mq-rbt"><b>' + esc(nm) + '</b><span class="mq-as ' + AU.cls + '" id="mqAs" role="status">' + esc(AU.msg || rbHint()) + "</span></div>" +
      '<button type="button" class="mq-b p mq-mic' + (AU.active ? " rec" : "") + '" data-a="mic" aria-label="' + (AU.active ? T.micStop : T.mic) + '">' + ICON.mic + "<span>" + (AU.active ? T.micStop : T.mic) + "</span></button>";
    if (G.MCheck) G.MCheck.mount(rbEl.querySelector(".mq-rbt"));
  }
  function rbShake() { var sv = rbEl && rbEl.querySelector(".rb"); if (!sv) return; sv.classList.remove("rb-err"); void sv.getBoundingClientRect(); sv.classList.add("rb-err"); setTimeout(function () { sv.classList.remove("rb-err"); }, 520); }

  /* زر «أنهيت…» لقسم اليوم */
  function renderFin() {
    if (!finEl) return;
    if (M === "wird" && WR) { renderWirdFin(); return; }
    var a = A(), ts = M === "tasmee", t = (M === "read" || !a) ? null : section(cur, ts ? "tasmee" : M);
    if (!t) { finEl.style.display = "none"; finEl.innerHTML = ""; measure(); return; }
    var dn = (a.log && a.log[todayKey()]) || {}, onv = ts ? !!(dn.ts && dn.ts[t.id]) : !!dn[t.id],
      lab = M === "study" ? T.finStudy : (M === "review" ? T.finReview : T.finTasmee);
    finEl.style.display = "flex";
    finEl.innerHTML = onv ? "<span>✓ " + T.recorded + " «" + esc(t.t) + "»" + (dn.all && !ts ? " — " + T.dayDone : "") + '</span><button type="button" class="mq-b" data-a="finundo">' + T.finUndo + "</button>"
      : "<span><b>" + esc(t.t) + "</b>" + (ts ? " <small>(" + T.optional + ")</small>" : "") + '</span><button type="button" class="mq-b p" data-a="fin">' + lab + "</button>";
    measure();
  }
  function finish(onv) {
    var a = A(), ts = M === "tasmee", t = a && section(cur, ts ? "tasmee" : M); if (!t) return;
    var k = todayKey(), dn = a.log[k] || (a.log[k] = {});
    try {
      if (ts) { dn.ts = dn.ts || {}; dn.ts[t.id] = onv ? 1 : 0; G.save(); G.render(); }
      else { G.setTask(t.id, onv); dn = a.log[k]; dn.pr = dn.pr || {}; if (onv) dn.pr[t.id] = [t.lo, t.hi, t.t]; else delete dn.pr[t.id]; G.save(); }
    } catch (e) {}
    renderFin();
  }

  /* ===== ورد الموسم (رجب وشعبان ورمضان): قراءة حرّة، والمسمّع الآلي اختياري ===== */
  function wirdBar() {
    if (!modeEl || !WR) return;
    modeEl.innerHTML = [["wr0", T.wRead, ICON.read], ["wr1", T.wAuto, ICON.tasmee]].map(function (o) {
      return '<button type="button" class="mq-md" data-m="' + o[0] + '" aria-pressed="' + ((o[0] === "wr1") === !!WR.auto) + '">' + o[1 + 1] + "<span>" + o[1] + "</span></button>";
    }).join("");
  }
  function wirdAuto(v) { if (!WR || !!WR.auto === v) return; WR.auto = v; setMode("wird"); }
  function wirdState() { try { return (G.MHarvest && G.MHarvest.today && G.MHarvest.today()) || null; } catch (e) { return null; } }
  function renderWirdFin() {
    var st = wirdState(), allSeen = true, p, last;
    if (!st || (!st.done && st.fin)) { finEl.style.display = "none"; finEl.innerHTML = ""; measure(); return; }
    if (cur >= WR.lo && cur <= WR.hi) WR.seen[cur] = 1;
    for (p = WR.lo; p <= WR.hi; p++) if (!WR.seen[p]) { allSeen = false; break; }
    last = cur === WR.hi || allSeen;
    finEl.style.display = "flex";
    finEl.innerHTML = st.done
      ? "<span>✓ " + T.wDone + '</span><button type="button" class="mq-b" data-a="wundo">' + T.wUndo + "</button>"
      : "<span><b>" + T.wTitle + "</b> <small>" + T.page + " " + num(WR.lo) + (WR.hi > WR.lo ? "–" + num(WR.hi) : "") + "</small>" + (st.part ? " <small>(" + num(st.part) + "/" + num(st.n) + ")</small>" : "") + (last ? ' <em class="mq-wn">' + T.wLast + "</em>" : "") + '</span><span style="display:flex;flex-direction:column;gap:6px;align-items:stretch"><button type="button" class="mq-b" data-a="wpart">📖 ' + T.wPart + '</button><button type="button" class="mq-b p' + (last ? " mq-pu" : "") + '" data-a="wfin">' + T.wFin + "</button></span>";
    measure();
  }
  function wirdFinish(v) {
    var r = null;
    try { r = v ? G.MHarvest.complete() : G.MHarvest.undo(); } catch (e) {}
    renderFin();
    if (v && r && r.svg) wirdCheer(r);
  }
  function wirdCheer(r) {
    var o = el("div", "mq-wc"), done;
    o.setAttribute("role", "status");
    o.innerHTML = '<div class="mq-wcb">' + r.svg + "<b>" + esc(r.msg) + '</b><div class="mq-wcr"><button type="button" class="mq-b p" data-w="map">' + T.wMap + '</button><button type="button" class="mq-b" data-w="x">' + T.wMore + "</button></div></div>";
    ov.appendChild(o);
    done = function () { try { o.remove(); } catch (e) {} };
    o.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b && e.target !== o) return;
      done();
      if (b && b.dataset.w === "map") { close(); try { G.MHarvest.showMap(); } catch (x) {} }
    });
    setTimeout(done, 9000);
  }
  function openWird(lo, hi, auto) {
    sndStop();
    build(); lo = Math.max(1, Math.min(604, +lo || 1)); hi = Math.max(lo, Math.min(604, +hi || lo));
    WR = { lo: lo, hi: hi, auto: !!auto, seen: {} }; TASK = { lo: lo, hi: hi };
    if (on) { go(lo); setMode("wird"); return; }
    open(lo, { mode: "wird" });
  }

  function onAct(e) {
    var b = e.target.closest("button"); if (!b || !b.dataset.a) return; var a = A(), k = b.dataset.a;
    if (k === "pv") flip(-1); else if (k === "nx") flip(1);
    else if (k === "rep") { if (!a) return; a.rep = a.rep || {}; a.rep[cur] = (a.rep[cur] || 0) + 1; try { G.save(); } catch (x) {} renderAct(); }
    else if (k === "nextaya") revealNext();
    else if (k === "toggleall") revealAll(!allShown());
    else if (k === "reveal") revealAll(true);
    else if (k === "ok" || k === "bad") { if (a) { a.tas = a.tas || {}; a.tas[cur] = { d: todayKey(), ok: k === "ok" ? 1 : 0 }; try { G.save(); } catch (x) {} } revealAll(true); }
    else if (k === "mic") autoToggle();
    else if (k === "hifz") { var hp = hifzPage(); if (hp) { TASK = null; go(hp); } }
    else if (k === "rvpos") { var rp = reviewPage(); if (rp) { TASK = null; go(rp); } }
    else if (k === "fin") finish(true);
    else if (k === "finundo") finish(false);
    else if (k === "wfin") wirdFinish(true);
    else if (k === "wundo") wirdFinish(false);
    else if (k === "wpart") { try { G.MHarvest.partial(cur, function () { renderFin(); }); } catch (e) {} }
    else if (k === "wgo") { if (WR) go(WR.lo); }
  }

  /* ----- نافذتا «مهام اليوم» و«الانتقال» ----- */
  function showSheet(s) {
    [].slice.call(ov.querySelectorAll(".mq-sh")).forEach(function (x) { if (x !== s) x.classList.remove("on"); });
    seaEl.classList.remove("on"); s.classList.toggle("on"); if (s.classList.contains("on")) bars(true);
  }
  function fillTasks() {
    var a = A(), tk = G.TK || [], dn = (a && a.log && a.log[todayKey()]) || {}, h = "<h3>" + T.today + "</h3>";
    var wd = wirdState();
    if (wd && !wd.fin) h += '<div class="mq-tk' + (wd.done ? " done" : "") + '"><div class="mq-tkh"><span>' + (wd.done ? "✓ " : "") + "<b>" + T.wSec + "</b></span><small>" + T.page + " " + num(wd.lo) + (wd.hi > wd.lo ? "–" + num(wd.hi) : "") + '</small></div><div class="mq-tkb"><button type="button" class="mq-b" data-wd="' + (wd.rlo || wd.lo) + "," + wd.hi + ',0">' + T.taskRead + '</button><button type="button" class="mq-b" data-wd="' + (wd.rlo || wd.lo) + "," + wd.hi + ',1">' + T.wAuto + "</button></div></div>";
    if (!a || !tk.length) h += '<p class="mq-note">' + T.noPlan + "</p>";
    else tk.forEach(function (t) {
      h += '<div class="mq-tk' + (dn[t.id] ? " done" : "") + '"><div class="mq-tkh"><span>' + (dn[t.id] ? "✓ " : "") + "<b>" + esc(t.t) + "</b></span><small>" + esc(t.s) + '</small></div><div class="mq-tkb">' +
        [["study", T.taskRead], ["review", T.taskReview], ["tasmee", T.taskTasmee]].map(function (b) { return '<button type="button" class="mq-b" data-tk="' + t.lo + "," + t.hi + "," + b[0] + '">' + b[1] + "</button>"; }).join("") + "</div></div>";
    });
    sh2.innerHTML = h + '<div class="mq-ft"><button type="button" class="p" data-x="1">' + T.done + "</button></div>";
  }
  function fillGoto() {
    var hp = hifzPage(), h = "<h3>" + T.goto + '</h3><div class="mq-row"><span class="mq-lb">' + T.surah + '</span><select id="mqGs">' + selS.innerHTML + '</select></div>' +
      '<div class="mq-row"><span class="mq-lb">' + T.juzSel + '</span><select id="mqGj">' + selJ.innerHTML + '</select></div>' +
      '<div class="mq-row"><span class="mq-lb">' + T.pageNo + '</span><span style="display:flex;gap:6px"><input type="number" id="mqGp" min="1" max="604" inputmode="numeric" style="width:84px"><button type="button" class="mq-b p" data-g="p">' + T.go + "</button></span></div>" +
      '<div class="mq-ft">' + (hp ? '<button type="button" data-g="h">' + T.hifzPos + "</button>" : "") + '<button type="button" data-g="l">' + T.lastRead + "</button></div>" +
      '<div class="mq-ft"><button type="button" class="p" data-x="1">' + T.done + "</button></div>";
    sh3.innerHTML = h; g("mqGs").value = selS.value; g("mqGj").value = selJ.value; g("mqGp").value = cur;
  }

  function wire2() {
    actEl.addEventListener("click", onAct); finEl.addEventListener("click", onAct); rbEl.addEventListener("click", onAct);
    modeEl.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; if (b.dataset.m === "wr0" || b.dataset.m === "wr1") { wirdAuto(b.dataset.m === "wr1"); return; } if (b.dataset.m !== M) setMode(b.dataset.m); });
    g("mqTk").addEventListener("click", function () { fillTasks(); showSheet(sh2); });
    g("mqTtl").addEventListener("click", function () { fillGoto(); showSheet(sh3); });
    function sheetNav(e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.x) { closePanels(); return; }
      if (b.dataset.wd) { var w = b.dataset.wd.split(","); closePanels(); openWird(+w[0], +w[1], w[2] === "1"); return; }
      if (b.dataset.tk) { var p = b.dataset.tk.split(","); closePanels(); TASK = { lo: +p[0], hi: +p[1] }; go(+p[0]); setMode(p[2]); return; }
      if (b.dataset.g) { var d = b.dataset.g, pg = d === "h" ? hifzPage() : (d === "l" ? lastPage() : +g("mqGp").value); if (pg >= 1 && pg <= 604) { closePanels(); go(pg); } }
    }
    sh2.addEventListener("click", sheetNav); sh3.addEventListener("click", sheetNav);
    sh3.addEventListener("change", function (e) {
      if (e.target.id === "mqGs") { closePanels(); go(idx().spage[+e.target.value]); }
      else if (e.target.id === "mqGj") { closePanels(); go(juzStart(+e.target.value)); }
    });
    try { new ResizeObserver(function () { measure(); }).observe(botEl); } catch (e) {}
  }

  /* ----- التسميع الآلي ----- */
  function setAs(msg, cls) { AU.msg = msg || ""; AU.cls = cls || ""; var e = g("mqAs"); if (e) { e.textContent = AU.msg; e.className = "mq-as " + AU.cls; } }
  function loadTextQ(cb) {
    if (RECS) return cb(true);
    textQ.push(cb); if (textBusy) return; textBusy = true;
    loadText(function (ok) { textBusy = false; textQ.splice(0).forEach(function (f) { f(ok); }); });
  }
  function tokMap() {
    if (AU.tokOf || !RECS) return AU.tokOf;
    var m = {}; RECS.forEach(function (r) { var a = []; r.tk.forEach(function (t) { var n = norm(t); if (n) a.push(n); }); m[r.s + ":" + r.a] = a; });
    return AU.tokOf = m;
  }
  function autoSupported() { return !!(G.SpeechRecognition || G.webkitSpeechRecognition); }
  function autoPrepare(cb, seq) {
    if (AU.eng && AU.pg === cur) { if (cb) cb(); return; }
    /* لا رسالة «تجهيز» ما دام النص جاهزًا (يُحمَّل مسبقًا)؛ وإن تأخر أكثر من لحظة نُظهرها ثم نُخفيها فور الجاهزية */
    var pm = 0; if (!RECS) pm = setTimeout(function () { if (!AU.eng && !AU.active) { setAs(T.prepText); renderAct(); } }, 700);
    loadTextQ(function (ok) {
      clearTimeout(pm);
      if (!on || !isRB()) return;
      if (!ok) { tilClose(); setAs(T.textFail, "bad"); renderAct(); return; }
      if (!pageEl.querySelector(".qw")) return;          /* الصفحة لم تُرسم بعد: يعيد trRender المحاولة */
      autoBuild(seq); autoStatus(true); renderAct(); if (cb) cb();
    });
  }
  /* seq = true: الصفحة تالية لصفحة أتمّها القارئ، فالبداية من أول كلمة.
     وإلا فالبداية حرّة: أول موضع يقرؤه القارئ في الصفحة هو موضع البداية، وكل ما قبله يظهر تلقائيًا. */
  /* حساسية التدقيق في المحرك الاحتياطي (تعرّف المتصفح): صارم يرفع عتبة التشابه فلا يُمرَّر حرف، ومتساهل يخفضها قليلًا (دون قبول كلمة أخرى) */
  function tolFor(b) { var v = G.MTilawa && G.MTilawa.level ? G.MTilawa.level() : 2; return v === 3 ? b + .05 : v === 1 ? b - .07 : b; }
  /* ترتيب الآية داخل الصفحة لكل كلمة (يزداد عند كل آية جديدة): به نعرف كم آية تخطّاها القارئ */
  function ayOrd() { var o = [], n = 0, k = "", i; for (i = 0; i < AU.E.length; i++) { if (AU.E[i].key !== k) { k = AU.E[i].key; n++; } o.push(n); } AU.ao = o; }
  /* في «المراجعة» و«التسميع» فقط: بعد أن يبدأ القارئ، إن قفز أكثر من آية لا نُقدّم المؤشّر؛ يظهر الخطأ ويبقى الانتظار عند أول موضع لم يُقرأ */
  function strictFlow() { return M === "review" || M === "tasmee"; }
  function skipAhead(ix) { return strictFlow() && AU.lock && !AU.fresh && AU.ao && ix > AU.eng.p && AU.ao[ix] - AU.ao[Math.min(AU.eng.p, AU.E.length - 1)] >= 2; }
  function holdSkip() {
    var p = AU.eng.p;
    if (AU.hold && AU.hold.p === p) return;   /* نبّهنا على هذا الموضع من قبل */
    AU.hold = { p: p };
    if (!AU.mark[p]) { AU.mark[p] = 2; AU.eng.err++; }
    beep(); rbShake(); paintAuto(); autoStatus(true);
  }
  function holdClear(fixIt) {
    var h = AU.hold; if (!h) return; AU.hold = null;
    if (fixIt && AU.mark[h.p] === 2) { AU.mark[h.p] = 1; if (AU.eng.err > 0) AU.eng.err--; }
  }
  /* كبس القارئ على آية لتظهر أثناء التوقف: نعدّها مقروءة (يبقى خطأ القفز) ونكمل بعدها */
  function holdReveal(key) {
    if (!AU.hold || !AU.active || !AU.eng || !AU.E) return;
    var p = AU.eng.p, i, q = -1, kp = AU.E[p] && AU.ao[p];
    for (i = p; i < AU.E.length; i++) if (AU.E[i].key === key) q = i;
    if (q < p || AU.ao[q] < kp) return;
    for (i = p; i <= q; i++) if (!AU.mark[i]) AU.mark[i] = 1;
    AU.eng.p = q + 1; if (AU.eng.hi < AU.eng.p) AU.eng.hi = AU.eng.p; AU.hold = null; AU.rr = -1;
    paintAuto(); autoStatus(true);
    if (AU.eng.p >= AU.E.length && AU.tr) tilEnd(AU.tr);
  }
  function autoBuild(seq) {
    var n;
    AU.pg = cur; AU.E = buildE(QV, idx(), cur, tokMap());
    AU.W = [].slice.call(pageEl.querySelectorAll(".qw:not(.mq-n)"));
    n = Math.min(AU.W.length, AU.E.length); AU.E.length = n; AU.W.length = n;
    AU.st = 0; AU.eng = new Engine(AU.E, { start: 0, tol: tolFor(M === "wird" ? .68 : .75) }); AU.mark = []; AU.hold = null; AU.began = false; ayOrd();
    AU.lock = !!seq || n === 0; AU.fresh = false; AU.seq = !!seq;
    paintAuto();
  }
  /* البحث عن موضع القارئ في الصفحة: كلمتان متتاليتان صحيحتان على الأقل (والتماثل بين موضعين ينتظر كلامًا أكثر) */
  /* فهرس المصحف كله: كلمات كل الآيات بالتتابع، ومفتاح لكل ثلاث كلمات متتالية (أول ٣ حروف من كل كلمة) */
  function gramIdx() {
    if (AU.gi) return AU.gi;
    var tm = tokMap(), toks = [], at = [], m = {}, i, k;
    RECS.forEach(function (r) { (tm[r.s + ":" + r.a] || []).forEach(function (t) { toks.push(t); at.push(r); }); });
    for (i = 0; i + 2 < toks.length; i++) { k = toks[i].slice(0, 3) + " " + toks[i + 1].slice(0, 3) + " " + toks[i + 2].slice(0, 3); (m[k] || (m[k] = [])).push(i); }
    return (AU.gi = { toks: toks, at: at, m: m });
  }
  /* أين يقرأ القارئ في المصحف كله؟ تطابق ٤ كلمات متتالية فأكثر (يتخطى حدود الآيات ويتسامح مع أخطاء التعرّف). التماثل ينتظر كلامًا أكثر */
  function locateAny(T0, c) {
    if (!RECS) return null;
    var g = gramIdx(), best = null, tie = false, j, i, list, p, m, lim = Math.min(T0.length - 2, c + 8);
    for (j = c; j < lim; j++) {
      list = g.m[T0[j].slice(0, 3) + " " + T0[j + 1].slice(0, 3) + " " + T0[j + 2].slice(0, 3)]; if (!list) continue;
      for (i = 0; i < list.length; i++) {
        p = list[i]; m = 0;
        while (j + m < T0.length && p + m < g.toks.length && wsim(g.toks[p + m], T0[j + m]) >= .75) m++;
        if (m < 4) continue;
        if (!best || m > best.m) { best = { p: p, m: m }; tie = false; } else if (m === best.m && g.at[p] !== g.at[best.p]) tie = true;
      }
    }
    if (!best || (tie && best.m < 8)) return null;
    return g.at[best.p];
  }
  function findStart(T0, c, fin) {
    var E = AU.E, tol = AU.eng.tol, lim = Math.min(T0.length, c + 6), j, p, m, e, t, mx, tops, i, one;
    function ok(e2, t2) { return !!e2.n && wsim(e2.n, t2) >= (e2.fz ? tol - .12 : tol); }
    for (j = c; j < lim; j++) {
      mx = 0; tops = [];
      for (p = 0; p < E.length; p++) {
        m = 0;
        while (p + m < E.length && j + m < T0.length) {
          e = E[p + m]; t = T0[j + m];
          if (m === 0 && e.mq && LETTER[t]) { m = 2; break; }   /* الحروف المقطّعة في أول السورة */
          if (!ok(e, t)) break;
          m++;
        }
        if (m >= 2) { tops.push({ p: p, m: m }); if (m > mx) mx = m; }
      }
      if (tops.length) {
        tops = tops.filter(function (x) { return x.m === mx; });
        if (tops.length > 1 && mx < 4 && !fin) return null;   /* موضعان محتملان: ننتظر كلامًا أكثر */
        return { p: tops[0].p, j: j };
      }
    }
    if (fin) {   /* كلمة واحدة طويلة تطابق موضعًا واحدًا فقط */
      for (j = c; j < lim; j++) {
        if (String(T0[j]).length < 5) continue;
        one = []; for (i = 0; i < E.length; i++) if (E[i].n && wsim(E[i].n, T0[j]) >= .9) one.push(i);
        if (one.length === 1) return { p: one[0], j: j };
      }
    }
    return null;
  }
  function applyLock(L) {
    var i;
    if (!AU.lock) AU.st = L.p;
    AU.eng.p = L.p; AU.eng.hi = L.p; AU.eng.done = false;
    for (i = 0; i < AU.E.length; i++) { if (i < L.p) { if (!AU.mark[i]) AU.mark[i] = 1; } else if (AU.mark[i] === 1) AU.mark[i] = 0; }
    AU.lock = true;
    paintAuto();
  }
  function paintAuto() {
    var np = (AU.active && AU.eng && AU.lock && !AU.eng.done) ? AU.eng.p : -1;
    AU.W.forEach(function (w, i) { var m = AU.mark[i]; w.classList.toggle("on", !!m); w.classList.toggle("x", m === 2); w.classList.toggle("nx", i === np);
      if (G.MCheck && AU.E[i]) { var id = AU.E[i].key + ":" + AU.E[i].i; if (m === 2) G.MCheck.miss(id, w, AU.E[i].key); else if (m === 1) G.MCheck.unmiss(id); } });
    followSoon(); armAuEnd();
  }
  /* سكت القارئ قرب آخر الصفحة (آخر ٦ كلمات): نعدّها منتهية وننتقل للتالية، وما لم يُسمع منها يُعلَّم */
  function armAuEnd() {
    clearTimeout(AU.ft);
    if (!AU.active || !AU.eng || !AU.lock || AU.eng.done || AU.ending || !AU.E) return;
    var n = AU.E.length, p = AU.eng.p;
    if (p >= n || p < n - 6) return;
    AU.ft = setTimeout(function () {
      if (!AU.active || !AU.eng || AU.eng.p !== p || AU.ending) return;
      for (var i = p; i < n; i++) if (AU.mark[i] !== 2) { AU.mark[i] = 2; AU.eng.err++; if (AU.eng.bad) AU.eng.bad[i] = 1; }
      AU.eng.p = n; paintAuto();
      if (AU.tr) tilEnd(AU.tr, true); else { AU.eng.done = true; clearTimeout(AU.gt); autoDone(); }
    }, 4000);
  }
  /* رُسمت الصفحة (من تقليب أو تغيير إعداد): أعد ربط الكلمات بالحالة الحالية */
  function autoOnRender() {
    if (AU.eng && AU.pg === cur && AU.E) { AU.W = [].slice.call(pageEl.querySelectorAll(".qw:not(.mq-n)")); AU.W.length = Math.min(AU.W.length, AU.E.length); paintAuto(); return; }
    var was = AU.active || AU.resume, seq = !!AU.resume && !AU.jumped; AU.eng = null; AU.resume = false; AU.jumped = false;
    if (AU.tr) { tilDrop(); AU.active = false; }
    autoPrepare(function () { if (was && on && isRB()) autoStart(); }, seq);
  }
  function autoStatus(force) {
    if (!AU.eng) return;
    if (!AU.active && !force) return;
    if (AU.active && !AU.lock) { setAs(T.anyPos); return; }
    var done = Math.max(0, Math.max(AU.eng.p, AU.eng.hi || 0) - AU.st), total = Math.max(1, AU.E.length - AU.st);
    setAs((AU.active ? T.listening : rbHint()) + (AU.active ? num(done) + " / " + num(total) + " " + T.words : "") + (AU.eng.err ? " · " + T.errs + " " + num(AU.eng.err) : ""), AU.eng.err ? "warn" : "");
  }
  function beep() {
    var n = Date.now(); if (n - AU.bt < 600) return; AU.bt = n;
    try {
      var a = AU.ac; if (!a) return;
      var t = a.currentTime, o = a.createOscillator(), gn = a.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(230, t); o.frequency.linearRampToValueAtTime(140, t + .3);
      gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(.28, t + .03); gn.gain.exponentialRampToValueAtTime(.0001, t + .34);
      o.connect(gn); gn.connect(a.destination); o.start(t); o.stop(t + .36);
    } catch (e) {}
  }
  /* ===== التسميع بمحرك Tilawa (الأساسي). إن تعذّر على الجهاز رجع المحرك القديم تلقائيًا ===== */
  function tilOK() { return !AU.noT && !!G.MTilawa && !!G.MTilawa.track && (G.MTilawa.usable ? G.MTilawa.usable() || (wantCheck() && !AU.tilSilent) : G.MTilawa.supported()); }
  function weakDev() { return !!(G.MTilawa && G.MTilawa.weak && G.MTilawa.weak()); }   /* الفحص متاح عليه أيضًا: يشغّل المحرك المنزَّل */
  /* المحرك مدعوم لكنه لم يُنزَّل بعد ولم يرفضه المستخدم: نسأله أولًا بدل تنزيله خفية */
  function needTil() { return !AU.noT && !!G.MTilawa && !!G.MTilawa.track && !!G.MTilawa.needs && G.MTilawa.needs(); }
  function tilItems() {
    var X = idx();
    return AU.E.map(function (e) { var k = X.keys[e.key]; return { s: e.s, a: e.a, o: e.i - X.first[k] }; });
  }
  function tilClose() { if (AU.mic) { try { AU.mic.close(); } catch (e) {} AU.mic = null; } }
  function tilDrop() { clearTimeout(AU.te); clearTimeout(AU.gt); AU.ending = false; if (AU.tr) { var t = AU.tr; AU.tr = null; t.drop(); } }
  function tilFail(e) {
    if (e && (e.name === "NotAllowedError" || e.name === "SecurityError")) { autoStop(true); setAs(T.micDenied, "bad"); renderAct(); return; }
    AU.noT = true; autoStop(true); autoStart();   /* تعذّر Tilawa (تنزيل أو جهاز): نكمل بالمحرك القديم */
  }
  function tilStart() {
    var tr, at;
    AU.useT = true; AU.active = true; AU.ending = false; FL.hold = 0; AU.began = false; AU.hold = null;
    if (landShort()) setTimeout(function () { if (AU.active && on) bars(false); }, 500);   /* في العرض: نُخفي الأشرطة ليتسع السطر؛ لمسة تُظهرها */
    AU.fresh = !(AU.seq && AU.eng.p === 0 && AU.lock);   /* بعد صفحة أتمّها القارئ: البداية من أول كلمة، وإلا فالموضع حر */
    at = (AU.lock && !AU.fresh) ? Math.min(AU.eng.p, AU.E.length - 1) : -1;
    AU.rr = -1;
    tr = AU.tr = G.MTilawa.track(tilItems(), { lenient: M === "wird", pos: function (ix) { tilPos(tr, ix); }, err: function (ix) { tilErr(tr, ix); }, fix: function (ix) { tilFix(tr, ix); }, jump: function (s, a) { jumpTo(tr, s, a); }, checking: function (ok) { if (AU.tr === tr && G.MCheck && wantCheck()) G.MCheck.live(ok ? "live" : "off"); }, note: function (ix, cls, fixed) {
      if (!G.MCheck || !AU.W[ix]) return;
      if (fixed) G.MCheck.unnote(AU.W[ix]); else G.MCheck.note(AU.W[ix], AU.E[ix].key, cls);
    } });
    if (G.MCheck) G.MCheck.live(wantCheck() ? "wait" : "");
    autoStatus(true);   /* الإصغاء يبدأ فورًا (الصوت يُحفظ حتى يجهز المحرك)، فلا رسالة تجهيز */
    renderAct(); paintAuto();
    AU.mic.ready.then(function () { return tr.begin(AU.mic, at); })
      .then(function () { if (AU.tr === tr && AU.active) autoStatus(true); })
      .catch(function (e) { if (AU.tr === tr) tilFail(e); });
  }
  function tilPos(tr, ix) {
    var i, p = ix + 1, first;
    if (AU.tr !== tr || !AU.active || AU.ending) return;
    AU.began = true;
    if (G.MCheck && wantCheck()) G.MCheck.heard(AU.E[ix].key + ":" + AU.E[ix].i);
    if (!AU.lock || AU.fresh) { first = !AU.lock; applyLock({ p: p }); if (first) AU.st = ix; AU.fresh = false; }
    else if (skipAhead(ix)) { holdSkip(); return; }   /* تخطّى أكثر من آية: خطأ، ولا ننتقل حتى يقرأ من موضعه أو يكبس الآية */
    else if (p > AU.eng.p) { if (AU.hold && AU.hold.p >= AU.eng.p && AU.hold.p < p) holdClear(true); for (i = AU.eng.p; i < p; i++) if (!AU.mark[i]) AU.mark[i] = 1; AU.eng.p = p; paintAuto(); }
    else if (ix < AU.eng.p - 1) {   /* أعاد القارئ من موضع أقدم: ما أعاده صحيحًا يزول خطؤه، ويكمل من حيث بلغ */
      AU.rr = AU.rr < 0 ? ix : Math.min(AU.rr, ix);
    } else if (AU.rr < 0) return;
    if (AU.rr >= 0) { for (i = AU.rr; i < p; i++) if (AU.mark[i] === 2) tilFix(tr, i); if (p >= AU.eng.p) AU.rr = -1; }
    autoStatus(true);
    if (AU.eng.p >= AU.E.length) tilEnd(tr);
  }
  /* القارئ يقرأ من صفحة غير المعروضة: ننتقل إلى صفحة ما يقرؤه ونكمل الإصغاء هناك (إلا في وضع «الحفظ») */
  /* تسلسل كلمات متتالٍ مما سمعناه لا يرد في المصحف كله إلا في موضع واحد، وهذا الموضع في صفحة غير المعروضة */
  function findElsewhere(T0, from, minN) {
    var o, n, r, rec, X;
    if (!RECS) return null;
    for (o = from; o <= Math.min(from + 8, T0.length - minN); o++) {
      for (n = minN; n <= Math.min(12, T0.length - o); n++) {
        r = search(RECS, T0.slice(o, o + n).join(" "));
        if (!r || !r.list.length) break;
        if (r.list.length === 1) { rec = r.list[0].r; X = idx(); return pageOfAyah(X, rec.s, rec.a) !== cur ? rec : null; }
      }
    }
    rec = locateAny(T0, from); X = idx();
    return rec && pageOfAyah(X, rec.s, rec.a) !== cur ? rec : null;
  }
  /* المتشابهات (تعرّف المتصفح): الموضع البعيد لا يُعتمد من أول تطابق، بل بعد أن يتابع القارئ إلى الآية التالية فيه */
  function sureFar(rec) {
    var p = AU.far, pg = pageOfAyah(idx(), rec.s, rec.a), now = Date.now();
    if (pg && Math.abs(pg - cur) <= 1) return true;
    if (p && p.s === rec.s && rec.a >= p.a && rec.a <= p.a + 3 && now - p.t < 40000) {
      if (rec.a === p.a) return false;
      AU.far = null; return true;
    }
    AU.far = { s: rec.s, a: rec.a, t: now }; return false;
  }
  function jumpTo(tr, s, a) {
    var pg;
    if (tr && AU.tr !== tr) return;
    if (!AU.active || !on || !isRB()) return;
    if (strictFlow() && AU.began) return;   /* بعد أن بدأ القارئ لا ننتقل إلى موضع آخر: عليه أن يكمل من حيث وقف */
    pg = pageOfAyah(idx(), s, a); if (!pg || pg === cur) return;
    autoStop(true, true); AU.resume = true; AU.jumped = true; go(pg, s + ":" + a);
  }
  function tilFix(tr, ix) {
    if (AU.tr !== tr || AU.mark[ix] !== 2) return;
    AU.mark[ix] = 1; if (AU.eng.err > 0) AU.eng.err--; paintAuto(); autoStatus(true);
  }
  function tilErr(tr, ix) {
    if (AU.tr !== tr || !AU.active || !AU.lock || ix < AU.st || AU.mark[ix] === 2) return;
    if (AU.turnAt && Date.now() - AU.turnAt < 4000 && ix < 2 && AU.eng.p < 3) return;   /* صدى كلام الصفحة السابقة بعد الانتقال */
    if (skipAhead(ix)) { holdSkip(); return; }
    AU.mark[ix] = 2; AU.eng.err++; beep(); rbShake();
    /* لا ننتظر أن يصحّح القارئ: نتجاوز الكلمة المخطوءة فورًا ونتابع ما بعدها (وإن أعادها صحيحة زال خطؤها) */
    if (AU.eng.p <= ix) { for (var i = AU.eng.p; i < ix; i++) if (!AU.mark[i]) AU.mark[i] = 1; AU.eng.p = ix + 1; }
    paintAuto(); autoStatus(true);
    if (AU.eng.p >= AU.E.length) tilEnd(tr);
  }
  /* بلغ القارئ آخر الصفحة: مهلة قصيرة لتأكيد خطأ في آخر الكلمات، ثم نحسم الجلسات ونُنهي */
  function tilEnd(tr, now) {
    if (AU.ending) return;
    if (AU.eng.err > 0 && !now) {   /* بقيت أخطاء: نمهل القارئ ليعيد القراءة ويصحّح، فإن زالت أو انتهت المهلة أنهينا */
      clearTimeout(AU.gt); AU.gt = setTimeout(function () { if (AU.tr === tr && AU.active && AU.eng.p >= AU.E.length) tilEnd(tr, true); }, 700); return;
    }
    clearTimeout(AU.gt); AU.ending = true;
    AU.te = setTimeout(function () {
      tr.finish().then(function () { if (AU.tr !== tr || !AU.active) return; AU.ending = false; AU.eng.done = true; autoDone(); });
    }, M === "wird" ? 100 : 300);
  }
  /* آيفون: تعرّف المتصفح أولًا (أخف وأسرع من تشغيل المحرك المنزَّل في الخيط الرئيسي)، والمحرك المنزَّل بديل بلا إنترنت أو إن صمت التعرّف */
  function isIOS() { var n = G.navigator || {}; return /iP(hone|ad|od)/.test(n.userAgent || "") || (/Macintosh/.test(n.userAgent || "") && n.maxTouchPoints > 1); }
  /* إن فعّل المستخدم «فحص التلاوة» والمحرك منزَّل استعملناه، لأن الفحص يشاركه الميكروفون. وإن لم يتتبّع عدنا إلى تعرّف المتصفح */
  function wantCheck() { return !!(G.MCheck && G.MCheck.on()); }
  function preferSR() { return (isIOS() || (AU.tilSilent && weakDev())) && !AU.noSRios && autoSupported() && G.navigator.onLine !== false && !(wantCheck() && !AU.tilSilent && tilOK()); }
  function srGiveUp() {
    AU.noSRios = true; autoStop(true);
    setAs(EN ? "I could not hear you. Tap the mic again to try the downloaded engine." : "لم يصلني صوتك. اضغط الميكروفون مرة أخرى لتجربة المحرك المنزَّل.", "warn"); renderAct();
  }
  if (G.MCheck) G.MCheck.onToggle = function () {
    AU.tilSilent = false;
    if (AU.active) { autoStop(); setAs(EN ? "Tap the mic to start again." : "اضغط الميكروفون لتبدأ من جديد."); }
    renderAct();
  };
  function autoToggle() { if (AU.active) { if (G.MCheck && AU.began) G.MCheck.stopped(); autoStop(); setAs(T.stopped); renderAct(); } else autoStart(); }
  function autoStart() {
    if (AU.active) return;
    var sr1 = preferSR();
    var br = !AU.noT && !AU.noSRios && !!G.MTilawa && !!G.MTilawa.tip && G.MTilawa.tip();   /* لم يُنزَّل المحرك: محرك المتصفح مع تنبيه */
    if (!sr1 && !br && needTil()) {   /* رسالة تنزيل المحرك: إن وافق المستخدم نزّله ثم يضغط الميكروفون مجددًا، وإن اختار المتصفح أكملنا بتعرّف المتصفح */
      G.MTilawa.ensure().then(function (r) {
        if (!on) return;
        if (r === "browser" || r === "ready") autoStart();
        else if (r === "downloaded") { setAs(T.tilReady, "ok"); renderAct(); }
      });
      return;
    }
    var useT = !sr1 && tilOK();
    if (!useT) tilClose();
    if (!useT && !autoSupported()) { setAs(T.noSR, "bad"); renderAct(); return; }
    try { AU.ac = (G.MusammiAC && G.MusammiAC()) || AU.ac || new (G.AudioContext || G.webkitAudioContext)(); if (AU.ac.state === "suspended") AU.ac.resume(); } catch (e) {}
    /* الميكروفون يُفتح مع أول نقرة (يشترطه آيفون)، ويبقى مفتوحًا عبر انتقال الصفحات حتى الإيقاف */
    if (useT && !AU.mic) { try { AU.mic = G.MTilawa.openMic(); } catch (e) { AU.mic = null; useT = false; } }
    if (!AU.eng || AU.pg !== cur) { autoPrepare(function () { autoStart(); }); return; }
    if (AU.eng.done) autoBuild(false);
    if (useT && AU.mic) {
      tilStart(); clearTimeout(AU.wd);
      if ((isIOS() || weakDev()) && autoSupported() && G.navigator.onLine !== false) AU.wd = setTimeout(function () {
        if (!AU.active || !AU.useT || AU.began) return;
        AU.tilSilent = true; autoStop(true);
        setAs(EN ? "The downloaded engine did not follow you. Tap the mic to continue without the check." : "لم يتتبعك المحرك المنزَّل. اضغط الميكروفون للمتابعة دون فحص.", "warn"); renderAct();
      }, 25000);
      return;
    }
    if (!autoSupported()) { setAs(T.noSR, "bad"); renderAct(); return; }
    if (G.MCheck) G.MCheck.live(wantCheck() ? "off" : "");
    AU.useT = false; AU.fresh = true;   /* بعد كل تشغيل للميكروفون يجوز للقارئ أن يبدأ من موضع آخر */
    var SR = G.SpeechRecognition || G.webkitSpeechRecognition, r;
    try { r = new SR(); } catch (e) { setAs(T.noSR, "bad"); renderAct(); return; }
    r.lang = "ar-SA"; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
    AU.cons = {};
    r.onresult = function (e) { clearTimeout(AU.wd); autoResult(e); };
    r.onerror = function (e) {
      var c = e && e.error;
      if (sr1 && (c === "service-not-allowed" || c === "audio-capture" || c === "language-not-supported" || c === "network") && (tilOK() || needTil())) { srGiveUp(); return; }
      if (c === "not-allowed" || c === "service-not-allowed") { autoStop(true); setAs(T.micDenied, "bad"); renderAct(); }
      else if (c === "network") { autoStop(true); setAs(T.srErr, "bad"); renderAct(); }
    };
    r.onend = function () { if (AU.active && AU.rec === r) { AU.cons = {}; setTimeout(function () { if (AU.active && AU.rec === r) { try { r.start(); } catch (x) {} } }, 150); } };
    AU.rec = r; AU.active = true; FL.hold = 0;
    if (landShort()) setTimeout(function () { if (AU.active && on) bars(false); }, 500);
    try { r.start(); } catch (e) { AU.active = false; AU.rec = null; setAs(T.srErr, "bad"); renderAct(); return; }
    autoStatus(true); renderAct(); paintAuto();
    clearTimeout(AU.wd); if (sr1 && (tilOK() || needTil())) AU.wd = setTimeout(function () { if (AU.active && AU.rec === r) srGiveUp(); }, 15000);
  }
  function autoStop(silent, keep) {
    var r = AU.rec; AU.active = false; AU.rec = null; AU.far = null; clearTimeout(AU.gt); clearTimeout(AU.wd);
    if (G.MCheck && !keep) {   /* نُنهي الجلسة أولًا ليحسم المحرك ملاحظات آخر الكلمات، ثم نعرضها */
      if (AU.tr && G.MCheck.on()) { var tt = AU.tr; AU.tr = null; tt.finish().then(G.MCheck.end); } else G.MCheck.end();
    } else if (G.MCheck) setTimeout(function () { if (!AU.active) G.MCheck.end(); }, 4000);
    tilDrop(); if (!keep) { tilClose(); if (G.MCheck) G.MCheck.live(""); }
    if (r) { try { r.onend = null; r.onresult = null; r.onerror = null; r.abort ? r.abort() : r.stop(); } catch (e) {} }
    try { if (AU.W && AU.W.length) paintAuto(); } catch (e) {}
    if (!silent) renderAct();
  }
  function autoResult(e) {
    if (!AU.active || !AU.eng) return;
    var i, res, fin, T0, c, out;
    for (i = e.resultIndex; i < e.results.length; i++) {
      res = e.results[i]; fin = !!res.isFinal; T0 = tokenize((res[0] && res[0].transcript) || ""); c = AU.cons[i] || 0;
      if (!AU.lock || AU.fresh) {
        var cu = AU.E[AU.eng.p], here = AU.lock && cu && cu.n && T0[c] && wsim(cu.n, T0[c]) >= AU.eng.tol, L;
        if (!here) {
          L = (T0.length - c >= 2 || fin) ? findStart(T0, c, fin) : null;
          if (L && (!AU.lock || L.p !== AU.eng.p)) { applyLock(L); c = L.j; AU.cons[i] = c; }
          else if (!AU.lock) {   /* لم يتبيّن الموضع في هذه الصفحة: نبحث في المصحف كله */
            var er = findElsewhere(T0, c, 4); if (er && sureFar(er)) { jumpTo(null, er.s, er.a); return; }
            if (fin) AU.cons[i] = T0.length; continue;
          }
        }
      }
      out = AU.eng.feed(T0, c, fin); AU.cons[i] = fin ? T0.length : c + out.used;
      if (out.ev.some(function (v) { return v.ok; })) AU.far = null;   /* القارئ يتقدّم في صفحته: لا انتقال */
      else if (AU.lock && T0.length >= 7) { var er2 = findElsewhere(T0, Math.max(0, T0.length - 10), 7); if (er2 && sureFar(er2)) { jumpTo(null, er2.s, er2.a); return; } }   /* انتقل القارئ إلى موضع آخر من المصحف */
      if (AU.fresh && out.ev.some(function (v) { return v.ok; })) AU.fresh = false;
      out.ev.forEach(function (v) {
        var w = AU.W[v.i]; AU.mark[v.i] = v.ok ? 1 : 2;
        if (w) { w.classList.add("on"); w.classList.toggle("x", !v.ok); }   /* الكلمة المصحَّحة (v.fix) تزول علامة خطئها وحدها */
        if (!v.ok) { beep(); rbShake(); }
      });
      paintAuto();
      if (AU.eng.done) {
        if (AU.eng.err > 0 && T0.length - c - out.used < 3) { clearTimeout(AU.gt); AU.gt = setTimeout(function () { if (AU.active && AU.eng && AU.eng.done) autoDone(); }, 700); }   /* بقيت أخطاء: مهلة ليعيد القارئ ويصحّح */
        else { clearTimeout(AU.gt); autoDone(); return; }
      }
    }
    autoStatus(true);
  }
  function autoDone() {
    var a = A(), errs = AU.eng.err, t, nx = 0, msg;
    autoStop(true, true);
    if (a && M === "tasmee") {
      a.tas = a.tas || {}; a.tas[cur] = { d: todayKey(), ok: errs ? 0 : 1, a: 1, e: errs };
      /* إن أتمّ المسمّع الآلي كل صفحات مهمة اليوم بلا خطأ سُجّل تسميعها تلقائيًا (كما لو ضغط «أنهيت تسميعي») */
      try {
        var t0 = section(cur, "tasmee"), pgs = [], q, all = !!t0, kk = todayKey(), dn0;
        if (t0) { if (t0.pgs) pgs = t0.pgs; else for (q = t0.lo; q <= t0.hi; q++) pgs.push(q); pgs.forEach(function (pp) { var r = a.tas[pp]; if (!r || r.d !== kk || !r.ok) all = false; }); }
        if (t0 && all) { dn0 = a.log[kk] || (a.log[kk] = {}); dn0.ts = dn0.ts || {}; dn0.ts[t0.id] = 1; }
      } catch (x) {}
      try { G.save(); G.render(); } catch (x) {}
    }
    msg = errs ? T.doneErr.replace("%n", num(errs)) : T.doneOk;
    /* الصفحة التالية: ضمن مهمة اليوم إن وُجدت (وقد لا تكون متتالية)، وإلا الصفحة التي تليها في المصحف. في وضع «الحفظ» لا نقلب، فالحافظ يكرّر الصفحة الواحدة */
    if (S.t || (M === "wird" && WR)) {   /* «القلب التلقائي» من الإعدادات، وفي الورد يُقلَّب دائمًا عند إنهاء كل صفحة */
      if (M === "wird" && WR) nx = (cur >= WR.lo && cur < WR.hi) ? cur + 1 : 0;
      else {
        t = section(cur, M === "tasmee" ? "tasmee" : "review"); nx = nextInTask(t, cur);
        if (!nx && cur < 604) nx = cur + 1;
      }
    }
    if (M === "wird" && WR && cur === WR.hi) msg += " · " + T.wLast;
    setAs(nx ? msg + " · " + T.turning : msg, errs ? "warn" : "ok"); renderAct(); renderFin();
    if (!nx) { if (M !== "study") tilClose(); return; }
    AU.resume = true; AU.turnAt = Date.now(); AU.tm = setTimeout(function () { if (on && isRB() && AU.resume) go(nx); else tilClose(); }, M === "wird" ? 120 : 250);
  }

  /* ----- ربط المصحف الموحَّد ببقية التطبيق ----- */
  function hookNav() {
    var nav = D.querySelector("nav"); if (!nav) return;
    /* تبويب «المصحف» يفتح الشاشة الموحَّدة مباشرة (بدل تبويب قرآني القديم) */
    nav.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button");
      if (b && b.dataset.t === "qurani") { e.stopPropagation(); e.preventDefault(); TASK = null; open(0, { mode: "read" }); }
    }, true);
    var oq = g("openQ"); if (oq) oq.onclick = function () { TASK = null; open(0, { mode: "read" }); };
    /* أزرار «اقرأ / راجع / سمّع» في خطة اليوم وخريطتي تفتح المصحف الموحَّد في الصفحة والوضع المناسبين */
    G.tjGoTask = function (lo, hi, m) { openTask(+lo || 1, +hi || +lo || 1, m); };
  }
  function openTask(lo, hi, m) {
    TASK = { lo: lo, hi: hi };
    open(lo, { mode: (m === "study" || m === "review" || m === "tasmee") ? m : (m === "auto" ? "tasmee" : "read") });
  }

  /* ===== (قديم) خيارا الخانة: قرآني | مصحفي — لم يعد مستعملًا بعد الدمج ===== */
  var seg = null, noteEl = null;
  function segSet(v) {
    if (!seg) return;
    [].forEach.call(seg.children, function (b) { b.setAttribute("aria-pressed", b.dataset.v === v ? "true" : "false"); });
    if (noteEl) noteEl.textContent = v === "m" ? T.noteM : T.noteQ;
  }
  function initSeg() {
    var sec = g("t-qurani"); if (!sec || g("mqSeg")) return;
    seg = el("div", "seg mq-seg"); seg.id = "mqSeg"; seg.setAttribute("role", "group");
    var a = el("button", "", T.seg1), b = el("button", "", T.seg2);
    a.type = "button"; b.type = "button"; a.dataset.v = "q"; b.dataset.v = "m";
    seg.appendChild(a); seg.appendChild(b);
    noteEl = el("p", "mq-note"); noteEl.id = "mqNote";
    sec.insertBefore(noteEl, sec.firstChild); sec.insertBefore(seg, sec.firstChild); segSet("q");
    seg.addEventListener("click", function (e) { var t = e.target.closest("button"); if (!t) return; if (t.dataset.v === "m") { segSet("m"); open(); } else segSet("q"); });
  }

  D.addEventListener("click", function (e) {
    var r = e.target.closest && e.target.closest("#mq .mq-r"); if (r) jump(+r.dataset.s, +r.dataset.a);
  });
  D.addEventListener("input", function (e) {
    if (e.target && e.target.id === "mqSi") { clearTimeout(sTm); sTm = setTimeout(runSearch, 220); }
  });

  /* ===== تذكير سورة الكهف كل جمعة =====
     بطاقة هادئة تظهر مرة واحدة فقط في اليوم عند فتح التطبيق يوم الجمعة، ولا تظهر أثناء الترحيب أو تسجيل الدخول.
     وإن سمح المستخدم بالإشعارات يُرسَل إشعار نظام أيضًا (وتُسجَّل مزامنة دورية في المتصفحات التي تدعمها). */
  function ymd(d) { return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function kahfSeen() { try { return localStorage.getItem("mshf_kahf") || ""; } catch (e) { return ""; } }
  function kahfMark() { try { localStorage.setItem("mshf_kahf", ymd(new Date())); } catch (e) {} }
  function kahfAsk() {
    try { if ("Notification" in G && Notification.permission === "default") Notification.requestPermission().then(kahfPeriodic, function () {}); else kahfPeriodic(); } catch (e) {}
  }
  function kahfPeriodic() {
    try {
      if (!(navigator.serviceWorker && "Notification" in G && Notification.permission === "granted")) return;
      navigator.serviceWorker.ready.then(function (reg) { if (reg.periodicSync && reg.periodicSync.register) reg.periodicSync.register("kahf-friday", { minInterval: 12 * 3600 * 1000 }).catch(function () {}); });
    } catch (e) {}
  }
  function kahfBlocked() {
    var onb = g("onb"); if (onb && !onb.classList.contains("hide")) return true;
    var mw = g("mainWrap"); if (mw && mw.classList.contains("hide")) return true;
    if (g("rbAsk") || on) return true;
    return false;
  }
  var kahfEl = null;
  function kahfHide() { if (!kahfEl) return; var n = kahfEl; kahfEl = null; n.classList.remove("on"); setTimeout(function () { n.remove(); }, 600); }
  function kahfShow() {
    if (kahfEl) return;
    var n = el("div", "mq-kh"); n.setAttribute("role", "status");
    n.innerHTML = "<b>" + T.kahfT + "</b><p>" + T.kahfH + "</p><small>" + T.kahfSrc + '</small><div class="kb"><button type="button" class="p" data-a="go">' + T.kahfGo + '</button><button type="button" data-a="no">' + T.kahfLater + "</button></div>";
    D.body.appendChild(n); kahfEl = n; kahfMark();
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (kahfEl === n) n.classList.add("on"); }); });
    n.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.a === "go") { kahfHide(); try { segSet("m"); } catch (x) {} open(idx().spage[18]); } else kahfHide();
    });
    setTimeout(function () { if (kahfEl === n) kahfHide(); }, 5000);   /* يظهر خمس ثوانٍ ثم يختفي */
  }
  function kahfSys() {
    try {
      if (!("Notification" in G) || Notification.permission !== "granted" || !navigator.serviceWorker) return;
      navigator.serviceWorker.ready.then(function (reg) {
        reg.showNotification(T.kahfT, { body: T.kahfH + "\n" + T.kahfSrc, tag: "kahf-friday", icon: "img/icon-192.png", data: { url: "./#kahf" } }).then(function () {
          setTimeout(function () { try { reg.getNotifications({ tag: "kahf-friday" }).then(function (l) { l.forEach(function (n) { n.close(); }); }); } catch (e) {} }, 5000);   /* إشعار النظام أيضًا خمس ثوانٍ */
        }).catch(function () {});
      });
    } catch (e) {}
  }
  function kahfCheck() {
    loadSet();
    if (!S.k || new Date().getDay() !== 5 || kahfSeen() === ymd(new Date())) return;
    if (kahfBlocked()) return;
    kahfShow(); kahfSys();
  }
  function kahfInit() {
    setTimeout(kahfCheck, 3500);
    setInterval(kahfCheck, 30000);   /* إن كان التطبيق مشغولًا بالترحيب أو المصحف يوم الجمعة فيُعاد الفحص حتى يظهر التذكير مرة واحدة */
    D.addEventListener("pointerdown", function ask() {   /* أول لمسة: نطلب إذن الإشعارات مرة واحدة ليصل التذكير كإشعار نظام */
      D.removeEventListener("pointerdown", ask, true); loadSet();
      try { if (S.k && "Notification" in G && Notification.permission === "default" && !localStorage.getItem("mshf_kahf_ask")) { localStorage.setItem("mshf_kahf_ask", "1"); kahfAsk(); } } catch (e) {}
    }, true);
    D.addEventListener("visibilitychange", function () { if (D.visibilityState === "visible") setTimeout(kahfCheck, 1200); });
    if (/#kahf/.test(location.hash)) setTimeout(function () { try { segSet("m"); } catch (x) {} open(idx().spage[18]); try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }, 900);
    try { navigator.serviceWorker && navigator.serviceWorker.addEventListener("message", function (e) { if (e.data && e.data.type === "OPEN_KAHF") { try { segSet("m"); } catch (x) {} open(idx().spage[18]); } }); } catch (e) {}
    kahfPeriodic();
  }

  hookNav(); kahfInit();
  /* عند تغيير «شكل صفحات المصحف» (من الإعدادات أو من هنا) يُعاد رسم الصفحة فورًا */
  D.addEventListener("mpref", function () { if (!built) return; applySet(); if (on) render(cur, true); });
  /* كلمات السورة برموز المصحف، لصور المشاركة. g: الرمز، p: صفحة خطه، pg: صفحة التخطيط، l: سطره، c: سطر موسَّط */
  function surahWords(s) {
    var x = idx(), base = idx0(), out = [], alt = altLay(), pg = 1;
    while (pg < 604 && x.s[x.ps[pg]] < s) pg++;
    for (; pg <= 604 && x.s[x.ps[pg - 1]] <= s; pg++) {
      var L = rowsOf(QV, pg), id = x.ps[pg - 1], mxw = Math.max.apply(null, L), li;
      for (li = 0; li < L.length; li++) {
        var v = L[li]; if (v <= 0) continue;
        var end = id + v, last = end - 1, center = pg < 3 || (x.m[last] && x.a[last] === QV.SU[x.s[last] - 1] && v <= mxw * 0.6), i;
        if (alt && pg > 2) LAY2C.forEach(function (c) { if (c[0] === pg && c[1] === li) center = !!c[2]; });
        for (i = id; i < end; i++) if (x.s[i] === s) out.push({ g: QV.W[i], p: pageOfWord(base, i), pg: pg, l: li, c: !!center, a: x.a[i], m: !!x.m[i] });
        id = end;
      }
    }
    return out;
  }
  function ayahWords(k) { var p = k.split(":"); return surahWords(+p[0]).filter(function (w) { return w.a === +p[1]; }); }
  /* مظهر المصحف الحالي عند المستخدم: الخلفية والحبر والإطار وألوان طبقات الخط */
  function look() {
    var th = THEMES[themeKey()], f = pref().f, cols = th.dark ? TJD : TJL, colors = { 0: th.ink }, r;
    for (r in PALIDX) PALIDX[r].forEach(function (ix) { colors[ix] = S.c ? cols[r] : th.ink; });
    if (th.dark) colors[13] = colors[14] = th.ink;
    return { bg: th.bg, ink: th.ink, hl: th.hl, frame: f === "none" ? "" : (FRAMES[f] || th.acc), colors: colors };
  }
  G.Mushafi = { look: look, surahWords: surahWords, words: ayahWords, font: font, open: open, close: close, goto: function (p) { build(); go(p); }, openTask: openTask, openWird: openWird, mode: function (m) { if (on) setMode(m); } };
})(typeof window !== "undefined" ? window : this);
