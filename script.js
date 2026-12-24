(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* Contact sheet */
  var dialog = document.getElementById("contactDialog");
  document.querySelectorAll("[data-contact]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (dialog && dialog.showModal) dialog.showModal();
      else window.location.href = "mailto:vahoramoin2896@gmail.com";
    });
  });
  document.querySelectorAll("[data-close]").forEach(function (btn) {
    btn.addEventListener("click", function () { if (dialog) dialog.close(); });
  });
  if (dialog) dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });

  /* Reveal */
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("in"); });
  }

  /* Counters */
  function countUp(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (reduced) { el.textContent = target; return; }
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / 1400, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll(".count[data-count]");
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { countUp(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  } else { counters.forEach(countUp); }

  /* Rotating hero word */
  var rot = document.getElementById("rotator");
  if (rot && !reduced) {
    var words = ["Films.", "Brands.", "Stages.", "Products.", "Moments."];
    var i = 0;
    setInterval(function () {
      i = (i + 1) % words.length;
      rot.style.opacity = "0";
      setTimeout(function () { rot.textContent = words[i]; rot.style.opacity = "1"; }, 220);
    }, 2100);
    rot.style.transition = "opacity .22s ease";
  }

  /* Marquee loop */
  var track = document.getElementById("marqueeTrack");
  if (track) track.innerHTML += track.innerHTML;

  /* Live clocks, based in India working with Australia */
  function tickClocks() {
    document.querySelectorAll("[data-clock]").forEach(function (el) {
      try {
        el.textContent = new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
          timeZone: el.getAttribute("data-clock")
        }).format(new Date());
      } catch (e) { el.textContent = ""; }
    });
  }
  tickClocks();
  setInterval(tickClocks, 1000);

  /* Work folders */
  var folders = document.querySelectorAll(".folder");
  var projects = document.querySelectorAll(".project");
  var folderName = document.getElementById("folderName");
  function applyFolder(key, label, scroll) {
    folders.forEach(function (f) { f.classList.toggle("active", f.getAttribute("data-folder") === key); });
    projects.forEach(function (p) {
      var show = key === "all" || (" " + p.getAttribute("data-cat") + " ").indexOf(" " + key + " ") !== -1;
      p.classList.toggle("hide", !show);
      if (show) p.classList.add("in");
    });
    if (folderName && label) folderName.textContent = label;
    if (scroll) {
      var idx = document.getElementById("index");
      if (idx) idx.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    }
  }
  folders.forEach(function (f) {
    f.addEventListener("click", function () {
      var key = f.getAttribute("data-folder");
      var label = f.querySelector("h3").textContent;
      applyFolder(key, label, true);
      try { history.replaceState(null, "", key === "all" ? "work.html" : "work.html?c=" + key); } catch (e) {}
    });
  });
  if (folders.length) {
    var params = new URLSearchParams(window.location.search);
    var initial = params.get("c") || "all";
    var match = document.querySelector('.folder[data-folder="' + initial + '"]');
    if (match) applyFolder(initial, match.querySelector("h3").textContent, false);
    else applyFolder("all", "Everything", false);
  }
})();

