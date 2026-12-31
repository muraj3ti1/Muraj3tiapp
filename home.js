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
    ".hm-who{position:absolute;bottom:0;left:50%;height:236px;aspect-ratio:730/578;transform:translateX(-50%)}.hm-who>img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:bottom}" +
    ".hm-who>.hm-h{inset:auto;left:83.7%;top:46.7%;width:16.4%;height:auto;transform-origin:50% 95%;animation:hmW 4s ease-in-out infinite}@keyframes hmW{0%,55%,100%{transform:rotate(0)}65%,85%{transform:rotate(15deg)}75%,95%{transform:rotate(-8deg)}}" +
    ".hm-s{position:absolute;color:var(--g);animation:hmT 2.6s ease-in-out infinite}@keyframes hmT{50%{opacity:.25;transform:scale(.6)}}" +
    ".hm-name{position:relative;z-index:2;margin:-14px 0 -13px;padding:3px 24px 7px;border-radius:99px;font:900 16px/1.9 CairoBlk,sans-serif;color:var(--ink);background:linear-gradient(var(--g2),var(--g));box-shadow:0 8px 20px rgba(0,0,0,.35);white-space:nowrap}.hm-name.off{display:none}" +
    "#intro .stage{z-index:1}#intro #slide{--card:#fffaf0;--mut:#57627e;--line:color-mix(in srgb,var(--g) 55%,transparent);--acc:var(--ink);--acc2:color-mix(in srgb,var(--g) 28%,#fff);color:var(--ink);background:var(--card);min-height:260px;padding-top:30px;border:0;border-radius:30px;box-shadow:0 0 0 2px var(--g),0 0 0 7px var(--deep),0 0 0 8px color-mix(in srgb,var(--g) 45%,transparent),0 22px 44px rgba(0,0,0,.4)}" +
    "#intro .stage{padding:0 8px;box-sizing:border-box}#intro #slide .chip{font-family:CairoBlk,sans-serif}" +
    "#intro .cta{margin-top:24px;width:min(100%,340px);border:0;border-radius:99px;padding:13px;font:900 21px/1.8 CairoBlk,sans-serif;color:var(--ink)!important;background:linear-gradient(var(--g2),var(--g))!important;box-shadow:0 12px 28px color-mix(in srgb,var(--g) 35%,transparent)}" +
    "@media(prefers-reduced-motion:reduce){.hm-h,.hm-s{animation:none!important}}";
  D.head.appendChild(css);
  /* الشخصية كاملة (مع اليد الملوّحة) داخل القوس */
  var inside = D.createElement("style");
  inside.textContent = "#intro .hm{--h:clamp(104px,20vh,190px);width:calc(var(--h)*1.36)}#intro .hm-arch{inset:0}#intro .hm-who{height:84%;transform:translateX(-54%)}";
  D.head.appendChild(inside);
  css.textContent += "#intro.fem .hm-who>.hm-h{left:77.9%;top:40.8%;width:22.2%;transform-origin:46.8% 94%}";
  css.textContent +=
    "#intro{height:100vh;height:100dvh;min-height:0;box-sizing:border-box;overflow-y:auto;padding:calc(10px + env(safe-area-inset-top,0px)) 16px calc(16px + env(safe-area-inset-bottom,0px))}#intro.hide{display:none}#intro>*{flex-shrink:0}" +
    "#intro .itl{margin-top:10px;font-size:clamp(24px,7vw,32px)}#intro .hm-rule{margin:0 0 4px}" +
    "#intro .hm{--h:clamp(96px,19vh,180px);height:var(--h);width:calc(var(--h)*1.32)}#intro .hm.off{display:none}#intro .hm-arch{inset:0 8%;box-shadow:0 0 24px color-mix(in srgb,var(--g) 30%,transparent),inset 0 0 0 4px var(--deep)}#intro .hm-who{height:94%}#intro .hm-s{font-size:14px!important}" +
    "#intro .hm-name{margin:-10px 0 -9px;padding:0 18px 3px;font-size:13px}" +
    "#intro .stage{flex:1 1 0;min-height:150px;display:flex;padding:0 8px 8px}#intro #slide{flex:1;min-height:0;overflow-y:auto;padding:18px 14px 12px;gap:8px;justify-content:safe center}#intro #slide>*{flex-shrink:0}" +
    "#intro .cta{margin-top:12px;padding:7px;font-size:19px}";
  /* الشخصية كاملةً داخل القوس */
  css.textContent += "#intro .hm{--h:clamp(96px,19vh,180px)}#intro .hm-arch{inset:0}#intro .hm-who{height:86%}";
  /* يصغّر نص الشريحة حتى تتسع في الشاشة دون نزول */
  function fit() {
    var kids = [].slice.call(slide.children), k = 1;
    function set() { kids.forEach(function (c) { c.style.zoom = k; }); }
    set();
    while (slide.clientHeight && slide.scrollHeight > slide.clientHeight + 1 && k > 0.62) { k -= 0.04; set(); }
    slide.scrollTop = 0;
  }
  new MutationObserver(fit).observe(slide, { childList: true });
  G.addEventListener("resize", fit);
  new MutationObserver(fit).observe(intro, { attributes: true, attributeFilter: ["class"] });
  if (D.fonts) D.fonts.ready.then(fit);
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
        ? '<img src="img/family/bayan-presenter.webp" alt="بيان"><img class="hm-h" src="img/family/bayan-hand.webp" alt="">'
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
  G.MHomeReady = true; D.documentElement.classList.add("hm-ready");
})(window);
