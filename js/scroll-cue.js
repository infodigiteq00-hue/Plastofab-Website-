/* Scroll cue: a small "scroll down to see more" pill that stays on screen while there is
   more page below. At the end of the page it turns into "Back to top". */
(function () {
  'use strict';
  if (window.__pfCue) return;
  window.__pfCue = true;

  var cue = document.createElement('button');
  cue.type = 'button';
  cue.className = 'scue';
  cue.innerHTML = '<span class="scue__mouse" aria-hidden="true"><i></i></span><span class="scue__t">Scroll down to see more</span><span class="scue__s">Scroll for more</span><svg class="scue__chev" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.body.appendChild(cue);
  var label = cue.querySelector('.scue__t'), short = cue.querySelector('.scue__s');

  var hero = document.querySelector('.intro__hint');   // the home page has its own cue in the hero: ours waits until the visitor moves

  var atEnd = false, ticking = false;
  function update() {
    ticking = false;
    var doc = document.documentElement;
    var left = doc.scrollHeight - (window.scrollY + window.innerHeight);
    var tiny = doc.scrollHeight <= window.innerHeight + 40;
    atEnd = left < 160;
    cue.classList.toggle('is-top', atEnd);
    label.textContent = atEnd ? 'Back to top' : 'Scroll down to see more';
    short.textContent = atEnd ? 'Top' : 'Scroll for more';
    cue.setAttribute('aria-label', atEnd ? 'Back to top' : 'Scroll down to see more');
    cue.classList.toggle('is-hidden', tiny || (hero && window.scrollY < 60) || document.documentElement.classList.contains('lb-open'));
  }
  cue.addEventListener('click', function () {
    var smooth = !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (atEnd) window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    else window.scrollBy({ top: Math.round(window.innerHeight * 0.85), behavior: smooth ? 'smooth' : 'auto' });
  });
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  update();
})();
