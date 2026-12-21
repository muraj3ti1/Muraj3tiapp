/* أيقونات التطبيق المتدرجة (يستعملها emoji.js) */
(function (W) {
  "use strict";
  var GR = {
    gG: ["#b9e35c", "#1f9e78"], gT: ["#63f2e4", "#3b7fd0"], gB: ["#52a8ff", "#1b338b"], gP: ["#cf72f2", "#5a2aa8"],
    gM: ["#ff86b4", "#b24ad9"], gO: ["#ffd84f", "#ff7f8a"], gY: ["#ffe9a0", "#e3a52b"], gW: ["#ffffff", "#ffffff"]
  };
  function defsSVG() {
    var s = '<svg id="sfDefs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>';
    for (var k in GR) s += '<linearGradient id="' + k + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + GR[k][0] + '"' + (k === "gW" ? ' stop-opacity=".9"' : "") + '/><stop offset="1" stop-color="' + GR[k][1] + '"' + (k === "gW" ? ' stop-opacity=".15"' : "") + "/></linearGradient>";
    return s + "</defs></svg>";
  }
  function p(d, g, o) { return '<path d="' + d + '" fill="url(#' + g + ')"' + (o != null ? ' opacity="' + o + '"' : "") + "/>"; }
  function c(x, y, r, g, o) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#' + g + ')"' + (o != null ? ' opacity="' + o + '"' : "") + "/>"; }
  function s(d, g, w, o) { return '<path d="' + d + '" fill="none" stroke="url(#' + g + ')" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (o != null ? ' opacity="' + o + '"' : "") + "/>"; }
  var SPK = "M32 5c2 15 6 21 20 27-14 6-18 12-20 27-2-15-6-21-20-27C26 26 30 20 32 5z";
  var IC = {
    spark: function () { return p(SPK, "gO") + p("M32 5c2 15 6 21 20 27-14 6-18 12-20 27z", "gM", .55) + c(51, 13, 4.5, "gT") + c(13, 51, 3.5, "gG") + c(52, 50, 2.5, "gY"); },
    heart: function (a, b) { return p("M32 57C14 45 5 34 5 22 5 14 11 8 20 8c5 0 9 3 12 7 3-4 7-7 12-7 9 0 15 6 15 14 0 12-9 23-27 35z", a || "gM") + p("M11 21c0-5 3-9 9-9 4 0 7 2 9 5-7 0-14 2-18 4z", "gO", .85) + p("M32 57c18-12 27-23 27-35 0-3-1-6-3-8 2 13-9 29-24 43z", b || "gP", .6) + c(48, 20, 3.5, "gW", .7); },
    heartG: function () { return IC.heart("gG", "gT"); },
    heartT: function () { return IC.heart("gT", "gB"); },
    book: function () { return p("M32 19C25 12 13 11 5 14v36c8-2 20-1 27 6z", "gT") + p("M32 19c7-7 19-8 27-5v36c-8-2-20-1-27 6z", "gG") + p("M5 50c8-2 20-1 27 6 7-7 19-8 27-6v4c-8-2-20-1-27 6-7-7-19-8-27-6z", "gB") + s("M12 24c5-1 10 0 15 2M12 32c5-1 10 0 15 2M37 26c5-2 10-3 15-2M37 34c5-2 10-3 15-2", "gW", 2.4, .7) + c(32, 10, 4, "gO"); },
    scroll: function () { return p("M14 10h34c4 0 7 3 7 7v31c0 4-3 7-7 7H20c-4 0-7-3-7-7V17c0-4-3-7 1-7z", "gY") + p("M14 10h34c4 0 7 3 7 7v6H18c0-6-2-10-4-13z", "gO", .85) + s("M24 28h22M24 36h22M24 44h14", "gB", 3, .75) + c(14, 51, 7, "gM"); },
    dua: function () { return p("M32 59C17 57 9 42 11 24 12 16 16 10 21 5 31 14 35 36 32 59z", "gO") + p("M32 59C47 57 55 42 53 24 52 16 48 10 43 5 33 14 29 36 32 59z", "gM") + p("M32 59C24 52 22 30 21 5 31 14 35 36 32 59z", "gY", .55) + c(32, 12, 5, "gT") + c(22, 5, 3, "gG") + c(42, 5, 3, "gG") + s("M18 28c3 8 8 14 14 18", "gW", 2.4, .6) },
    drop: function () { return p("M32 5C21 22 13 31 13 42a19 19 0 0 0 38 0C51 31 43 22 32 5z", "gT") + p("M32 5C43 22 51 31 51 42a19 19 0 0 1-19 19z", "gB", .55) + '<ellipse cx="24" cy="40" rx="4" ry="8" transform="rotate(20 24 40)" fill="url(#gW)"/>'; },
    bulb: function () { return c(32, 26, 19, "gO") + p("M32 7a19 19 0 0 1 14 32c-3 3-4 6-4 9H32z", "gM", .5) + p("M22 48h20v5a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4z", "gB") + s("M27 34l5-7 5 7", "gW", 2.6, .85) + s("M32 0v0M8 8l4 4M56 8l-4 4M2 28h5M57 28h5", "gY", 3); },
    eye: function () { return p("M3 32C11 18 21 12 32 12s21 6 29 20c-8 14-18 20-29 20S11 46 3 32z", "gT") + p("M32 12c11 0 21 6 29 20-8 14-18 20-29 20z", "gB", .45) + c(32, 32, 12, "gP") + c(32, 32, 6, "gB") + c(28, 28, 3, "gW", .9); },
    ear: function () { return p("M32 6C19 6 12 16 13 28c1 8 5 10 7 15 2 6-1 15 9 15 8 0 11-6 11-11 0-8 12-10 12-24C52 14 44 6 32 6z", "gO") + p("M32 6c12 0 20 8 20 19 0 14-12 16-12 24 0 5-3 9-11 9z", "gM", .45) + s("M26 20c5-4 12-2 12 5 0 6-6 7-6 12", "gW", 3.2, .85); },
    lips: function () { return p("M4 30c8-8 16-12 28-8 12-4 20 0 28 8-8 16-18 22-28 22S12 46 4 30z", "gM") + p("M4 30c10 4 18 4 28 4s18 0 28-4c-8 16-18 22-28 22S12 46 4 30z", "gP", .6) + s("M8 31c8 3 16 4 24 4s16-1 24-4", "gW", 2.4, .8); },
    feet: function () { return '<ellipse cx="22" cy="36" rx="10" ry="15" transform="rotate(-12 22 36)" fill="url(#gG)"/>' + c(14, 16, 4, "gG") + c(21, 13, 4, "gG") + c(28, 14, 3.6, "gG") + '<ellipse cx="44" cy="30" rx="10" ry="15" transform="rotate(12 44 30)" fill="url(#gT)"/>' + c(36, 10, 4, "gT") + c(43, 7, 4, "gT") + c(50, 8, 3.6, "gT"); },
    cap: function () { return p("M32 8L3 22l29 14 29-14z", "gB") + p("M32 8l29 14-29 14z", "gP", .6) + p("M14 33v13c5 6 13 9 18 9s13-3 18-9V33L32 41z", "gT") + s("M58 24v18", "gY", 3) + c(58, 45, 4, "gO"); },
    bag: function () { return s("M22 18c0-9 4-13 10-13s10 4 10 13", "gY", 4.5) + p("M12 18h40c4 0 7 3 7 7v25c0 5-4 9-9 9H14c-5 0-9-4-9-9V25c0-4 3-7 7-7z", "gG") + p("M32 18h20c4 0 7 3 7 7v25c0 5-4 9-9 9H32z", "gT", .55) + p("M16 38h32v12c0 3-2 5-5 5H21c-3 0-5-2-5-5z", "gB", .8) + s("M26 46h12", "gY", 3); },
    target: function () { return c(32, 32, 28, "gB") + c(32, 32, 21, "gW", .9) + c(32, 32, 15, "gM") + c(32, 32, 8, "gW", .9) + c(32, 32, 4.5, "gO") + p("M58 6L36 28l3 3 22-22z", "gY") + p("M52 4l8 0 0 8z", "gO"); },
    trophy: function () { return p("M16 6h32v18c0 10-7 18-16 18S16 34 16 24z", "gO") + p("M32 6h16v18c0 10-7 18-16 18z", "gM", .5) + s("M16 12H7c0 12 4 18 11 19M48 12h9c0 12-4 18-11 19", "gY", 3.5) + p("M28 42h8v8h-8z", "gY") + p("M18 50h28c2 0 3 1 3 3v5H15v-5c0-2 1-3 3-3z", "gB") + c(32, 20, 5, "gW", .85); },
    jar: function () { return p("M20 6h24v8c10 4 15 12 15 22 0 14-11 24-27 24S5 50 5 36c0-10 5-18 15-22z", "gO") + p("M32 6h12v8c10 4 15 12 15 22 0 14-11 24-27 24z", "gM", .5) + p("M18 4h28c2 0 3 1 3 3s-1 3-3 3H18c-2 0-3-1-3-3s1-3 3-3z", "gY") + s("M16 34c4-8 12-10 20-8", "gW", 3.4, .8) + s("M18 44h30", "gY", 3, .8); },
    gem: function () { return p("M14 8h36l12 16-30 36L2 24z", "gT") + p("M14 8l-2 16h40L50 8z", "gG", .8) + p("M32 60L12 24h40z", "gB", .6) + p("M32 60L52 24h10z", "gP", .6) + s("M12 24l20 36 20-36M24 8l8 16 8-16", "gW", 1.8, .7); },
    bolt: function () { return p("M38 2L10 36h18l-4 26 30-38H36z", "gO") + p("M38 2L28 36h8l-12 26 30-38H36z", "gM", .6); },
    speech: function () { return p("M10 8h44c4 0 7 3 7 7v26c0 4-3 7-7 7H30L16 58V48h-6c-4 0-7-3-7-7V15c0-4 3-7 7-7z", "gT") + p("M32 8h22c4 0 7 3 7 7v26c0 4-3 7-7 7H30L16 58V48h16z", "gB", .5) + c(20, 28, 4, "gW", .95) + c(32, 28, 4, "gW", .95) + c(44, 28, 4, "gW", .95); },
    coin: function () { return c(32, 32, 28, "gY") + c(32, 32, 28, "gO", .35) + c(32, 32, 20, "gW", .35) + p(SPK.replace(/(\d+)/g, function (m) { return m; }), "gO", .0) + '<g transform="translate(32 32) scale(.42) translate(-32 -32)">' + p(SPK, "gO") + "</g>"; },
    chart: function () { return p("M6 38h12v20H6z", "gT") + p("M24 26h12v32H24z", "gG") + p("M42 12h12v46H42z", "gP") + p("M42 12h12v10H42z", "gM") + s("M8 24l16-10 12 6 22-14", "gO", 3.6) + p("M52 2l10 2-4 10z", "gO"); },
    pin: function () { return p("M32 3c-11 0-19 8-19 19 0 14 19 31 19 31s19-17 19-31C51 11 43 3 32 3z", "gM") + p("M32 3c11 0 19 8 19 19 0 14-19 31-19 31z", "gP", .55) + c(32, 22, 8, "gW", .9) + p("M30 52h4l1 10h-6z", "gB"); },
    magnifier: function () { return c(26, 26, 20, "gT") + c(26, 26, 14, "gW", .5) + s("M41 41l18 18", "gO", 8) + s("M16 20c2-4 5-6 9-6", "gW", 3, .9); },
    key: function () { return c(20, 22, 15, "gY") + c(20, 22, 6, "gB", .85) + p("M28 30l28 28 6-6-8-8 4-4-6-6-4 4-6-6z", "gO") + p("M34 36l22 22 6-6-8-8z", "gM", .45); },
    unlock: function () { return s("M20 28V18c0-8 5-12 12-12s12 4 12 12", "gY", 5) + p("M10 28h44c3 0 5 2 5 5v22c0 3-2 5-5 5H10c-3 0-5-2-5-5V33c0-3 2-5 5-5z", "gG") + p("M32 28h22c3 0 5 2 5 5v22c0 3-2 5-5 5H32z", "gT", .55) + c(32, 42, 5, "gB") + p("M30 44h4l1 8h-6z", "gB"); },
    flame: function () { return p("M32 3c4 12 20 18 20 36 0 13-9 22-20 22S12 52 12 39c0-8 4-13 8-17 0 6 3 9 6 10-3-13 1-22 6-29z", "gO") + p("M32 3c4 12 20 18 20 36 0 13-9 22-20 22z", "gM", .55) + p("M32 30c3 7 10 10 10 18 0 7-5 11-10 11s-10-4-10-11c0-8 7-11 10-18z", "gY"); },
    bird: function () { return p("M33 34C23 26 12 22 2 24c8 7 19 11 31 17z", "gG") + p("M35 30C28 19 20 11 11 7c5 11 12 19 22 28z", "gT") + p("M38 28C35 17 32 9 27 2c1 11 3 21 8 31z", "gG", .9) + p("M34 30C42 20 54 21 59 30c-2 10-8 18-17 24-6 4-13 0-12-7z", "gB") + p("M44 22c6-3 12 1 15 8-6-3-10-3-15 0z", "gP") + p("M59 30l5 2-5 3z", "gO") + p("M36 50l-9 12 7-2 4 3 1-13z", "gO") + p("M40 52l-3 10 6-3z", "gM") },
    smile: function () { return c(32, 32, 28, "gY") + c(32, 32, 28, "gO", .4) + c(22, 26, 3.6, "gB") + c(42, 26, 3.6, "gB") + s("M18 38c6 10 22 10 28 0", "gB", 4) + c(16, 38, 4, "gM", .5) + c(48, 38, 4, "gM", .5); },
    rocket: function () { return p("M32 3c11 8 16 20 14 34H18C16 23 21 11 32 3z", "gT") + p("M32 3c11 8 16 20 14 34H32z", "gB", .55) + c(32, 22, 6.5, "gW", .95) + p("M18 30L6 44l4 8 10-6zM46 30l12 14-4 8-10-6z", "gM") + p("M24 40h16l-2 8H26z", "gP") + p("M32 46c5 6 6 11 0 17-6-6-5-11 0-17z", "gO"); },
    door: function () { return p("M12 6h40c3 0 5 2 5 5v47H7V11c0-3 2-5 5-5z", "gB") + p("M16 11h32v47H16z", "gO") + p("M32 11h16v47H32z", "gM", .5) + c(42, 36, 3.4, "gY") + p("M4 58h56v4H4z", "gT"); },
    gear: function () { return c(32, 32, 20, "gT") + p("M26 2h12l2 8h-16zM26 62h12l2-8h-16zM2 26v12l8 2V24zM62 26v12l-8 2V24zM10 10l8-2 4 8-8 6zM54 10l-8-2-4 8 8 6zM10 54l8 2 4-8-8-6zM54 54l-8 2-4-8 8-6z", "gB", .85) + c(32, 32, 20, "gT") + c(32, 32, 9, "gB") + c(32, 32, 4, "gW", .8); },
    virus: function () { return [[32, 6], [32, 58], [6, 32], [58, 32], [14, 14], [50, 14], [14, 50], [50, 50]].map(function (q) { return s("M32 32L" + q[0] + " " + q[1], "gM", 3) + c(q[0], q[1], 4.6, "gM"); }).join("") + c(32, 32, 17, "gG") + c(32, 32, 17, "gP", .3) + c(26, 27, 3, "gW", .8) },
    brain: function () { return p("M32 8C26 3 14 5 12 15 5 17 3 27 8 32 4 40 9 49 18 49c3 8 11 9 14 4z", "gM") + p("M32 8c6-5 18-3 20 7 7 2 9 12 4 17 4 8-1 17-10 17-3 8-11 9-14 4z", "gP") + s("M32 12v38M20 22c4 0 6 2 6 6M44 22c-4 0-6 2-6 6M18 38c4 0 7 2 8 6M46 38c-4 0-7 2-8 6", "gW", 2.4, .75); },
    broom: function () { return s("M50 6L30 34", "gY", 6) + p("M22 30l14 6 12 24H6c2-12 6-22 16-30z", "gG") + p("M30 33l6 3 12 24H30z", "gT", .55) + s("M16 54l4-14M24 56l3-16M32 56l2-12", "gW", 2.2, .75); },
    warn: function () { return p("M32 4c2 0 4 1 5 3l24 42c2 4-1 9-5 9H8c-4 0-7-5-5-9L27 7c1-2 3-3 5-3z", "gO") + p("M32 4c2 0 4 1 5 3l24 42c2 4-1 9-5 9H32z", "gM", .5) + p("M29 20h6l-1 20h-4z", "gB") + c(32, 47, 3.6, "gB"); },
    nosign: function () { return s("M32 7a25 25 0 1 0 .1 0z", "gM", 8) + s("M14 14l36 36", "gP", 8) },
    question: function () { return c(32, 32, 28, "gB") + c(32, 32, 28, "gP", .35) + s("M22 25c0-7 5-10 10-10s10 3 10 9c0 8-10 8-10 16", "gW", 5.4, .97) + c(32, 50, 3.8, "gW", .97); },
    mail: function () { return p("M6 14h52c2 0 4 2 4 4v30c0 2-2 4-4 4H6c-2 0-4-2-4-4V18c0-2 2-4 4-4z", "gT") + p("M32 14h26c2 0 4 2 4 4v30c0 2-2 4-4 4H32z", "gB", .5) + p("M4 17l28 21 28-21", "gW", .0) + s("M5 18l27 21 27-21", "gW", 3.4, .85) + c(32, 40, 4, "gO"); },
    arrowup: function () { return p("M32 4L8 32h14v26h20V32h14z", "gG") + p("M32 4l24 28H42v26H32z", "gT", .6); },
    ret: function () { return s("M50 44c0-14-8-22-22-22H14", "gT", 8) + p("M26 8L6 22l20 14z", "gP") + p("M26 8L6 22h20z", "gM", .45); },
    loop: function () { return s("M12 30c0-10 8-18 20-18 6 0 11 2 15 6M52 34c0 10-8 18-20 18-6 0-11-2-15-6", "gT", 7) + p("M54 6v20H34z", "gG") + p("M10 58V38h20z", "gP"); },
    hourglass: function () { return p("M12 4h40v6c0 10-8 16-14 22 6 6 14 12 14 22v6H12v-6c0-10 8-16 14-22-6-6-14-12-14-22z", "gY") + p("M32 4h20v6c0 10-8 16-14 22 6 6 14 12 14 22v6H32z", "gO", .5) + p("M20 10h24c-1 6-6 10-12 14-6-4-11-8-12-14z", "gT") + p("M32 40l12 16H20z", "gM"); },
    finger: function () { return p("M26 4c4 0 6 2 6 6v22l4-4c3-3 7-2 9 1l3-1c3-1 6 1 6 4l2-1c3-1 6 1 6 5v12c0 10-8 18-18 18H34c-6 0-10-3-14-8L10 40c-2-3-1-6 2-8s6-1 8 1l0-24c0-3 2-5 6-5z", "gO") + p("M32 4c4 0 6 2 6 6v22l4-4c3-3 7-2 9 1l3-1c3-1 6 1 6 4l2-1c3-1 6 1 6 5v12c0 10-8 18-18 18H34z", "gM", .45) + s("M26 18v10", "gW", 2.6, .7); },
    sunrise: function () { return p("M6 46a26 26 0 0 1 52 0z", "gO") + p("M32 20a26 26 0 0 1 26 26H32z", "gM", .5) + s("M32 4v8M8 16l6 6M56 16l-6 6M2 34h8M54 34h8", "gY", 4) + p("M4 50h56v6H4z", "gT") + p("M12 58h40v4H12z", "gB"); },
    rainbow: function () { return s("M8 52a24 24 0 0 1 48 0", "gM", 7) + s("M16 52a16 16 0 0 1 32 0", "gO", 7) + s("M24 52a8 8 0 0 1 16 0", "gT", 7) + c(10, 56, 6, "gW", .8) + c(54, 56, 6, "gW", .8); },
    moon: function () { return p("M42 4C22 6 10 20 12 38c2 16 16 24 30 22C30 54 24 44 26 32 28 20 34 10 42 4z", "gY") + p("M42 4C30 10 26 24 26 32c-2 12 4 22 16 28C26 62 14 54 12 38", "gO", .5) + c(48, 16, 4, "gT") + c(54, 36, 2.6, "gG") + c(44, 46, 3, "gM"); },
    cloudrain: function () { return p("M18 38c-8 0-14-5-14-12 0-6 4-11 11-12 2-7 8-11 15-11 9 0 15 6 16 13 6 0 12 4 12 11 0 7-6 11-13 11z", "gT") + p("M34 18c9 0 15 6 16 13 6 0 12 4 12 11 0 7-6 11-13 11H34z", "gB", .5) + s("M20 46l-3 8M32 46l-3 10M44 46l-3 8", "gG", 4) ; },
    sprout: function () { return s("M32 60V30", "gG", 5) + p("M32 32C14 32 6 22 6 8c16 0 26 6 26 24z", "gG") + p("M32 28C32 14 42 6 58 6c0 14-8 24-26 24z", "gT") + p("M32 28C32 14 42 6 58 6c0 14-8 24-26 24z", "gB", .25) + p("M20 60h24l-4-10H24z", "gO"); },
    gift: function () { return p("M6 24h52v12H6z", "gM") + p("M10 36h44v24H10z", "gP") + p("M28 24h8v36h-8z", "gO") + p("M32 24c-6-14-20-14-20-6s12 6 20 6zM32 24c6-14 20-14 20-6s-12 6-20 6z", "gY") + p("M10 36h44v6H10z", "gB", .35); }
  };
  var EMO = {
    "❤️": "heart", "🤍": "heartT", "💚": "heartG", "✨": "spark", "🌟": "spark", "💫": "spark", "👏": "spark", "🎉": "spark", "⭐": "spark",
    "📖": "book", "📚": "book", "📜": "scroll", "🤲": "dua", "💧": "drop", "💡": "bulb", "🤔": "question", "❓": "question", "👁️": "eye", "👂": "ear", "👄": "lips",
    "👣": "feet", "🎓": "cap", "🎒": "bag", "🎯": "target", "🏆": "trophy", "🏺": "jar", "💎": "gem", "💪": "bolt", "💬": "speech", "🗣️": "speech",
    "💰": "coin", "📈": "chart", "📌": "pin", "🔍": "magnifier", "🔑": "key", "🔓": "unlock", "🔥": "flame", "🕊️": "bird", "🦚": "bird",
    "😊": "smile", "😅": "smile", "🚀": "rocket", "🚪": "door", "🛠️": "gear", "🦠": "virus", "🧠": "brain", "🧹": "broom", "⚠️": "warn", "😈": "warn",
    "⛔": "nosign", "🚫": "nosign", "✉️": "mail", "⬆️": "arrowup", "↩️": "ret", "🔁": "loop", "⏳": "hourglass", "☝️": "finger",
    "🌅": "sunrise", "🌈": "rainbow", "🌙": "moon", "🌧️": "cloudrain", "🌱": "sprout", "🎁": "gift"
  };
  function glyph(e, cls) { var f = IC[EMO[e] || e] || IC.spark; return '<svg class="' + (cls || "") + '" viewBox="0 0 64 64" aria-hidden="true">' + f() + "</svg>"; }
  W.MIcons = { _icons: IC, _emo: EMO, _glyph: glyph, _defs: defsSVG };
})(window);
