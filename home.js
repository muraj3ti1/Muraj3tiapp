/* الشاشة الرئيسية: واجهة داكنة فاخرة، أمجد يقدّم الشرائح للرجال وبيان للنساء. */
(function (G) {
  "use strict";
  var D = document, intro = D.getElementById("intro"), slide = D.getElementById("slide");
  if (!intro || !slide || typeof G.introHTML !== "function") return;
  var css = D.createElement("style");
  css.textContent =
    "@font-face{font-family:CairoBlk;src:url(img/family/cairo-black.ttf);font-weight:900;font-display:swap}" +
    "#intro{min-height:100dvh;--g:#f2c14e;--g2:#ffe6a3;--deep:#050f2c;--mid:#14336f;--ink:#0d1b3d;gap:0;color:#fff;background:radial-gradient(90% 45% at 50% 22%,var(--mid),transparent 70%),var(--deep)}" +
    "#intro.fem{--g:#f0a8bd;--g2:#ffdbe6;--deep:#2a0d33;--mid:#8a3470;--ink:#45163f}" +
    "#intro>div:first-child button{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);color:#fff;border-radius:14px}" +
    "#intro .itl{color:var(--g2);text-shadow:0 0 24px color-mix(in srgb,var(--g) 45%,transparent)}" +
    ".hm-rule{display:flex;align-items:center;gap:8px;color:var(--g);font-size:11px;margin:2px 0 12px}.hm-rule:before,.hm-rule:after{content:'';width:80px;height:1px;background:linear-gradient(90deg,transparent,var(--g))}.hm-rule:after{transform:scaleX(-1)}" +
    ".hm{position:relative;width:min(100%,330px);height:250px}.hm.off{display:none}" +
    ".hm-arch{position:absolute;inset:0 34px;border:2px solid var(--g);border-bottom:0;border-radius:200px 200px 0 0;background:radial-gradient(circle at 50% 45%,color-mix(in srgb,var(--mid) 85%,#fff),transparent 72%);box-shadow:0 0 34px color-mix(in srgb,var(--g) 30%,transparent),inset 0 0 0 7px var(--deep),inset 0 0 0 8px color-mix(in srgb,var(--g) 40%,transparent)}" +
    ".hm-who{position:absolute;bottom:0;left:50%;height:236px;aspect-ratio:595/538;transform:translateX(-50%)}.hm-who>img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:bottom}" +
    ".hm-who>.hm-h{inset:auto;left:80%;top:47.5%;width:18.5%;height:auto;transform-origin:50% 95%;animation:hmW 4s ease-in-out infinite}@keyframes hmW{0%,55%,100%{transform:rotate(0)}65%,85%{transform:rotate(15deg)}75%,95%{transform:rotate(-8deg)}}" +
    ".hm-s{position:absolute;color:var(--g);animation:hmT 2.6s ease-in-out infinite}@keyframes hmT{50%{opacity:.25;transform:scale(.6)}}" +
    ".hm-name{position:relative;z-index:2;margin:-14px 0 -13px;padding:3px 24px 7px;border-radius:99px;font:900 16px/1.9 CairoBlk,sans-serif;color:var(--ink);background:linear-gradient(var(--g2),var(--g));box-shadow:0 8px 20px rgba(0,0,0,.35);white-space:nowrap}.hm-name.off{display:none}" +
    "#intro .stage{z-index:1}#intro #slide{--card:#fffaf0;--mut:#57627e;--line:color-mix(in srgb,var(--g) 55%,transparent);--acc:var(--ink);--acc2:color-mix(in srgb,var(--g) 28%,#fff);color:var(--ink);background:var(--card);min-height:260px;padding-top:30px;border:0;border-radius:30px;box-shadow:0 0 0 2px var(--g),0 0 0 7px var(--deep),0 0 0 8px color-mix(in srgb,var(--g) 45%,transparent),0 22px 44px rgba(0,0,0,.4)}" +
    "#intro .stage{padding:0 8px;box-sizing:border-box}#intro #slide .chip{font-family:CairoBlk,sans-serif}" +
    "#intro .cta{margin-top:24px;width:min(100%,340px);border:0;border-radius:99px;padding:13px;font:900 21px/1.8 CairoBlk,sans-serif;color:var(--ink)!important;background:linear-gradient(var(--g2),var(--g))!important;box-shadow:0 12px 28px color-mix(in srgb,var(--g) 35%,transparent)}" +
    "@media(prefers-reduced-motion:reduce){.hm-h,.hm-s{animation:none!important}}";
  D.head.appendChild(css);
  var stage = slide.parentNode, rule = D.createElement("div"), box = D.createElement("div"), name = D.createElement("div"), shown = "", last = null;
  rule.className = "hm-rule"; rule.textContent = "◆"; box.className = "hm"; name.className = "hm-name";
  [rule, box, name].forEach(function (e) { intro.insertBefore(e, stage); });

  function girl() {
    try { return ((G.MPROF && G.MPROF.ch()) || (G.S && G.S.ch)) === "girl"; } catch (e) { return false; }
  }
  function paint(s) {
    var f = girl(), en = D.documentElement.lang === "en", who = f ? "bayan" : "amjad";
    intro.classList.toggle("fem", f);
    var mem = !!(s && s.mem);   /* شرائح التكريم تُعرض وحدها بلا مقدّم */
    box.classList.toggle("off", mem); name.classList.toggle("off", mem);
    if (shown !== who) {
      shown = who;
      var st = [["6%", "22%", 20, 0], ["87%", "14%", 26, .8], ["91%", "62%", 14, 1.5], ["3%", "68%", 16, 1.1]].map(function (p) {
        return '<span class="hm-s" style="left:' + p[0] + ";top:" + p[1] + ";font-size:" + p[2] + "px;animation-delay:" + p[3] + 's">' + (f ? "✿" : "✦") + "</span>";
      }).join("");
      box.innerHTML = '<div class="hm-arch"></div>' + st + '<div class="hm-who">' + (f
        ? '<img src="img/guide/bayan.webp" alt="بيان" onerror="this.outerHTML=\'<span style=font-size:96px;display:grid;place-items:center;height:100%>🌸</span>\'">'
        : '<img src="img/family/amjad-presenter.webp" alt="أمجد"><img class="hm-h" src="img/family/amjad-hand.webp" alt="">') + "</div>";
    }
    var hadith = s && /حديث|Hadith/.test(s.k), poem = s && s.v;
    var what = en ? (poem ? "a poem" : hadith ? "a hadith" : "words of light") : (poem ? "أبيات من الشعر" : hadith ? "حديثًا شريفًا" : "كلمات من نور");
    name.textContent = en ? (f ? "Bayan 🌸 brings you " : "Amjad ✨ brings you ") + what
      : (f ? "بيان تقدّم لكِ " + what + " 🌸" : "أمجد يقدّم لك " + what + " ✨");
  }
  var base = G.introHTML;
  G.introHTML = function (s) { last = s; paint(s); return base(s); };
  var hb = D.getElementById("homeBtn");
  if (hb) hb.addEventListener("click", function () { paint(last); });
  try { G.introGo(G.iSi || 0, 1, 1); } catch (e) { paint(null); }
})(window);
