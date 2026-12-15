/* About: the panorama drifts with the scroll; the highway draws itself out of Ankleshwar, north and south, when the map comes into view. */
(function () {
  'use strict';
  var pano = document.querySelector('[data-pano]'), route = document.querySelector('[data-route] .rt');
  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    if (pano && !SP.reduced) {
      var r = pano.getBoundingClientRect();
      pano.style.setProperty('--py', ((r.top + r.height / 2 - vh / 2) * -0.15).toFixed(1) + 'px');
    }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();

  if (route) {
    var draw = function () {
      if (SP.reduced) { route.style.setProperty('--rp', 1); return; }
      var t0 = performance.now(), dur = 2600;
      (function step(now) {
        var t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
        route.style.setProperty('--rp', e.toFixed(3));
        if (t < 1) requestAnimationFrame(step);
      })(t0);
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es, io) { if (es[0].isIntersecting) { io.disconnect(); draw(); } }, { threshold: 0.35 }).observe(route);
    } else draw();
  }
})();

/* Then and now: drag (or arrow-key) the divider; on first view it sweeps from Then to Now. */
(function () {
  'use strict';
  var boxes = document.querySelectorAll('[data-cmp]');
  if (!boxes.length) return;
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  Array.prototype.forEach.call(boxes, function (box) {
    var range = box.querySelector('.cmp__range');
    var set = function (v) { box.style.setProperty('--p', v + '%'); range.value = v; };
    var touched = false, anim = 0;
    range.addEventListener('input', function () { touched = true; cancelAnimationFrame(anim); box.style.setProperty('--p', range.value + '%'); });
    range.addEventListener('pointerdown', function () { touched = true; cancelAnimationFrame(anim); box.classList.add('is-drag'); });
    window.addEventListener('pointerup', function () { box.classList.remove('is-drag'); });

    // reveal: show the old photo almost fully, then slide across to the new one, settle in the middle
    function sweep() {
      if (touched || reduced) return;
      var keys = [[0, 92], [900, 92], [2300, 10], [3100, 10], [3900, 50]];
      var t0 = performance.now();
      (function step(now) {
        if (touched) return;
        var t = now - t0, i = 1;
        while (i < keys.length - 1 && t > keys[i][0]) i++;
        var a = keys[i - 1], b = keys[i];
        var k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
        k = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        set(Math.round((a[1] + (b[1] - a[1]) * k) * 10) / 10);
        if (t < keys[keys.length - 1][0]) anim = requestAnimationFrame(step);
      })(t0);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es, io) { if (es[0].isIntersecting) { io.disconnect(); sweep(); } }, { threshold: 0.55 }).observe(box);
    }
  });
})();