/* Animated nebula background, different type per page, low opacity */
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var page = (document.body.className.match(/page-(\w+)/) || [])[1] || "home";
  var canvas = document.createElement("canvas");
  canvas.id = "nebulaCanvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.insertBefore(canvas, document.body.firstChild);
  var ctx = canvas.getContext("2d");
  var W, H, parts = [], blobs = [], t = 0;
  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);
  var shades = ["133,206,209", "168,221,224", "79,168,173", "240,247,245"];
  for (var i = 0; i < 130; i++) {
    parts.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.8,
      s: .00012 + Math.random() * .00045, a: Math.random() * 6.28, c: shades[i % 4] });
  }
  for (var j = 0; j < 9; j++) {
    blobs.push({ x: Math.random(), y: Math.random(), r: .14 + Math.random() * .24,
      vx: (Math.random() - .5) * .00022, vy: (Math.random() - .5) * .00016,
      c: shades[j % 3], p: Math.random() * 6.28 });
  }
  function draw() {
    t += .008;
    ctx.clearRect(0, 0, W, H);
    blobs.forEach(function (b, idx) {
      b.x += b.vx; b.y += b.vy;
      if (b.x < -.25) b.x = 1.25; if (b.x > 1.25) b.x = -.25;
      if (b.y < -.25) b.y = 1.25; if (b.y > 1.25) b.y = -.25;
      var pulse = .75 + .25 * Math.sin(t * 1.6 + b.p);
      var R = b.r * Math.max(W, H) * pulse;
      var g = ctx.createRadialGradient(b.x * W, b.y * H, 0, b.x * W, b.y * H, R);
      if (page === "film") {
        g.addColorStop(0, "rgba(2,14,14,.55)");
        g.addColorStop(.62, "rgba(2,14,14,.34)");
        g.addColorStop(.82, "rgba(" + b.c + ",.14)");
        g.addColorStop(1, "rgba(" + b.c + ",0)");
      } else if (page === "systems") {
        g.addColorStop(0, "rgba(" + b.c + ",0)");
        g.addColorStop(.68, "rgba(" + b.c + ",.05)");
        g.addColorStop(.84, "rgba(" + b.c + ",.26)");
        g.addColorStop(1, "rgba(" + b.c + ",0)");
      } else {
        g.addColorStop(0, "rgba(" + b.c + ",.24)");
        g.addColorStop(.55, "rgba(" + b.c + ",.10)");
        g.addColorStop(1, "rgba(" + b.c + ",0)");
      }
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(b.x * W, b.y * H, R, 0, 6.29); ctx.fill();
      if (page === "work") {
        ctx.strokeStyle = "rgba(" + b.c + ",.13)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(b.x * W - R, b.y * H + R * .55);
        ctx.lineTo(b.x * W + R, b.y * H - R * .55);
        ctx.stroke();
      }
    });
    parts.forEach(function (p) {
      p.y -= p.s; p.a += .02;
      if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); }
      var tw = .35 + .65 * Math.abs(Math.sin(t * 2.2 + p.a));
      ctx.fillStyle = "rgba(" + p.c + "," + (.55 * tw).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(p.x * W, p.y * H, p.r, 0, 6.29); ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();
})();

/* Black hole video: only first 46 seconds, fade restart */
(function () {
  var frame = document.getElementById("bhVideo");
  if (!frame) return;
  var wrap = frame.closest(".bh-video");
  var LIMIT = 46, START = 2, restarting = false;
  function startPlayer() {
    if (!window.YT || !YT.Player) return;
    var player = new YT.Player("bhVideo", {
      events: {
        onReady: function (e) { e.target.mute(); e.target.seekTo(START, true); e.target.playVideo(); },
        onStateChange: function (e) {
          if (e.data === YT.PlayerState.ENDED && !restarting) restart();
          if (e.data === YT.PlayerState.PAUSED && !restarting) {
            setTimeout(function () { try { player.playVideo(); } catch (err) {} }, 300);
          }
        }
      }
    });
    function restart() {
      if (restarting) return;
      restarting = true;
      if (wrap) wrap.classList.add("fading");
      setTimeout(function () {
        try { player.seekTo(START, true); player.playVideo(); } catch (err) {}
        setTimeout(function () {
          if (wrap) wrap.classList.remove("fading");
          restarting = false;
        }, 450);
      }, 1100);
    }
    setInterval(function () {
      try {
        var t = player.getCurrentTime && player.getCurrentTime();
        if (typeof t === "number" && t >= LIMIT) restart();
      } catch (err) {}
    }, 250);
  }
  if (window.YT && YT.Player) startPlayer();
  else {
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { if (prev) prev(); startPlayer(); };
    var tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  }
})();

/* Contact video: vertical loop, restart 1s before end with fade, never stops */
(function () {
  var frame = document.getElementById("contactVideo");
  if (!frame) return;
  var wrap = frame.closest(".contact-video");
  var restarting = false;
  function startPlayer() {
    if (!window.YT || !YT.Player) return;
    var player = new YT.Player("contactVideo", {
      events: {
        onReady: function (e) { e.target.mute(); e.target.playVideo(); },
        onStateChange: function (e) {
          if (e.data === YT.PlayerState.ENDED) restart();
          if (e.data === YT.PlayerState.PAUSED && !restarting) {
            setTimeout(function () { try { player.playVideo(); } catch (err) {} }, 300);
          }
        }
      }
    });
    function restart() {
      if (restarting) return;
      restarting = true;
      if (wrap) wrap.classList.add("fading");
      setTimeout(function () {
        try { player.seekTo(0, true); player.playVideo(); } catch (err) {}
        setTimeout(function () {
          if (wrap) wrap.classList.remove("fading");
          restarting = false;
        }, 400);
      }, 900);
    }
    setInterval(function () {
      try {
        var d = player.getDuration && player.getDuration();
        var t = player.getCurrentTime && player.getCurrentTime();
        if (d > 2 && typeof t === "number" && t >= d - 1) restart();
      } catch (err) {}
    }, 200);
  }
  function waitYT() {
    if (window.YT && YT.Player) startPlayer();
    else setTimeout(waitYT, 400);
  }
  waitYT();
})();
