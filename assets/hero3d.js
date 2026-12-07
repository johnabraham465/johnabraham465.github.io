/* Genheal homepage 3D hero: DNA double helix + floating capsules (Three.js). */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const host = document.getElementById("hero3d");
if (host) init();

function init() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) { return; } // no WebGL: the CSS background stays
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 16);

  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(5, 6, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0x5fe0d6, 1.2); rim.position.set(-6, -2, -4); scene.add(rim);

  // Brand colours from the logo
  const BLUE = 0x1a6aa8, GREEN = 0x6cc04a, TEAL = 0x0fa3a3, WHITE = 0xf4f8fb;

  const world = new THREE.Group();   // follows the pointer
  scene.add(world);

  // ---------- DNA helix ----------
  const helix = new THREE.Group();
  const STEPS = 34, R = 1.35, PITCH = 0.36, TWIST = 0.42;
  const ballGeo = new THREE.SphereGeometry(0.2, 24, 16);
  const blueMat = new THREE.MeshPhysicalMaterial({ color: BLUE, roughness: 0.25, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.15 });
  const greenMat = new THREE.MeshPhysicalMaterial({ color: GREEN, roughness: 0.25, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.15 });
  const rungMat = new THREE.MeshPhysicalMaterial({ color: WHITE, roughness: 0.35, transmission: 0.2, transparent: true, opacity: 0.75 });
  const blues = new THREE.InstancedMesh(ballGeo, blueMat, STEPS);
  const greens = new THREE.InstancedMesh(ballGeo, greenMat, STEPS);
  const rungGeo = new THREE.CylinderGeometry(0.045, 0.045, 1, 10);
  const rungs = new THREE.InstancedMesh(rungGeo, rungMat, STEPS);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < STEPS; i++) {
    const t = i * TWIST, y = (i - (STEPS - 1) / 2) * PITCH;
    const a = new THREE.Vector3(Math.cos(t) * R, y, Math.sin(t) * R);
    const b = new THREE.Vector3(-Math.cos(t) * R, y, -Math.sin(t) * R);
    blues.setMatrixAt(i, m.makeTranslation(a.x, a.y, a.z));
    greens.setMatrixAt(i, m.makeTranslation(b.x, b.y, b.z));
    const dir = b.clone().sub(a), len = dir.length();
    q.setFromUnitVectors(up, dir.normalize());
    s.set(1, len, 1);
    m.compose(a.clone().add(b).multiplyScalar(0.5), q, s);
    rungs.setMatrixAt(i, m);
  }
  helix.add(blues, greens, rungs);
  // backbone strands
  const strand = (phase, mat) => {
    const pts = [];
    for (let i = 0; i <= STEPS * 4; i++) {
      const k = i / 4, t = k * TWIST + phase, y = (k - (STEPS - 1) / 2) * PITCH;
      pts.push(new THREE.Vector3(Math.cos(t) * R, y, Math.sin(t) * R));
    }
    return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 300, 0.06, 8), mat);
  };
  helix.add(strand(0, blueMat), strand(Math.PI, greenMat));
  helix.rotation.z = -0.38;
  world.add(helix);

  // ---------- Capsules ----------
  function capsule(colA, colB) {
    const g = new THREE.Group(), r = 0.32, h = 0.55;
    const matA = new THREE.MeshPhysicalMaterial({ color: colA, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 });
    const matB = new THREE.MeshPhysicalMaterial({ color: colB, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 });
    const cyl = new THREE.CylinderGeometry(r, r, h, 32, 1, true);
    const top = new THREE.Mesh(cyl, matA); top.position.y = h / 2;
    const bot = new THREE.Mesh(cyl, matB); bot.position.y = -h / 2;
    const capT = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), matA); capT.position.y = h;
    const capB = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), matB); capB.position.y = -h;
    g.add(top, bot, capT, capB);
    return g;
  }
  const combos = [[TEAL, WHITE], [BLUE, WHITE], [GREEN, WHITE], [0xf59e0b, WHITE], [TEAL, BLUE], [GREEN, BLUE]];
  const capsules = [];
  const spots = [[-3.1, 2.4, -1], [3.0, 2.9, -2], [-2.6, -2.6, 0.5], [3.2, -1.6, 0.8], [-3.6, 0.2, -2.5], [2.4, 0.6, 2.2], [0.6, 4.2, -3], [-0.8, -4.3, -1.5], [4.2, 3.9, -4]];
  spots.forEach((p, i) => {
    const c = capsule(...combos[i % combos.length]);
    c.position.set(...p);
    c.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    c.userData = { base: new THREE.Vector3(...p), sp: 0.3 + Math.random() * 0.5, ph: Math.random() * 6.28, rs: (Math.random() - 0.5) * 0.8 };
    const sc = 0.75 + Math.random() * 0.45; c.scale.setScalar(sc);
    world.add(c); capsules.push(c);
  });

  // ---------- Particles ----------
  const pCount = 160, pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 16; pPos[i * 3 + 1] = (Math.random() - 0.5) * 11; pPos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
  }
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0x9fe8e1, size: 0.05, transparent: true, opacity: 0.7, depthWrite: false }));
  world.add(particles);

  // ---------- Layout ----------
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const wide = w / h > 1.25;
    world.position.x = wide ? Math.min(4.6, (w / h) * 2.0) : 0;   // sit to the right of the text on desktop
    world.position.y = wide ? 0 : 0.4;
    world.scale.setScalar(wide ? 1 : 0.85);
  }
  window.addEventListener("resize", resize);
  resize();

  // ---------- Interaction ----------
  const pointer = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  window.addEventListener("pointermove", e => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  let visible = true, raf = 0;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf && !reduce) loop(); }).observe(host);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && visible && !raf && !reduce) loop(); });

  const clock = new THREE.Clock();
  function frame() {
    const t = clock.getElapsedTime();
    cur.x += (pointer.x - cur.x) * 0.05; cur.y += (pointer.y - cur.y) * 0.05;
    world.rotation.y = cur.x * 0.35;
    world.rotation.x = cur.y * 0.2;
    helix.rotation.y = t * 0.35;
    capsules.forEach(c => {
      const u = c.userData;
      c.position.y = u.base.y + Math.sin(t * u.sp + u.ph) * 0.35;
      c.position.x = u.base.x + Math.cos(t * u.sp * 0.7 + u.ph) * 0.15;
      c.rotation.x += 0.004 + u.rs * 0.004; c.rotation.z += 0.003;
    });
    particles.rotation.y = t * 0.02;
    renderer.render(scene, camera);
  }
  function loop() {
    if (!visible || document.hidden) { raf = 0; return; }
    frame(); raf = requestAnimationFrame(loop);
  }
  if (reduce) frame(); else loop();
  host.classList.add("ready");
}

/* 3D tilt on cards */
const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
if (fine && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.querySelectorAll(".tilt").forEach(el => {
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
      el.style.setProperty("--gx", `${(x + 0.5) * 100}%`); el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
}
