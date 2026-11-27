/* Lenis-style smooth scrolling — reproduces the original's weighted scroll.
   Intercepts wheel input, eases the scroll position toward a target. */
(function(){
  'use strict';
  if (window.__shSmooth) return;
  window.__shSmooth = true;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var target = window.scrollY;
  var current = window.scrollY;
  var ease = 0.085;
  var raf = null;
  var active = false;

  function clamp(v){ return Math.max(0, Math.min(v, document.documentElement.scrollHeight - window.innerHeight)); }

  function loop(){
    var diff = target - current;
    if (Math.abs(diff) < 0.5){
      current = target;
      window.scrollTo(0, current);
      raf = null; active = false;
      return;
    }
    current += diff * ease;
    window.scrollTo(0, current);
    raf = requestAnimationFrame(loop);
  }

  function start(){
    if (!active){ active = true; raf = requestAnimationFrame(loop); }
  }

  window.addEventListener('wheel', function(e){
    if (e.ctrlKey) return;                       /* let zoom through */
    target = clamp(target + e.deltaY * (e.deltaMode === 1 ? 16 : 1));
    e.preventDefault();
    start();
  }, { passive:false });

  window.addEventListener('scroll', function(){
    if (!active){ target = current = window.scrollY; }
  }, { passive:true });

  window.__shScrollTo = function(y){
    target = clamp(y);
    current = window.scrollY;   /* start from where we actually are */
    active = true;
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  };
})();
