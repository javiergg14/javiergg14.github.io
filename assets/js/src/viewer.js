/* 3D environment viewer.
   Source file. The site loads the bundled copy in assets/js/viewer.bundle.js.
   Rebuild after editing (needs Node):
     npm i three@0.170.0 esbuild
     npx esbuild assets/js/src/viewer.js --bundle --minify --format=esm --outfile=assets/js/viewer.bundle.js

   Markup:
   <div class="viewer" data-viewer data-src="assets/models/level.glb">  (leave data-src empty for the sample blockout)
     ... toolbar buttons with data-action="rotate|wire|top|reset|full"
     ... to switch versions: data-action="model" data-model="assets/models/other.glb"
   </div>
*/
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const PAPER = 0xD9D4C9;
const INK = 0x22211D;
const BLOCK = 0xE2DDD2;
const BLOCK_2 = 0xCBC5B8;
const PATH = 0x56697F;

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Sample blockout, used until a real model is added ---------- */
function sampleBlockout() {
  const group = new THREE.Group();
  const edgeMat = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.55 });
  const matA = new THREE.MeshStandardMaterial({ color: BLOCK, roughness: 0.95 });
  const matB = new THREE.MeshStandardMaterial({ color: BLOCK_2, roughness: 0.95 });

  const box = (w, h, d, x, y, z, mat = matA) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y + h / 2, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
    mesh.add(edges);
    group.add(mesh);
    return mesh;
  };

  // Ground
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: PAPER, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  ground.userData.noFrame = true;
  group.add(ground);
  const grid = new THREE.GridHelper(60, 30, INK, INK);
  grid.material.transparent = true;
  grid.material.opacity = 0.08;
  grid.position.y = 0.01;
  grid.userData.noFrame = true;
  group.add(grid);

  // Entry courtyard
  box(10, 0.4, 8, -12, 0, 8);
  // Stairs up to the hall
  for (let i = 0; i < 6; i++) box(4, 0.4 * (i + 2), 1, -6 + i * 0, 0, 3.5 - i * 1, matB);
  // Hall platform
  box(14, 2.8, 10, -6, 0, -8);
  // Raised balcony
  box(5, 2, 4, -10, 2.8, -11, matB);
  // Bridge to the arena
  box(8, 0.5, 2.4, 5, 2.3, -8);
  // Arena
  box(12, 2.8, 12, 15, 0, -6);
  // Cover in the arena
  box(1.6, 1.6, 1.6, 12, 2.8, -4, matB);
  box(3, 1.2, 1, 17, 2.8, -9, matB);
  box(1, 2.4, 1, 18, 2.8, -2, matB);
  // Ramp down to the shrine
  const ramp = box(3, 0.3, 9, 15, 1.3, 6, matB);
  ramp.rotation.x = -0.3;
  // Shrine
  box(9, 0.4, 8, 15, 0, 14);
  box(2, 1.2, 2, 15, 0.4, 15, matB);
  // Pillars
  [[-16, 4], [-8, 4], [11, 11], [19, 11]].forEach(([x, z]) => box(0.8, 4, 0.8, x, 0, z, matB));

  // Player route
  const pts = [
    [-14, 0.5, 10], [-6, 0.5, 6], [-6, 3.2, -1], [-4, 3.2, -8], [5, 3.0, -8],
    [12, 3.2, -8], [17, 3.2, -3], [15, 2.0, 3], [15, 0.6, 10], [15, 0.8, 13]
  ].map((p) => new THREE.Vector3(...p));
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const routeGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(200));
  const route = new THREE.Line(routeGeo, new THREE.LineDashedMaterial({ color: PATH, dashSize: 0.6, gapSize: 0.45, linewidth: 2 }));
  route.computeLineDistances();
  group.add(route);

  // Beat markers
  const beatMat = new THREE.MeshBasicMaterial({ color: PATH });
  [0.18, 0.38, 0.62, 0.92].forEach((t) => {
    const p = curve.getPointAt(t);
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.45), beatMat);
    m.position.copy(p).add(new THREE.Vector3(0, 0.6, 0));
    m.userData.spin = true;
    group.add(m);
  });

  // A placed camera, drawn as its frustum
  const shotCam = new THREE.PerspectiveCamera(40, 16 / 9, 0.5, 9);
  shotCam.position.set(22, 7, -14);
  shotCam.lookAt(14, 3, -5);
  shotCam.updateMatrixWorld();
  const helper = new THREE.CameraHelper(shotCam);
  helper.setColors(new THREE.Color(INK), new THREE.Color(INK), new THREE.Color(INK), new THREE.Color(INK), new THREE.Color(INK));
  helper.material.transparent = true;
  helper.material.opacity = 0.5;
  group.add(shotCam, helper);
  group.userData.helpers = [helper];

  return group;
}

