/* غيّر رقم الإصدار عند كل تحديث تنشره: أي تغيير في هذا الملف يُظهر للمستخدمين رسالة «يتوفر تحديث» */
var VERSION = "1.38.95";
var CACHE = "murajaati-" + VERSION;
/* مخازن دائمة لا تُمسح عند تغيير الإصدار:
   FONTS: خطوط صفحات المصحف (نحو ٦٧ ميجا).  RUNTIME: ملفات تشغيل محرك التسميع (ONNX) ليعمل المحرك بلا إنترنت. */
var FONTS = "mfonts-v1";
var RUNTIME = "mruntime-v1";
/* ملفات تشغيل المحرك: tilawa.dev (ملفات wasm) و jsdelivr (ort.all.min.js بنسخة مثبّتة) */
var TW_RE = /^https:\/\/tilawa\.dev\/v\d+\/runtime\//;
var ORT_RE = /^https:\/\/cdn\.jsdelivr\.net\/npm\/onnxruntime-web@/;
function store(url) { return /\/fonts\/p\d+\.woff$/.test(url) ? FONTS : (TW_RE.test(url) || ORT_RE.test(url)) ? RUNTIME : CACHE; }
/* مواقع خارجية يحتاجها التطبيق ونخزّنها ليعمل دون إنترنت بعد أول فتح */
var EXT = ["fonts.googleapis.com", "fonts.gstatic.com", "cdnjs.cloudflare.com", "www.gstatic.com", "cdn.jsdelivr.net"];

/* كل ما يلزم لفتح التطبيق وتشغيله كاملًا بلا إنترنت (تُحمَّل مرة واحدة عند التثبيت) */
var CORE = ["./", "manifest.json", "device.js?v=4", "robot.js?v=5", "tilawa-check.js?v=6", "musammi.js?v=43", "tilawa.js?v=35", "tilawa-lite.js?v=7", "tilawa-engine.js?v=3", "ikhtibar.js?v=56", "ikgift.js?v=2", "humaidgift.js?v=2", "home.js?v=8", "img/family/amjad.webp", "img/family/amjad-hand.webp", "img/family/amjad-presenter.webp", "img/family/cairo-black.ttf", "img/family/bayan-presenter.webp", "img/family/bayan-hand.webp", "share.js?v=5", "mushafi.js?v=72", "mq-offline.js?v=8", "surah-bar.css?v=1", "icons.js?v=2", "emoji.js?v=3", "zad-stage.js?v=6", "img/zad/sh-body.webp", "img/zad/sh-head.webp", "img/zad/sh-m0.webp", "img/zad/sh-m1.webp", "img/zad/sh-m2.webp", "img/zad/sh-m3.webp", "img/zad/sh-hand-l.webp", "img/zad/sh-hand-r.webp", "data/zad/series.js?v=7", "zad-player.js?v=8", "zad-map.js?v=4", "img/zad/fahem.webp", "img/zad/logo-quran.webp", "img/zad/series-card.webp", "img/zad/logo-fahem.webp", "img/zad/body.webp", "img/zad/hands.webp", "img/zad/mouth1.webp", "img/zad/mouth2.webp", "data/zad/extra.js?v=1", "zad-new.js?v=1", "fonts/surah-hanadi.woff", "tafsir.js?v=1", "data/gharib.json", "share.html", "harvest.js?v=14", "guide.js?v=41", "dawud.js?v=2", "backup.js?v=2",
  "data/quran-text.json", "data/share-text.json", "data/timings/haitham.json", "data/timings/husary.json", "data/timings/luhaidan.json", "data/timings/salman.json", "data/timings/afasy.json", "data/timings/abkar.json", "data/timings/maher.json", "data/timings/ayyub.json", "data/timings/dosari.json", "data/timings/nufais.json", "data/timings/humaid.json",
  "img/icon-192.png", "img/icon-512.png", "img/icon-maskable-512.png", "img/apple-touch-icon.png", "img/favicon-32.png", "img/og.jpg",
  "img/dawud/character.svg", "img/dawud/hand.svg",
  "img/guide/moeen.webp", "img/guide/moeen-hand.webp", "img/guide/bayan.webp", "img/guide/bayan-hand.webp", "img/guide/mazen.webp", "img/guide/mazen-hand.webp", "img/guide/rabee.webp", "img/guide/rabee-hand.webp",
  "img/family/family.webp?v=2", "img/family/moeen.webp", "img/family/bayan.webp", "img/family/mazen.webp", "img/family/rabee.webp",
  "img/reciters/haitham.webp?v=3", "img/reciters/husary.webp?v=3", "img/reciters/luhaidan.webp?v=3", "img/reciters/minshawi.webp?v=3", "img/reciters/salman.webp?v=3", "img/reciters/afasy.webp?v=1", "img/reciters/abkar.webp?v=1", "img/reciters/maher.webp?v=1", "img/reciters/ayyub.webp?v=1", "img/reciters/dosari.webp?v=1", "img/reciters/nufais.webp?v=1", "img/reciters/humaid.webp?v=2"];

