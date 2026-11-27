/* Sky High animation layer — dependency-free. Reproduces the original's
   scrub parallax, cloud drift, reveals, the "The sky is yours" window reveal,
   and the growing pill mask. */
(function(){
  'use strict';
  if (window.__shAnim) return;
  window.__shAnim = true;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var bar = document.createElement('div');
  bar.id = 'sh-progress'; document.body.appendChild(bar);

  var clouds = [].slice.call(document.querySelectorAll('#hero-clouds .cloud'));
  var hero = document.querySelector('#hero-trigger-2') || document.querySelector('#hero-trigger');
  var wt = document.querySelector('#trigger-plain-window');
  var windowText = wt ? wt.querySelector('.display-1') : null;
  var windowMask = wt ? wt.querySelector('.bg-nachtblauw-dark') : null;
  var windowFrame = wt ? wt.querySelector('[data-width]') : null;
  /* Tailwind v4 uses the separate CSS `translate` property; clear it so our
     transform is the only thing positioning the text. */
  if (windowText){ windowText.style.translate = 'none'; }
  var mobile = window.innerWidth < 1024;

  function num(el, key, fallback){
    var v = el && el.getAttribute(key);
    if (!v) return fallback;
    if (v.indexOf('vw') > -1) return parseFloat(v) * window.innerWidth / 100;
    if (v.indexOf('vh') > -1) return parseFloat(v) * window.innerHeight / 100;
    if (v.indexOf('%') > -1){
      var p = parseFloat(v);
      var h = el ? el.getBoundingClientRect().height : 0;
      return p * (h || window.innerHeight) / 100;   /* % of the element's own height */
    }
    return parseFloat(v) || fallback;
  }
  function heroProgress(){
    if (!hero) return 0;
    var r = hero.getBoundingClientRect();
    return Math.max(0, Math.min(1, (-r.top) / Math.max(1, r.height)));
  }
  function windowProgress(el){
    if (!el) return 0;
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight;
    var start = r.top + window.scrollY - vh * 0.5;
    var end = r.top + window.scrollY + r.height;
    return Math.max(0, Math.min(1, (window.scrollY - start) / Math.max(1, end - start)));
  }

  function onScroll(){
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? Math.min(100, window.scrollY / h * 100) : 0;
    bar.style.width = p + '%'; bar.style.opacity = p > 1 ? '1' : '0';

    var hp = heroProgress();
    clouds.forEach(function(el,i){
      var v = mobile ? num(el,'data-translate-y-mobile',-30) : num(el,'data-translate-y',-90);
      var y = v * hp * (0.55 + (i % 3) * 0.22);
      el.style.transform = 'translate3d(0,' + y.toFixed(2) + '%,0)';
    });

    [].slice.call(document.querySelectorAll('[data-scroll-animate][data-scrub]')).forEach(function(el){
      if (el.classList.contains('cloud') || el === windowText) return;
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
      var q = Math.max(0, Math.min(1, (window.innerHeight - r.top) / (r.height + window.innerHeight)));
      var y = num(el,'data-translate-y',0) * q;
      var x = num(el,'data-translate-x',0) * q;
      var s = el.getAttribute('data-scale-y');
      var tr = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      if (s !== null) tr += ' scaleY(' + (1 - parseFloat(s) * (1 - q)).toFixed(3) + ')';
      if (y || x || s !== null) el.style.transform = tr;
      if (el.hasAttribute('data-opacity')){
        var t = parseFloat(el.getAttribute('data-opacity')) || 1;
        el.style.opacity = (Math.min(1, q * 2.2) * t).toFixed(3);
      }
    });

    /* Sticky scroll-card slideshow. The section is pinned (sticky top-0), so
       drive the card stack upward with scroll: card1 -> card2 -> card3, each
       sliding over the previous, exactly like the original's ScrollTrigger. */
    var cardWrap = document.getElementById('scroll-animate-container');
    var cardOuter = document.getElementById('scroll-animate-container-top');
    if (cardWrap && cardOuter){
      var pinTop = cardOuter.getBoundingClientRect().top + window.scrollY;
      var past = window.scrollY - pinTop;                 /* into the pinned range */
      var vh = window.innerHeight;
      var lift = Math.max(0, Math.min(2 * vh, past - vh * 0.4));  /* slide up to 2 screens */
      cardWrap.style.transform = 'translate3d(0,' + (-lift).toFixed(1) + 'px,0)';

      [].slice.call(document.querySelectorAll('[id^=scroll-card]')).forEach(function(card, i){
        var layer = card.querySelector('[data-opacity][data-trigger-start]');
        var cr = card.getBoundingClientRect();
        var op = Math.max(0, Math.min(1, (vh - cr.top) / (vh * 0.55)));
        if (layer){
          var target = parseFloat(layer.getAttribute('data-opacity')) || 1;
          layer.style.opacity = (op * target).toFixed(3);
          layer.style.translate = 'none';
          var ty = num(layer, 'data-translate-y', 0);
          if (ty) layer.style.transform = 'translate3d(0,' + (ty * (1 - op)).toFixed(1) + 'px,0)';
        }
      });
    }

    if (windowText){
      var q = windowProgress(wt);
      var W = window.innerWidth;
      windowText.style.transform = 'translate3d(' + (W - 2*W*q).toFixed(1) + 'px,' + (0.30*W - 0.60*W*q).toFixed(1) + 'px,0)';
    }
    if (windowMask){
      var r = wt.getBoundingClientRect();
      var start = r.top + window.scrollY;
      var end = start + r.height - window.innerHeight;
      var qm = Math.max(0, Math.min(1, (window.scrollY - start) / Math.max(1, end - start)));
      var vmax = Math.max(window.innerWidth, window.innerHeight);
      var size = 480 + (1.52 * vmax - 480) * qm;
      windowMask.style.maskSize = "100% 100%," + size.toFixed(1) + "px " + size.toFixed(1) + "px";
      windowMask.style.webkitMaskSize = windowMask.style.maskSize;
    }
    /* window frame grows 420px -> 152vmax on the same trigger, behind the mask */
    if (windowFrame){
      var r2 = wt.getBoundingClientRect();
      var s2 = r2.top + window.scrollY;
      var e2 = s2 + r2.height - window.innerHeight;
      var qf = Math.max(0, Math.min(1, (window.scrollY - s2) / Math.max(1, e2 - s2)));
      var vmax2 = Math.max(window.innerWidth, window.innerHeight);
      var startW = mobile ? 320 : 420;
      var endW = 1.52 * vmax2;
      windowFrame.style.width = (startW + (endW - startW) * qf).toFixed(1) + "px";
    }
  }

  function tagReveals(){
    var sels = 'h1,h2,h3,h4,p,a.btn,button,section,article,form,.grid,[class*=eyebrow]';
    [].slice.call(document.querySelectorAll(sels)).forEach(function(el){
      if (el.hasAttribute('data-sh-reveal') || el.closest('[data-sh-stagger]') || el.closest('nav') || el.tagName === 'H1') return;
      el.setAttribute('data-sh-reveal','');
    });
  }
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('sh-seen'); io.unobserve(e.target); } });
  }, {threshold:0.1, rootMargin:'0px 0px -40px 0px'}) : null;
  function observe(){
    [].slice.call(document.querySelectorAll('[data-sh-reveal],[data-sh-stagger]')).forEach(function(el){
      if (!el.classList.contains('sh-seen')){
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight + 100 && r.bottom > -40) el.classList.add('sh-seen');
        else if (io) io.observe(el); else el.classList.add('sh-seen');
      }
    });
  }

  tagReveals(); observe();
  if (!reduce){
    addEventListener('scroll', onScroll, {passive:true});
    addEventListener('resize', function(){ mobile = window.innerWidth < 1024; onScroll(); observe(); }, {passive:true});
    onScroll();
    var h1 = document.querySelector('h1');
    if (h1 && h1.parentElement) h1.parentElement.classList.add('sh-enter');
  } else {
    bar.style.display='none'; clouds.forEach(function(el){ el.style.transform=''; });
  }
})();
