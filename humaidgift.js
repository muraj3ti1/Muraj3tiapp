/* هدية الشيخ أحمد طالب بن حميد: تظهر مرة واحدة. بابان بخاتم ذهبي يُفتحان على صورة الشيخ. علم التخزين: hmGift */
(function (G) {
  "use strict";
  var D = document, KEY = "hmGift";
  function $(i) { return D.getElementById(i); }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return "1"; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function shown(id) { var e = $(id); return !!(e && !e.classList.contains("hide")); }
  function free() {
    if (D.hidden || !shown("mainWrap") || shown("setup") || (G.MTourPending && G.MTourPending())) return false;
    if (D.querySelector(".ikbg, .rn, .gt, .sf-pl, .zn-ov, .tjg:not(.hide), .mq.on, .dwd.on")) return false;
    return !["hvM", "offAsk", "flexNote", "onb", "auth", "acct", "stg", "fam"].some(shown);
  }
  var CSS =
    ".hmg{position:fixed;inset:0;z-index:195;overflow:auto;display:flex;direction:rtl;text-align:center;padding:calc(16px + env(safe-area-inset-top,0px)) 16px calc(16px + env(safe-area-inset-bottom,0px));background:radial-gradient(circle at 50% 35%,#15356f,#061230 60%,#02081a);color:#f5d27a}" +
    ".hmg-in{margin:auto;width:100%;max-width:340px}.hmg h2{margin:0;font-family:'Amiri',serif;font-size:30px;line-height:1.7;color:#ffe6a3}.hmg p{margin:4px 0;color:#c5d0e6;font-size:14px;line-height:1.8}" +
    ".hmg-arch{position:relative;width:min(70vw,260px,38vh);aspect-ratio:1/1.3;margin:14px auto;border:2px solid #f5b83d;border-radius:50% 50% 14px 14px/38% 38% 14px 14px;overflow:hidden;perspective:800px;box-shadow:0 0 46px rgba(245,184,61,.3)}" +
    ".hmg-arch img{width:100%;height:100%;object-fit:cover;object-position:50% 20%}" +
    ".hmg-d{position:absolute;top:0;bottom:0;width:50.5%;background:#0b2253 conic-gradient(from 45deg,rgba(245,184,61,.2) 25%,transparent 0 50%,rgba(245,184,61,.2) 0 75%,transparent 0) 0 0/34px 34px;transition:transform 1.3s cubic-bezier(.6,0,.2,1)}" +
    ".hmg-d.r{right:0;transform-origin:right;border-left:2px solid #f5b83d}.hmg-d.l{left:0;transform-origin:left}" +
    ".hmg-seal{position:absolute;left:50%;top:55%;width:92px;height:92px;margin:-46px;padding:0;border:0;background:none;cursor:pointer;color:#2a1a05;font:800 15px/1 inherit;font-family:inherit;transition:opacity .4s,transform .4s}" +
    ".hmg-seal:before,.hmg-seal:after{content:'';position:absolute;inset:13px;background:#f5b83d;z-index:-1}.hmg-seal:after{transform:rotate(45deg)}.hmg-seal{z-index:2;isolation:isolate}" +
    ".hmg.open .hmg-d.r{transform:rotateY(105deg)}.hmg.open .hmg-d.l{transform:rotateY(-105deg)}.hmg.open .hmg-seal{opacity:0;transform:scale(1.8) rotate(90deg);pointer-events:none}" +
    ".hmg-more{opacity:0;visibility:hidden;transition:opacity .6s .9s,visibility 0s .9s}.hmg.open .hmg-more{opacity:1;visibility:visible}" +
    ".hmg button.b{display:block;width:100%;margin:9px 0 0;padding:12px;border-radius:99px;font:inherit;font-weight:800;cursor:pointer;border:1px solid #f5b83d;background:none;color:#f5d27a}.hmg button.p1{background:#f5b83d;color:#2a1a05}" +
    ".hmg button.x{margin:10px 0 0;padding:8px 18px;width:auto;border:0;background:none;color:#c5d0e6;font:inherit;cursor:pointer;text-decoration:underline}.hmg button:focus-visible{outline:3px solid #fff}" +
    "@media(prefers-reduced-motion:reduce){.hmg *{transition:none!important}}";
  function show() {
    if ($("hmGiftO") || !G.Ikhtibar) return;
    var st = D.createElement("style"), o = D.createElement("div"), prev = D.body.style.overflow;
    st.textContent = CSS; D.head.appendChild(st);
    o.id = "hmGiftO"; o.className = "hmg"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "هدية: تلاوة جديدة");
    o.innerHTML = '<div class="hmg-in"><h2>هديّةٌ لك يا حافظ القرآن</h2><p>صوتٌ جديد يرافقك في وِردك</p>' +
      '<div class="hmg-arch"><img src="img/reciters/humaid.webp?v=1" alt="الشيخ أحمد طالب بن حميد"><i class="hmg-d r"></i><i class="hmg-d l"></i><button type="button" class="hmg-seal">افتح</button></div>' +
      '<div class="hmg-more"><h2>الشيخ أحمد طالب بن حميد</h2><p>استمع إلى تلاوته، واختبر حفظك بصوته.<br>المتوفر الآن ١٠٧ سور.</p>' +
      '<button type="button" class="b p1" data-go="mq">استمع إليه في «مصحفي»</button><button type="button" class="b" data-go="test">اختبرني بصوته</button></div>' +
      '<button type="button" class="x">لاحقًا</button></div>';
    D.body.appendChild(o); D.body.style.overflow = "hidden";
    function close() { set(KEY, "1"); D.removeEventListener("keydown", key); D.body.style.overflow = prev; o.remove(); }
    function key(e) { if (e.key === "Escape") close(); }
    D.addEventListener("keydown", key);
    o.querySelector(".hmg-seal").onclick = function () { set(KEY, "1"); o.classList.add("open"); try { navigator.vibrate([20, 60, 40]); } catch (e) {} };
    o.querySelector(".x").onclick = close;
    o.querySelector('[data-go="mq"]').onclick = function () {
      set("mshf_rec", "humaid"); close();
      if (G.Mushafi) G.Mushafi.open();
      var s = $("mqAuR"); if (s) s.value = "humaid";
    };
    o.querySelector('[data-go="test"]').onclick = function () {
      G.Ikhtibar.choose("humaid"); close();
      var t = D.querySelector('nav button[data-t="test"]'); if (t) t.click();
    };
    o.querySelector(".hmg-seal").focus();
  }
  /* لا تزاحم الهدية السابقة: إن لم يرها المستخدم بعد، تنتظر هديتنا فتحة التطبيق التالية */
  if (!get(KEY) && get("ikBigGift")) {
    var n = 0, iv = setInterval(function () {
      n = free() ? n + 1 : 0;
      if (n >= 4) { clearInterval(iv); show(); }
    }, 800);
  }
  G.MHumaidGift = { show: show };
})(window);