/* التحديث السريع: الملفات ذات الرقم (?v=) والصور والبيانات والخطوط تُنسخ من النسخة السابقة دون تنزيل.
   تُنزَّل فقط الصفحة وما تغيّر رقمه، والصور والبيانات تُحدَّث لاحقًا في الخلفية عند استعمالها */
var KEEP = /[?]v=|^(img|data|fonts)\//;
self.addEventListener("install", function (e) {
  self.skipWaiting();   /* النسخة الجديدة تحلّ فورًا فلا يبقى الشكل القديم */
  e.waitUntil(caches.keys().then(function (ks) {
    var old = ks.filter(function (k) { return k.indexOf("murajaati-") === 0 && k !== CACHE; });
    return Promise.all(old.map(function (k) { return caches.open(k); })).then(function (prev) {
      return caches.open(CACHE).then(function (c) {
        function reuse(u, i) {
          if (i >= prev.length) return Promise.resolve(null);
          return prev[i].match(u).then(function (m) { return m || reuse(u, i + 1); });
        }
        return Promise.all(CORE.map(function (u) {
          return (KEEP.test(u) ? reuse(u, 0) : Promise.resolve(null)).then(function (m) {
            /* cache:"reload" يتجاوز ذاكرة المتصفح فلا نحفظ نسخة قديمة */
            return m ? c.put(u, m) : c.add(new Request(u, { cache: "reload" }));
          }).catch(function () {});
        }));
      });
    });
  }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    /* نحفظ مكتبة التشغيل من المخازن القديمة قبل حذفها فلا تضيع عند كل تحديث */
    caches.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) { return k.indexOf("murajaati-") === 0 && k !== CACHE; }).map(function (k) {
        return caches.open(k).then(function (c) {
          return c.keys().then(function (rs) {
            return Promise.all(rs.filter(function (q) { return ORT_RE.test(q.url) || TW_RE.test(q.url); }).map(function (q) {
              return c.match(q).then(function (res) { return res && caches.open(RUNTIME).then(function (rc) { return rc.put(q.url, res); }); });
            }));
          });
        }).catch(function () {});
      }));
    }).then(function () { return caches.keys(); }).then(function (ks) {
      /* يُحذف أيضًا ما خلّفه محرك التلاوة القديم لتحرير المساحة */
      return Promise.all(ks.filter(function (k) { return (k.indexOf("murajaati-") === 0 && k !== CACHE) || k === "mquran-v1" || k === "mext-v1" || k === "msafwa-v1"; }).map(function (k) { return caches.delete(k); }));
    }).then(function () {
      /* إصلاح المحفوظ من قبل: نستبدل النسخ المعتمة من مكتبة التشغيل (إن تعذّر الآن فعند أول استعمال متصل) */
      return caches.open(RUNTIME).then(function (c) {
        return c.keys().then(function (rs) {
          return Promise.all(rs.map(function (q) {
            return c.match(q).then(function (m) { return m && m.type === "opaque" ? corsCopy(q.url) : null; }).catch(function () {});
          }));
        });
      }).catch(function () {});
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("message", function (e) {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});

function put(r, res, ext) {
  if (res && (res.status === 200 || (ext && res.status === 0))) {
    var cp = res.clone();
    caches.open(store(r.url)).then(function (c) { c.put(r, cp); }).catch(function () {});
  }
}

/* ملفات المحرك من tilawa.dev: الشبكة أولًا (السلوك المعتاد)، وتُحفظ نسخة ليعمل المحرك بلا إنترنت */
function runtimeNet(r) {
  return fetch(r).then(function (res) {
    if (res && res.status === 200) { var cp = res.clone(); caches.open(RUNTIME).then(function (c) { c.put(r.url, cp); }).catch(function () {}); }
    return res;
  }).catch(function () {
    return caches.open(RUNTIME).then(function (c) { return c.match(r.url); }).then(function (m) { return fits(r, m) || Response.error(); });
  });
}
/* النسخة «المعتمة» (من وسم script بلا CORS) لا تصلح لطلب CORS: آيفون يرفضها
   بالخطأ Response served by service worker is opaque فيتعطّل محرك التسميع */
function fits(r, m) { return m && (m.type !== "opaque" || r.mode === "no-cors") ? m : null; }
/* نسخة CORS تصلح للطلبين معًا (jsdelivr يسمح بها)، فهي التي نحفظها */
function corsCopy(url) {
  return fetch(url, { mode: "cors", credentials: "omit", cache: "reload" }).then(function (res) {
    if (res.status !== 200) return res;
    var cp = res.clone();
    return caches.open(RUNTIME).then(function (c) { return c.put(url, cp); }).catch(function () {}).then(function () { return res; });
  });
}
/* ort.all.min.js: نسخة مثبّتة لا تتغيّر، فمن المخزن الدائم فورًا. المعتمة المحفوظة قديمًا تُستبدل متى وُجد الإنترنت */
function ortFirst(r) {
  return caches.open(RUNTIME).then(function (c) { return c.match(r.url); }).then(function (m) {
    if (m && m.type !== "opaque") return m;
    return corsCopy(r.url).catch(function () { return fits(r, m) || Response.error(); });
  });
}
/* الصفحة: من الشبكة أولًا فيظهر أحدث شكل دائمًا، ومن المخزن إن لم يوجد إنترنت أو تأخّر أكثر من ثلاث ثوانٍ.
   مفتاح النسخة بلا استعلام (?...) ليُخدم أي رابط للتطبيق من الصفحة نفسها */
function navRes(e, r) {
  var u = new URL(r.url), key = (u.origin + u.pathname).replace(/index\.html$/, "");
  var net = fetch(r, { cache: "no-cache" }).then(function (res) {
    if (res && res.status === 200) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(key, cp); }).catch(function () {}); }
    return res;
  });
  e.waitUntil(net.catch(function () {}));
  return caches.open(CACHE).then(function (c) {
    return c.match(key).then(function (m) {
      if (!m) return net.catch(function () { return c.match("./").then(function (x) { return x || Response.error(); }); });   /* صفحة غير محفوظة وبلا إنترنت: نفتح التطبيق */
      var slow = new Promise(function (ok) { setTimeout(function () { ok(m); }, 3000); });
      return Promise.race([net.then(function (res) { return res.ok ? res : m; }, function () { return m; }), slow]);
    });
  });
}

