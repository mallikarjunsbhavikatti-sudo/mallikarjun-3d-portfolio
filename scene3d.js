// 4-Pose Real-Time 3D Depth-Mesh Character Choreography:
// Hero (Close-up) -> About/Skills (Standing) -> Work (Typing at Laptop) -> Experience/Contact (Seated Armchair)
(function () {
  const canvas = document.getElementById("scene-canvas");
  if (!canvas || typeof THREE === "undefined") return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 50);
  camera.position.set(0, 0.02, 4.4);

  function createFeatherAlphaMap() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    const grad = ctx.createRadialGradient(256, 248, 138, 256, 256, 256);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.74, "#ffffff");
    grad.addColorStop(0.92, "#444444");
    grad.addColorStop(1, "#000000");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    return new THREE.CanvasTexture(c);
  }

  const alphaMap = createFeatherAlphaMap();
  const loader = new THREE.TextureLoader();
  const planeGroup = new THREE.Group();
  scene.add(planeGroup);

  const poses = {
    hero:    { url: "assets/hero-model.jpg", z: 0.0,  mesh: null, mat: null, basePos: null, typing: false },
    about:   { url: "assets/hero-model.jpg", z: 0.02, mesh: null, mat: null, basePos: null, typing: false },
    work:    { url: "assets/hero-model.jpg", z: 0.04, mesh: null, mat: null, basePos: null, typing: false },
    contact: { url: "assets/hero-model.jpg", z: 0.06, mesh: null, mat: null, basePos: null, typing: false }
  };

  let dims = { w: 6.3, h: 3.55 };
  Object.keys(poses).forEach((key) => {
    const entry = poses[key];
    loader.load(entry.url, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      const imgAspect = tex.image.width / tex.image.height;
      const height = 3.55;
      const width = height * imgAspect;
      dims = { w: width, h: height };

      const geo = new THREE.PlaneGeometry(width, height, 48, 48);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const nx = pos.getX(i) / (width * 0.5);
        const ny = pos.getY(i) / (height * 0.5);
        const r2 = nx * nx + ny * ny;
        pos.setZ(i, Math.max(0, 1 - r2 * 0.85) * 0.28);
      }
      geo.computeVertexNormals();
      entry.basePos = new Float32Array(pos.array);

      entry.mat = new THREE.MeshBasicMaterial({
        map: tex,
        alphaMap,
        transparent: true,
        opacity: key === "hero" ? 1 : 0,
        depthWrite: false
      });
      entry.mesh = new THREE.Mesh(geo, entry.mat);
      entry.mesh.position.z = entry.z;
      entry.mesh.visible = key === "hero";
      planeGroup.add(entry.mesh);
    });
  });

  // Atmospheric Crimson Particles
  const particleCount = 150;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 10;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 7;
    pPos[i * 3 + 2] = Math.random() * 2.5 + 0.3;
  }
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xff2e55,
    size: 0.024,
    transparent: true,
    opacity: 0.55
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  let mouseX = 0;
  let mouseY = 0;
  let smoothMouseX = 0;
  let smoothMouseY = 0;
  let smoothY = 0;

  window.addEventListener("mousemove", (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  function updateCameraForViewport() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const aspect = w / h;
    camera.aspect = aspect;
    // Widen FOV slightly on portrait phones so full 3D character stays framed
    camera.fov = aspect < 0.85 ? 48 : w >= 1920 ? 33 : 35;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  updateCameraForViewport();
  window.addEventListener("resize", updateCameraForViewport);

  const heroWord = document.getElementById("hero-bg-word");
  const sectionIds = ["hero", "about", "skills", "work", "experience", "contact"];
  const keyFrames = {
    hero:       { x: 0,     y: -0.72, z: 3.15, rotY: 0,     scale: 1.08, pose: "hero" },
    about:      { x: 0.55,  y: -0.45, z: 4.15, rotY: -0.08, scale: 1.0,  pose: "about" },
    skills:     { x: -0.5,  y: -0.35, z: 4.45, rotY: 0.07,  scale: 0.98, pose: "about" },
    work:       { x: 0.15,  y: -0.35, z: 4.15, rotY: 0.06,  scale: 1.02, pose: "work" },
    experience: { x: 0.55,  y: -0.1,  z: 5.35, rotY: -0.07, scale: 0.96, pose: "contact" },
    contact:    { x: 0.35,  y: -0.12, z: 5.35, rotY: -0.04, scale: 0.96, pose: "contact" }
  };

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(t) {
    return t * t * (3 - 2 * t);
  }

  function sampleSectionPose(scrollY) {
    const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    if (sections.length === 0) return { ...keyFrames.hero, weights: { hero: 1, about: 0, work: 0, contact: 0 } };

    for (let i = 0; i < sections.length - 1; i++) {
      const curr = sections[i];
      const next = sections[i + 1];
      const startY = curr.offsetTop;
      const endY = next.offsetTop;
      if (scrollY <= endY || i === sections.length - 2) {
        const rawT = Math.max(0, Math.min(1, (scrollY - startY) / Math.max(1, endY - startY)));
        const t = smoothstep(rawT);
        const a = keyFrames[curr.id];
        const b = keyFrames[next.id];
        const weights = { hero: 0, about: 0, work: 0, contact: 0 };
        weights[a.pose] += 1 - t;
        weights[b.pose] += t;
        return {
          x: lerp(a.x, b.x, t),
          y: lerp(a.y, b.y, t),
          z: lerp(a.z, b.z, t),
          rotY: lerp(a.rotY, b.rotY, t),
          scale: lerp(a.scale, b.scale, t),
          weights
        };
      }
    }
    return { ...keyFrames.contact, weights: { hero: 0, about: 0, work: 0, contact: 1 } };
  }

  function deformCharacter(mesh, basePos, t, isTyping) {
    if (!mesh || !basePos || !mesh.visible) return;
    const pos = mesh.geometry.attributes.position;
    const halfW = dims.w * 0.5;
    const halfH = dims.h * 0.5;
    const breath = Math.sin(t * 1.6);

    for (let i = 0; i < pos.count; i++) {
      const bx = basePos[i * 3];
      const by = basePos[i * 3 + 1];
      const bz = basePos[i * 3 + 2];
      const nx = bx / halfW;
      const ny = by / halfH;

      const upperMask = Math.max(0, Math.min(1, (ny + 0.5) * 0.8));
      const headMask = Math.max(0, ny);
      let dx = headMask * Math.sin(t * 0.85) * 0.012;
      let dy = upperMask * breath * 0.016;
      let dz = upperMask * breath * 0.015;

      if (isTyping && ny < 0.05 && ny > -0.65 && Math.abs(nx) < 0.45) {
        dy += Math.sin(t * 7.5 + nx * 6.0) * 0.009;
        dz += Math.cos(t * 7.5 + nx * 4.0) * 0.008;
      }

      pos.setXYZ(i, bx + dx, by + dy, bz + dz);
    }
    pos.needsUpdate = true;
  }

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    smoothY += (window.scrollY - smoothY) * 0.09;
    smoothMouseX += (mouseX - smoothMouseX) * 0.06;
    smoothMouseY += (mouseY - smoothMouseY) * 0.06;

    if (heroWord) {
      heroWord.style.transform = `translate(-50%, calc(-52% + ${smoothY * 0.22}px))`;
    }

    const state = sampleSectionPose(smoothY);
    const isPhone = window.innerWidth < 768;
    const xMult = isPhone ? 0.2 : 1.0;
    const zBoost = isPhone ? 0.75 : 0;

    planeGroup.position.x = state.x * xMult + smoothMouseX * 0.05;
    planeGroup.position.y = state.y + Math.sin(t * 1.1) * 0.012;
    planeGroup.rotation.y = state.rotY + smoothMouseX * 0.065;
    planeGroup.rotation.x = -smoothMouseY * 0.035;
    planeGroup.scale.setScalar(state.scale);

    camera.position.x += (smoothMouseX * 0.14 - camera.position.x) * 0.07;
    camera.position.y += (-smoothMouseY * 0.08 - camera.position.y) * 0.07;
    camera.position.z += (state.z + zBoost - camera.position.z) * 0.08;
    camera.lookAt(state.x * xMult * 0.35, 0.02, 0);

    Object.keys(poses).forEach((key) => {
      const entry = poses[key];
      const alpha = state.weights[key] || 0;
      if (entry.mat && entry.mesh) {
        entry.mat.opacity = alpha;
        entry.mesh.visible = alpha > 0.01;
        deformCharacter(entry.mesh, entry.basePos, t, entry.typing);
      }
    });

    particles.rotation.y = t * 0.025 + smoothY * 0.0005;
    particles.position.x = -smoothMouseX * 0.08;
    renderer.render(scene, camera);
  }
  animate();
})();
