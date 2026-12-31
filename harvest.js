/* خاصية الموسم: «رجب شهر الزرع، وشعبان شهر السقي، ورمضان شهر الحصاد»
   تظهر فقط من أول رجب إلى آخر رمضان (بالتقويم الهجري)، ثم تختفي ويعود التطبيق كما كان.
   - زر تحت مهام اليوم يفتح نافذة بثلاث خطط للختم، والتطبيق يحسب ورد كل يوم
   - «خريطة الحصاد» داخل خريطتي: زرع ثم سقي ثم حصاد
   - الورد اليومي يُقرأ في المصحف (mushafi.js) مع مسمّع آلي اختياري، وزر «أنهيت وردي»
   لا يكتب إلا مفتاحين جديدين: mhv1 (الخطة والتقدم) وmhvadj (تعديل اليوم الهجري)، ولا يمسّ أي مفتاح قائم. */
(function (G) {
  "use strict";
  var D = document, EN = G.LANG === "en", PAGES = 604;
  function H(a, e) { return EN ? e : a; }
  function $(i) { return D.getElementById(i); }
  function num(n) { n = String(n); return EN ? n : n.replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".charAt(+d); }); }
  function girl() { return !!(G.S && G.S.ch === "girl"); }
  function GN(m, f, e) { return EN ? (e || m) : (girl() ? f : m); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

  /* ===== التقويم الهجري: أم القرى، وإن لم يتوفر ففي الجدولي ===== */
  var FM = null;
  try {
    FM = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "numeric", year: "numeric" });
    var yy = 0; FM.formatToParts(new Date(2026, 11, 11)).forEach(function (p) { if (p.type === "year") yy = +p.value; });
    if (!(yy > 1400 && yy < 1500)) FM = null;
  } catch (e) { FM = null; }
  function tabular(dt) {
    var y = dt.getFullYear(), m = dt.getMonth() + 1, d = dt.getDate(), a = Math.floor((14 - m) / 12), yy2 = y + 4800 - a, mm = m + 12 * a - 3,
      jd = d + Math.floor((153 * mm + 2) / 5) + 365 * yy2 + Math.floor(yy2 / 4) - Math.floor(yy2 / 100) + Math.floor(yy2 / 400) - 32045,
      l = jd - 1948440 + 10632, n = Math.floor((l - 1) / 10631), j, M, Y;
    l = l - 10631 * n + 354;
    j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) + Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
    l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
    M = Math.floor((24 * l) / 709); Y = 30 * n + j - 30;
    return { y: Y, m: M, d: l - Math.floor((709 * M) / 24) };
  }
  function hij(d) {
    if (FM) { var o = {}; FM.formatToParts(d).forEach(function (p) { o[p.type] = +p.value; }); if (o.year > 1400) return { y: o.year, m: o.month, d: o.day }; }
    return tabular(d);
  }
  function add(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function dk(d) { return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); }

  /* معاينة للاختبار: ?hv=rajab أو shaban أو ramadan (أو localStorage.hvForce). لا تلمس بيانات المستخدم الحقيقية */
  var FORCE = "";
  try { FORCE = (new URLSearchParams(location.search).get("hv") || localStorage.getItem("hvForce") || "").toLowerCase(); } catch (e) {}
  if (["rajab", "shaban", "ramadan"].indexOf(FORCE) < 0) FORCE = "";
  var ADJ = 0;
  try { ADJ = clamp(Math.round(+localStorage.getItem("mhvadj") || 0), -2, 2); } catch (e) {}
  var REAL = new Date(); REAL = new Date(REAL.getFullYear(), REAL.getMonth(), REAL.getDate());
  var FD = null;
  function nowDate() {
    if (!FORCE) { var r = new Date(); return new Date(r.getFullYear(), r.getMonth(), r.getDate()); }
    if (FD) return FD;
    var tg = { rajab: 7, shaban: 8, ramadan: 9 }[FORCE], i, d, x;
    for (i = -40; i < 420; i++) { d = add(REAL, i); x = hij(d); if (x.m === tg && x.d === 10) { FD = d; return d; } }
    return REAL;
  }

  /* ===== الموسم: الأيام من أول رجب إلى آخر رمضان ===== */
  var SC = { k: "", v: null };
  function season() {
    var now = nowDate(), key = dk(now) + "|" + ADJ + "|" + FORCE;
    if (SC.k === key) return SC.v;
    var h = hij(add(now, ADJ)), v = null, i, d, x, o, days, mo;
    if (h.m >= 7 && h.m <= 9) {
      days = []; mo = [[], [], []];
      for (i = -95; i <= 95; i++) {
        d = add(now, i); x = hij(add(d, ADJ));
        if (x.y === h.y && x.m >= 7 && x.m <= 9) { o = { d: d, k: dk(d), m: x.m - 7, dm: x.d, i: days.length }; days.push(o); mo[o.m].push(o); }
      }
      v = { y: h.y, days: days, mo: mo, ti: -1, now: now, m: h.m - 7, dm: h.d };
      days.forEach(function (q) { if (q.k === dk(now)) v.ti = q.i; });
      if (v.ti < 0) v = null;
    }
    SC = { k: key, v: v };
    return v;
  }

  /* ===== التخزين ===== */
  var KEY = FORCE ? "mhv1t" : "mhv1", HV = null;
  try { var r0 = localStorage.getItem(KEY); if (r0) { var o0 = JSON.parse(r0); if (o0 && typeof o0 === "object") HV = o0; } } catch (e) {}
  function saveHV() { try { localStorage.setItem(KEY, JSON.stringify(HV)); } catch (e) {} }

  var PLANS = { m3: [[0], [1], [2]], m2: [[0, 1], [2]], m1: [[0, 1, 2]], cu: [], r0: [[0]], r1: [[1]], r2: [[2]], w1: [[1], [2]] };
  var DUR = "";   /* مدة الخطة في النافذة: "1" شهر واحد، "3" ثلاثة أشهر */
  var MN = [H("رجب", "Rajab"), H("شعبان", "Sha'ban"), H("رمضان", "Ramadan")];
  var ROLE = [H("شهر الزرع", "the month of planting"), H("شهر السقي", "the month of watering"), H("شهر الحصاد", "the month of harvest")];
  var ICO = ["🌱", "💧", "🌾"];
  var QUOTE = H("«رجب شهر الزرع، وشعبان شهر السقي، ورمضان شهر الحصاد»", "“Rajab is the month of planting, Sha'ban the month of watering, and Ramadan the month of harvest.”");
  var SRC = H("نُسبت إلى أبي بكر الوراق البلخي، ونقلها الحافظ ابن رجب في «لطائف المعارف».", "Attributed to Abu Bakr al-Warraq al-Balkhi, and quoted by al-Hafiz Ibn Rajab in “Lata'if al-Ma'arif”.");

  /* ما قرأه جزئيًا في يوم مضى ولم يضغط «أنهيت» يُحسب له ولا يضيع */
  function fold(hv) {
    var tp = hv && hv.tp, pr, p;
    if (!tp || tp.d === dk(nowDate())) return;
    var od = hv.done[tp.d];
    if (tp.p > 0 && tp.e === hv.e && (!od || od.k === tp.k)) {
      pr = hv.prog[tp.k] || 0; p = Math.min(tp.p, PAGES - pr);
      if (p > 0) { hv.done[tp.d] = { a: pr + 1, b: pr + p, n: p, k: tp.k, m: tp.m, e: hv.e, part: 1 }; if (od && od.e === hv.e) { var x = hv.done[tp.d]; x.a = od.a; x.n += od.n; x.base = od.base || od.n; } hv.prog[tp.k] = pr + p; }
    }
    delete hv.tp; saveHV();
  }
  function isFilled(c, i) { var r = c.hv.done[c.S.days[i].k]; return !!(r && r.e === c.hv.e); }
  function freeDays(c, sg, from) {
    var n = sg.last - from + 1, i;
    for (i = Math.max(from, c.S.ti) + 1; i <= sg.last; i++) if (isFilled(c, i)) n--;
    return Math.max(1, n);
  }
  /* بداية ختمة جديدة من اليوم: تبقى الأيام الماضية معلّمة، وتُفرَّغ أيام اليوم وما بعده */
  function restart(S0, plan, cu) {
    var old = HV, today = dk(S0.now), done = old.done || {};
    Object.keys(done).forEach(function (k) { var i; for (i = S0.ti; i < S0.days.length; i++) if (S0.days[i].k === k) delete done[k]; });
    HV = { y: S0.y, plan: plan, e: (old.e || 0) + 1, cd: today, prog: {}, done: done, kh: khatmat({ hv: old }) };
    if (cu) HV.cu = cu;
    saveHV();
  }
  /* اختار انتظار الشهر التالي: عند دخوله تبدأ ختمته تلقائيًا إن لم تكن في خطته ختمة تبدأ معه */
  function resume(S0) {
    var w = HV.wait, own, cur = null;
    if (w == null || S0.m < w) return;
    var sgs = segsOf(S0, HV.plan, 0, HV.cu);
    own = HV.plan !== "cu" && sgs.some(function (x) { return x.ms[0] === S0.m; });
    sgs.forEach(function (x) { if (!x.skip && S0.ti >= x.first && S0.ti <= x.last) cur = x; });
    if (own || (cur && (HV.prog[cur.k] || 0) < PAGES)) { delete HV.wait; saveHV(); return; }
    restart(S0, S0.m === 1 ? "w1" : "r2");
  }
  function cur0() {
    var S0 = season(); if (!S0) return null;
    var hv = HV && HV.y === S0.y && PLANS[HV.plan] ? HV : null;
    if (hv) { fold(hv); resume(S0); hv = HV; }
    return { S: S0, hv: hv };
  }
  function monthsStr(ms) { return ms.map(function (m) { return MN[m]; }).join(H(" و", " & ")); }

  /* مقاطع الخطة: كل مقطع = ختمة واحدة تمتد على شهر أو أكثر، وتبدأ من اليوم الذي اختيرت فيه الخطة */
  function segsOf(S0, pk, ci, cu) {
    var out = [];
    if (pk === "cu") {   /* خطة خاصة: cu.k ختمات موزعة على cu.len يومًا */
      var L = Math.max(0, Math.min(cu.len, S0.days.length - ci)), i, j, es, last, sg, cnt, cum, prev, q;
      for (i = 0; i < cu.k; i++) {
        es = ci + Math.floor(i * L / cu.k); last = ci + Math.floor((i + 1) * L / cu.k) - 1;
        sg = { k: i, ms: [], first: es, last: last, es: es, skip: last < es, days: Math.max(0, last - es + 1), months: [] }; cnt = {};
        for (j = es; j <= last; j++) { var m = S0.days[j].m; if (!cnt[m]) { cnt[m] = 0; sg.ms.push(m); } cnt[m]++; }
        cum = 0; prev = 0;
        sg.ms.forEach(function (mm) { cum += cnt[mm]; q = Math.round(PAGES * cum / sg.days); sg.months.push({ m: mm, need: q - prev, days: cnt[mm] }); prev = q; });
        out.push(sg);
      }
      return out;
    }
    PLANS[pk].forEach(function (ms, k) {
      var first = S0.mo[ms[0]][0].i, lastM = S0.mo[ms[ms.length - 1]], last = lastM[lastM.length - 1].i,
        es = Math.max(first, ci), sk = es > last, sg = { k: k, ms: ms, first: first, last: last, es: es, skip: sk, days: sk ? 0 : last - es + 1, months: [] }, cum = 0, prev = 0;
      ms.forEach(function (m) {
        var dm = sk ? 0 : S0.mo[m].filter(function (x) { return x.i >= es; }).length, q;
        cum += dm; q = sk ? 0 : Math.round(PAGES * cum / sg.days);
        sg.months.push({ m: m, need: q - prev, days: dm }); prev = q;
      });
      out.push(sg);
    });
    return out;
  }
  function chosenIdx(c) {
    var i = 0; c.S.days.forEach(function (x) { if (c.hv && x.k === c.hv.cd) i = x.i; });
    return i;
  }
  function segsNow(c) { return segsOf(c.S, c.hv.plan, chosenIdx(c), c.hv.cu); }

  /* ورد اليوم: ما بقي من الختمة موزَّعًا على ما بقي من أيامها (فيزيد تلقائيًا إن فاتك يوم) */
  function todayWird(c) {
    if (!c || !c.hv) return null;
    var sgs = segsNow(c), ti = c.S.ti, sg = null, rec = c.hv.done[dk(c.S.now)], prog, dl, n;
    sgs.forEach(function (x) { if (!x.skip && ti >= x.es && ti <= x.last) sg = x; });
    var mo = c.hv.more, extra = !!(rec && rec.e === c.hv.e && mo && mo.d === dk(c.S.now) && sg && rec.k === sg.k && (c.hv.prog[sg.k] || 0) < PAGES);
    if (rec && rec.e === c.hv.e && !extra) return { done: true, lo: rec.a, hi: rec.b, n: rec.n, k: rec.k, seg: sg };
    if (!sg) return null;
    prog = c.hv.prog[sg.k] || 0;
    if (prog >= PAGES) return { fin: true, k: sg.k, seg: sg };
    dl = freeDays(c, sg, ti); n = Math.min(PAGES - prog, extra ? (rec.base || rec.n) * mo.c : Math.ceil((PAGES - prog) / dl));
    var tp = c.hv.tp, part = tp && tp.d === dk(c.S.now) && tp.e === c.hv.e ? clamp(tp.p, 0, n - 1) : 0;
    return { done: false, lo: prog + 1, hi: prog + n, n: n, k: sg.k, dl: dl, seg: sg, prog: prog, part: part, extra: extra, more: extra ? mo : null, base: extra ? rec.base || rec.n : n, rlo: prog + 1 + part };
  }
  /* الأيام الماضية التي يستطيع تسجيلها: من بداية مقطع الختمة حتى أمس */
  function pastDays(c) {
    var out = {};
    if (!c || !c.hv) return out;
    segsNow(c).forEach(function (sg) { if (sg.skip) return; for (var i = sg.es; i <= Math.min(sg.last, c.S.ti - 1); i++) out[c.S.days[i].k] = sg; });
    return out;
  }
  function pastOpen(c) {
    var p = pastDays(c), n = 0;
    Object.keys(p).forEach(function (k) { var r = c.hv.done[k]; if (!(r && r.e === c.hv.e)) n++; });
    return n;
  }
  function pastCur(c, pk) {   /* مقطع اليوم في خطة ما، وعدد أيامه الماضية */
    var sg = null; segsOf(c.S, pk, 0).forEach(function (x) { if (!x.skip && c.S.ti >= x.first && c.S.ti <= x.last) sg = x; });
    return { sg: sg, n: sg ? c.S.ti - sg.first : 0 };
  }
  /* أيام فاتته منذ بدء الخطة ولم يسجّلها ولم يوافق بعد على اعتبارها فائتة */
  function missedOpen(c) {
    var p = pastDays(c), out = [], ack = (c.hv && c.hv.ack) || {};
    Object.keys(p).forEach(function (k) { var r = c.hv.done[k]; if (!(r && r.e === c.hv.e) && !ack[k]) out.push(k); });
    return out;
  }
  function agreeMissed() {
    var c2 = cur0(); if (!c2 || !c2.hv) return;
    c2.hv.ack = c2.hv.ack || {}; missedOpen(c2).forEach(function (k) { c2.hv.ack[k] = 1; }); saveHV();
    closeMiss(); refresh(); toast(H("تم تعليم الأيام الفائتة ✓ وزاد ورد الأيام القادمة. اللهم أعنّا ولا تُعن علينا.", "Missed days marked ✓ and the coming portions adjusted. Keep going, you can do it!"));
  }
  /* بطاقة المرشد (معين للذكر، بيان للأنثى) في خريطة الحصاد */
  function guideNote(c) {
    var g = girl(), who = g ? "bayan" : "moeen", nm = g ? H("بيان", "Bayan") : H("معين", "Mu'een"), miss = c.hv ? missedOpen(c) : [], w = c.hv ? todayWird(c) : null, t, btn = "";
    if (!c.hv) t = g ? H("اختاري خطتك، وإن اخترتِ «وزّع الختمة على الأيام المتبقية» علّمتُ لكِ الأيام الفائتة بعلامة ✓ ووزّعتُ القراءة على ما بقي من الأيام.", "Pick your plan. If you choose “Spread over the remaining days”, I mark the past days ✓ and spread the reading over the days left.")
      : H("اختر خطتك، وإن اخترتَ «وزّع الختمة على الأيام المتبقية» علّمتُ لك الأيام الفائتة بعلامة ✓ ووزّعتُ القراءة على ما بقي من الأيام.", "Pick your plan. If you choose “Spread over the remaining days”, I mark the past days ✓ and spread the reading over the days left.");
    else if (miss.length && !g) {
      t = H("فاتك " + num(miss.length) + " من الأيام، " + (w && !w.done && !w.fin ? "فزاد وردك اليوم إلى " + AP(w.n) + ". " : "") + "هل توافق أن أعلّمها بعلامة ✓ وأوزّع ما فاتك على الأيام المتبقية؟", num(miss.length) + " day(s) missed" + (w && !w.done && !w.fin ? ", so today's portion is now " + AP(w.n) : "") + ". Shall I mark them ✓ and spread what you missed over the remaining days?");
      btn = '<div class="row"><button class="p" data-hvqa="1">' + H("موافق", "Agree") + '</button><button data-hvqm="1">' + H("بل قرأتها، سأسجّلها", "I read them, I'll mark them") + "</button></div>";
    } else t = g ? H("إن فاتكِ يوم علّمتُه بعلامة ✓ ووزّعتُ ما فاتكِ على الأيام المتبقية، فيزيد وردك قليلًا. اقرئي ما تيسّر ولا تتركيه.", "If you miss a day I mark it ✓ and spread what you missed over the remaining days. Keep reading what you can.")
      : H("إن فاتك يوم سألتُك: هل أعلّمه بعلامة ✓ وأوزّع ما فاتك على الأيام المتبقية؟ فيزيد وردك قليلًا. اقرأ ما تيسّر ولا تتركه.", "If you miss a day I'll ask whether to mark it ✓ and spread what you missed over the remaining days. Keep reading what you can.");
    return '<div class="card hv-gn"><img src="img/guide/' + who + '.webp" alt="" width="64" height="64"><div><b>' + nm + "</b><p>" + t + "</p>" + btn + "</div></div>";
  }
  function closeMiss() { var m = $("hvQ"); if (m) { m.remove(); D.body.style.overflow = ""; } }
  function askMissed(c) {
    if (!c || !c.hv || $("hvQ") || $("hvP") || ($("hvM") && !$("hvM").classList.contains("hide"))) return;
    var miss = missedOpen(c), td = dk(c.S.now), w, m, body;
    if (!miss.length) return;
    if (girl()) {   /* للبنات: يُعلَّم ما فات بصح ويُوزَّع الورد بلا رسالة */
      c.hv.ack = c.hv.ack || {}; miss.forEach(function (k) { c.hv.ack[k] = 1; }); saveHV(); refresh(); return;
    }
    if (c.hv.askd === td) return;
    c.hv.askd = td; saveHV();
    w = todayWird(c);
    css();
    m = D.createElement("div"); m.id = "hvQ"; m.className = "hv-m nt"; m.style.zIndex = "130"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    body = '<div class="hv-mb" role="document"><h2>⏰ ' + H("فاتك ورد بعض الأيام", "You missed some days") + "</h2>" +
      '<p class="sub">' + H("لم تسجّل " + num(miss.length) + " من الأيام الماضية في خطتك.", num(miss.length) + " past day(s) of your plan are not marked.") + "</p>" +
      (w && !w.done && !w.fin ? '<p style="margin:8px 0"><b>' + H("زاد وردك اليوم ليصير ", "Your portion today grew to ") + AP(w.n) + "</b> (" + pgTxt(w.lo, w.hi) + ")<br><small class=\"sub\">" + H("فما فاتك يُوزَّع على الأيام المتبقية حتى تُتمّ ختمتك في موعدها.", "What you missed is spread over the remaining days so you still finish on time.") + "</small></p>" : "") +
      '<p class="sub">' + H("هل توافق على اعتبار هذه الأيام فائتة وتعليمها بعلامة ✓ مع زيادة ورد الأيام القادمة؟", "Do you agree to count these days as missed, mark them ✓, and raise the coming days' portion?") + "</p>" +
      '<button type="button" class="p" style="width:100%;margin-bottom:8px" data-hvqa="1">' + H("موافق", "Agree") + '</button>' +
      '<button type="button" style="width:100%;margin-bottom:8px" data-hvqm="1">' + H("بل قرأتها، سأسجّلها", "I did read them, I'll mark them") + '</button>' +
      '<button type="button" style="width:100%" data-hvqx="1">' + H("لاحقًا", "Later") + "</button></div>";
    m.innerHTML = body; D.body.appendChild(m); D.body.style.overflow = "hidden";
    m.addEventListener("click", function (e) {
      var t = e.target, bt = t.closest && t.closest("button"), c2;
      if (t === m) { closeMiss(); return; }
      if (!bt) return;
      if (bt.dataset.hvqa) { agreeMissed();
      } else if (bt.dataset.hvqm) { closeMiss(); showMap(); }
      else if (bt.dataset.hvqx) closeMiss();
    });
  }
  /* بعد حذف صفحات من وسط الختمة تُزاح الأيام التالية لها، فلا تبقى فجوة ولا تتكرر صفحة */
  function dropRecs(hv, keys) {
    var list = keys.map(function (q) { var r = hv.done[q]; delete hv.done[q]; return r; }).sort(function (x, y) { return y.a - x.a; });
    list.forEach(function (r) {
      Object.keys(hv.done).forEach(function (q) { var y = hv.done[q]; if (y.e === r.e && y.k === r.k && y.a > r.a) { y.a -= r.n; y.b -= r.n; } });
      hv.prog[r.k] = Math.max(0, (hv.prog[r.k] || 0) - r.n);
    });
  }
  /* نصيب اليوم الماضي: ما بقي ÷ كل الأيام غير المسجّلة في المرحلة، فلا يتأثر بترتيب التسجيل */
  function openDays(c, sg, key) {
    var i, d, n = 0, ack = c.hv.ack || {};
    for (i = sg.es; i <= sg.last; i++) { d = c.S.days[i]; if (!isFilled(c, i) && (i >= c.S.ti || !ack[d.k] || d.k === key)) n++; }
    return Math.max(1, n);
  }
  function markDay(key) {
    var c = cur0(), pd = pastDays(c), sg = pd[key], day = null, r, prog, dl, n, msg;
    if (!c || !c.hv || !sg) return;
    c.S.days.forEach(function (x) { if (x.k === key) day = x; });
    r = c.hv.done[key];
    if (r && r.e === c.hv.e) {
      dropRecs(c.hv, [key]); delete c.hv.tp; delete c.hv.more; saveHV();
      msg = H("أُلغي تسجيل يوم ", "Un-marked day ") + num(day.dm) + " " + MN[day.m];
    } else {
      prog = c.hv.prog[sg.k] || 0;
      if (prog >= PAGES) { toast(H("ختمتك لهذه المرحلة مكتملة بالفعل 🎉", "Your khatma for this stage is already complete 🎉")); return; }
      dl = openDays(c, sg, key); n = Math.min(PAGES - prog, Math.ceil((PAGES - prog) / dl));
      c.hv.done[key] = { a: prog + 1, b: prog + n, n: n, k: sg.k, m: day.m, e: c.hv.e }; c.hv.prog[sg.k] = prog + n; saveHV();
      msg = H("ما شاء الله! سُجّل يوم ", "MashaAllah! Day ") + num(day.dm) + " " + MN[day.m] + H(" — ", " — ") + AP(n);
    }
    refresh(); toast(msg + H(" ✓", " ✓"));
  }
  function monthStats(c) {
    var out = [0, 1, 2].map(function (m) { return { m: m, need: 0, got: 0, f: 0, seg: null, skip: true, st: "" }; });
    if (c.hv) {
      segsNow(c).forEach(function (sg) { sg.months.forEach(function (mm) { var o = out[mm.m]; if (!(mm.need > 0)) return; o.seg = sg; o.need += mm.need; o.skip = false; }); });
      /* ما قرأه كل شهر = موضعه في الختمة نفسها، فيطابق شريط الشهر عدد صفحات الختمة دائمًا */
      var tq = c.hv.tp, today = dk(c.S.now), dn = c.hv.done[today];
      segsNow(c).forEach(function (sg) {
        var p = c.hv.prog[sg.k] || 0, off = 0;
        if (tq && tq.d === today && tq.e === c.hv.e && tq.k === sg.k && !(dn && dn.e === c.hv.e)) p += tq.p;
        sg.months.forEach(function (mm) { if (!(mm.need > 0)) return; out[mm.m].got += clamp(p - off, 0, mm.need); off += mm.need; });
      });
      out.forEach(function (o) { if (!o.skip) o.f = clamp(o.got / o.need, 0, 1); });
    }
    out.forEach(function (o) { o.st = o.m < c.S.m ? "past" : o.m === c.S.m ? "now" : "future"; });
    return out;
  }
  function khatmat(c) { var n = (c.hv && c.hv.kh) || 0; if (c.hv) Object.keys(c.hv.prog).forEach(function (k) { if (c.hv.prog[k] >= PAGES) n++; }); return n; }

  /* ===== نصوص مساعدة ===== */
  function AP(n) {   /* عدد الصفحات بصيغته الصحيحة */
    if (EN) return n + (n === 1 ? " page" : " pages");
    if (n === 1) return "صفحة واحدة"; if (n === 2) return "صفحتان";
    return num(n) + (n >= 3 && n <= 10 ? " صفحات" : " صفحة");
  }
  function DT(n) {   /* عدد الأيام بصيغته الصحيحة */
    if (EN) return n + (n === 1 ? " day" : " days");
    if (n === 1) return "يوم واحد"; if (n === 2) return "يومان";
    return num(n) + (n >= 3 && n <= 10 ? " أيام" : " يومًا");
  }
  function juzTxt(n) { var x = Math.round(n / 20 * 10) / 10; return H("نحو " + num(x) + " جزء", "about " + x + " juz"); }
  function pgTxt(lo, hi) { return H("ص ", "p. ") + num(lo) + (hi > lo ? "–" + num(hi) : ""); }
  function surahAt(p) { try { return G.SN[G.surahOf(p)] || ""; } catch (e) { return ""; } }
  function dateTxt(S0) { return num(S0.dm) + " " + MN[S0.m] + " " + num(S0.y) + H(" هـ", " AH"); }
  function daysLeft(S0) { return S0.days.length - S0.ti; }

  /* ===== الأنماط ===== */
  var CSS = [
    ".hv-entry{border-color:var(--acc);background:linear-gradient(180deg,color-mix(in srgb,var(--acc2) 55%,var(--card)),var(--card))}",
    ".hv-hd{display:flex;gap:10px;align-items:center;margin-bottom:8px}.hv-ic{font-size:30px;line-height:1}.hv-hd b{display:block;font-family:Amiri,'Noto Naskh Arabic',serif;font-size:21px;line-height:1.5}.hv-hd small{display:block;color:var(--mut);font-size:13px;line-height:1.7}",
    ".hv-w{background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:12px;margin:10px 0}.hv-wl{display:flex;justify-content:space-between;gap:8px;align-items:baseline;flex-wrap:wrap}.hv-wl b{font-size:16px}.hv-wl span{font-weight:700;color:var(--acc)}",
    ".hv-w .row,.hv-entry .row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 0}.hv-w .row button,.hv-entry .row button{flex:1;min-width:120px}.hv-ok{color:var(--ok);font-weight:700}",
    ".hv-m{position:fixed;inset:0;z-index:95;background:rgba(3,10,26,.62);display:flex;align-items:flex-end;justify-content:center;padding:0}.hv-m.hide{display:none}",
    ".hv-mb{background:var(--card);color:var(--ink);width:100%;max-width:560px;max-height:92vh;overflow:auto;border-radius:22px 22px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 40px rgba(0,0,0,.35);position:relative;-webkit-overflow-scrolling:touch}",
    "@media(min-width:620px){.hv-m{align-items:center}.hv-mb{border-radius:22px}}",
    ".hv-x{position:absolute;top:10px;inset-inline-start:10px;width:38px;height:38px;border-radius:50%;padding:0;font-size:20px;line-height:1}",
    ".hv-mb h2{margin:0 0 6px;padding-inline-start:44px;font-size:23px}",
    ".hv-q{border-inline-start:4px solid var(--acc);background:var(--acc2);border-radius:12px;padding:10px 12px;margin:8px 0 12px;font-family:Amiri,'Noto Naskh Arabic',serif;font-size:19px;line-height:1.9}.hv-q small{display:block;font-family:Cairo,Tahoma,sans-serif;font-size:12.5px;color:var(--mut);line-height:1.7;margin-top:2px}",
    ".hv-dots i.x{box-shadow:0 0 0 2px #e0a526}.hv-pl{display:block;width:100%;text-align:start;padding:12px;margin:0 0 10px;border-radius:16px;border:2px solid var(--line);background:var(--bg)}.hv-pl[aria-pressed=true]{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 10%,var(--bg))}",
    ".hv-pl .t{display:flex;gap:10px;align-items:center}.hv-pl .t>span:first-child{font-size:26px}.hv-pl .t b{flex:1;font-size:16px;line-height:1.5}.hv-pl .n{text-align:center;min-width:64px;line-height:1.2}.hv-pl .n b{display:block;font-size:26px;color:var(--acc)}.hv-pl .n small{font-size:11.5px;color:var(--mut)}",
    ".hv-pl ul{margin:8px 0 0;padding:0 18px 0 0;font-size:13.5px;color:var(--mut);line-height:1.8}html[dir=ltr] .hv-pl ul{padding:0 0 0 18px}.hv-pl .go{display:block;margin-top:8px;text-align:center;font-weight:700;color:var(--acc)}",
    ".hv-cf{background:var(--acc2);border:1px solid var(--acc);border-radius:14px;padding:10px 12px;margin:0 0 10px;font-size:14px}.hv-cf .row{display:flex;gap:8px;margin-top:8px}.hv-cf .row button{flex:1}",
    ".hv-adj{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:13px;color:var(--mut);margin:6px 0 12px}.hv-adj button{padding:4px 10px}",
    ".hv-pv{text-align:center;margin:6px 0}.hv-pv b{font-size:44px;color:var(--acc);line-height:1.1;margin-inline-end:8px}.hv-pv span{font-size:16px;font-weight:700}.hv-ps{display:flex;align-items:center;gap:10px;margin:6px 0}.hv-ps input{flex:1;height:34px}.hv-ps button{width:44px;height:44px;border-radius:50%;padding:0;font-size:24px;line-height:1;flex:none}.hv-test{display:inline-block;background:#f59e0b;color:#1f2937;border-radius:8px;padding:0 8px;font-size:12px;font-weight:700;margin-inline-start:6px}",
    ".hv-seg{margin:0 0 12px}.hv-seg button{font-weight:700}",
    ".hv-st{padding:12px}.hv-sh{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}.hv-sh b{font-family:Amiri,'Noto Naskh Arabic',serif;font-size:20px}",
    ".hv-bd{font-size:12.5px;font-weight:700;border-radius:999px;padding:1px 10px;background:var(--acc2);border:1px solid var(--line);white-space:nowrap}.hv-st.now .hv-bd{background:var(--acc);border-color:var(--acc);color:#fff}.hv-st.done .hv-bd{background:var(--ok);border-color:var(--ok);color:#fff}",
    ".hv-st.done{border-color:var(--ok);box-shadow:0 0 0 2px color-mix(in srgb,var(--ok) 30%,transparent)}.hv-st.now{border-color:var(--acc)}",
    ".hv-sc{display:block;width:100%;max-width:440px;margin:0 auto;border-radius:14px;overflow:hidden}.hv-sky{fill:var(--acc2)}.hv-skyc{fill:var(--acc2)}",
    ".hv-pth{height:26px;margin:-6px 0 8px;display:flex;justify-content:center}.hv-pth i{width:0;border-inline-start:5px dotted var(--line)}",
    ".hv-dots{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:8px 0 2px;direction:rtl}.hv-dots i{width:24px;height:24px;border-radius:50%;font-style:normal;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px dashed var(--line);color:var(--mut)}",
    ".hv-dots i.d{background:var(--ok);border:2px solid var(--ok);color:#fff}.hv-dots i.t{border:2px solid var(--acc);color:var(--acc)}.hv-dots i.m{background:var(--line);border:2px solid var(--line)}.hv-dots i.h{background:color-mix(in srgb,var(--ok) 45%,var(--bg));border-color:var(--ok);color:var(--ink)}.hv-dots i.s{opacity:.35}.hv-dots i.pre{opacity:.7}.hv-gn{display:flex;gap:12px;align-items:flex-start}.hv-gn img{width:64px;height:64px;border-radius:50%;object-fit:cover;object-position:top;flex:none;border:2px solid var(--ok)}.hv-gn p{margin:4px 0 6px;line-height:1.9}.hv-dots i.tap{cursor:pointer;box-shadow:0 0 0 2px var(--acc);border-style:solid}.hv-dots i.tap.m{background:var(--bg)}",
    ".hv-msg{margin-top:6px;text-align:center}",
    "@keyframes hvdr{0%{transform:translateY(-6px);opacity:0}30%{opacity:1}100%{transform:translateY(22px);opacity:0}}.hvdrop{animation:hvdr 1.1s ease-in infinite}.hvdrop:nth-child(2){animation-delay:.3s}.hvdrop:nth-child(3){animation-delay:.6s}",
    "@keyframes hvsw{50%{transform:rotate(3deg)}}.hvsw{transform-box:fill-box;transform-origin:50% 100%;animation:hvsw 2.4s ease-in-out infinite}",
    "@media(prefers-reduced-motion:reduce){.hvdrop,.hvsw{animation:none}}",
    ".hv-toast{position:fixed;left:10px;right:10px;margin:0 auto;max-width:420px;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);z-index:96;background:var(--card);color:var(--ink);border:2px solid var(--ok);border-radius:18px;padding:10px 14px;display:flex;gap:10px;align-items:center;box-shadow:0 10px 30px rgba(0,0,0,.3);font-weight:700;line-height:1.7}.hv-toast svg{flex:none}",
    ".hv-top .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.hv-top .row button{flex:1;min-width:130px}"
  ].join("\n");
  function css() { if ($("hvCss")) return; var s = D.createElement("style"); s.id = "hvCss"; s.textContent = CSS; D.head.appendChild(s); }

  /* ===== مشهد كل شهر (زرع / سقي / حصاد) ===== */
  var RM = false;
  try { RM = !!(G.MLite && G.MLite()) || !!(G.matchMedia && G.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {}
  function anT(type, vals, dur) { return RM ? "" : '<animateTransform attributeName="transform" type="' + type + '" values="' + vals + '" dur="' + dur + 's" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".4 0 .6 1;.4 0 .6 1"/>'; }
  function arm(d0, d1, dur, col) {
    return '<path d="' + d0 + '" stroke="' + col + '" stroke-width="10" stroke-linecap="round" fill="none">' + (RM ? "" : '<animate attributeName="d" values="' + d0 + ";" + d1 + ";" + d0 + '" dur="' + dur + 's" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".4 0 .6 1;.4 0 .6 1"/>') + "</path>";
  }
  /* شخصية تتحرك: تزرع (تحفر وتنثر البذور) أو تسقي (تميل الإبريق) أو تحصد (تُلوّح بالمنجل) أو تفرح (تقفز وتلوّح) */
  function kid(k, act) {
    var g = k === "girl", col = g ? "#c4b5fd" : "#f2c9a0", happy = act === "happy",
      base = G.chr(k, happy ? "cheer" : "idle").replace(/<path d="M38 78L(?:28 108|22 48)"[^>]*\/>/, "").replace(/<path d="M82 78L(?:92 108|98 48)"[^>]*\/>/, ""), s, d;
    if (act === "plant") {
      /* زرع واقعي: كيس بذور على الخصر، واليد اليمنى تغرف منه ثم تنثر البذور على الأرض فتتساقط في قوس وتستقر في التراب */
      d = 2.2;
      var SK = "#f2c9a0", SKS = "#d9a877", i, sx, sy, st, en, seeds = "", kfT = "0;.36;.5;1",
        R = ["M82 78L66 106", "M82 78L102 98", "M82 78L113 110", "M82 78L66 106"],
        HX = "66;103;114;66", HY = "106;99;111;106",
        kf = function (vals) { return 'calcMode="spline" keyTimes="' + kfT + '" keySplines=".4 0 .6 1;.4 0 .6 1;.4 0 .6 1" values="' + vals + '"'; };
      s = '<path d="M38 78L47 105" stroke="' + col + '" stroke-width="10" stroke-linecap="round" fill="none"/>' +
        /* كيس البذور مع حبّات ظاهرة وحبل */
        '<path d="M44 107Q41 127 51 133H73Q83 127 80 107Z" fill="#b8895a" stroke="#7a5230" stroke-width="2"/><path d="M42 107Q62 100 82 107Q62 114 42 107Z" fill="#8a5a2b" stroke="#7a5230" stroke-width="1.5"/>' +
        '<g fill="#fbbf24" stroke="#b45309" stroke-width=".6"><ellipse cx="52" cy="106" rx="2.4" ry="1.6"/><ellipse cx="58" cy="104.5" rx="2.4" ry="1.6"/><ellipse cx="64" cy="105.5" rx="2.4" ry="1.6"/><ellipse cx="70" cy="104.5" rx="2.4" ry="1.6"/><ellipse cx="75" cy="106.5" rx="2.4" ry="1.6"/><ellipse cx="61" cy="107.5" rx="2.4" ry="1.6"/></g>' +
        '<path d="M44 112Q62 118 80 112" stroke="#5b3a1a" stroke-width="1.8" fill="none"/><path d="M62 116l-3 9M62 116l3 9" stroke="#5b3a1a" stroke-width="1.6" stroke-linecap="round"/>' +
        '<circle cx="48" cy="106" r="5.2" fill="' + SK + '" stroke="' + SKS + '" stroke-width="1"/>' +
        /* التراب المحفور الذي تسقط عليه البذور */
        '<ellipse cx="152" cy="140" rx="22" ry="3.6" fill="#5b3a1a" opacity=".55"/>';
      if (RM) {
        s += '<path d="M82 78L113 110" stroke="' + col + '" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="114" cy="111" r="5.2" fill="' + SK + '" stroke="' + SKS + '" stroke-width="1"/>';
        for (i = 0; i < 5; i++) s += '<ellipse cx="' + (132 + i * 7) + '" cy="' + (124 + i * 3) + '" rx="2.3" ry="1.6" fill="#fbbf24" stroke="#b45309" stroke-width=".6"/>';
      } else {
        s += '<path d="' + R[0] + '" stroke="' + col + '" stroke-width="10" stroke-linecap="round" fill="none"><animate attributeName="d" dur="' + d + 's" repeatCount="indefinite" ' + kf(R.join(";")) + '/></path>' +
          '<circle r="5.2" fill="' + SK + '" stroke="' + SKS + '" stroke-width="1" cx="66" cy="106"><animate attributeName="cx" dur="' + d + 's" repeatCount="indefinite" ' + kf(HX) + '/><animate attributeName="cy" dur="' + d + 's" repeatCount="indefinite" ' + kf(HY) + '/></circle>';
        for (i = 0; i < 5; i++) {
          st = (0.5 + i * 0.022).toFixed(3); en = (0.9 + i * 0.012).toFixed(3);
          sx = 138 + i * 6.5; sy = 136 + (i % 3) * 2.2;
          seeds += '<ellipse rx="2.3" ry="1.6" fill="#fbbf24" stroke="#b45309" stroke-width=".6" opacity="0">' +
            '<animateMotion dur="' + d + 's" repeatCount="indefinite" path="M114 112Q' + (124 + i * 4) + " " + (88 - i * 2) + " " + sx + " " + sy + '" keyTimes="0;' + st + ";" + en + ';1" keyPoints="0;0;1;1" calcMode="linear"/>' +
            '<animate attributeName="opacity" dur="' + d + 's" repeatCount="indefinite" values="0;0;1;1;0" keyTimes="0;' + st + ";" + (+st + 0.01).toFixed(3) + ";" + en + ';1"/></ellipse>';
        }
        s += seeds;
      }
    } else if (act === "water") {
      d = 2;
      s = arm("M38 78L28 108", "M38 78L30 102", d, col) + arm("M82 78L94 106", "M82 78L98 98", d, col) + "<g>" + anT("translate", "0 0;4 -8;0 0", d) + "<g>" + anT("rotate", "0 100 116;20 100 116;0 100 116", d) + PRP.water + "</g></g>";
    } else if (act === "harvest") {
      d = 1.1;
      s = arm("M38 78L50 104", "M38 78L46 98", d, col) + '<g><path d="M44 104l-6 -26M50 104l0 -28M56 104l6 -26" stroke="#ca8a04" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="38" cy="76" rx="2.6" ry="5" fill="#fbbf24"/><ellipse cx="50" cy="74" rx="2.6" ry="5" fill="#fbbf24"/><ellipse cx="62" cy="76" rx="2.6" ry="5" fill="#fbbf24"/></g>' +
        "<g>" + anT("rotate", "8 82 78;-42 82 78;8 82 78", d) + '<path d="M82 78L96 106" stroke="' + col + '" stroke-width="10" stroke-linecap="round" fill="none"/>' + PRP.harvest + "</g>";
    } else if (happy) {
      d = .8;
      s = arm("M38 78L22 48", "M38 78L28 40", d, col) + arm("M82 78L98 48", "M82 78L92 40", d, col);
    } else s = '<path d="M38 78L28 108" stroke="' + col + '" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M82 78L92 108" stroke="' + col + '" stroke-width="10" stroke-linecap="round" fill="none"/>';
    return "<g>" + (act ? anT("translate", happy ? "0 0;0 -9;0 0" : "0 0;0 -2;0 0", happy ? .8 : 1.4) : "") + (act === "plant" ? "<g>" + anT("rotate", "0 60 150;4 60 150;0 60 150", 2.2) + base + s + "</g>" : base + s) + "</g>";
  }
  var XS = [178, 208, 238, 268, 298], PY = 156;
  function plant0(x, gp) {   /* رجب: بذور تنبت */
    if (gp <= 0) return '<ellipse cx="' + x + '" cy="' + PY + '" rx="10" ry="3.2" fill="#5b3a1a"/><circle cx="' + (x - 3) + '" cy="' + (PY - 1) + '" r="2.2" fill="#3b2410"/><circle cx="' + (x + 3) + '" cy="' + PY + '" r="2.2" fill="#3b2410"/>';
    var h = 8 + gp * 24, ly = PY - h + 2, rx = 4 + gp * 4, ry = 2.4 + gp * 2.2;
    return '<g class="hvsw"><path d="M' + x + " " + PY + "V" + (PY - h) + '" stroke="#16a34a" stroke-width="3" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="' + (x - 6) + '" cy="' + ly + '" rx="' + rx + '" ry="' + ry + '" fill="#22c55e" transform="rotate(-28 ' + (x - 6) + " " + ly + ')"/>' +
      '<ellipse cx="' + (x + 6) + '" cy="' + ly + '" rx="' + rx + '" ry="' + ry + '" fill="#22c55e" transform="rotate(28 ' + (x + 6) + " " + ly + ')"/></g>';
  }
  function plant1(x, gp) {   /* شعبان: نبتة تكبر بالسقي */
    var h = 26 + gp * 26, s = '<g class="hvsw"><path d="M' + x + " " + PY + "V" + (PY - h) + '" stroke="#15803d" stroke-width="3.4" stroke-linecap="round" fill="none"/>', j, ly, rx = 6 + gp * 3;
    for (j = 0; j < 3; j++) {
      ly = PY - 10 - j * (h - 12) / 3;
      s += '<ellipse cx="' + (x - 7) + '" cy="' + ly + '" rx="' + rx + '" ry="3.4" fill="#22c55e" transform="rotate(-24 ' + (x - 7) + " " + ly + ')"/><ellipse cx="' + (x + 7) + '" cy="' + (ly - 3) + '" rx="' + rx + '" ry="3.4" fill="#4ade80" transform="rotate(24 ' + (x + 7) + " " + (ly - 3) + ')"/>';
    }
    if (gp > .95) s += '<circle cx="' + x + '" cy="' + (PY - h - 4) + '" r="4.5" fill="#fde047" stroke="#ca8a04" stroke-width="1"/>';
    return s + "</g>";
  }
  function plant2(x, gp) {   /* رمضان: سنابل تُحصد */
    if (gp >= 1) return '<path d="M' + x + " " + PY + 'v-7" stroke="#ca8a04" stroke-width="3.4" stroke-linecap="round"/>';
    var s = '<g class="hvsw"><path d="M' + x + " " + PY + 'V' + (PY - 46) + '" stroke="#ca8a04" stroke-width="2.6" stroke-linecap="round"/>', j;
    for (j = 0; j < 4; j++) s += '<ellipse cx="' + (x - 4) + '" cy="' + (PY - 44 + j * 5) + '" rx="2.8" ry="4.6" fill="#fbbf24" stroke="#d97706" stroke-width=".8" transform="rotate(-24 ' + (x - 4) + " " + (PY - 44 + j * 5) + ')"/><ellipse cx="' + (x + 4) + '" cy="' + (PY - 44 + j * 5) + '" rx="2.8" ry="4.6" fill="#fbbf24" stroke="#d97706" stroke-width=".8" transform="rotate(24 ' + (x + 4) + " " + (PY - 44 + j * 5) + ')"/>';
    return s + '<ellipse cx="' + x + '" cy="' + (PY - 52) + '" rx="3" ry="5.4" fill="#fbbf24" stroke="#d97706" stroke-width=".8"/></g>';
  }
  var PRP = {
    plant: '<path d="M98 100L110 148" stroke="#92400e" stroke-width="5" stroke-linecap="round"/><path d="M105 144Q115 138 123 148L116 161Q105 159 105 144Z" fill="#94a3b8" stroke="#64748b" stroke-width="1.5"/>',
    water: '<rect x="82" y="106" width="30" height="24" rx="6" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/><path d="M88 106Q97 88 106 106" fill="none" stroke="#0284c7" stroke-width="3"/><path d="M112 114L136 100" stroke="#0ea5e9" stroke-width="6" stroke-linecap="round"/>',
    harvest: '<path d="M96 104Q124 96 120 62" fill="none" stroke="#9ca3af" stroke-width="5" stroke-linecap="round"/><path d="M94 106l-3 8" stroke="#92400e" stroke-width="7" stroke-linecap="round"/>'
  };
  function basket(f) {
    var s = '<g transform="translate(6,0)">', n = Math.round(f * 5), j;
    for (j = 0; j < n; j++) s += '<path d="M' + (16 + j * 7) + ' 148l' + (j - 2) * 1.5 + ' -22" stroke="#ca8a04" stroke-width="2" stroke-linecap="round"/><ellipse cx="' + (16 + j * 7 + (j - 2) * 1.5) + '" cy="124" rx="2.6" ry="5" fill="#fbbf24" stroke="#d97706" stroke-width=".7"/>';
    return s + '<path d="M8 146h44l-6 20H14z" fill="#b45309" stroke="#78350f" stroke-width="2"/><path d="M12 152h36M13 158h34" stroke="#78350f" stroke-width="1.2" opacity=".7"/></g>';
  }
  function canGround() { return '<g transform="translate(10,140)"><rect x="0" y="6" width="28" height="22" rx="6" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/><path d="M6 6Q14 -10 22 6" fill="none" stroke="#0284c7" stroke-width="3"/><path d="M28 14L44 6" stroke="#0ea5e9" stroke-width="6" stroke-linecap="round"/></g>'; }
  function scene(m, f, st, k) {
    var done = f >= 1, fut = st === "future", s = '<svg class="hv-sc" viewBox="0 0 320 190" role="img" aria-label="' + ICO[m] + " " + MN[m] + " — " + ROLE[m] + '"><rect class="hv-sky" width="320" height="190"/>', i, gp, pl = [plant0, plant1, plant2][m], pose, props = "";
    if (m === 0) s += '<circle cx="278" cy="36" r="15" fill="#fbbf24"/><path d="M278 11v7M278 54v7M253 36h7M296 36h7M261 19l5 5M290 48l5 5M295 19l-5 5M266 48l-5 5" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>';
    else if (m === 1) s += '<g fill="#fff" opacity=".95"><ellipse cx="258" cy="36" rx="28" ry="12"/><ellipse cx="274" cy="28" rx="16" ry="11"/><ellipse cx="243" cy="30" rx="13" ry="9"/></g><g stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round" fill="none"><path class="hvdrop" d="M246 54v6"/><path class="hvdrop" d="M260 56v6"/><path class="hvdrop" d="M274 54v6"/></g>';
    else s += '<circle cx="272" cy="38" r="16" fill="#fde68a"/><circle cx="280" cy="33" r="14" class="hv-skyc"/><text class="spk" x="232" y="34" font-size="14" fill="#fde68a">✦</text><text class="spk" x="300" y="70" font-size="11" fill="#fde68a">✦</text>';
    s += '<path d="M0 138Q90 128 170 136T320 132V190H0Z" fill="#8a5a2b"/><path d="M0 138Q90 128 170 136T320 132V143Q240 148 170 143T0 147Z" fill="#4ade80"/><path d="M0 160H320M0 176H320" stroke="#6b4423" stroke-width="2" opacity=".7"/>';
    s += '<g' + (fut ? ' opacity=".45"' : "") + ">";
    for (i = 0; i < 5; i++) { gp = m === 1 ? .35 + .65 * clamp(f * 5 - i, 0, 1) : clamp(f * 5 - i, 0, 1); s += pl(XS[i], gp); }
    if (m === 2) s += basket(f);
    if (m === 1 && done) s += canGround();
    s += '<g transform="translate(34,28) scale(.9)">' + kid(k, fut ? "" : done ? "happy" : ["plant", "water", "harvest"][m]) + "</g>";
    if (m === 1 && st === "now" && !done) { i = Math.min(4, Math.floor(f * 5)); s += '<g fill="#38bdf8"><circle class="hvdrop" cx="' + (162 + i * 2) + '" cy="124" r="2.6"/><circle class="hvdrop" cx="' + (168 + i * 2) + '" cy="126" r="2.6"/><circle class="hvdrop" cx="' + (174 + i * 2) + '" cy="124" r="2.6"/></g>'; }
    if (done) s += '<text class="spk" x="40" y="46" font-size="20" fill="#fbbf24">✦</text><text class="spk" x="150" y="62" font-size="16" fill="#fbbf24">✦</text><text class="spk" x="120" y="30" font-size="13" fill="#fbbf24">✦</text>';
    s += "</g>";
    if (fut) s += '<text x="160" y="96" text-anchor="middle" font-size="30">🔒</text>';
    return s + "</svg>";
  }

  /* ===== خريطة الحصاد ===== */
  function monthMsg(m, o, c) {
    if (!c.hv) return H("اختر خطة ختمك ليبدأ " + (m === 0 ? "الزرع" : m === 1 ? "السقي" : "الحصاد") + ".", "Pick your khatma plan to begin.");
    if (o.skip) return o.st === "future" ? "" : H("هذا الشهر ليس ضمن خطتك الحالية.", "This month is not part of your current plan.");
    if (o.f >= 1) return [GN("ما شاء الله يا بطل! زرعتَ بذورك وأنبتّها 🌱", "ما شاء الله يا بطلة! زرعتِ بذورك وأنبتّيها 🌱", "MashaAllah! You planted your seeds and they sprouted 🌱"), GN("ما شاء الله! سقيتَ زرعك فكبر واخضرّ 💧", "ما شاء الله! سقيتِ زرعك فكبر واخضرّ 💧", "MashaAllah! You watered your crop and it grew green 💧"), GN("ما شاء الله! حصدتَ ثمرة ما زرعت وسقيت 🌾", "ما شاء الله! حصدتِ ثمرة ما زرعتِ وسقيتِ 🌾", "MashaAllah! You harvested the fruit of what you planted and watered 🌾")][m];
    if (o.st === "future") return H("يبدأ بعد ", "Starts in ") + DT(c.S.days.filter(function (x) { return x.m === m; })[0].i - c.S.ti) + ".";
    if (o.st === "past" && o.seg.last < c.S.ti) return H("انتهى الشهر ولم تكتمل ختمته، وبقي منها ", "The month ended with its khatma unfinished: ") + AP(Math.max(0, o.need - o.got)) + ".";
    if (o.st === "past") return H("انتهى الشهر وبقي من زرعك ", "The month ended with ") + AP(Math.max(0, o.need - o.got)) + H("؛ أكملها في الأيام القادمة.", "; finish them in the coming days.");
    return [GN("ازرع بذورك: كل صفحة تقرؤها تنبت لك نبتة جديدة.", "ازرعي بذورك: كل صفحة تقرئينها تنبت لك نبتة جديدة.", "Plant your seeds: every page you read grows a new sprout."), GN("اسقِ زرعك بورد كل يوم، فهو الذي يُنمّيه.", "اسقي زرعك بورد كل يوم، فهو الذي يُنمّيه.", "Water your crop with a daily portion; that is what makes it grow."), GN("حان الحصاد: كل صفحة تقرؤها تقطف بها سنبلة.", "حان الحصاد: كل صفحة تقرئينها تقطفين بها سنبلة.", "Harvest time: every page you read picks a stalk.")][m];
  }
  function dotsHTML(c, m) {
    var done = c.hv ? c.hv.done : {}, pd = pastDays(c), s = "", any = false, ci0 = chosenIdx(c);
    c.S.days.filter(function (x) { return x.m === m; }).forEach(function (x) {
      var r = done[x.k]; if (r && c.hv && x.i > c.S.ti && r.e !== c.hv.e) r = null;
      var pre = !r && c.hv && x.i < c.S.ti && (x.i < ci0 || !!(c.hv.ack && c.hv.ack[x.k])), cl = r || pre ? "d" : x.i === c.S.ti ? "t" : x.i < c.S.ti ? "m" : "", tap = !!pd[x.k];
      if (tap) any = true;
      s += "<i" + (tap ? ' role="button" tabindex="0" data-hvd="' + x.k + '" aria-label="' + (r ? H("إلغاء تسجيل اليوم ", "Un-mark day ") : H("تسجيل أنك أتممت يوم ", "Mark day as done: ")) + num(x.dm) + '"' : "") + ' class="' + cl + (r && r.part ? " h" : "") + (pre ? " pre" : "") + (r && (r.x || r.mk) ? " x" : "") + (tap ? " tap" : "") + '" title="' + x.k + (r && r.part ? " (" + H("جزء من الورد", "part of the portion") + ")" : "") + '">' + (r ? (r.part ? "½" : "✓") : pre ? "✓" : num(x.dm)) + "</i>";
    });
    return '<div class="hv-dots">' + s + "</div>" + (any ? '<p class="sub" style="text-align:center;margin:2px 0 0">' + H("👆 اضغط على يوم مضى لتسجّل أنك أتممته (أو لتلغيه)", "👆 Tap a past day to mark it done (or undo)") + "</p>" : "");
  }
  function xLine(c, m) {
    var n = 0; if (c.hv) Object.keys(c.hv.done).forEach(function (k) { var r = c.hv.done[k]; if (r.e === c.hv.e && r.m === m && r.x) n += r.x; });
    return n ? '<p class="hv-ok" style="text-align:center;margin:6px 0 0">➕ ' + H("أوراد إضافية أتممتها: ", "Extra portions done: ") + num(n) + "</p>" : "";
  }
  function endChoice(c) {
    var nm = c.S.m + 1, wait = c.hv.wait, h = "", left;
    if (nm <= 2 && wait === nm) {
      left = c.S.mo[nm][0].i - c.S.ti;
      h = '<p class="hv-ok" style="margin:8px 0 0">⏳ ' + H("بانتظار شهر " + MN[nm] + " بإذن الله، بعد " + num(left) + " من الأيام.", "Waiting for " + MN[nm] + ", " + left + " day(s) to go.") + "</p>";
    }
    h += '<div class="row"><button class="p" data-hvr="n">📖 ' + H("ابدأ ختمة جديدة", "Start a new khatma") + "</button>";
    if (nm <= 2 && wait !== nm) h += '<button data-hvr="w">⏳ ' + H("انتظار شهر " + MN[nm], "Wait for " + MN[nm]) + "</button>";
    return h + "</div>";
  }
  function newKhatma() {
    var c = cur0(); if (!c || !c.hv) return;
    /* الختمة كاملة على ما بقي من أيام الشهر الحالي (مع اليوم) */
    restart(c.S, "cu", { k: 1, len: c.S.mo[c.S.m].filter(function (x) { return x.i >= c.S.ti; }).length, m: 1 });
    refresh();
    var w = todayWird(cur0());
    toast(H("بسم الله، بدأت ختمة جديدة", "A new khatma has started") + (w && !w.fin ? H(" — وردك اليوم ", " — today's portion: ") + pgTxt(w.lo, w.hi) : ""));
  }
  function waitNext() {
    var c = cur0(); if (!c || !c.hv || c.S.m >= 2) return;
    c.hv.wait = c.S.m + 1; saveHV(); refresh();
  }
  function wirdBlock(c) {
    var w = todayWird(c), s = "", pr, tot;
    if (!c.hv) return "";
    if (!w) return '<div class="hv-w"><b>' + H("ورد اليوم", "Today's portion") + '</b><p class="sub" style="margin-top:4px">' + (function () { var f = segsNow(c).filter(function (g) { return !g.skip && g.es > c.S.ti; })[0]; return f ? H("يبدأ وردك بعد " + num(f.es - c.S.ti) + " من الأيام، مع أول " + monthsStr(f.ms) + ".", "Your portion starts in " + (f.es - c.S.ti) + " day(s), with " + monthsStr(f.ms) + ".") : H("لا ورد لك اليوم في الخطة الحالية.", "No portion for you today in the current plan."); })() + "</p></div>";
    pr = c.hv.prog[w.k] || 0; tot = Math.round((pr + (w.part || 0)) / PAGES * 100);
    var fx = w.seg ? '<div class="row"><button data-hvr="c">✏️ ' + H("صحّح عدد الصفحات التي أنهيتها", "Correct my page count") + "</button></div>" : "";
    if (w.fin) return '<div class="hv-w"><b class="hv-ok">🎉 ' + GN("ما شاء الله! أتممتَ ختمتك لهذه المرحلة", "ما شاء الله! أتممتِ ختمتك لهذه المرحلة", "MashaAllah! You completed your khatma for this stage") + '</b><p class="sub" style="margin-top:4px">' + H("بارك الله فيك. تقبّل الله منك، ماذا تحبّ الآن؟", "May Allah bless you. What would you like to do now?") + "</p>" + endChoice(c) + fx + "</div>";
    s = '<div class="hv-w"><div class="hv-wl"><b>' + (w.extra ? (w.more.t === "p" ? H("ورد إضافي من أيام سابقة", "Extra: past days") : H("ورد إضافي من أيام قادمة", "Extra: coming days")) : H("ورد اليوم", "Today's portion")) + "</b><span>" + pgTxt(w.lo, w.hi) + " · " + AP(w.n) + '</span></div><small class="sub">' + H("تبدأ من سورة ", "Starts at surah ") + surahAt(w.lo) + " · " + juzTxt(w.n) + "</small>" +
      '<div class="bar" style="margin-top:8px"><i style="width:' + tot + '%"></i></div><small class="sub">' + H("الختمة: ", "Khatma: ") + num(pr + (w.part || 0)) + H(" من ", " of ") + num(PAGES) + H(" صفحة", " pages") + "</small>" +
      (!w.done && w.part ? '<p class="hv-ok" style="margin:8px 0 0">📖 ' + H("قرأتَ ", "You read ") + num(w.part) + H(" من ", " of ") + AP(w.n) + H(" — وصلت إلى ص ", " — reached p. ") + num(w.lo + w.part - 1) + H("، وبقي ", ", ") + AP(w.n - w.part) + H(" (من ص ", " left (p. ") + num(w.rlo) + (w.hi > w.rlo ? "–" + num(w.hi) : "") + ")</p>" : "");
    if (w.done) s += '<p class="hv-ok" style="margin:8px 0 0">✓ ' + GN("أنهيتَ ورد اليوم، تقبّل الله منك", "أنهيتِ ورد اليوم، تقبّل الله منك", "You finished today's portion, may Allah accept it") + '</p><div class="row"><button data-hvr="r">' + H("اقرأ", "Read") + '</button><button data-hvr="a">' + H("مع المسمّع الآلي", "With Auto Reciter") + '</button><button data-hvr="u">' + H("إلغاء الإنهاء", "Undo") + "</button></div>";
    else s += '<div class="row"><button data-hvr="r">' + (w.part ? H("أكمل القراءة", "Continue reading") : H("اقرأ", "Read")) + '</button><button data-hvr="a">' + (w.part ? H("أكمل مع المسمّع الآلي", "Continue with Auto Reciter") : H("اقرأ مع المسمّع الآلي", "Read with Auto Reciter")) + '</button></div><div class="row"><button data-hvr="p">📖 ' + H("حدّد كم أنهيت من ورد اليوم", "Set how much of today's portion I read") + '</button></div><div class="row"><button class="p" data-hvr="f">' + H("أنهيت وردي", "I finished my portion") + "</button></div>";
    if (w.done && (c.hv.prog[w.k] || 0) < PAGES && w.seg) s += '<div class="row"><button data-hvr="m">➕ ' + H("اقرأ وردًا آخر اليوم", "Read another portion today") + "</button></div>";
    if (w.done && pr >= PAGES) s += '<p class="hv-ok" style="margin:8px 0 0">🎉 ' + H("أتممت الختمة كاملة! ماذا بعد؟", "Khatma complete! What next?") + "</p>" + endChoice(c);
    if (w.extra) s += '<div class="row"><button data-hvr="x">' + H("إلغاء الورد الإضافي", "Cancel extra portion") + "</button></div>";
    return s + fx + "</div>";
  }
  function mapHTML(c) {
    var ms = monthStats(c), g = girl(), s = '<div class="nt">', top, kh = khatmat(c);
    top = '<div class="card hv-top"><div class="map-top"><h2>🌾 ' + H("خريطة الحصاد", "Harvest map") + '</h2></div><div class="hv-q">' + QUOTE + "<small>" + SRC + "</small></div>";
    if (!c.hv) top += '<p class="sub">' + H("اختر خطة ختمك لتبدأ رحلة الزرع والسقي والحصاد.", "Pick your khatma plan to start the journey of planting, watering and harvest.") + '</p><div class="row"><button class="p" data-hvo="1">' + H("اختر خطة ختمك", "Choose your khatma plan") + "</button></div>";
    else top += '<p class="sub">' + (kh ? "🏆 " + H("ختمات مكتملة: ", "Completed khatmas: ") + num(kh) + " · " : "") + H("اليوم ", "Today ") + dateTxt(c.S) + H(" — بقي ", " — ") + DT(daysLeft(c.S)) + H(" في الموسم.", " left in the season.") + '</p><div class="row"><button data-hvo="1">' + H("خطتي الموسمية", "My seasonal plan") + "</button></div>";
    top += (window.MPROF && MPROF.has() ? "" : '<label>' + H("اختر شخصيتك", "Choose your character") + '</label><div class="seg" id="chSeg"><button data-ch="boy" aria-pressed="' + !g + '">' + G.chrS("boy", "idle", 40) + "<small>" + H("ولد", "Boy") + '</small></button><button data-ch="girl" aria-pressed="' + g + '">' + G.chrS("girl", "idle", 40) + "<small>" + H("بنت", "Girl") + "</small></button></div>") + "</div>";
    s += top + guideNote(c) + (c.hv ? '<div class="card">' + wirdBlock(c) + "</div>" : "");
    ms.forEach(function (o, m) {
      var cl = o.f >= 1 ? "done" : o.st === "now" ? "now" : "", bd = o.f >= 1 ? "✓ " + H("اكتمل", "Done") : o.skip && c.hv && o.st !== "future" ? H("خارج الخطة", "Not in plan") : o.st === "now" ? H("جارٍ الآن", "Now") : o.st === "future" ? H("قريبًا", "Soon") : H("انتهى", "Ended");
      if (m) s += '<div class="hv-pth"><i></i></div>';
      s += '<div class="card hv-st ' + cl + '"><div class="hv-sh"><b>' + ICO[m] + " " + MN[m] + " — " + ROLE[m] + '</b><span class="hv-bd">' + bd + "</span></div>" + scene(m, o.f, o.st, g ? "girl" : "boy") +
        (o.need > 0 ? '<div class="bar" style="margin-top:8px"><i style="width:' + Math.round(o.f * 100) + '%"></i></div><p class="sub" style="text-align:center">' + H("قرأتَ ", "You read ") + num(Math.min(o.got, o.need)) + H(" من ", " of ") + AP(o.need) + H(" هذا الشهر", " this month") + "</p>" : "") +
        dotsHTML(c, m) + xLine(c, m) + '<p class="sub hv-msg">' + monthMsg(m, o, c) + "</p></div>";
    });
    return s + "</div>";
  }
  var view = "wk";
  function decorateMap() {
    var el = $("t-map"), c = cur0();
    if (!el) return;
    if (!c) { view = "wk"; return; }
    var seg = '<div class="seg nt hv-seg" id="hvSeg"><button type="button" data-hvv="wk" aria-pressed="' + (view === "wk") + '">' + H("خريطتي", "My map") + '</button><button type="button" data-hvv="hv" aria-pressed="' + (view === "hv") + '">🌾 ' + H("خريطة الحصاد", "Harvest map") + "</button></div>";
    if (view === "hv") el.innerHTML = seg + mapHTML(c); else el.insertAdjacentHTML("afterbegin", seg);
  }

  /* ===== بطاقة «اليوم» تحت المهام ===== */
  function entryHTML(c) {
    var m = c.S.m, h = '<div class="hv-hd"><span class="hv-ic">' + ICO[m] + "</span><div><b>" + H("اغتنم رجب وشعبان ورمضان", "Make the most of Rajab, Sha'ban & Ramadan") + "</b><small>" + QUOTE + "</small></div></div>";
    if (!c.hv) return h + '<p class="sub">' + H("اختر خطة لختم القرآن في هذه الأشهر الثلاثة، وسيحسب لك التطبيق ورد كل يوم، ويتابع زرعك وسقيك وحصادك في «خريطة الحصاد».", "Pick a plan to finish the Quran in these three months. The app works out each day's portion and tracks your planting, watering and harvest on the “Harvest map”.") + '</p><div class="row"><button class="p" data-hvo="1">🌱 ' + H("اختر خطة ختمك", "Choose your khatma plan") + "</button></div>";
    var po = pastOpen(c);
    return h + wirdBlock(c) + (po ? '<p class="sub" style="margin:8px 0 0">' + H("مضى عليك " + num(po) + " من الأيام لم تسجّلها بعد. إن كنت أتممتها فسجّلها.", num(po) + " past day(s) not marked yet. If you completed them, mark them.") + '</p><div class="row"><button data-hvm="1">' + H("سجّل الأيام الماضية", "Mark past days") + "</button></div>" : "") + '<div class="row"><button data-hvo="1">' + H("خطتي الموسمية", "My seasonal plan") + '</button><button data-hvm="1">🌾 ' + H("خريطة الحصاد", "Harvest map") + "</button></div>";
  }
  function upd() {
    css();
    var c = cur0(), card = $("hvEntry"), t, host;
    if (!c || !G.S) { if (card) card.remove(); closeModal(); closeMiss(); return; }
    if (!card) {
      t = $("tasks"); host = t && t.closest(".card"); if (!host) return;
      card = D.createElement("div"); card.className = "card nt hv-entry"; card.id = "hvEntry"; host.insertAdjacentElement("afterend", card);
    }
    card.innerHTML = entryHTML(c);
    if (c.hv) setTimeout(function () { try { askMissed(cur0()); } catch (e) {} }, 500);
  }
  function refresh() { upd(); if (G.tab === "map" || (D.querySelector('nav button[data-t="map"][aria-selected="true"]'))) { try { G.renderMap(); } catch (e) {} } if ($("hvM") && !$("hvM").classList.contains("hide")) fillModal(); }

  /* ===== النافذة المنبثقة: ثلاث خطط ===== */
  var pend = "";
  function planInfo(c, pk) {
    var ci = c.S.ti, sgs = segsOf(c.S, pk, ci).filter(function (x) { return !x.skip; }), lines = [], first = null;
    sgs.forEach(function (sg) {
      var dl = sg.last - Math.max(sg.es, ci) + 1, per = Math.ceil(PAGES / dl);
      if (first === null) first = per;
      lines.push(monthsStr(sg.ms) + H(": ختمة — ", ": one khatma — ") + AP(per) + H(" يوميًا", " a day") + " (" + juzTxt(per) + ")");
    });
    return { segs: sgs, lines: lines, per: first || 0, sig: sgs.map(function (x) { return Math.max(x.es, ci) + "-" + x.last; }).join("|") };
  }
  var PT = { m3: [H("ختمة في كل شهر", "A khatma every month"), "🌿"], m2: [H("ختمة في أول شهرين وختمة في رمضان", "One khatma in the first two months, one in Ramadan"), "💧"], m1: [H("ختمة واحدة في الأشهر الثلاثة", "One khatma over the three months"), "🌾"] };
  function confirmHTML(c, k) {
    var p = pastCur(c, k), h = '<div class="hv-cf">', per, rest;
    if (c.hv) h += '<p style="margin:0 0 8px"><b>' + H("تغيير الخطة سيبدأ حساب الورد من الصفحة ١ من جديد.", "Switching plans restarts the portion count from page 1.") + "</b></p>";
    if (p.n > 0) {
      per = Math.ceil(PAGES / (p.sg.last - p.sg.first + 1)); rest = Math.ceil(PAGES / (p.sg.last - c.S.ti + 1));
      h += '<p style="margin:0 0 8px"><b>' + H("مضى " + num(p.n) + " من الأيام في " + monthsStr(p.sg.ms) + ". كيف تريد أن تبدأ؟", num(p.n) + " day(s) of " + monthsStr(p.sg.ms) + " have passed. How do you want to start?") + "</b></p>" +
        '<button class="p" style="width:100%;margin-bottom:8px" data-hvgo="' + k + ':start">' + H("أتممتُ بعض الأيام الماضية، سأحدّدها", "I completed some past days, I'll mark them") + '<small style="display:block;font-weight:400">' + H("تضغط على كل يوم مضى في خريطة الحصاد وتكتب أنك أتممته، فيُحسب لك (ورد اليوم الكامل نحو " + AP(per) + ")", "Tap each past day on the Harvest map to mark it done (a full day is about " + AP(per) + ")") + "</small></button>" +
        '<button style="width:100%;margin-bottom:8px" data-hvgo="' + k + ':rest">' + H("وزّع الختمة كلها على الأيام المتبقية", "Spread the whole khatma over the remaining days") + '<small style="display:block;font-weight:400">' + H("ورد كل يوم من الآن نحو " + AP(rest) + "، وتُعلَّم الأيام الفائتة ✓", "From now on about " + AP(rest) + " a day, and past days are marked ✓") + "</small></button>";
    } else h += '<button class="p" style="width:100%;margin-bottom:8px" data-hvgo="' + k + ':rest">' + (c.hv ? H("نعم، غيّر الخطة", "Yes, switch") : H("اعتمد هذه الخطة", "Use this plan")) + "</button>";
    return h + '<button style="width:100%" data-hvno="1">' + H("لا", "No") + "</button></div>";
  }
  var CU = { m: 1, k: 1 };
  function cuCfg(c) { var left = c.S.days.length - c.S.ti; return { k: CU.k, len: CU.m === 1 ? Math.min(30, left) : left, m: CU.m }; }
  function customHTML(c) {
    var x = cuCfg(c), per = Math.ceil(PAGES / Math.max(1, Math.floor(x.len / x.k))), i, o = "";
    for (i = 1; i <= 10; i++) o += '<option value="' + i + '"' + (i === CU.k ? " selected" : "") + ">" + num(i) + "</option>";
    return '<div class="hv-cf"><b>✏️ ' + H("خطة خاصة بي", "My own plan") + "</b>" + (c.hv && c.hv.plan === "cu" ? ' <span class="hv-ok">✓ ' + H("خطتك الحالية", "Current") + "</span>" : "") +
      '<p style="margin:8px 0"><label>' + H("المدة: ", "Duration: ") + '<select data-cu="m"><option value="1"' + (CU.m === 1 ? " selected" : "") + ">" + H("شهر واحد", "One month") + '</option><option value="3"' + (CU.m === 3 ? " selected" : "") + ">" + H("الثلاثة أشهر (حتى نهاية رمضان)", "Three months (to end of Ramadan)") + "</option></select></label></p>" +
      '<p style="margin:8px 0"><label>' + H("عدد الختمات: ", "Khatmas: ") + '<select data-cu="k">' + o + "</select></label></p>" +
      '<p style="margin:8px 0">' + H("وردك اليومي: ", "Daily portion: ") + "<b>" + AP(per) + "</b> (" + juzTxt(per) + H(") لمدة ", ") for ") + num(x.len) + H(" يومًا", " days") + "</p>" +
      (c.hv ? '<p class="sub">' + H("اعتمادها يبدأ حساب الورد من الصفحة ١.", "Using it restarts from page 1.") + "</p>" : "") +
      '<button type="button" class="p" style="width:100%" data-cugo="1">' + H("اعتمد خطتي", "Use my plan") + "</button></div>";
  }
  function pickCustom() {
    var c = cur0(); if (!c) return;
    var x = cuCfg(c), old = c.hv;
    HV = { y: c.S.y, plan: "cu", cu: x, kh: khatmat(c), e: old ? (old.e || 0) + 1 : 1, cd: dk(c.S.now), prog: {}, done: old ? old.done : {} };
    saveHV(); closeModal(); refresh(); showMap();
  }
  function fillModal() {
    var c = cur0(), m = $("hvM"), b, seen = {}, h = "", grp = {};
    if (!m || !c) return;
    b = m.querySelector(".hv-mb");
    h += '<button type="button" class="hv-x" data-hvx="1" aria-label="' + H("إغلاق", "Close") + '">✕</button><h2>🌾 ' + H("اغتنم الأشهر الثلاثة", "Make the most of the three months") + (FORCE ? '<span class="hv-test">' + H("معاينة", "preview") + "</span>" : "") + "</h2>" +
      '<div class="hv-q">' + QUOTE + "<small>" + SRC + "</small></div>" +
      '<p class="sub" style="margin-bottom:12px">' + H("اليوم ", "Today ") + dateTxt(c.S) + H(" — بقي ", " — ") + DT(daysLeft(c.S)) + H(" حتى نهاية رمضان. اختر خطة ختمك، وسيحسب التطبيق لك ورد كل يوم، فإن فاتك يوم وُزّع ما فاتك على الأيام التالية.", " until the end of Ramadan. Pick your plan and the app works out each day's portion; if you miss a day, it is spread over the days that follow.") + "</p>";
    var dur = DUR || (c.hv && /^r/.test(c.hv.plan) ? "1" : "3");
    h += '<div class="row" style="margin-bottom:10px">' + [["1", H("شهر واحد", "One month")], ["3", H("ثلاثة أشهر", "Three months")]].map(function (d) { return '<button type="button" data-hvdur="' + d[0] + '" aria-pressed="' + (dur === d[0]) + '" class="' + (dur === d[0] ? "p" : "") + '">' + d[1] + "</button>"; }).join("") + "</div>";
    if (dur === "1") [0, 1, 2].forEach(function (i) {
      var k = "r" + i, inf = planInfo(c, k), sel = !!(c.hv && c.hv.plan === k);
      h += '<button type="button" class="hv-pl" data-plan="' + k + '" aria-pressed="' + sel + '"' + (inf.sig ? "" : " disabled") + '><span class="t"><span>' + ICO[i] + "</span><b>" + H("ختمة في " + MN[i] + " وحده", "One khatma in " + MN[i]) + "</b>" + (inf.sig ? '<span class="n"><b>' + num(inf.per) + "</b><small>" + H("في اليوم", "per day") + "</small></span>" : "") + "</span>" + (sel ? '<span class="go hv-ok">✓ ' + H("خطتك الحالية", "Your current plan") : '<span class="go">' + (inf.sig ? H("اعتمد هذه الخطة", "Use this plan") : H("انتهى هذا الشهر", "This month has ended"))) + "</span></button>";
      if (pend === k) h += confirmHTML(c, k);
    });
    if (dur === "3") ["m3", "m2", "m1"].forEach(function (k) { var s0 = planInfo(c, k).sig; (grp[s0] = grp[s0] || []).push(k); });
    if (dur === "3") ["m3", "m2", "m1"].forEach(function (k) {
      var inf = planInfo(c, k), t = PT[k], sel;
      if (!inf.sig || seen[inf.sig]) return;
      seen[inf.sig] = 1;
      sel = !!(c.hv && grp[inf.sig].indexOf(c.hv.plan) >= 0);
      var allSegs = inf.segs.length === PLANS[k].length && grp[inf.sig].length === 1, title = allSegs ? t[0] : (inf.segs.length === 1 ? H("ختمة واحدة في " + monthsStr(inf.segs[0].ms), "One khatma in " + monthsStr(inf.segs[0].ms)) : inf.segs.map(function (x) { return H("ختمة في ", "A khatma in ") + monthsStr(x.ms); }).join(H("، ثم ", ", then ")));
      h += '<button type="button" class="hv-pl" data-plan="' + k + '" aria-pressed="' + !!sel + '"><span class="t"><span>' + t[1] + "</span><b>" + title + '</b><span class="n"><b>' + num(inf.per) + "</b><small>" + H("في اليوم", "per day") + "</small></span></span><ul>" +
        inf.lines.map(function (l) { return "<li>" + l + "</li>"; }).join("") + "</ul>" + (sel ? '<span class="go hv-ok">✓ ' + H("خطتك الحالية", "Your current plan") + "</span>" : '<span class="go">' + (c.hv ? H("التحوّل إلى هذه الخطة", "Switch to this plan") : H("اعتمد هذه الخطة", "Use this plan")) + "</span>") + "</button>";
      if (pend === k) h += confirmHTML(c, k);
    });
    h += customHTML(c);
    if (c.hv && c.hv.plan !== "cu") { var pc = pastCur(c, c.hv.plan); if (pc.n > 0 && chosenIdx(c) > pc.sg.first) h += '<button type="button" style="width:100%;margin:0 0 10px" data-hvgo="cur:start">' + H("أريد تسجيل أيام قرأتها قبل اختيار الخطة", "I want to mark days I read before choosing the plan") + "</button>"; }
    h += '<button type="button" style="width:100%;margin:0 0 10px" data-hvintro="1">' + H("👋 شاهد التعريف بالجديد", "👋 Watch the intro again") + "</button>";
    h += '<div class="hv-adj"><span>' + H("التاريخ الهجري مختلف عندك؟", "Hijri date different where you are?") + '</span><button type="button" data-hvadj="-1">' + H("−١ يوم", "−1 day") + '</button><button type="button" data-hvadj="1">' + H("+١ يوم", "+1 day") + "</button>" + (ADJ ? "<span>(" + (ADJ > 0 ? "+" : "") + num(ADJ) + ")</span>" : "") + "</div>" +
      '<button type="button" class="p" style="width:100%" data-hvx="1">' + H("إغلاق", "Close") + "</button>";
    b.innerHTML = h;
  }
  function openModal() {
    css();
    var m = $("hvM");
    if (!m) {
      m = D.createElement("div"); m.id = "hvM"; m.className = "hv-m hide nt"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
      m.innerHTML = '<div class="hv-mb"></div>'; D.body.appendChild(m);
      m.addEventListener("change", function (e) { var k = e.target.dataset && e.target.dataset.cu; if (!k) return; CU[k] = +e.target.value; var t = m.querySelector(".hv-mb").scrollTop; fillModal(); m.querySelector(".hv-mb").scrollTop = t; });
      m.addEventListener("click", function (e) {
        var t = e.target, bt = t.closest && t.closest("button"), pl;
        if (t === m) { closeModal(); return; }
        if (!bt) return;
        if (bt.dataset.hvx) closeModal();
        else if (bt.dataset.cugo) pickCustom();
        else if (bt.dataset.plan) choose(bt.dataset.plan);
        else if (bt.dataset.hvgo) { var pr = bt.dataset.hvgo.split(":"); pend = ""; if (pr[0] === "cur") enablePast(); else pick(pr[0], pr[1]); }
        else if (bt.dataset.hvno) { pend = ""; fillModal(); }
        else if (bt.dataset.hvadj) { setAdj(ADJ + +bt.dataset.hvadj); }
      });
    }
    var cv = cur0(); if (cv && cv.hv && cv.hv.plan === "cu") CU = { m: cv.hv.cu.m, k: cv.hv.cu.k };
    pend = ""; fillModal(); m.classList.remove("hide"); D.body.style.overflow = "hidden";
  }
  function closeModal() { var m = $("hvM"); if (m && !m.classList.contains("hide")) { m.classList.add("hide"); D.body.style.overflow = ""; pend = ""; } }
  D.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });
  function setAdj(v) { ADJ = clamp(v, -2, 2); try { localStorage.setItem("mhvadj", String(ADJ)); } catch (e) {} SC.k = ""; refresh(); }
  function choose(pk) {
    var c = cur0(); if (!c) return;
    if (c.hv && c.hv.plan !== "cu" && (c.hv.plan === pk || planInfo(c, c.hv.plan).sig === planInfo(c, pk).sig)) { closeModal(); return; }
    if (c.hv || pastCur(c, pk).n > 0) { pend = pk; fillModal(); try { $("hvM").querySelector(".hv-cf").scrollIntoView({ block: "nearest" }); } catch (e) {} return; }
    pick(pk, "rest");
  }
  function enablePast() {   /* خطة قائمة: السماح بتسجيل الأيام التي سبقت اختيارها */
    var c = cur0(), p; if (!c || !c.hv) return;
    p = pastCur(c, c.hv.plan); if (p.sg) { c.hv.cd = c.S.days[p.sg.first].k; saveHV(); }
    closeModal(); refresh(); showMap();
  }
  function pick(pk, mode) {
    var c = cur0(); if (!c || !PLANS[pk]) return;
    var old = c.hv, p = pastCur(c, pk), cd = mode === "start" && p.sg ? c.S.days[p.sg.first].k : dk(c.S.now);
    HV = { y: c.S.y, plan: pk, kh: khatmat(c), e: old ? (old.e || 0) + 1 : 1, cd: cd, prog: {}, done: old ? old.done : {} };
    saveHV(); closeModal(); refresh();
    if (mode === "start" && p.n > 0) showMap();
    var w = todayWird(cur0());
    toast(H("بارك الله فيك! اعتُمدت خطتك", "Your plan is set, may Allah bless you!") + (w && !w.fin ? H(" — وردك اليوم ", " — today's portion: ") + pgTxt(w.lo, w.hi) : ""));
  }
  var tt = 0;
  function toast(msg, svg) {
    var o = $("hvT"); if (o) o.remove(); clearTimeout(tt);
    o = D.createElement("div"); o.id = "hvT"; o.className = "hv-toast nt"; o.setAttribute("role", "status");
    o.innerHTML = (svg || G.chrS(girl() ? "girl" : "boy", "cheer", 46)) + "<span>" + msg + "</span>"; D.body.appendChild(o);
    o.addEventListener("click", function () { o.remove(); }); tt = setTimeout(function () { try { o.remove(); } catch (e) {} }, 6500);
  }

  /* ===== إنهاء الورد وإلغاؤه ===== */
  function complete() {
    var c = cur0(), w, S0, before, after, mm, msg;
    if (!c || !c.hv) return null;
    w = todayWird(c); if (!w || w.done || w.fin) return null;
    S0 = c.S; mm = S0.days[S0.ti].m; before = monthStats(c)[mm].f;
    var od = c.hv.done[dk(S0.now)]; if (!(w.extra && od)) od = null;
    c.hv.done[dk(S0.now)] = { a: od ? od.a : w.lo, b: w.hi, n: w.n + (od ? od.n : 0), base: od ? od.base || od.n : w.n, k: w.k, m: mm, e: c.hv.e }; delete c.hv.more;
    if (w.extra) {
      var td = c.hv.done[dk(S0.now)]; td.x = (od.x || 0) + w.more.c;
      /* تُعبَّأ الأيام تلقائيًا: الفائتة أولًا بأول، أو الأيام القادمة غير المعبّأة */
      var at = w.lo, list = w.more.t === "p" ? missedDays(c) : c.S.days.filter(function (d) { return d.i > S0.ti && d.i <= w.seg.last && !isFilled(c, d.i); });
      list = list.slice(0, w.more.c);
      list.forEach(function (d, i) {
        var cnt = i === list.length - 1 ? w.hi - at + 1 : Math.min(w.base, w.hi - at + 1);
        if (cnt > 0) { c.hv.done[d.k] = { a: at, b: at + cnt - 1, n: cnt, base: w.base, k: w.k, m: d.m, e: c.hv.e, mk: 1 }; at += cnt; }
      });
      if (list.length) { td.b = od.b; td.n = od.n; }
    }
    c.hv.prog[w.k] = w.hi; delete c.hv.tp; saveHV();
    after = monthStats(c)[mm].f;
    msg = GN("ما شاء الله يا بطل! أنهيتَ ورد اليوم 🌟", "ما شاء الله يا بطلة! أنهيتِ ورد اليوم 🌟", "MashaAllah! You finished today's portion 🌟");
    if (c.hv.prog[w.k] >= PAGES) msg += H(" وختمتَ القرآن كاملًا، تقبّل الله منك 🎉", " And you completed the whole Quran, may Allah accept it 🎉");
    else if (before < 1 && after >= 1) msg += H(" واكتمل «" + ROLE[mm] + "» ", " and “" + ROLE[mm] + "” is complete ") + ICO[mm];
    if (w.extra) msg = (girl() ? H("بيان: ما شاء الله! علّمتُ لكِ ", "Bayan: MashaAllah! I marked ") : H("معين: ما شاء الله! علّمتُ لك ", "Mu'een: MashaAllah! I marked ")) + H("وردك الإضافي (" + num(w.more.c) + ") في " + MN[mm] + " وفي خريطة الحصاد ➕", w.more.c + " extra portion(s) in " + MN[mm] + " and on the Harvest map ➕");
    upd(); if (G.tab === "map") { try { G.renderMap(); } catch (e) {} }
    return { msg: msg, svg: '<svg viewBox="0 0 120 160" width="84" height="112" aria-hidden="true">' + G.chr(girl() ? "girl" : "boy", "cheer") + "</svg>" };
  }
  function undo() {
    var c = cur0(), r;
    if (!c || !c.hv) return null;
    r = c.hv.done[dk(c.S.now)]; if (!r || r.e !== c.hv.e) return null;
    var today = dk(c.S.now);   /* ورد اليوم وما عُبّئ من أوراده الإضافية فقط؛ الأيام التي سجّلتها بنفسك تبقى */
    dropRecs(c.hv, Object.keys(c.hv.done).filter(function (q) { var y = c.hv.done[q]; return q === today || (y.mk && y.e === r.e && y.k === r.k && y.a > r.a); }));
    delete c.hv.more; delete c.hv.tp; saveHV();
    upd(); if (G.tab === "map") { try { G.renderMap(); } catch (e) {} }
    return { ok: 1 };
  }
  /* ===== الورد الإضافي: سابق أم قادم؟ وكم وردًا؟ ===== */
  function missedDays(c) {
    var p = pastDays(c);
    return c.S.days.filter(function (d) { var r = c.hv.done[d.k]; return p[d.k] && !(r && r.e === c.hv.e); });
  }
  var MQ = { t: "n", c: 1 };
  function closeMore() { var m = $("hvX"); if (m) { m.remove(); D.body.style.overflow = ""; } }
  function openMore() {
    var c = cur0(), w = todayWird(c), m, rec, base, left, nMiss;
    if (!w || !w.done || !w.seg) return;
    rec = c.hv.done[dk(c.S.now)]; base = rec.base || rec.n; left = PAGES - (c.hv.prog[w.k] || 0); nMiss = missedDays(c).length;
    MQ = { t: nMiss ? "p" : "n", c: 1 };
    m = D.createElement("div"); m.id = "hvX";
    m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px";
    function max() { var x = Math.ceil(left / base); return MQ.t === "p" ? Math.min(x, nMiss) : x; }
    function paint() {
      var pages = Math.min(left, base * MQ.c);
      m.innerHTML = '<div class="card" style="max-width:380px;width:100%;margin:0;text-align:center"><b>' + H("أيّ ورد تريد أن تقرأ الآن؟", "Which portion do you want to read?") + '</b><div class="row"><button data-q="p" class="' + (MQ.t === "p" ? "p" : "") + '"' + (nMiss ? "" : " disabled") + ">" + H("ورد يوم سابق", "A past day") + '</button><button data-q="n" class="' + (MQ.t === "n" ? "p" : "") + '">' + H("ورد يوم قادم", "A coming day") + "</button></div>" +
        '<p class="sub">' + (nMiss ? H("أيام سابقة لم تُسجَّل: ", "Unmarked past days: ") + num(nMiss) : H("ليس عليك أيام سابقة.", "No past days to make up.")) + "</p><p>" + H("كم وردًا؟", "How many portions?") + '</p><div class="row" style="align-items:center"><button data-q="-">−</button><b style="font-size:1.6em;text-align:center">' + num(MQ.c) + '</b><button data-q="+">+</button></div><p class="sub">' + AP(pages) + '</p><div class="row"><button class="p" data-q="go">' + H("ابدأ", "Start") + '</button><button data-q="no">' + H("إلغاء", "Cancel") + "</button></div></div>";
    }
    m.addEventListener("click", function (e) {
      var b = e.target.closest("button"), q = b && b.dataset.q;
      e.stopPropagation();
      if (e.target === m || q === "no") return closeMore();
      if (!q) return;
      if (q === "go") { c.hv.more = { d: dk(c.S.now), t: MQ.t, c: MQ.c }; delete c.hv.tp; saveHV(); closeMore(); refresh(); return; }
      if (q === "p" || q === "n") { MQ.t = q; MQ.c = 1; } else MQ.c = clamp(MQ.c + (q === "+" ? 1 : -1), 1, max());
      paint();
    });
    paint(); D.body.appendChild(m); D.body.style.overflow = "hidden";
  }

  /* ===== كبسة «حدّد كم أنهيت»: ورقة صغيرة بمؤشر وأزرار ± ===== */
  var PS = { cb: null, v: 0 };
  function partHTML(w) {
    var v = PS.v, left = w.n - v;
    return '<div class="hv-mb" role="document"><button type="button" class="hv-x" data-hvpx="1" aria-label="' + H("إغلاق", "Close") + '">✕</button><h2>📖 ' + H("كم أنهيت من ورد اليوم؟", "How much of today's portion did you read?") + "</h2>" +
      '<p class="sub">' + H("وردك اليوم: ", "Today's portion: ") + pgTxt(w.lo, w.hi) + " (" + AP(w.n) + ")</p>" +
      '<div class="hv-pv"><b>' + num(v) + "</b><span>" + H("من ", "of ") + AP(w.n) + "</span></div>" +
      '<div class="hv-ps"><button type="button" data-hvpd="-1" aria-label="-1">−</button><input type="range" id="hvPr" dir="ltr" min="0" max="' + w.n + '" step="1" value="' + v + '" aria-label="' + H("عدد الصفحات التي قرأتها", "Pages read") + '"><button type="button" data-hvpd="1" aria-label="+1">+</button></div>' +
      '<p class="sub" id="hvPt" style="text-align:center">' + (v > 0 ? H("وصلت إلى ص ", "Reached p. ") + num(w.lo + v - 1) + " · " : "") + (left > 0 ? H("بقي ", "") + AP(left) + (v > 0 ? H(" (من ص ", " left (p. ") + num(w.lo + v) + (w.hi > w.lo + v ? "–" + num(w.hi) : "") + ")" : "") : H("أتممت الورد كله 🎉", "You completed it all 🎉")) + "</p>" +
      '<p class="sub" style="font-size:12.5px">' + H("ما لم تُنهِه اليوم يبقى معك، ويُحسب غدًا ضمن ورد الأيام القادمة.", "Whatever you don't finish today stays with you and is counted in the coming days.") + "</p>" +
      '<button type="button" class="p" style="width:100%;margin-bottom:8px" data-hvps="1">' + H("حفظ", "Save") + '</button><button type="button" style="width:100%;margin-bottom:8px" data-hvpa="1">' + H("أنهيت الورد كله", "I finished it all") + '</button><button type="button" style="width:100%" data-hvpx="1">' + H("إلغاء", "Cancel") + "</button></div>";
  }
  function closePart() { var m = $("hvP"); if (m) { m.remove(); D.body.style.overflow = D.querySelector(".mq.on") ? "hidden" : ""; } PS.cb = null; }
  function openPart(pg, cb) {
    var c = cur0(), w = todayWird(c), m;
    if (!w || w.done || w.fin) return;
    css(); closePart(); PS.cb = cb || null;
    PS.v = w.part || (pg >= w.lo && pg <= w.hi ? clamp(pg - w.lo + 1, 0, w.n - 1) : 0);
    m = D.createElement("div"); m.id = "hvP"; m.className = "hv-m nt"; m.style.zIndex = "140"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.innerHTML = partHTML(w); D.body.appendChild(m); D.body.style.overflow = "hidden";
    function repaint() { var inp = $("hvPr"), top = m.querySelector(".hv-mb").scrollTop; m.innerHTML = partHTML(w); m.querySelector(".hv-mb").scrollTop = top; bind(); try { var r = $("hvPr"); if (r && inp === D.activeElement) r.focus(); } catch (e) {} }
    function bind() { var r = $("hvPr"); if (r) r.addEventListener("input", function () { PS.v = clamp(+r.value || 0, 0, w.n); repaint(); }); }
    function done() { var cb = PS.cb; closePart(); upd(); if (G.tab === "map") { try { G.renderMap(); } catch (e) {} } if (cb) { try { cb(); } catch (e) {} } }
    function save() {
      var c2 = cur0(), w2 = todayWird(c2), v = PS.v;
      if (!w2 || w2.done) { closePart(); return; }
      if (v >= w2.n) { var r = complete(); if (r) toast(r.msg, r.svg); done(); return; }
      if (v <= 0) delete c2.hv.tp; else c2.hv.tp = { d: dk(c2.S.now), p: v, k: w2.k, m: c2.S.days[c2.S.ti].m, e: c2.hv.e };
      saveHV(); done();
      if (v > 0) toast(H("سُجّل: قرأتَ ", "Saved: you read ") + num(v) + H(" من ", " of ") + AP(w2.n) + " ✓");
    }
    m.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button");
      if (e.target === m || (b && b.dataset.hvpx)) { closePart(); return; }
      if (!b) return;
      if (b.dataset.hvpd) { PS.v = clamp(PS.v + +b.dataset.hvpd, 0, w.n); repaint(); }
      else if (b.dataset.hvps) save();
      else if (b.dataset.hvpa) { PS.v = w.n; save(); }
    });
    bind();
  }
  /* ===== تصحيح عدد الصفحات التي أنهاها ===== */
  function curSeg(c) {
    var out = null;
    if (c && c.hv) segsNow(c).forEach(function (x) { if (!x.skip && c.S.ti >= x.es && c.S.ti <= x.last) out = x; });
    return out;
  }
  function fixPlan(c, sg, v, inc) {   /* ورد ما بعد التصحيح: عدد الأيام وصفحات كل يوم */
    var i, r, days = inc ? 0 : 1;
    for (i = c.S.ti + 1; i <= sg.last; i++) { r = c.hv.done[c.S.days[i].k]; if (!(r && r.e === c.hv.e && r.b <= v)) days++; }
    return { days: days, per: days ? Math.ceil((PAGES - v) / days) : PAGES - v };
  }
  function applyFix(v, inc) {
    var c = cur0(), sg = curSeg(c), today, r, n, hv;
    if (!sg) return;
    hv = c.hv; today = dk(c.S.now); v = clamp(Math.round(v) || 0, 0, PAGES);
    r = hv.done[today]; n = r && r.e === hv.e ? r.n : (todayWird(c) || {}).n || 1;
    Object.keys(hv.done).forEach(function (q) {
      var y = hv.done[q]; if (y.e !== hv.e || y.k !== sg.k) return;
      if (q === today || y.a > v) delete hv.done[q];
      else if (y.b > v) { y.b = v; y.n = v - y.a + 1; y.part = 1; delete y.base; }
    });
    if (hv.done[today] && hv.done[today].e === hv.e) delete hv.done[today];
    if (inc && v > 0) { n = Math.min(n, v); hv.done[today] = { a: v - n + 1, b: v, n: n, k: sg.k, m: c.S.days[c.S.ti].m, e: hv.e }; }
    hv.prog[sg.k] = v; delete hv.tp; delete hv.more;
    /* الرقم الذي كتبه هو المرجع: لا نعود نسأله عن الأيام السابقة */
    hv.ack = hv.ack || {}; missedOpen(c).forEach(function (k) { hv.ack[k] = 1; });
    saveHV();
  }
  function toInt(t) { return parseInt(String(t).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); }).replace(/\D/g, ""), 10); }
  function closeFix() { var m = $("hvF"); if (m) { m.remove(); D.body.style.overflow = ""; } }
  function openFix() {
    var c = cur0(), sg = curSeg(c), m, v, inc, rec;
    if (!sg) return;
    css(); closeFix();
    rec = c.hv.done[dk(c.S.now)]; inc = !!(rec && rec.e === c.hv.e);
    v = Math.min(PAGES, (c.hv.prog[sg.k] || 0) + (!inc && c.hv.tp && c.hv.tp.d === dk(c.S.now) && c.hv.tp.e === c.hv.e ? c.hv.tp.p : 0));
    m = D.createElement("div"); m.id = "hvF"; m.className = "hv-m nt"; m.style.zIndex = "140"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.innerHTML = '<div class="hv-mb" role="document"><button type="button" class="hv-x" data-fx="no" aria-label="' + H("إغلاق", "Close") + '">✕</button><h2>✏️ ' + H("صحّح عدد الصفحات", "Correct your page count") + "</h2>" +
      '<p class="sub">' + H("كم صفحة أنهيت من هذه الختمة (من أول المصحف)؟ وسأحسب لك الورد على أساسها.", "How many pages of this khatma have you finished? Your daily portion will be worked out from it.") + "</p>" +
      '<div class="hv-ps"><button type="button" data-fx="-1" aria-label="-1">−</button><input type="text" id="hvFv" inputmode="numeric" autocomplete="off" maxlength="3" aria-label="' + H("عدد الصفحات", "Pages") + '" style="text-align:center;font-size:30px;font-weight:700;height:52px;min-width:0"><button type="button" data-fx="1" aria-label="+1">+</button></div>' +
      '<label style="display:flex;gap:10px;align-items:center;margin:12px 0"><input type="checkbox" id="hvFi" style="width:22px;height:22px;flex:none"' + (inc ? " checked" : "") + "> <span>" + H("الرقم يشمل ورد اليوم (أنهيت ورد اليوم)", "This includes today's portion (I finished it)") + "</span></label>" +
      '<p id="hvFp" class="hv-w" style="text-align:center" aria-live="polite"></p>' +
      '<button type="button" class="p" style="width:100%;margin-bottom:8px" data-fx="ok">' + H("حفظ", "Save") + '</button><button type="button" style="width:100%" data-fx="no">' + H("إلغاء", "Cancel") + "</button></div>";
    D.body.appendChild(m); D.body.style.overflow = "hidden";
    var inp = $("hvFv"), chk = $("hvFi");
    function paint() {
      chk.disabled = !v; var on = chk.checked && v > 0, p = fixPlan(c, sg, v, on), left = PAGES - v, t;
      if (!left) t = H("الختمة كاملة 🎉", "Khatma complete 🎉");
      else if (!p.days) t = H("بقي ", "Left: ") + AP(left) + H("، وهذا آخر يوم في هذه المرحلة.", ". This is the last day of this stage.");
      else t = H("بقي ", "Left: ") + AP(left) + H(" على ", " over ") + DT(p.days) + "<br><b>" + (on ? H("وردك من الغد: ", "From tomorrow: ") : H("وردك اليوم: ", "Today: ")) + AP(p.per) + "</b>" + (on ? "" : " (" + pgTxt(v + 1, v + p.per) + ")");
      $("hvFp").innerHTML = t;
    }
    inp.value = v; paint();
    inp.addEventListener("input", function () { var x = toInt(inp.value); v = clamp(x || 0, 0, PAGES); if (x > PAGES) inp.value = PAGES; paint(); });
    chk.addEventListener("change", paint);
    m.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button"), k = b && b.dataset.fx;
      e.stopPropagation();
      if (e.target === m || k === "no") { closeFix(); return; }
      if (!k) return;
      if (k === "ok") { applyFix(v, chk.checked && v > 0); closeFix(); refresh(); toast(H("صُحّح العدد: ", "Updated: ") + num(v) + H(" من ", " of ") + AP(PAGES) + " ✓"); return; }
      v = clamp(v + +k, 0, PAGES); inp.value = v; paint();
    });
  }

  function readWird(auto) {
    var c = cur0(), w = todayWird(c);
    if (!w || w.fin || !G.Mushafi || !G.Mushafi.openWird) return;
    G.Mushafi.openWird(w.rlo || w.lo, w.hi, !!auto);
  }
  function showMap() {
    view = "hv";
    var nb = D.querySelector('nav button[data-t="map"]');
    if (nb) nb.click();
    setTimeout(function () { try { G.renderMap(); window.scrollTo(0, 0); } catch (e) {} }, 60);
  }

  /* ===== الربط بالتطبيق ===== */
  D.addEventListener("click", function (e) {
    var dd = e.target.closest && e.target.closest("[data-hvd]");
    if (dd) { markDay(dd.dataset.hvd); return; }
    var b = e.target.closest && e.target.closest("button");
    if (!b) return;
    if (b.dataset.hvdur) { DUR = b.dataset.hvdur; pend = null; fillModal(); return; }
    if (b.dataset.hvo) { openModal(); return; }
    if (b.dataset.hvm) { showMap(); return; }
    if (b.dataset.hvqa) { agreeMissed(); return; }
    if (b.dataset.hvqm) { closeMiss(); showMap(); return; }
    if (b.dataset.hvv) { view = b.dataset.hvv; try { G.renderMap(); } catch (x) {} return; }
    if (b.dataset.hvr) {
      var k = b.dataset.hvr;
      if (k === "r") readWird(false); else if (k === "a") readWird(true);
      else if (k === "p") openPart(0);
      else if (k === "c") openFix();
      else if (k === "f") { var r = complete(); if (r) toast(r.msg, r.svg); }
      else if (k === "u") undo();
      else if (k === "n") newKhatma(); else if (k === "w") waitNext();
      else if (k === "m" || k === "x") { var c3 = cur0(); if (!c3 || !c3.hv) return; if (k === "m") { openMore(); return; } else { delete c3.hv.more; delete c3.hv.tp; } saveHV(); refresh(); }
    }
  });
  D.addEventListener("keydown", function (e) {
    var t = e.target;
    if ((e.key === "Enter" || e.key === " ") && t && t.dataset && t.dataset.hvd) { e.preventDefault(); markDay(t.dataset.hvd); }
  });
  function init() {
    if (typeof G.render !== "function" || typeof G.renderMap !== "function" || typeof G.chr !== "function") return false;
    var _r = G.render, _m = G.renderMap;
    G.render = function () { var r = _r.apply(this, arguments); try { upd(); } catch (e) {} return r; };
    G.renderMap = function () { var r = _m.apply(this, arguments); try { decorateMap(); } catch (e) {} return r; };
    try { upd(); } catch (e) {}
    var last = dk(nowDate());
    function tick() { if (dk(nowDate()) !== last) { last = dk(nowDate()); SC.k = ""; refresh(); } }
    setInterval(tick, 60000);
    D.addEventListener("visibilitychange", function () { if (D.visibilityState === "visible") tick(); });
    return true;
  }
  G.MHarvest = {
    active: function () { return !!cur0(); },
    today: function () { var w = todayWird(cur0()); return w ? { lo: w.lo, hi: w.hi, n: w.n, done: !!w.done, fin: !!w.fin, part: w.part || 0, rlo: w.rlo || w.lo } : null; },
    partial: openPart,
    complete: complete, undo: undo, showMap: showMap, open: openModal, close: closeModal,
    preview: function () { var c = cur0(); if (!c) return null; return ["m3", "m2", "m1"].map(function (k) { var i = planInfo(c, k); return { k: k, title: PT[k][0], icon: PT[k][1], per: i.per }; }); },
    _t: { hij: hij, tabular: tabular, season: season, segsOf: segsOf, todayWird: todayWird, monthStats: monthStats, cur0: cur0, scene: scene, mapHTML: mapHTML, pick: pick, view: function (v) { view = v; } }
  };
  if (!init()) D.addEventListener("DOMContentLoaded", init);
})(typeof window !== "undefined" ? window : this);
