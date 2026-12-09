// =====================================================
// NOVIQ — ملف الجافاسكريبت (JS)
// كل جزء مكتوب فوقه بيعمل إيه
// =====================================================

(function () {
  // رابط فيديو الشركة: حط هنا مسار/رابط الفيديو (مثال: "video/intro.mp4") وزرار Watch Video هيشغله
  var VIDEO_URL = "";
  // اختصار لاختيار عنصر من الصفحة، وRM = هل المستخدم مفعّل "تقليل الحركة"
  var $ = function (s) {
      return document.querySelector(s);
    },
    RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
  // دالة رسم النجوم/الغبار المتحرك على الـ canvas
  function stars(c, n, tint) {
    var x = c.getContext("2d"),
      P = [];
    function sz() {
      c.width = innerWidth;
      c.height = innerHeight;
      P = [];
      for (var i = 0; i < n; i++)
        P.push([
          Math.random() * c.width,
          Math.random() * c.height,
          Math.random() * 1.4 + 0.3,
          Math.random() * 6,
          Math.random() * 0.25 + 0.05,
        ]);
    }
    sz();
    addEventListener("resize", sz);
    function d(t) {
      x.clearRect(0, 0, c.width, c.height);
      P.forEach(function (p) {
        p[1] -= p[4];
        if (p[1] < 0) p[1] = c.height;
        x.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(t / 1500 + p[3]));
        x.fillStyle = tint && p[3] > 3.5 ? "#FFC36A" : "#F4F0E9";
        x.beginPath();
        x.arc(p[0], p[1], p[2], 0, 6.3);
        x.fill();
      });
      if (!RM || !c._s) {
        c._s = 1;
        requestAnimationFrame(d);
      }
    }
    requestAnimationFrame(d);
  }
  // تشغيل الغبار الدهبي في الخلفية، ونجوم الانترو
  stars($("#dust"), RM ? 0 : 90, true);
  stars($("#istars"), 140, false);
  /* ===== الانترو ===== */
  var intro = $("#intro"),
    img = $("#aimg"),
    done = false,
    T = [];
  // تحديد نقطة التقريب على الشمس داخل صورة رجل الفضاء
  function origin() {
    var W = innerWidth,
      H = innerHeight,
      w = img.naturalWidth || 1,
      h = img.naturalHeight || 1,
      s = Math.max(W / w, H / h);
    img.style.transformOrigin = 0.7 * w * s + "px " + ((H - h * s) / 2 + 0.48 * h * s) + "px";
  }
  img.addEventListener("load", origin);
  addEventListener("resize", origin);
  origin();
  // إنهاء الانترو وإظهار الموقع (بتتنفذ لما الانترو يخلص أو تدوس Skip)
  function finish() {
    if (done) return;
    done = true;
    T.forEach(clearTimeout);
    intro.classList.add("gone");
    document.body.style.overflow = "";
    setTimeout(function () {
      document.body.classList.add("live");
      reveal();
    }, 300);
  }
  // قفل السكرول أثناء الانترو، ومراحل الانترو بالتوقيت: نجوم ← رجل فضاء ← لوجو ← إطلاق الشمس ← دخول
  document.body.style.overflow = "hidden";
  if (RM) {
    finish();
  } else {
    T.push(
      setTimeout(function () {
        $("#istars").style.opacity = 1;
      }, 200),
    );
    T.push(
      setTimeout(function () {
        intro.classList.add("astro-on");
      }, 900),
    );
    T.push(
      setTimeout(function () {
        intro.classList.add("logo-on");
      }, 1800),
    );
    T.push(
      setTimeout(function () {
        intro.classList.add("release");
      }, 5300),
    );
    T.push(setTimeout(finish, 6900));
  }
  // زرار Skip Intro
  $("#skip").addEventListener("click", finish);
  /* ===== ظهور النصوص مع السكرول (آمن لو المتصفح مش بيدعم IntersectionObserver) ===== */
  var io = null;
  try {
    io = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && document.body.classList.contains("live"))
            e.target.classList.add("in");
        });
      },
      { threshold: 0.2 },
    );
  } catch (err) {
    io = null;
  }
  function reveal() {
    var els = document.querySelectorAll(".rv");
    function showAll() {
      els.forEach(function (el) {
        el.classList.add("in");
      });
    }
    if (!io) {
      showAll();
      return;
    }
    try {
      els.forEach(function (el) {
        io.observe(el);
      });
    } catch (err) {
      showAll();
    }
  }
  /* ===== حركة السفر بين الأقسام: بنحسب مكانك في السكرول ونبدّل صور الكواكب (تكبير/تصغير/بلور/شفافية) ===== */
  var L = [].slice.call(document.querySelectorAll(".bg")),
    S = [].slice.call(document.querySelectorAll("main>section")),
    tops = [],
    links = [].slice.call(document.querySelectorAll("nav a")),
    last = -1;
  // حساب مكان بداية كل قسم
  function calc() {
    tops = S.map(function (s) {
      return s.offsetTop;
    });
    upd();
  }
  // تحديث صور الخلفية والرابط النشط في القايمة حسب السكرول
  function upd() {
    var y = scrollY,
      p = 0,
      n = S.length;
    for (var i = 0; i < n - 1; i++) {
      if (y >= tops[i] && y < tops[i + 1]) {
        p = i + (y - tops[i]) / (tops[i + 1] - tops[i]);
        break;
      }
      if (i == n - 2 && y >= tops[n - 1]) p = n - 1;
    }
    var mo = innerWidth < 820 ? 0.42 : 1;
    L.forEach(function (l, i) {
      var t = p - i,
        a = Math.abs(t),
        o = Math.max(0, 1 - a * 1.4);
      l.style.visibility = o > 0 ? "visible" : "hidden";
      l.style.opacity = o * mo;
      l.style.transform = RM
        ? "none"
        : "translate3d(" + -t * 5 + "vw,0,0) scale(" + (1 + t * 0.3) + ")";
      l.style.filter = RM ? "none" : "blur(" + a * 5 + "px)";
    });
    var k = Math.round(p);
    if (k !== last) {
      last = k;
      links.forEach(function (a) {
        a.classList.toggle("on", +a.dataset.s === k);
      });
    }
  }
  // تشغيل التحديث مع كل سكرول أو تغيير حجم الشاشة
  addEventListener(
    "scroll",
    function () {
      requestAnimationFrame(upd);
    },
    { passive: true },
  );
  addEventListener("resize", calc);
  addEventListener("load", calc);
  calc();
  /* ===== قايمة الموبايل ونافذة الفيديو ===== */
  var nav = $("#nav"),
    mb = $("#mb");
  // فتح وقفل قايمة الموبايل
  mb.addEventListener("click", function () {
    var o = nav.classList.toggle("open");
    mb.setAttribute("aria-expanded", o);
  });
  // قفل القايمة بعد ما تختار قسم
  links.forEach(function (a) {
    a.addEventListener("click", function () {
      nav.classList.remove("open");
    });
  });
  // نافذة الفيديو: لو VIDEO_URL فيه رابط بيظهر الفيديو، وإلا بتظهر رسالة "video coming soon"
  var vm = $("#vm"),
    v = $("#vid");
  if (VIDEO_URL) {
    v.src = VIDEO_URL;
    v.style.display = "block";
    $("#ve").style.display = "none";
  }
  // فتح نافذة الفيديو
  function op() {
    vm.classList.add("open");
  }
  // قفل نافذة الفيديو وإيقاف الفيديو
  function cl() {
    vm.classList.remove("open");
    v.pause && v.pause();
  }
  // أزرار Watch Video وزرار الإغلاق، والقفل بالضغط بره النافذة أو زرار Esc
  $("#w1").addEventListener("click", op);
  $("#w2").addEventListener("click", op);
  $("#vc").addEventListener("click", cl);
  vm.addEventListener("click", function (e) {
    if (e.target === vm) cl();
  });
  addEventListener("keydown", function (e) {
    if (e.key === "Escape") cl();
  });
})();
