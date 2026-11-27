/* Demo auto-player — open ?demo=window to glide into the window reveal.
   Runs after smooth + anim; uses native stepped scroll so it lands reliably. */
(function(){
  'use strict';
  var q = new URLSearchParams(location.search);
  if (q.get('demo') !== 'window') return;

  function run(){
    var wt = document.getElementById('trigger-plain-window');
    if (!wt){ setTimeout(run, 200); return; }
    var top = wt.getBoundingClientRect().top + window.scrollY;
    var start = top - window.innerHeight * 0.4;   /* just before the aperture */

    if (window.__shSmooth) window.__shSmooth = false;   /* disable interceptor */

    var y = 0, target = start, step = function(){
      y += Math.max(12, (target - y) * 0.12);
      if (y >= target) y = target;
      window.scrollTo(0, y);
      if (y < target) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  if (document.readyState === 'complete') run();
  else addEventListener('load', run);
})();
