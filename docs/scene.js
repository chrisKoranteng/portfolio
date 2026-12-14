(() => {
  "use strict";
  const mount = document.getElementById("hero-3d-canvas");
  const stage = mount?.closest(".hero-art");
  if (!mount || !stage) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const smallScreen = window.matchMedia("(max-width: 700px)").matches;

  // CSS artwork remains as a fallback if WebGL or the module CDN is unavailable.
  import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js").then((THREE) => {
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: mount, alpha: true, antialias: !smallScreen, powerPreference: "high-performance" });
    } catch (_) { stage.classList.add("scene-fallback"); return; }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
    camera.position.set(0, 0, 8.4);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, smallScreen ? 1.25 : 1.7));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    const world = new THREE.Group();
    scene.add(world);
    scene.add(new THREE.AmbientLight(0xf3dfbd, 1.35));
    const key = new THREE.PointLight(0xffe0a5, 85, 24);
    key.position.set(3.6, 3.8, 5); scene.add(key);
    const rim = new THREE.PointLight(0xb77b36, 65, 20);
    rim.position.set(-4, -2.2, -3); scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffffff, 1.6);
    fill.position.set(-2, 4, 4); scene.add(fill);

    const gold = new THREE.MeshStandardMaterial({ color: 0xc99b55, metalness: 0.88, roughness: 0.2, emissive: 0x4c2d0b, emissiveIntensity: 0.16 });
    const paleGold = new THREE.MeshStandardMaterial({ color: 0xf0d5a0, metalness: 0.8, roughness: 0.24 });
    const darkGold = new THREE.MeshStandardMaterial({ color: 0x80552b, metalness: 0.92, roughness: 0.28 });

    const sculpture = new THREE.Group(); world.add(sculpture);
    const coreGeometry = new THREE.IcosahedronGeometry(1.02, 2);
    sculpture.add(new THREE.Mesh(coreGeometry, gold));
    sculpture.add(new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.045, 1)),
      new THREE.LineBasicMaterial({ color: 0xffe4b0, transparent: true, opacity: 0.52 })
    ));
    sculpture.add(new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.56, 1),
      new THREE.MeshStandardMaterial({ color: 0x3a281b, metalness: 0.7, roughness: 0.25, emissive: 0x9a642c, emissiveIntensity: 0.28, wireframe: true })
    ));

    const rings = [];
    [
      { r: 1.72, t: 0.018, m: paleGold, rot: [0.92, 0.1, 0.38] },
      { r: 1.98, t: 0.012, m: darkGold, rot: [0.2, 1.05, -0.58] },
      { r: 1.48, t: 0.009, m: paleGold, rot: [1.45, 0.62, 0.12] }
    ].forEach((spec) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(spec.r, spec.t, 10, 220), spec.m);
      ring.rotation.set(...spec.rot); sculpture.add(ring); rings.push(ring);
    });

    const satellites = [];
    [[2.0,0.12,0.25,0.12],[-1.52,1.0,0.35,0.085],[0.65,-1.82,-0.5,0.1],[-0.8,-1.45,0.72,0.065]]
      .forEach(([x,y,z,r], i) => {
        const node = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), i % 2 ? paleGold : gold);
        node.position.set(x,y,z); node.userData.baseY = y; sculpture.add(node); satellites.push(node);
      });

    const count = smallScreen ? 120 : 240;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const radius = 2.35 + Math.random() * 2.6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i*3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i*3+1] = radius * Math.cos(phi);
      positions[i*3+2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    world.add(new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xb58a4d, size: 0.018, transparent: true, opacity: 0.65 })));

    const pointer = { x: 0, y: 0 }, target = { x: 0, y: 0 };
    const onPointerMove = (event) => {
      const b = stage.getBoundingClientRect();
      target.x = ((event.clientX - b.left) / b.width - 0.5) * 0.42;
      target.y = ((event.clientY - b.top) / b.height - 0.5) * 0.3;
    };
    if (!reducedMotion && !smallScreen) {
      stage.addEventListener("pointermove", onPointerMove, { passive: true });
      stage.addEventListener("pointerleave", () => { target.x = 0; target.y = 0; }, { passive: true });
    }

    const resize = () => {
      const w = Math.max(1, stage.clientWidth), h = Math.max(1, stage.clientHeight);
      renderer.setSize(w, h, false); camera.aspect = w / h;
      camera.position.z = w < 480 ? 9.4 : w < 760 ? 8.8 : 8.4;
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage); resize();
    stage.classList.add("scene-ready");

    let frame = 0;
    const render = () => {
      pointer.x += (target.x - pointer.x) * 0.035;
      pointer.y += (target.y - pointer.y) * 0.035;
      world.rotation.y = pointer.x + (reducedMotion ? 0 : frame * 0.0018);
      world.rotation.x = -pointer.y + Math.sin(frame * 0.006) * (reducedMotion ? 0 : 0.035);
      sculpture.rotation.z = reducedMotion ? 0 : frame * 0.0011;
      sculpture.rotation.y = reducedMotion ? 0 : Math.sin(frame * 0.003) * 0.11;
      rings.forEach((ring, i) => { if (!reducedMotion) ring.rotation.z += (i % 2 ? -1 : 1) * 0.0007; });
      satellites.forEach((node, i) => { if (!reducedMotion) node.position.y = node.userData.baseY + Math.sin(frame * 0.018 + i) * 0.035; });
      renderer.render(scene, camera); frame += 1;
    };

    if (reducedMotion) render();
    else {
      let raf = 0;
      const loop = () => {
        if (document.hidden) { raf = 0; return; }
        render(); raf = requestAnimationFrame(loop);
      };
      loop();
      document.addEventListener("visibilitychange", () => {
        if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; }
        else if (!document.hidden && !raf) loop();
      });
    }

    window.addEventListener("beforeunload", () => {
      resizeObserver.disconnect(); renderer.dispose(); coreGeometry.dispose(); starGeometry.dispose();
    }, { once: true });
  }).catch(() => stage.classList.add("scene-fallback"));
})();