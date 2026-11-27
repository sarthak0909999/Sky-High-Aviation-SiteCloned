/* Sky High — scroll slideshow. 3 full-screen images crossfading one by one. */
(function(){
  'use strict';
  if (window.__shSlides) return;
  window.__shSlides = true;
  var root = document.getElementById('sh-slides');
  if (!root) return;
  var slides = [].slice.call(root.querySelectorAll('.sh-slide'));
  var dots = [].slice.call(root.querySelectorAll('#sh-slides-nav i'));

  function update(){
    var r = root.getBoundingClientRect();
    var total = r.height - window.innerHeight;
    var p = Math.max(0, Math.min(1, (-r.top) / Math.max(1, total)));
    /* each slide owns a third of the scroll, crossfading at the boundaries */
    slides.forEach(function(s, i){
      var center = i / (slides.length - 1);          /* 0, .5, 1 */
      var span = 1 / (slides.length - 1);            /* .5 */
      var d = Math.abs(p - center);
      var op = Math.max(0, 1 - d / (span * 0.85));   /* tighter crossfade */
      op = Math.pow(op, 1.3);                        /* sharpen-in/out */
      s.style.opacity = op.toFixed(3);
      s.style.transform = 'scale(' + (1 + (1 - op) * 0.05).toFixed(3) + ')';
      s.style.zIndex = Math.round(op * 100);
      if (dots[i]) dots[i].classList.toggle('on', op > 0.5);
    });
  }
  addEventListener('scroll', update, {passive:true});
  addEventListener('resize', update);
  update();
})();
