/* الهدية الكبيرة: تظهر مرة واحدة عند أول دخول، وتُفتح بضغطتين فتنكشف بطاقات الشيوخ الجدد.
   المستخدم القديم: كما هي. المستخدم الجديد: هدية واحدة تجمع كل الشيوخ، تظهر عند أول ضغطة على «اختباري»،
   وتُلغى له الهدايا المنفصلة. أعلام التخزين: ikBigGift، وmnew (1 = مستخدم جديد). */
(function (G) {
  "use strict";
  var D = document, KEY = "ikBigGift", IDS = ["afasy", "maher", "dosari", "ayyub", "abkar", "nufais"];
  function $(i) { return D.getElementById(i); }
  /* يُحدَّد مرة واحدة: جديد = لا خطة محفوظة ولا جولة ولا هدية سابقة على هذا الجهاز */
  var FRESH = false;
  try {
    if (localStorage.getItem("mnew") === null)
      localStorage.setItem("mnew", ["muraja3a1", "mtour1", KEY].some(function (k) { return localStorage.getItem(k) !== null; }) ? "0" : "1");
    FRESH = localStorage.getItem("mnew") === "1";
    if (FRESH) ["ikGiftLu", "ikGiftHa", "ikGiftHu", "hmGift"].forEach(function (k) { localStorage.setItem(k, "1"); });
  } catch (e) {}
  if (FRESH) IDS = IDS.concat(["luhaidan", "haitham", "husary", "humaid"]);
  function seen() { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return true; } }
  function shown(id) { var e = $(id); return !!(e && !e.classList.contains("hide")); }
  function calm() { return !!(G.matchMedia && G.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  /* هل الشاشة هادئة؟ (لا شرح ولا نافذة فوق التطبيق) */
  function free() {
    if (D.hidden || !shown("mainWrap") || shown("setup")) return false;
    if (G.MTourPending && G.MTourPending()) return false;
    if (D.querySelector(".gt, .sf-pl, .zn-ov, .tjg:not(.hide), .mq.on, .dwd.on")) return false;
    return !["hvM", "offAsk", "flexNote", "onb", "auth", "acct", "stg", "fam"].some(shown);
  }

  var CSS =
    ".ikbg{position:fixed;inset:0;z-index:190;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;align-items:center;direction:rtl;text-align:center;padding:calc(16px + env(safe-area-inset-top,0px)) 14px calc(20px + env(safe-area-inset-bottom,0px));background:radial-gradient(circle at 50% 38%,#173a80,#061230 55%,#02081a);color:#f5d27a;opacity:0;transition:opacity .4s}.ikbg.on{opacity:1}" +
    ".ikbg-in{margin:auto 0;width:100%;max-width:560px;display:flex;flex-direction:column;align-items:center}" +
    ".ikbg h2{margin:0 0 4px;font-size:clamp(22px,6.4vw,30px);line-height:1.6;color:#ffe6a3}.ikbg p{margin:0;color:#c5d0e6;font-size:15px}" +
    ".ikbg-x{position:absolute;top:calc(10px + env(safe-area-inset-top,0px));left:12px;width:auto;margin:0;padding:8px 14px;border:1px solid rgba(245,210,122,.45);border-radius:99px;background:transparent;color:#f5d27a;font:inherit;font-size:13px;cursor:pointer;z-index:3}" +
    ".ikbg-box{position:relative;width:min(78vw,300px);margin:26px 0 6px;padding:0;border:0;background:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}" +
    ".ikbg-box svg{display:block;width:100%;overflow:visible;filter:drop-shadow(0 18px 22px rgba(0,0,0,.55))}" +
    ".ikbg-float{animation:ikbgF 2.8s ease-in-out infinite}@keyframes ikbgF{50%{transform:translateY(-10px)}}" +
    ".ikbg-lid{transform-box:fill-box;transform-origin:50% 100%;transition:transform .8s cubic-bezier(.3,.7,.3,1.2),opacity .5s .35s}" +
    ".ikbg-box.tap svg{animation:ikbgS .55s}@keyframes ikbgS{20%{transform:rotate(-7deg)}40%{transform:rotate(6deg)}60%{transform:rotate(-4deg)}80%{transform:rotate(3deg)}}" +
    ".ikbg-box.open .ikbg-float{animation:none}.ikbg-box.open .ikbg-lid{transform:translateY(-150px) rotate(-24deg);opacity:0}" +
    ".ikbg-ray{position:absolute;left:50%;top:40%;width:190vmax;height:190vmax;margin:-95vmax;border-radius:50%;pointer-events:none;opacity:0;background:repeating-conic-gradient(rgba(255,214,112,.2) 0 7deg,transparent 7deg 20deg);-webkit-mask:radial-gradient(#000,transparent 45%);mask:radial-gradient(#000,transparent 45%);transition:opacity .5s;z-index:-1}" +
    ".ikbg-box.open .ikbg-ray{opacity:1;animation:ikbgR 14s linear infinite}@keyframes ikbgR{to{transform:rotate(1turn)}}" +
    ".ikbg-cf{position:absolute;left:50%;top:40%;width:9px;height:13px;border-radius:2px;pointer-events:none;animation:ikbgC 1.1s cubic-bezier(.15,.7,.4,1) forwards}@keyframes ikbgC{to{transform:translate(var(--x),var(--y)) rotate(var(--r));opacity:0}}" +
    ".ikbg-hint{font-weight:800;font-size:18px!important;color:#ffe6a3!important;margin-top:8px!important}" +
    ".ikbg-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;width:100%;margin:18px 0 4px}@media(min-width:520px){.ikbg-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}" +
    ".ikbg-c{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;margin:0;padding:8px 8px 10px;font:inherit;cursor:pointer;color:#f5b83d;border:2px solid #b98a2e;border-radius:80px 80px 16px 16px;background:radial-gradient(circle at 50% 0,#12306b,#041029 78%);animation:ikbgD .6s cubic-bezier(.2,.8,.3,1.15) both}" +
    "@keyframes ikbgD{from{opacity:0;transform:translateY(-70px) scale(.35) rotate(-9deg)}}" +
    ".ikbg-c img{width:100%;aspect-ratio:1/1.08;object-fit:cover;border-radius:70px 70px 10px 10px;border:1px solid rgba(245,184,61,.5)}" +
    ".ikbg-c b{font-size:15px;line-height:1.5}.ikbg-c i{font-style:normal;font-size:12px;color:#c5d0e6}" +
    ".ikbg-c[aria-pressed=true]{border-color:#ffe6a3;box-shadow:0 0 0 3px rgba(245,184,61,.6),0 10px 26px rgba(245,184,61,.35)}" +
    ".ikbg-go{width:100%;max-width:340px;margin:14px 0 0;padding:13px;border:0;border-radius:99px;font:inherit;font-weight:800;font-size:16px;cursor:pointer;color:#2a1a05;background:linear-gradient(#ffe9a8,#f5b83d)}.ikbg-go:disabled{opacity:.45;cursor:default}" +
    ".ikbg button:focus-visible{outline:3px solid #fff;outline-offset:3px}" +
    "@media(prefers-reduced-motion:reduce){.ikbg *{animation:none!important;transition:none!important}}";

  var BOX =
    '<span class="ikbg-float" style="display:block"><svg viewBox="0 0 300 290" aria-hidden="true"><defs>' +
    '<linearGradient id="ikbgV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0c2a66"/><stop offset=".45" stop-color="#2456b8"/><stop offset="1" stop-color="#0a2053"/></linearGradient>' +
    '<linearGradient id="ikbgG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#f5b83d"/><stop offset="1" stop-color="#9c6b15"/></linearGradient></defs>' +
    '<rect x="42" y="128" width="216" height="150" rx="12" fill="url(#ikbgV)" stroke="#f5b83d" stroke-width="2.5"/>' +
    '<g fill="none" stroke="#f5b83d" stroke-opacity=".45" stroke-width="1.6"><g transform="translate(86 204)"><rect x="-23" y="-23" width="46" height="46"/><rect x="-23" y="-23" width="46" height="46" transform="rotate(45)"/></g><g transform="translate(214 204)"><rect x="-23" y="-23" width="46" height="46"/><rect x="-23" y="-23" width="46" height="46" transform="rotate(45)"/></g></g>' +
    '<rect x="132" y="128" width="36" height="150" fill="url(#ikbgG)"/>' +
    '<g class="ikbg-lid"><rect x="28" y="92" width="244" height="46" rx="10" fill="url(#ikbgV)" stroke="#f5b83d" stroke-width="2.5"/><rect x="132" y="92" width="36" height="46" fill="url(#ikbgG)"/>' +
    '<g fill="url(#ikbgG)" stroke="#8a5d12" stroke-width="2"><path d="M150 92C120 30 62 22 66 62C70 96 124 96 150 92Z"/><path d="M150 92C180 30 238 22 234 62C230 96 176 96 150 92Z"/><ellipse cx="150" cy="88" rx="19" ry="15"/></g></g></svg></span>';

  function show() {
    if ($("ikBig") || !G.Ikhtibar || !G.Ikhtibar.reciters) return;
    if (!$("ikbgCss")) { var st = D.createElement("style"); st.id = "ikbgCss"; st.textContent = CSS; D.head.appendChild(st); }
    var o = D.createElement("div"), prev = D.body.style.overflow, lastFocus = D.activeElement, pick = "", last = 0, opened = false;
    o.id = "ikBig"; o.className = "ikbg"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-labelledby", "ikbgT");
    o.innerHTML = '<button type="button" class="ikbg-x">تخطّي</button><div class="ikbg-in"><h2 id="ikbgT">لك هدية في «اختباري»</h2><p>' + (FRESH ? "عشرة شيوخ" : "ستة شيوخ جدد") + ' بانتظارك</p>' +
      '<button type="button" class="ikbg-box" aria-label="افتح الهدية بضغطتين"><span class="ikbg-ray"></span>' + BOX + '</button><p class="ikbg-hint" aria-live="polite">اضغط مرتين لفتح الهدية 👆</p></div>';
    D.body.appendChild(o); D.body.style.overflow = "hidden";
    requestAnimationFrame(function () { o.classList.add("on"); });
    var box = o.querySelector(".ikbg-box");
    o.tabIndex = -1; o.style.outline = "none"; o.focus();
    function done() { try { localStorage.setItem(KEY, "1"); } catch (e) {} }
    function close() {
      done(); D.removeEventListener("keydown", key); D.body.style.overflow = prev;
      o.classList.remove("on"); setTimeout(function () { o.remove(); if (lastFocus && lastFocus.focus) lastFocus.focus(); }, 400);
    }
    function key(e) { if (e.key === "Escape") close(); }
    D.addEventListener("keydown", key);
    function cards() {
      var list = G.Ikhtibar.reciters(IDS), w = o.querySelector(".ikbg-in");
      w.innerHTML = '<h2 id="ikbgT">' + (FRESH ? "شيوخك" : "شيوخك الجدد") + '</h2><p>اختر من تحب أن تسمع منه</p><div class="ikbg-grid">' + list.map(function (r, i) {
        return '<button type="button" class="ikbg-c" data-id="' + r.id + '" aria-pressed="false" style="animation-delay:' + (i * .13).toFixed(2) + 's"><img src="' + r.img + '" alt=""><b>' + r.name + '</b><i>' + r.sub + '</i></button>';
      }).join("") + '</div><button type="button" class="ikbg-go" disabled>اختر شيخًا</button>';
      o.scrollTop = 0;
      var go = w.querySelector(".ikbg-go");
      [].forEach.call(w.querySelectorAll(".ikbg-c"), function (c) {
        c.addEventListener("click", function () {
          pick = c.dataset.id;
          [].forEach.call(w.querySelectorAll(".ikbg-c"), function (x) { x.setAttribute("aria-pressed", x === c); });
          go.disabled = false; go.textContent = "ابدأ مع الشيخ " + c.querySelector("b").textContent;
        });
      });
      go.addEventListener("click", function () {
        G.Ikhtibar.choose(pick); close();
        var t = D.querySelector('nav button[data-t="test"]'); if (t) t.click();
      });
      o.focus();
      o.querySelector(".ikbg-x").textContent = "إغلاق";
    }
    function open() {
      if (opened) return; opened = true; done();
      try { if (navigator.vibrate) navigator.vibrate([20, 60, 40]); } catch (e) {}
      box.classList.remove("tap"); box.classList.add("open");
      if (calm()) return cards();
      var cols = ["#f5b83d", "#ffe9a8", "#ffffff", "#5b8dee", "#5ddcb9"], i, a, d, s;
      for (i = 0; i < 44; i++) {
        a = Math.PI * 2 * i / 44; d = 90 + Math.random() * 190; s = D.createElement("span"); s.className = "ikbg-cf";
        s.style.cssText = "background:" + cols[i % 5] + ";--x:" + (Math.cos(a) * d).toFixed(0) + "px;--y:" + (Math.sin(a) * d - 40).toFixed(0) + "px;--r:" + ((Math.random() - .5) * 900).toFixed(0) + "deg";
        box.appendChild(s);
      }
      setTimeout(cards, 1300);
    }
    box.addEventListener("click", function (e) {
      var now = Date.now();
      if (e.detail === 0 || now - last < 500) return open();   /* لوحة المفاتيح تفتح مباشرة */
      last = now; box.classList.remove("tap"); void box.offsetWidth; box.classList.add("tap");
      if (!opened) o.querySelector(".ikbg-hint").textContent = "ضغطة أخرى بسرعة…";
    });
    o.querySelector(".ikbg-x").addEventListener("click", close);
  }

  /* ننتظر حتى تبقى الشاشة هادئة نحو ٣ ثوانٍ متصلة، فلا نسبق شرحًا على وشك البدء */
  if (FRESH) {
    D.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest('nav button[data-t="test"]');
      if (!b || !e.isTrusted || seen() || D.querySelector(".gt")) return;
      setTimeout(show, 250);
    });
  } else if (!seen()) {
    var calmTicks = 0, iv = setInterval(function () {
      if (seen()) return clearInterval(iv);
      calmTicks = free() ? calmTicks + 1 : 0;
      if (calmTicks >= 4) { clearInterval(iv); show(); }
    }, 800);
  }
  G.MBigGift = { show: show };
})(window);