/* ---------- Viewer ---------- */
function createViewer(root) {
  const stage = root.querySelector('.viewer-stage');
  const status = root.querySelector('.viewer-status');
  const setStatus = (t) => { if (status) status.textContent = t; };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  } catch (e) {
    setStatus('3D is not available in this browser.');
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(PAPER, 1);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(PAPER, 70, 140);

  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 500);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.autoRotate = !reduceMotion;
  controls.autoRotateSpeed = 0.6;
  controls.maxPolarAngle = Math.PI * 0.495;
  // Wheel zoom only after a click inside the viewer, so the page still scrolls past it
  controls.enableZoom = false;
  renderer.domElement.addEventListener('pointerdown', () => { controls.enableZoom = true; root.classList.add('is-active'); });
  root.addEventListener('pointerleave', () => { controls.enableZoom = false; root.classList.remove('is-active'); });

  scene.add(new THREE.HemisphereLight(0xffffff, 0xC9C2B2, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  let content = null;
  let home = { pos: new THREE.Vector3(), target: new THREE.Vector3() };
  let wire = false;

  function frame(object) {
    const box = new THREE.Box3();
    object.updateMatrixWorld(true);
    object.children.forEach((c) => { if (!c.userData.noFrame) box.expandByObject(c); });
    if (box.isEmpty()) box.setFromObject(object);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const radius = Math.max(size.x, size.z, size.y) * 0.55;
    const dist = radius / Math.tan((camera.fov * Math.PI) / 360);
    home.target.copy(center);
    home.pos.copy(center).add(new THREE.Vector3(dist * 0.47, dist * 0.41, dist * 0.47));
    camera.near = Math.max(0.05, dist / 200);
    camera.far = dist * 20;
    camera.updateProjectionMatrix();
    controls.minDistance = radius * 0.3;
    controls.maxDistance = dist * 3;
    scene.fog.near = dist * 1.6;
    scene.fog.far = dist * 4;
    // Light that covers the whole model
    sun.position.copy(center).add(new THREE.Vector3(radius, radius * 1.6, radius * 0.6));
    sun.target.position.copy(center);
    scene.add(sun.target);
    const cam = sun.shadow.camera;
    cam.left = cam.bottom = -radius * 1.3;
    cam.right = cam.top = radius * 1.3;
    cam.far = radius * 6;
    cam.updateProjectionMatrix();
    reset();
  }

  function reset() {
    camera.position.copy(home.pos);
    controls.target.copy(home.target);
    controls.update();
  }

  function topView() {
    const d = home.pos.distanceTo(home.target);
    camera.position.copy(home.target).add(new THREE.Vector3(0, d, 0.001));
    controls.target.copy(home.target);
    controls.autoRotate = false;
    syncButtons();
    controls.update();
  }

  function setWire(on) {
    wire = on;
    content.traverse((o) => {
      if (o.isMesh && o.material) {
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if ('wireframe' in m && !m.isMeshBasicMaterial) m.wireframe = on; });
      }
    });
    syncButtons();
  }

  function syncButtons() {
    root.querySelectorAll('[data-action]').forEach((b) => {
      const a = b.getAttribute('data-action');
      if (a === 'rotate') b.setAttribute('aria-pressed', String(controls.autoRotate));
      if (a === 'wire') b.setAttribute('aria-pressed', String(wire));
    });
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-action]');
    if (!b) return;
    const a = b.getAttribute('data-action');
    if (a === 'rotate') { controls.autoRotate = !controls.autoRotate; syncButtons(); }
    if (a === 'wire') setWire(!wire);
    if (a === 'model') load(b.dataset.model);
    if (a === 'top') topView();
    if (a === 'reset') reset();
    if (a === 'full') {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (root.requestFullscreen) root.requestFullscreen();
    }
  });
  // Keyboard: arrows turn the model, + and - zoom. Same limits as the mouse
  stage.tabIndex = 0;
  stage.setAttribute('role', 'application');
  stage.setAttribute('aria-label', '3D model of the level. Arrow keys turn it, plus and minus zoom.');
  stage.addEventListener('keydown', (e) => {
    if (!content || e.ctrlKey || e.metaKey || e.altKey) return;
    const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    const step = Math.PI / 24;
    if (e.key === 'ArrowLeft') s.theta -= step;
    else if (e.key === 'ArrowRight') s.theta += step;
    else if (e.key === 'ArrowUp') s.phi -= step;
    else if (e.key === 'ArrowDown') s.phi += step;
    else if (e.key === '+' || e.key === '=') s.radius /= 1.1;
    else if (e.key === '-') s.radius *= 1.1;
    else return;
    e.preventDefault();
    s.phi = Math.max(0.01, Math.min(controls.maxPolarAngle, s.phi));
    s.radius = Math.max(controls.minDistance, Math.min(controls.maxDistance, s.radius));
    camera.position.setFromSpherical(s).add(controls.target);
    controls.autoRotate = false;
    syncButtons();
    controls.update();
  });

  // Stop auto-rotation as soon as someone grabs the model
  controls.addEventListener('start', () => { controls.autoRotate = false; syncButtons(); });

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  // Only render while the viewer is on screen
  let visible = false;
  new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }, { rootMargin: '100px' }).observe(root);

  let last = performance.now();
  renderer.setAnimationLoop(() => {
    if (!visible || !content) return;
    const now = performance.now();
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    content.traverse((o) => { if (o.userData.spin) o.rotation.y += dt * 1.2; });
    controls.update();
    renderer.render(scene, camera);
  });

  // The first model sets the framing. Later ones keep the camera, so versions can be compared from the same spot
  function show(object) {
    const first = !content;
    if (content) scene.remove(content);
    content = object;
    scene.add(object);
    if (first) frame(object);
    if (wire) setWire(true);
    syncButtons();
    root.classList.add('is-ready');
  }

  const cache = {};
  let wanted = '';
  function load(src) {
    wanted = src;
    root.querySelectorAll('[data-action="model"]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.model === src)));
    if (cache[src]) { show(cache[src]); setStatus(''); return; }
    setStatus('Loading model…');
    new GLTFLoader().load(
      src,
      (gltf) => {
        gltf.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        cache[src] = gltf.scene;
        if (src !== wanted) return;
        show(gltf.scene);
        setStatus('');
      },
      (ev) => { if (ev.total) setStatus('Loading model… ' + Math.round((ev.loaded / ev.total) * 100) + '%'); },
      () => {
        if (content) { setStatus('Could not load the model.'); return; }
        setStatus('Could not load the model. Showing the sample blockout.');
        show(sampleBlockout());
      }
    );
  }

  const src = root.getAttribute('data-src');
  if (src) {
    load(src);
  } else {
    show(sampleBlockout());
    setStatus('');
  }
}

document.querySelectorAll('[data-viewer]').forEach(createViewer);
