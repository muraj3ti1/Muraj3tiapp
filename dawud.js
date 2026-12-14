/* تكريم الشاب داوود ألستون رحمه الله.
   • لمدة أسبوع (من ١٤ إلى ٢٠ ديسمبر ٢٠٢٦، ثم في كل سنة من ١١ إلى ١٧ ديسمبر في ذكرى استشهاده) تحلّ شرائح التكريم محل شرائح الأحاديث والآثار والشعر في الشاشة الأولى،
     وبعد انتهاء المدة تعود الشرائح الأصلية من تلقاء نفسها دون أي تعديل.
   • يظهر الشاب مرة واحدة في كل سنة (dwd1 لسنة ٢٠٢٦، ثم dwd1-السنة) ليحكي قصته مع مشهد تمثيلي صغير، ويمكن إعادتها من زر «اقرأ قصته» على الشريحة.
   • للمعاينة خارج المدة: افتح التطبيق بالرابط ‏?dawud=1 */
(function (G) {
  "use strict";
  var D = document, EN = G.LANG === "en", KEY = "dwd1";
  /* ذكرى استشهاده: ١١ ديسمبر من كل سنة. سنة ٢٠٢٦ تبقى كما هي (١٤–٢٠)، وما بعدها تبدأ يوم ١١ وتدوم أسبوعًا */
  var ANN_M = 11, ANN_D = 11;
  function H(a, e) { return EN ? e : a; }
  function $(i) { return D.getElementById(i); }

  var now = new Date(), yr = now.getFullYear(),
    from = yr === 2026 ? new Date(2026, 11, 14) : new Date(yr, ANN_M, ANN_D), to = new Date(yr, from.getMonth(), from.getDate() + 7);
  if (yr !== 2026) KEY = "dwd1-" + yr;   /* تُعرض القصة مرة جديدة كل سنة */
  var force = /[?&]dawud=1\b/.test(G.location.search || "");
  if (!force && !(now >= from && now < to)) return;

  var RM = false;
  try { RM = !!(G.matchMedia && G.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) {}
  var IMG = "img/dawud/", HB = [78.67, 37.1, 14, 9.74], PIV = "62% 98%";

  /* ===== الأنماط ===== */
  var CSS = [
    ".dwd-por{display:flex;justify-content:center;margin:-4px 0 -6px}.dwd-pb{position:relative;width:112px;aspect-ratio:1500/1100;overflow:hidden;border-radius:14px}",
    ".dwd-pbi{position:absolute;left:0;top:0;width:100%;aspect-ratio:1500/1900}.dwd-pbi img{position:absolute;display:block}.dwd-pbi .b{left:0;top:0;width:100%;height:100%}",
    ".dwd-hand{animation:dwdWv 2.2s ease-in-out infinite;left:" + HB[0] + "%;top:" + HB[1] + "%;width:" + HB[2] + "%;height:" + HB[3] + "%;transform-origin:" + PIV + "}",
    "@keyframes dwdWv{0%,100%{transform:rotate(3deg)}20%{transform:rotate(-16deg)}40%{transform:rotate(8deg)}60%{transform:rotate(-14deg)}80%{transform:rotate(5deg)}}",
    ".dwd-h{font-family:Amiri,'Noto Naskh Arabic',serif;font-size:clamp(24px,6.4vw,32px);line-height:1.6;margin:0;text-align:center;color:var(--ink)}",
    ".dwd-s{margin:0;text-align:center;color:var(--mut);font-size:17px;line-height:1.9}",
    ".dwd-go{align-self:center;font-size:19px;padding:9px 26px;border-radius:99px;margin-top:2px}",
    "#slide .dwd-vs{font-family:Amiri,'Noto Naskh Arabic',serif;text-align:center;font-size:clamp(22px,5.6vw,29px);line-height:2.1;margin:0}",
    /* نافذة القصة */
    ".dwd{position:fixed;inset:0;z-index:210;display:flex;flex-direction:column;background:#071433;color:var(--ink);opacity:0;transition:opacity .4s}.dwd.on{opacity:1}",
    ".dwd-prog{position:absolute;top:0;left:0;right:0;height:4px;background:rgba(255,255,255,.18);z-index:4;direction:ltr}.dwd-prog i{display:block;height:100%;width:0;background:#f0b84a;transition:width .4s}",
    ".dwd-x{position:absolute;top:calc(10px + env(safe-area-inset-top,0px));inset-inline-end:10px;z-index:4;width:38px;height:38px;min-width:0;padding:0;border-radius:50%;font-size:16px;line-height:1}",
    ".dwd-sc{position:relative;flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden}",
    ".dwd-sc svg{width:100%;height:100%;max-height:100%;display:block;overflow:visible}",
    ".dwd-cap{position:absolute;left:0;right:0;top:12%;padding:0 18px;text-align:center;font-family:Amiri,'Noto Naskh Arabic',serif;color:#ffd978;text-shadow:0 2px 10px rgba(0,0,0,.65);font-size:clamp(24px,6.8vw,34px);line-height:1.9;opacity:0;transform:translateY(8px);transition:opacity .7s,transform .7s;pointer-events:none}.dwd-cap.on{opacity:1;transform:none}.dwd-cap.sm{font-size:clamp(20px,5.3vw,27px)}",
    ".dwd-grp{position:relative;flex:none;width:min(560px,calc(100% - 20px));margin:0 auto;display:flex;flex-direction:column;align-items:center}",
    ".dwd-bub{position:relative;width:100%;background:var(--card,#fff);border:3px solid #f0b84a;border-radius:22px;box-shadow:0 12px 40px rgba(0,0,0,.45)}",
    ".dwd-in{padding:10px 14px 12px;max-height:46vh;overflow:auto;border-radius:19px;-webkit-overflow-scrolling:touch}",
    ".dwd-tail{position:absolute;left:calc(50% - 10px);bottom:-12px;width:20px;height:20px;background:var(--card,#fff);transform:rotate(45deg);border-right:3px solid #f0b84a;border-bottom:3px solid #f0b84a}",
    ".dwd-hd{display:flex;align-items:center;gap:8px;margin-bottom:4px}.dwd-name{background:#1e8a3c;color:#fff;border-radius:999px;padding:1px 12px;font-weight:800;font-size:14px}.dwd-cnt{font-size:12px;color:var(--mut);font-weight:700}",
    ".dwd-t{position:relative;margin:0;font-size:17px;line-height:1.9}.dwd-gh{visibility:hidden}.dwd-lv{position:absolute;inset:0}",
    ".dwd-note{margin:6px 0 0;font-size:13.5px;line-height:1.8;color:var(--mut)}.dwd-note:empty{display:none}",
    ".dwd-nav{display:flex;gap:8px;margin-top:10px}.dwd-nav button{flex:1;padding:9px 12px;font-size:16px;font-weight:700}.dwd-nav .dwd-prev{flex:0 0 auto;min-width:88px}.dwd-nav .dwd-prev[hidden]{display:none}",
    ".dwd-char{position:relative;width:min(150px,32vw);aspect-ratio:1500/1100;overflow:hidden;margin:-2px auto 0;animation:dwdPop .8s cubic-bezier(.2,1.35,.4,1) both}",
    "@keyframes dwdPop{0%{opacity:0;transform:translateY(40%) scale(.7)}60%{opacity:1}100%{opacity:1;transform:none}}",
    ".dwd-body{position:absolute;left:0;top:0;width:100%;aspect-ratio:1500/1900;transform-origin:50% 100%;animation:dwdBr 3.4s ease-in-out infinite}@keyframes dwdBr{0%,100%{transform:scaleY(1) rotate(0)}50%{transform:scaleY(1.018) rotate(.8deg)}}",
    ".dwd-body.talk{animation:dwdTk .32s ease-in-out infinite}@keyframes dwdTk{50%{transform:translateY(-1.6%) scale(1.012)}}",
    ".dwd-body img{position:absolute;display:block}.dwd-body .b{left:0;top:0;width:100%;height:100%}",
    /* مشهد التمثيل: كل طبقة تظهر في مشاهد محددة */
    "#dwdSvg .L{opacity:0;transition:opacity 1s ease}",
    "#dwdSvg[data-b='1'] .b1,#dwdSvg[data-b='2'] .b1,#dwdSvg[data-b='3'] .b1,#dwdSvg[data-b='4'] .b1,#dwdSvg[data-b='5'] .b5,#dwdSvg[data-b='6'] .b5,#dwdSvg[data-b='7'] .b7,#dwdSvg[data-b='8'] .b8,#dwdSvg[data-b='9'] .b8{opacity:1}",
    "#dwdSvg[data-b='1'] .sky1,#dwdSvg[data-b='2'] .sky1,#dwdSvg[data-b='3'] .sky1,#dwdSvg[data-b='4'] .sky1{opacity:1}",
    "#dwdSvg[data-b='5'] .sky5,#dwdSvg[data-b='6'] .sky5{opacity:1}#dwdSvg[data-b='7'] .sky7{opacity:1}#dwdSvg[data-b='8'] .sky8,#dwdSvg[data-b='9'] .sky8{opacity:1}",
    "#dwdSvg[data-b='1'] .sk,#dwdSvg[data-b='2'] .sk{opacity:1}",
    "#dwdSvg[data-b='3'] .wk,#dwdSvg[data-b='4'] .wk,#dwdSvg[data-b='5'] .wk,#dwdSvg[data-b='6'] .wk,#dwdSvg[data-b='7'] .wk{opacity:1}",
    "#dwdSvg[data-b='2'] .car{opacity:1}#dwdSvg[data-b='5'] .dcar,#dwdSvg[data-b='6'] .dcar{opacity:1}",
    "#dwdSvg[data-b='5'] .cloud,#dwdSvg[data-b='6'] .cloud{opacity:1}#dwdSvg[data-b='6'] .red{opacity:1}#dwdSvg[data-b='7'] .beam{opacity:1}",
    "#dwdSvg[data-b='8'] .stars,#dwdSvg[data-b='9'] .stars{opacity:1}#dwdSvg[data-b='7'] .rise,#dwdSvg[data-b='8'] .rise,#dwdSvg[data-b='9'] .rise{opacity:1}",
    "#dwdSvg[data-b='1'] .dw,#dwdSvg[data-b='3'] .dw,#dwdSvg[data-b='4'] .dw,#dwdSvg[data-b='5'] .dw,#dwdSvg[data-b='6'] .dw,#dwdSvg[data-b='7'] .dw{opacity:1}",
    "#dwdSvg .dw{transform-origin:150px 214px;transition:opacity 1.2s ease,transform 1s ease}",
    "#dwdSvg[data-b='1'] .dw{transform:translate(-95px,4px)}#dwdSvg[data-b='3'] .dw,#dwdSvg[data-b='4'] .dw,#dwdSvg[data-b='5'] .dw{transform:none}",
    "#dwdSvg[data-b='6'] .dw,#dwdSvg[data-b='7'] .dw{transform:translate(-18px,8px) scale(1.12)}",
    "#dwdSvg .dw .hu{opacity:0;transition:opacity .4s}#dwdSvg[data-b='6'] .dw .hu,#dwdSvg[data-b='7'] .dw .hu{opacity:1}",
    "#dwdSvg .car g.mv{animation:dwdCar 4.5s ease-out both}@keyframes dwdCar{from{transform:translateX(-120px)}to{transform:translateX(0)}}",
    "#dwdSvg[data-b='2'] .car g.mv{animation:dwdCar2 4.8s linear both}@keyframes dwdCar2{from{transform:translateX(-90px)}to{transform:translateX(520px)}}",
    "#dwdSvg .dcar g.mv{animation:dwdCar 3.6s ease-out both}",
    "#dwdSvg .red circle{animation:dwdPulse 1.1s ease-in-out infinite}@keyframes dwdPulse{50%{opacity:.25}}",
    "#dwdSvg .beam polygon{animation:dwdBeam 3s ease-in-out infinite}@keyframes dwdBeam{50%{opacity:.62}}",
    "#dwdSvg .rise circle{animation:dwdRise 3.2s ease-in infinite}@keyframes dwdRise{from{transform:translateY(0);opacity:0}15%{opacity:1}to{transform:translateY(-110px);opacity:0}}",
    "#dwdSvg .rise circle:nth-child(2){animation-delay:.7s}#dwdSvg .rise circle:nth-child(3){animation-delay:1.4s}#dwdSvg .rise circle:nth-child(4){animation-delay:2.1s}",
    "#dwdSvg .stars circle{animation:dwdTw 2.4s ease-in-out infinite}@keyframes dwdTw{50%{opacity:.25}}#dwdSvg .stars circle:nth-child(2n){animation-delay:.8s}#dwdSvg .stars circle:nth-child(3n){animation-delay:1.5s}",
    "#dwdSvg .glow{opacity:0;transition:opacity 1.4s}#dwdSvg[data-b='7'] .glow,#dwdSvg[data-b='8'] .glow,#dwdSvg[data-b='9'] .glow{opacity:1}",
    "@media(prefers-reduced-motion:reduce){.dwd-hand,.dwd-body,.dwd-char,#dwdSvg *{animation:none!important;transition:none!important}}"
  ].join("\n");
  function css() { if ($("dwdCss")) return; var s = D.createElement("style"); s.id = "dwdCss"; s.textContent = CSS; D.head.appendChild(s); }

  /* ===== شرائح التكريم (تحلّ مكان الأحاديث لمدة أسبوع) ===== */
  var VERSE = "وَلَا تَحْسَبَنَّ الَّذِينَ قُتِلُوا فِي سَبِيلِ اللَّهِ أَمْوَاتًا ۚ بَلْ أَحْيَاءٌ عِندَ رَبِّهِمْ يُرْزَقُونَ";
  var SL_AR = [{ k: "تكريم", mem: "card" }, { k: "حديث", mem: "hadith" }, { k: "آية", mem: "verse" }];
  var SL_EN = [{ k: "Tribute", mem: "card" }, { k: "Hadith", mem: "hadith" }, { k: "Verse", mem: "verse" }];
  function portrait() {
    return '<div class="dwd-por"><div class="dwd-pb"><div class="dwd-pbi"><img class="b" src="' + IMG + 'character.svg" alt=""><img class="dwd-hand" src="' + IMG + 'hand.svg" alt=""></div></div></div>';
  }
  function btn() { return '<button type="button" class="p dwd-go" data-dwd="story">🕯️ ' + H("اقرأ قصته", "Read his story") + "</button>"; }
  function memHTML(s) {
    var h = '<span class="chip">' + s.k + "</span>";
    if (s.mem === "card") {
      return h + portrait() +
        '<h2 class="dwd-h">' + H("رحم الله الشاب داوود ألستون", "May Allah have mercy on the young man Dawud Alston") + "</h2>" +
        '<p class="dwd-s">' + H("وأسكنه فسيح جناته، وإنا لله وإنا إليه راجعون.<br>نحسبه شهيدًا ولا نزكّي على الله أحدًا.", "May Allah grant him the highest Paradise. To Allah we belong and to Him we return.<br>We consider him a martyr, and Allah is his judge.") + "</p>" + btn();
    }
    if (s.mem === "hadith") {
      return h + '<p class="pre">' + H("قال رسول الله ﷺ:", "The Messenger of Allah ﷺ said:") + "</p><blockquote>" + H("«مَن قُتِلَ دُونَ دِينِهِ فَهُوَ شَهِيدٌ»", "“Whoever is killed defending his religion is a martyr.”") +
        '</blockquote><p class="post">' + H("رواه أبو داود والترمذي والنسائي من حديث سعيد بن زيد رضي الله عنه، وقال الترمذي: حسن صحيح.", "Narrated by Abu Dawud, at-Tirmidhi and an-Nasa'i from Sa'id ibn Zayd (may Allah be pleased with him). At-Tirmidhi said: hasan sahih.") + "</p>";
    }
    return h + '<p class="pre">' + H("قال الله تعالى:", "Allah the Exalted said:") + '</p><p class="dwd-vs">﴿' + VERSE + '﴾</p><p class="post">' + H("[آل عمران: ١٦٩]", "[Al Imran: 169]") + "</p>" + btn();
  }

  /* ===== مشهد التمثيل (رسم متجهي خفيف، مستوحى من مقطع MR Motion دون نسخ منه) ===== */
  function fig(x, s, robe, skin, cap) {
    return '<g transform="translate(' + x + ' 214) scale(' + s + ')"><path d="M-9 -34 L9 -34 L12 0 L-12 0Z" fill="' + robe + '"/><circle cx="0" cy="-42" r="7.5" fill="' + skin + '"/><path d="M-8 -45 A8 8 0 0 1 8 -45 L8 -48 A8 8 0 0 0 -8 -48Z" fill="' + cap + '"/></g>';
  }
  function scene() {
    var w = [fig(176, .9, "#f3efe4", "#d9a47c", "#fff"), fig(198, .8, "#e9e4d6", "#c58f66", "#f5f5f5"), fig(222, .9, "#f3efe4", "#e0b08a", "#fff"), fig(240, .7, "#f6f2e8", "#c58f66", "#fff"), fig(124, .85, "#efe9da", "#d9a47c", "#fff")].join("");
    var stars = "", i, r = [[30, 30], [78, 62], [140, 24], [210, 52], [262, 28], [330, 44], [372, 80], [58, 108], [352, 118], [300, 70], [110, 84], [236, 96]];
    for (i = 0; i < r.length; i++) stars += '<circle cx="' + r[i][0] + '" cy="' + r[i][1] + '" r="' + (i % 3 ? 1.6 : 2.2) + '" fill="#fff"/>';
    var sk = '<g fill="#8d9bb0" opacity=".85"><rect x="8" y="120" width="34" height="92"/><rect x="46" y="96" width="28" height="116"/><rect x="78" y="132" width="40" height="80"/><rect x="322" y="110" width="30" height="102"/><rect x="356" y="136" width="38" height="76"/></g>';
    return '<svg id="dwdSvg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet" data-b="1" role="img" aria-label="' + H("مشهد تمثيلي لقصة داوود", "A depiction of Dawud's story") + '">' +
      '<defs><linearGradient id="dg1" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="300"><stop offset="0" stop-color="#8ec9f5"/><stop offset="1" stop-color="#eaf5ff"/></linearGradient>' +
      '<linearGradient id="dg5" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="300"><stop offset="0" stop-color="#262a36"/><stop offset="1" stop-color="#6a5560"/></linearGradient>' +
      '<linearGradient id="dg7" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="300"><stop offset="0" stop-color="#3a3350"/><stop offset="1" stop-color="#f5d98a"/></linearGradient>' +
      '<linearGradient id="dg8" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="300"><stop offset="0" stop-color="#050d26"/><stop offset="1" stop-color="#1c2d60"/></linearGradient>' +
      '<linearGradient id="dbm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a0" stop-opacity=".12"/></linearGradient>' +
      '<pattern id="dkf" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#f4efe0"/><circle cx="2.5" cy="2.5" r="1" fill="#222"/></pattern></defs>' +
      '<rect class="L sky1" x="-300" y="-700" width="1000" height="1000" fill="url(#dg1)"/><rect class="L sky5" x="-300" y="-700" width="1000" height="1000" fill="url(#dg5)"/><rect class="L sky7" x="-300" y="-700" width="1000" height="1000" fill="url(#dg7)"/><rect class="L sky8" x="-300" y="-700" width="1000" height="1000" fill="url(#dg8)"/>' +
      '<g class="L b1"><circle cx="340" cy="52" r="20" fill="#ffd84d"/><g fill="#fff" opacity=".9"><ellipse cx="90" cy="48" rx="30" ry="9"/><ellipse cx="112" cy="42" rx="20" ry="8"/><ellipse cx="250" cy="70" rx="26" ry="7"/></g></g>' +
      '<g class="L stars">' + stars + '</g>' +
      '<g class="L b8"><path d="M330 40 A22 22 0 1 0 352 78 A17 17 0 1 1 330 40Z" fill="#ffe9a0"/></g>' +
      '<g class="L sk">' + sk + '</g>' +
      '<rect y="208" width="400" height="92" fill="#3f4652"/><rect y="204" width="400" height="8" fill="#6b7280"/><g fill="#d6d9df" opacity=".75"><rect x="20" y="262" width="34" height="4"/><rect x="100" y="262" width="34" height="4"/><rect x="180" y="262" width="34" height="4"/><rect x="260" y="262" width="34" height="4"/><rect x="340" y="262" width="34" height="4"/></g>' +
      /* المسجد */
      '<g><rect x="262" y="78" width="20" height="130" fill="#b4694f"/><path d="M262 78 A10 10 0 0 1 282 78Z" fill="#2f8f4e"/><rect x="271" y="58" width="2" height="12" fill="#e8b84a"/>' +
      '<rect x="108" y="128" width="184" height="80" fill="#b4694f"/><g stroke="#8f4e3a" stroke-width="1" opacity=".6"><path d="M108 144H292M108 160H292M108 176H292M108 192H292"/></g><rect x="104" y="124" width="192" height="6" fill="#7e432f"/>' +
      '<path d="M146 128 A54 50 0 0 1 254 128Z" fill="#2f8f4e"/><rect x="199" y="66" width="2" height="14" fill="#e8b84a"/><circle cx="200" cy="64" r="3" fill="#e8b84a"/>' +
      '<path d="M186 208 V172 A14 14 0 0 1 214 172 V208Z" fill="#5a3324"/><path class="glow" d="M186 208 V172 A14 14 0 0 1 214 172 V208Z" fill="#ffd978" opacity=".85"/>' +
      '<path d="M126 168 V150 A9 9 0 0 1 144 150 V168Z" fill="#e0f0ff"/><path d="M256 168 V150 A9 9 0 0 1 274 150 V168Z" fill="#e0f0ff"/>' +
      '<path class="glow" d="M126 168 V150 A9 9 0 0 1 144 150 V168Z M256 168 V150 A9 9 0 0 1 274 150 V168Z" fill="#ffd978"/></g>' +
      /* مصلّون */
      '<g class="L wk">' + w + "</g>" +
      /* سيارة تمرّ ثم سيارة مظلمة */
      '<g class="L car"><g class="mv"><rect x="0" y="228" width="58" height="16" rx="6" fill="#c0392b"/><rect x="12" y="217" width="32" height="14" rx="5" fill="#d8503f"/><circle cx="14" cy="246" r="6" fill="#222"/><circle cx="44" cy="246" r="6" fill="#222"/></g></g>' +
      '<g class="L dcar"><g class="mv"><rect x="14" y="228" width="62" height="16" rx="6" fill="#23252b"/><rect x="28" y="217" width="34" height="14" rx="5" fill="#2f3239"/><circle cx="30" cy="246" r="6" fill="#111"/><circle cx="62" cy="246" r="6" fill="#111"/><circle cx="16" cy="236" r="2.5" fill="#ff3b3b"/></g></g>' +
      '<g class="L red"><circle cx="30" cy="236" r="26" fill="#ff3b3b" opacity=".35"/></g>' +
      /* داوود */
      '<g class="L dw"><path d="M141 214 L146 176 L168 176 L173 214Z" fill="#3b3b42"/><rect x="154" y="176" width="4" height="38" fill="#f0b84a" opacity=".85"/><circle cx="157" cy="166" r="9" fill="#a9714c"/><path d="M148 163 A9 9 0 0 1 166 163 L169 177 L145 177Z" fill="url(#dkf)" stroke="#222" stroke-width=".6"/><path d="M149 167 Q157 178 165 167 Q157 172 149 167Z" fill="#2a1d18"/><circle cx="157" cy="168" r="6.4" fill="#a9714c"/><path d="M151 171 Q157 179 163 171 Q157 175 151 171Z" fill="#2a1d18"/>' +
      '<g class="hu"><rect x="170" y="176" width="8" height="12" rx="4" fill="#a9714c"/><rect x="172" y="164" width="4" height="14" rx="2" fill="#a9714c"/></g>' +
      '<g transform="translate(142 150)" opacity=".95"><rect width="30" height="13" rx="6.5" fill="#1b2340" stroke="#f0b84a" stroke-width="1"/><text x="15" y="10" font-family="Cairo,Tahoma,sans-serif" font-size="9" font-weight="700" fill="#fff" text-anchor="middle">' + H("داوود", "Dawud") + "</text></g></g>" +
      '<g class="L cloud"><g fill="#15171f" opacity=".92"><ellipse cx="90" cy="60" rx="70" ry="24"/><ellipse cx="150" cy="48" rx="56" ry="22"/><ellipse cx="260" cy="64" rx="76" ry="24"/><ellipse cx="330" cy="46" rx="50" ry="20"/></g></g>' +
      '<g class="L beam"><polygon points="170,0 230,0 300,208 100,208" fill="url(#dbm)" opacity=".5"/></g>' +
      '<g class="L rise"><circle cx="190" cy="150" r="2.4" fill="#ffe9a0"/><circle cx="205" cy="140" r="2" fill="#fff"/><circle cx="215" cy="152" r="2.6" fill="#ffd978"/><circle cx="198" cy="145" r="1.8" fill="#fff"/></g>' +
      "</svg>";
  }

  /* ===== نص القصة بلسانه (تمثيل تذكاري؛ الوقائع كما نقلتها وسائل الإعلام) ===== */
  var BEATS = [
    { b: 1, a: "السلام عليكم ورحمة الله. أنا داوود، واسمي الأمريكي ديفيد ألستون، شابٌّ مسلم في الحادية والعشرين من عمري.", e: "Assalamu alaikum. I am Dawud, or David Alston as Americans knew me, a Muslim young man of twenty-one.",
      n: "تمثيلٌ تذكاريّ: الكلام على لسانه من باب التكريم، والوقائع كما نقلتها وسائل الإعلام.", ne: "A commemorative depiction: the words are given to him as a tribute, and the facts are as reported by the media." },
    { b: 2, a: "كنتُ أسكن في مدينة أورورا بولاية إلينوي، وأسافر في عطلات الأسبوع إلى مدينة ميلووكي، إلى المركز الإسلامي للدعوة، حيث يخدم زوجُ أمي إمامًا.", e: "I lived in Aurora, Illinois, and travelled on weekends to Milwaukee, to the Islamic Dawah Center, where my stepfather serves as an imam." },
    { b: 3, a: "وكنتُ أحبّ خدمة بيوت الله وأهلها، فتطوّعتُ حارسًا أمنيًّا أحمي المصلّين عند باب المسجد.", e: "I loved serving the houses of Allah and their people, so I volunteered as a security guard to protect the worshippers at the mosque door." },
    { b: 4, a: "وفي ظهر يوم الجمعة، الحادي عشر من ديسمبر ٢٠٢٦، قرابة الواحدة والربع، كان المسجد غاصًّا بالمصلّين.", e: "On Friday noon, 11 December 2026, around quarter past one, the mosque was full of worshippers." },
    { b: 5, a: "وصل شابٌّ في التاسعة عشرة من عمره يحمل السلاح والكراهية، ونزل من سيارته وبدأ بإطلاق النار. وقد وصفت الشرطة ما جرى بأنه هجومٌ مستهدِفٌ للمجتمع المسلم.", e: "A nineteen-year-old arrived carrying a weapon and hatred, got out of his car and began shooting. Police described it as a targeted attack on the Muslim community." },
    { b: 6, a: "فلم أتراجع، بل تقدّمتُ لأتصدّى له وجعلتُ نفسي بينه وبين المصلّين. وقال القائمون على المركز بعدها إن الله أنقذ بذلك أرواحًا كثيرة، والفضل لله وحده.", e: "I did not back away. I stepped forward to confront him and put myself between him and the worshippers. The center's leaders later said that Allah saved many lives through this, and all credit is His alone." },
    { b: 7, a: "وفي ذلك اليوم ارتقيتُ وأنا أحمي بيتًا من بيوت الله. وقد قال النبيّ ﷺ ما تراه أمامك، فأرجو أن أكون ممّن شملتهم هذه البشرى.", e: "That day I passed away while protecting a house of Allah. The Prophet ﷺ said what you see before you, and I hope to be among those the good news covers.",
      cap: "«مَن قُتِلَ دُونَ دِينِهِ فَهُوَ شَهِيدٌ»", cape: "“Whoever is killed defending his religion is a martyr.”", n: "نحسبه كذلك ولا نزكّي على الله أحدًا.", ne: "We consider him so, and we do not declare anyone pure before Allah." },
    { b: 8, a: "وقد قال الله تعالى في الشهداء ما فيه عزاءٌ لأهلي ولكم.", e: "And Allah said of the martyrs what brings comfort to my family and to you.", cap: "﴿" + VERSE + "﴾", cape: "“Do not think of those killed in the cause of Allah as dead. Rather, they are alive with their Lord, receiving provision.” [3:169]", sm: 1 },
    { b: 9, a: "ولا أطلب منكم شيئًا إلا الدعاء. فلا تنسوني من دعائكم، ولا تنسوا أهلي وإخواني، جزاكم الله خيرًا. والسلام عليكم ورحمة الله.", e: "I ask nothing of you but your prayers. Do not forget me in your supplications, and do not forget my family and brothers. May Allah reward you. Peace be upon you.",
      n: "المصادر: تقارير الجزيرة وNBC News وABC News وWTMJ، ديسمبر ٢٠٢٦.", ne: "Sources: reports by Al Jazeera, NBC News, ABC News and WTMJ, December 2026.", last: 1 }
  ];

  var ov = null, idx = 0, tmr = 0, typing = false;
  function t(b) { return EN ? b.e : b.a; }
  function build() {
    css();
    ov = D.createElement("div"); ov.className = "dwd"; ov.id = "dwd"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-label", H("قصة الشاب داوود ألستون", "The story of Dawud Alston"));
    ov.innerHTML = '<div class="dwd-prog" aria-hidden="true"><i></i></div><button type="button" class="dwd-x" aria-label="' + H("إغلاق", "Close") + '">✕</button>' +
      '<div class="dwd-sc">' + scene() + '<div class="dwd-cap" id="dwdCap" aria-live="polite"></div></div>' +
      '<div class="dwd-grp"><div class="dwd-bub"><div class="dwd-in"><div class="dwd-hd"><span class="dwd-name">' + H("داوود", "Dawud") + '</span><span class="dwd-cnt"></span></div>' +
      '<p class="dwd-t" aria-hidden="true"><span class="dwd-gh"></span><span class="dwd-lv"></span></p><p class="sr" id="dwdSr" role="status" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)"></p><p class="dwd-note"></p>' +
      '<div class="dwd-nav"><button type="button" class="dwd-prev">' + H("السابق", "Back") + '</button><button type="button" class="dwd-next p"></button></div></div><i class="dwd-tail"></i></div>' +
      '<div class="dwd-char" aria-hidden="true"><div class="dwd-body"><img class="b" src="' + IMG + 'character.svg" alt=""><img class="dwd-hand" src="' + IMG + 'hand.svg" alt=""></div></div></div>';
    D.body.appendChild(ov); D.body.style.overflow = "hidden";
    requestAnimationFrame(function () { ov && ov.classList.add("on"); });
    ov.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button");
      if (b && b.classList.contains("dwd-x")) close();
      else if (b && b.classList.contains("dwd-next")) next();
      else if (b && b.classList.contains("dwd-prev")) go(idx - 1);
      else if (typing && e.target.closest && e.target.closest(".dwd-bub")) endTyping();
    });
    D.addEventListener("keydown", onKey, true);
  }
  function onKey(e) {
    if (!ov) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); close(); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); e.stopImmediatePropagation(); if (e.key === (EN ? "ArrowRight" : "ArrowLeft")) next(); else go(idx - 1); }
  }
  function endTyping() {
    if (!typing) return; clearInterval(tmr); typing = false;
    ov.querySelector(".dwd-lv").textContent = t(BEATS[idx]);
    ov.querySelector(".dwd-body").classList.remove("talk");
  }
  function go(i) {
    if (!ov) return;
    if (i < 0) i = 0;
    if (i >= BEATS.length) { close(); return; }
    idx = i; var b = BEATS[i], txt = t(b), n = 0, cap = ov.querySelector("#dwdCap");
    clearInterval(tmr);
    ov.querySelector("#dwdSvg").setAttribute("data-b", b.b);
    cap.classList.remove("on", "sm");
    setTimeout(function () {
      if (!ov || idx !== i) return;
      if (b.cap) { cap.textContent = EN ? b.cape : b.cap; if (b.sm) cap.classList.add("sm"); cap.classList.add("on"); }
    }, b.cap ? 700 : 0);
    ov.querySelector(".dwd-gh").textContent = txt; ov.querySelector(".dwd-lv").textContent = ""; ov.querySelector("#dwdSr").textContent = txt;
    ov.querySelector(".dwd-note").textContent = b.n ? (EN ? b.ne : b.n) : "";
    ov.querySelector(".dwd-cnt").textContent = (EN ? String(i + 1) : String(i + 1).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".charAt(+d); })) + " / " + (EN ? BEATS.length : String(BEATS.length).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".charAt(+d); }));
    ov.querySelector(".dwd-prog i").style.width = ((i + 1) / BEATS.length * 100) + "%";
    ov.querySelector(".dwd-prev").hidden = i === 0;
    ov.querySelector(".dwd-next").textContent = b.last ? H("آمين 🤲", "Ameen 🤲") : H("التالي", "Next");
    var body = ov.querySelector(".dwd-body");
    if (RM) { ov.querySelector(".dwd-lv").textContent = txt; typing = false; return; }
    typing = true; body.classList.add("talk");
    tmr = setInterval(function () { n += 2; ov.querySelector(".dwd-lv").textContent = txt.slice(0, n); if (n >= txt.length) endTyping(); }, 24);
  }
  function next() { if (typing) { endTyping(); return; } if (BEATS[idx].last) { close(); return; } go(idx + 1); }
  function close() {
    if (!ov) return; clearInterval(tmr); typing = false;
    D.removeEventListener("keydown", onKey, true);
    var o = ov; ov = null; o.classList.remove("on"); setTimeout(function () { try { o.remove(); } catch (e) {} }, 420);
    D.body.style.overflow = "";
  }
  function open() {
    if (ov) return;
    try { localStorage.setItem(KEY, "1"); } catch (e) {}
    build(); go(0);
    try { ov.querySelector(".dwd-next").focus({ preventScroll: true }); } catch (e) {}
  }

  /* ===== التركيب: استبدال الشرائح، ثم عرض القصة مرة واحدة ===== */
  function seen() { try { return !!localStorage.getItem(KEY); } catch (e) { return true; } }
  function introOn() { var i = $("intro"); return !!(i && !i.classList.contains("hide")); }
  function busy() { return !!(ov || D.querySelector(".gt.on") || D.querySelector(".tjg:not(.hide)")); }
  function init() {
    if (!G.INTRO_SL || !G.INTRO_EN || typeof G.introHTML !== "function") return false;
    css();
    var _ih = G.introHTML;
    G.introHTML = function (s) { return s && s.mem ? memHTML(s) : _ih(s); };
    G.INTRO_SL.length = 0; SL_AR.forEach(function (x) { G.INTRO_SL.push(x); });
    G.INTRO_EN.length = 0; SL_EN.forEach(function (x) { G.INTRO_EN.push(x); });
    try { G.introGo(0, 1, 1); } catch (e) {}
    D.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-dwd]");
      if (b) { e.preventDefault(); open(); }
    }, true);
    var tries = 0, iv = setInterval(function () {
      tries++;
      if ((seen() && !force) || tries > 400) return clearInterval(iv);
      if (introOn() && !busy()) { clearInterval(iv); setTimeout(function () { if (introOn() && !busy()) open(); }, 1200); }
    }, 800);
    return true;
  }
  G.MDawud = { open: open };
  if (!init()) D.addEventListener("DOMContentLoaded", init);
})(typeof window !== "undefined" ? window : this);