/* التلاوة المنزَّلة من المخزن (مع دعم الطلبات الجزئية)، وغيرها من الشبكة كما كان */
function audioRes(r) {
  return caches.open("mq-audio-v1").then(function (c) { return c.match(r.url); }).then(function (m) {
    if (!m) return fetch(r);
    var h = /bytes=(\d*)-(\d*)/.exec(r.headers.get("range") || "");
    if (!h) return m;
    return m.blob().then(function (b) {
      var from = h[1] ? +h[1] : Math.max(0, b.size - +h[2]), to = h[1] && h[2] ? Math.min(+h[2], b.size - 1) : b.size - 1;
      return new Response(b.slice(from, to + 1), { status: 206, headers: { "Content-Type": "audio/mpeg", "Content-Range": "bytes " + from + "-" + to + "/" + b.size, "Content-Length": String(to - from + 1), "Accept-Ranges": "bytes" } });
    });
  });
}

self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  if (u.pathname.indexOf("/engine-v3/") >= 0) return;   /* ملفات النموذج: يحفظها المحرك في مخزنه، فلا تُخزَّن مرتين */
  if (r.cache === "no-store" && /\.(mp3|woff)$/i.test(u.pathname)) return;   /* تنزيل التلاوة: مباشرة من الشبكة، وهو يتولّى التخزين */
  if (u.search.indexOf("probe=") >= 0) return;   /* فحص الاتصال: دائمًا للشبكة */
  if (u.origin !== location.origin && /\.mp3$/i.test(u.pathname)) { e.respondWith(audioRes(r)); return; }
  if (r.headers.get("range")) return;   /* الصوت (تلاوة الاختبار وعبارة «أكمل») يُترك للشبكة: طلبات الصوت الجزئية لا تُخزَّن */
  var ext = u.origin !== location.origin;
  if (TW_RE.test(r.url)) { e.respondWith(runtimeNet(r)); return; }
  if (ORT_RE.test(r.url)) { e.respondWith(ortFirst(r)); return; }
  if (ext && EXT.indexOf(u.hostname) < 0) return;
  if (!ext && r.mode === "navigate") { e.respondWith(navRes(e, r)); return; }
  /* بقية الملفات: من الذاكرة فورًا، وتُحدَّث في الخلفية */
  e.respondWith(
    caches.match(r).then(function (m) {
      m = fits(r, m);
      /* نص القرآن ثابت: من الذاكرة دون إعادة جلبه */
      if (m && !ext && /\/data\/quran-text\.json$/.test(u.pathname)) return m;
      var f = fetch(r).then(function (res) { put(r, res, ext); return res; }).catch(function () { return m || Response.error(); });
      return m || f;
    })
  );
});

