/* خانة «زاد الحافظ» وهي متوقفة مؤقتًا: خلفية ضبابية فيها الإشعار، وتنبيه من مازن مرة في كل فتح للتطبيق */
(function (G) {
  "use strict";
  var D = document, EN = G.LANG === "en", root = D.getElementById("zadRoot"), seen = false;
  if (!root) return;
  var T = EN ? {
    tag: "Notice", title: "This section is paused for now",
    p: ["The series that was here has been paused following a decision by Safwa Academy.",
      "May Allah grant them success and reward them well for all they offer in serving the Book of Allah.",
      "We are working, in sha Allah, to find other beneficial videos so this section can return."],
    hi: "Assalamu alaikum, I'm Mazen", ok: "Got it", again: "Show the notice again"
  } : {
    tag: "تنبيه", title: "الخانة متوقفة حاليًا",
    p: ["السلسلة التي كانت هنا متوقفة حاليًا بناءً على قرار من أكاديمية الصفوة.",
      "نسأل الله أن يوفقهم ويسددهم، وأن يجزيهم خير الجزاء على ما يقدمونه في خدمة كتاب الله.",
      "ونحن نسعى بإذن الله إلى إيجاد فيديوهات نافعة أخرى، لتعود الخانة إلى العمل."],
    hi: "السلام عليكم ورحمة الله، أنا مازن", ok: "فهمت", again: "عرض التنبيه مرة أخرى"
  };
  var css = D.createElement("style");
  css.textContent = [
    ".zd{position:relative;display:grid;min-height:62vh;border-radius:22px;overflow:hidden;isolation:isolate}",
    ".zd>*{grid-area:1/1;min-width:0}",
    ".zd-bg{display:flex;flex-direction:column;gap:14px;padding:16px;filter:blur(11px);overflow:hidden}",
    ".zd-bg i{flex:1;min-height:80px;border-radius:18px;background:linear-gradient(120deg,#1b338b,#3b7fd0 55%,#f0b84a);opacity:.55}",
    ".zd-card{place-self:center;z-index:1;box-sizing:border-box;width:calc(100% - 28px);max-width:440px;margin:18px 0;padding:24px 20px;text-align:center;border-radius:20px;border:1px solid var(--line,#d5def0);background:var(--card,#fff);color:var(--ink,#14213d);box-shadow:0 14px 40px rgba(5,16,50,.3)}",
    ".zd-tag{display:inline-block;padding:4px 16px;border-radius:99px;background:#f7c65a;color:#1a1f3d;font-weight:800;font-size:15px}",
    ".zd h2{margin:12px 0 8px;font-size:22px;line-height:1.5}",
    ".zd p,.zn p{margin:0 0 10px;font-size:17px;line-height:1.9}",
    ".zd button{margin-top:6px;min-height:44px}",
    ".zn{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(4,10,34,.72);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);transition:opacity .35s .35s}",
    ".zn-box{display:flex;flex-direction:column;width:100%;max-width:400px;max-height:100%}",
    ".zn-man{position:relative;flex:none;align-self:center;width:min(200px,26vh);aspect-ratio:600/520;overflow:hidden;animation:znIn .6s cubic-bezier(.2,1.2,.4,1);transition:transform .6s ease-in,opacity .5s}",
    ".zn-man img{position:absolute;display:block}.zn-man .b{top:0;left:0;width:100%}",
    ".zn-man .h{left:78.67%;top:54.2%;width:14%;transform-origin:60% 97%;animation:znWave 1.1s ease-in-out .5s 3}",
    ".zn-card{overflow:auto;padding:20px;text-align:center;border-radius:22px;border-top:6px solid #f7c65a;background:var(--card,#fff);color:var(--ink,#14213d)}",
    ".zn h2{margin:0 0 4px;font-size:28px;color:#c98a0c}.zn h3{margin:0 0 12px;font-size:16px}",
    ".zn button{width:100%;min-height:50px;font-size:18px;font-weight:800;border:0;border-radius:14px;background:#1b338b;color:#fff}",
    ".zn.bye{opacity:0}.zn.bye .zn-man{transform:translateX(-120vw);opacity:0}",
    "@keyframes znIn{from{transform:translateY(60px);opacity:0}}@keyframes znWave{50%{transform:rotate(-16deg)}}",
    "@media(prefers-reduced-motion:reduce){.zn,.zn-man,.zn-man .h{animation:none!important;transition:none!important}}"
  ].join("");
  D.head.appendChild(css);

  var text = T.p.map(function (x) { return "<p>" + x + "</p>"; }).join("");
  root.innerHTML = '<div class="zd"><div class="zd-bg" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
    '<div class="zd-card"><span class="zd-tag">' + T.tag + "</span><h2>" + T.title + "</h2>" + text +
    '<button type="button">' + T.again + "</button></div></div>";

  function notice() {
    if (D.getElementById("zadN")) return;
    seen = true;
    var o = D.createElement("div"), from = D.activeElement;
    o.id = "zadN"; o.className = "zn";
    o.setAttribute("role", "alertdialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-labelledby", "zadNt");
    o.innerHTML = '<div class="zn-box"><div class="zn-man" aria-hidden="true"><img class="b" src="img/guide/mazen.webp" alt=""><img class="h" src="img/guide/mazen-hand.webp" alt=""></div>' +
      '<div class="zn-card"><h2 id="zadNt">' + T.tag + "</h2><h3>" + T.hi + "</h3>" + text + '<button type="button">' + T.ok + "</button></div></div>";
    D.body.appendChild(o);
    var ok = o.querySelector("button");
    function close() {
      D.removeEventListener("keydown", key, true);
      o.classList.add("bye");   /* مازن يمشي ويغادر */
      setTimeout(function () { o.remove(); try { from.focus({ preventScroll: true }); } catch (e) {} }, 750);
    }
    function key(e) { if (e.key === "Escape") close(); else if (e.key === "Tab") { e.preventDefault(); ok.focus(); } }
    ok.onclick = close;
    D.addEventListener("keydown", key, true);
    ok.focus({ preventScroll: true });
  }
  root.querySelector("button").onclick = notice;
  D.querySelector("nav").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b && b.dataset.t === "how" && !seen) notice();
  });
})(window);
