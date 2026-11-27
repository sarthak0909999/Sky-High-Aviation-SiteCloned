/* Sky High — interactive WebGL globe.
   Opaque Earth + cloud layer. Drag with mouse/touch to rotate,
   scroll over the globe to spin it, and page scroll adds a gentle rotation. */
(function(){
  'use strict';
  if (window.__shGlobe3D) return;
  window.__shGlobe3D = true;
  if (typeof THREE === 'undefined') return;

  var mount = document.getElementById('sh-globe-canvas');
  if (!mount) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var W, H, scene, camera, renderer, earth, clouds;
  var dragging = false, lastX = 0, lastY = 0;
  var velX = 0.0012, velY = 0, spin = 0;

  function size(){
    var r = mount.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    if (renderer) renderer.setSize(W, H, false);
    if (camera){ camera.aspect = W / H; camera.updateProjectionMatrix(); }
  }

  function init(){
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.z = 3.25;
    renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    mount.appendChild(renderer.domElement);

    var loader = new THREE.TextureLoader();
    var earthTex = loader.load('/bucket/c7d6000854931cf7cd875c06ebbcaa67.webp');
    var cloudTex = loader.load('/bucket/fa426c810c249796afffde4ecb79d4e0.webp');
    earthTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    var earthGeo = new THREE.SphereGeometry(1, 64, 64);
    var earthMat = new THREE.MeshPhongMaterial({ map: earthTex, shininess: 4, specular: 0x111111 });
    earth = new THREE.Mesh(earthGeo, earthMat);
    scene.add(earth);

    var cloudGeo = new THREE.SphereGeometry(1.015, 48, 48);
    var cloudMat = new THREE.MeshPhongMaterial({ map: cloudTex, transparent:true, opacity:0.6, depthWrite:false });
    clouds = new THREE.Mesh(cloudGeo, cloudMat);
    scene.add(clouds);

    scene.add(new THREE.AmbientLight(0xffffff, 1.05));
    var sun = new THREE.DirectionalLight(0xffffff, 1.15);
    sun.position.set(-3, 2, 4);
    scene.add(sun);

    /* no pins — clean globe only */

    size();
    addEventListener('resize', size);

    var el = renderer.domElement;
    el.style.width = '100%'; el.style.height = '100%'; el.style.display = 'block';
    el.style.cursor = 'grab';
    el.addEventListener('pointerdown', function(e){
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      el.style.cursor = 'grabbing'; el.setPointerCapture && el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', function(e){
      if (!dragging) return;
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      velX = dx * 0.006; velY = dy * 0.006;
      earth.rotation.y += velX; clouds.rotation.y += velX;
      earth.rotation.x += velY; clouds.rotation.x += velY;
      earth.rotation.x = Math.max(-1.1, Math.min(1.1, earth.rotation.x));
      lastX = e.clientX; lastY = e.clientY;
    });
    function end(){ dragging = false; el.style.cursor = 'grab'; }
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('wheel', function(e){
      e.preventDefault();
      camera.position.z = Math.max(2.2, Math.min(5.5, camera.position.z + e.deltaY * 0.002));
    }, { passive:false });

    addEventListener('scroll', function(){
      if (reduce) return;
      var r = mount.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0){
        spin = 0.0006;   /* gentle spin while the section is on screen */
      } else spin = 0;
    }, { passive:true });

    (function loop(){
      requestAnimationFrame(loop);
      if (!dragging){
        if (reduce){ velX = 0; velY = 0; }
        else {
          earth.rotation.y += velX + spin;
          clouds.rotation.y += velX * 1.05 + spin * 0.6;
          earth.rotation.x += velY * 0.4;
          velX *= 0.96; velY *= 0.94;
          clouds.rotation.y += 0.00025;
        }
      }
      renderer.render(scene, camera);
    })();
  }

  if (document.readyState === 'complete') init();
  else addEventListener('load', init);
})();
