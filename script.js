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