/* ===== تذكير سورة الكهف يوم الجمعة =====
   إشعار النظام يُعرض عند فتح التطبيق يوم الجمعة (من الصفحة)، وكذلك من المزامنة الدورية في المتصفحات التي تدعمها
   (Chrome على أندرويد للتطبيق المثبّت). مرة واحدة في اليوم. */
var KAHF_BODY = "قال ﷺ: «مَنْ قَرَأَ سُورَةَ الْكَهْفِ يَوْمَ الْجُمُعَةِ أَضَاءَ لَهُ مِنَ النُّورِ مَا بَيْنَ الْجُمُعَتَيْنِ»\nرواه الحاكم والبيهقي وصححه الألباني";
self.addEventListener("periodicsync", function (e) {
  if (e.tag !== "kahf-friday") return;
  e.waitUntil((function () {
    var d = new Date(), day = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    if (d.getDay() !== 5) return Promise.resolve();
    return caches.open("mkahf-v1").then(function (c) {
      return c.match("last").then(function (m) { return m ? m.text() : ""; }).then(function (last) {
        if (last === day) return;
        return self.registration.showNotification("جمعة مباركة", { body: KAHF_BODY, tag: "kahf-friday", icon: "img/icon-192.png", data: { url: "./#kahf" } })
          .then(function () { return c.put("last", new Response(day)); })
          /* يبقى الإشعار خمس ثوانٍ ثم يُغلق */
          .then(function () { return new Promise(function (r) { setTimeout(r, 5000); }); })
          .then(function () { return self.registration.getNotifications({ tag: "kahf-friday" }); })
          .then(function (l) { l.forEach(function (n) { n.close(); }); });
      });
    });
  })());
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || "./#kahf";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ("focus" in cs[i]) { cs[i].postMessage({ type: "OPEN_KAHF" }); return cs[i].focus(); } }
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});
