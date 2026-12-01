/* MiamiSwim cinematic polish layer. Progressive enhancement only:
   it never blocks input and quietly does nothing on old browsers. */
(function () {
  "use strict";
  if (window.__fxPolish) return;
  window.__fxPolish = true;

  var d = document, root = d.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  root.classList.add("fx-on");

  function ready(fn) { if (d.body) fn(); else d.addEventListener("DOMContentLoaded", fn); }

  ready(function () {
    var body = d.body;
    ["fx-grain", "fx-vig"].forEach(function (c) {
      var el = d.createElement("div"); el.className = c; el.setAttribute("aria-hidden", "true"); body.appendChild(el);
    });

    /* Scroll progress + header state */
    var bar = d.createElement("div");
    bar.className = "fx-progress"; bar.setAttribute("aria-hidden", "true");
    body.appendChild(bar);
    var ticking = false;
    function onScroll() {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var max = root.scrollHeight - innerHeight;
        var p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
        bar.style.setProperty("--fx-p", p.toFixed(4));
        root.classList.toggle("fx-scrolled", scrollY > 8);
      });
    }
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
    onScroll();

    /* Cursor spotlight on cards */
    var SPOT = ".tile";
    d.addEventListener("pointermove", function (e) {
      var t = e.target && e.target.closest && e.target.closest(SPOT);
      if (!t) return;
      var r = t.getBoundingClientRect();
      t.style.setProperty("--mx", (e.clientX - r.left) + "px");
      t.style.setProperty("--my", (e.clientY - r.top) + "px");
    }, { passive: true });

    /* Scroll reveal with stagger */
    var RV = ".tile, .panel, .ghead, .mhead, .stats > *, .roster-bar, .grid > .tc, .empty, .fside";
    var SKIP = ".welcome, .toast, .vhero, .trailer, .spot, .grades, .story, .acct-menu, .fdrawer, dialog, [role=dialog], .setmenu, .hdr";
    var io = "IntersectionObserver" in window && !reduce ? new IntersectionObserver(function (ents) {
      var n = 0;
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.style.setProperty("--fx-d", Math.min(n++ * 55, 440) + "ms");
        el.setAttribute("data-fx-rv", "in");
        io.unobserve(el);
        setTimeout(function () { el.style.removeProperty("--fx-d"); }, 1600);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }) : null;

    function arm(scope) {
      if (!io || !scope.querySelectorAll) return;
      var list = scope.matches && scope.matches(RV) ? [scope] : [];
      list = list.concat(Array.prototype.slice.call(scope.querySelectorAll(RV)));
      list.forEach(function (el) {
        if (el.hasAttribute("data-fx-rv") || el.closest(SKIP)) return;
        el.setAttribute("data-fx-rv", "");
        io.observe(el);
      });
    }
    arm(body);
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var a = muts[i].addedNodes;
        for (var j = 0; j < a.length; j++) if (a[j].nodeType === 1) arm(a[j]);
      }
    }).observe(body, { childList: true, subtree: true });
    /* Safety net: nothing on screen ever stays hidden */
    setInterval(function () {
      var hidden = d.querySelectorAll('[data-fx-rv=""]');
      for (var i = 0; i < hidden.length; i++) {
        var r = hidden[i].getBoundingClientRect();
        if (r.top < innerHeight && r.bottom > 0) hidden[i].setAttribute("data-fx-rv", "in");
      }
    }, 1200);

    if (reduce) return;

    /* Cinematic wipe on in-app navigation */
    var wipe = d.createElement("div");
    wipe.className = "fx-wipe"; wipe.setAttribute("aria-hidden", "true");
    wipe.innerHTML = "<i></i><i></i>";
    body.appendChild(wipe);
    function playWipe() {
      wipe.classList.remove("go"); void wipe.offsetWidth; wipe.classList.add("go");
      clearTimeout(playWipe.t);
      playWipe.t = setTimeout(function () { wipe.classList.remove("go"); }, 1100);
    }
    d.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      var u; try { u = new URL(a.href, location.href); } catch (_) { return; }
      if (u.origin !== location.origin || u.pathname === location.pathname) return;
      playWipe();
    }, true);
    var lastPath = location.pathname;
    function onRoute() {
      if (location.pathname === lastPath) return;
      lastPath = location.pathname;
      requestAnimationFrame(function () {
        var m = d.querySelector("#main, main, .band");
        if (m) { m.classList.remove("fx-enter"); void m.offsetWidth; m.classList.add("fx-enter");
          setTimeout(function () { m.classList.remove("fx-enter"); }, 900); }
      });
    }
    ["pushState", "replaceState"].forEach(function (k) {
      var orig = history[k];
      history[k] = function () { var r = orig.apply(this, arguments); setTimeout(onRoute, 0); return r; };
    });
    addEventListener("popstate", function () { playWipe(); setTimeout(onRoute, 0); });

    if (!fine) return;

    /* Magnetic primary buttons */
    var MAG = ".btn.p, .ctas .btn, .claim";
    d.addEventListener("pointermove", function (e) {
      var b = e.target.closest && e.target.closest(MAG);
      if (!b) return;
      var r = b.getBoundingClientRect();
      var x = (e.clientX - r.left - r.width / 2) * 0.18, y = (e.clientY - r.top - r.height / 2) * 0.28;
      b.style.translate = x.toFixed(1) + "px " + y.toFixed(1) + "px";
    }, { passive: true });
    d.addEventListener("pointerout", function (e) {
      var b = e.target.closest && e.target.closest(MAG);
      if (b && !b.contains(e.relatedTarget)) b.style.translate = "";
    }, { passive: true });

    /* Cursor ring */
    var ring = d.createElement("div");
    ring.className = "fx-cursor"; ring.setAttribute("aria-hidden", "true");
    body.appendChild(ring);
    var tx = -100, ty = -100, cx = -100, cy = -100, raf = 0;
    var HOT = "a, button, [role=button], input, select, textarea, label, .tile, .tc, summary";
    function loop() {
      cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
      ring.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.3 ? requestAnimationFrame(loop) : 0;
    }
    d.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX; ty = e.clientY;
      ring.classList.add("show");
      ring.classList.toggle("hot", !!(e.target.closest && e.target.closest(HOT)));
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    d.addEventListener("pointerdown", function () { ring.classList.add("down"); }, { passive: true });
    d.addEventListener("pointerup", function () { ring.classList.remove("down"); }, { passive: true });
    d.documentElement.addEventListener("pointerleave", function () { ring.classList.remove("show"); });
  });
})();
