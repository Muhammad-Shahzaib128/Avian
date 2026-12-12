import * as THREE from 'three';
import gsap from 'gsap';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildBird, PRESETS } from './birdModel.js';

function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0,0,0,0.55)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function createViewer(canvas, container) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (e) {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(5.5, 2.6, 7.2);

  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 5;
  controls.maxDistance = 13;
  controls.maxPolarAngle = Math.PI * 0.62;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.1;
  controls.target.set(0, -0.2, 0);

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#9fb8e8');
  const envLight = new THREE.Mesh(new THREE.SphereGeometry(8, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff3e0', side: THREE.BackSide }));
  envLight.position.set(2, 6, 3);
  envScene.add(envLight);
  scene.environment = pm.fromScene(envScene, 0.04).texture;
  scene.add(new THREE.HemisphereLight('#d9ecff', '#4a3550', 0.9));
  const key = new THREE.DirectionalLight('#fff0dc', 2.6);
  key.position.set(4, 6, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight('#7fd6ff', 1.6);
  rim.position.set(-5, 3, -5);
  scene.add(rim);

  const bird = buildBird();
  scene.add(bird.root);

  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -2.7;
  scene.add(shadow);

  let flapping = true;
  let hotspots = [];
  let visible = true;
  let raf = 0;
  const clock = new THREE.Clock();
  const v = new THREE.Vector3();
  const clipCam = new THREE.Vector3();

  function resize() {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    controls.update(dt);

    const flap = flapping ? Math.sin(t * 5.2) : 0;
    const glide = 0.16 + Math.sin(t * 0.9) * 0.04;
    bird.setWingAngle(flapping ? flap * 0.75 + 0.1 : glide);
    bird.root.position.y = Math.sin(t * 1.4) * 0.07 + (flapping ? flap * 0.08 : 0);
    bird.root.rotation.z = Math.sin(t * 0.7) * 0.025;
    shadow.scale.setScalar(1 - (bird.root.position.y + 0.1) * 0.6);
    shadowMat.opacity = 0.9;

    const w = container.clientWidth;
    const h = container.clientHeight;
    bird.root.updateMatrixWorld(true);
    hotspots.forEach(({ el, anchor }) => {
      anchor.getWorldPosition(v);
      clipCam.copy(v).project(camera);
      const x = (clipCam.x * 0.5 + 0.5) * w;
      const y = (-clipCam.y * 0.5 + 0.5) * h;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
      el.style.opacity = clipCam.z < 1 ? '1' : '0';
    });
    renderer.render(scene, camera);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) clock.getDelta();
  });
  io.observe(container);
  clock.start();
  frame();

  function setSpecies(id, immediate = false) {
    const p = PRESETS.find((x) => x.id === id) || PRESETS[0];
    bird.setPalette(p.palette, immediate ? 0 : 0.9);
    bird.setShape(p.shape, immediate ? 0 : 1.1);
    if (!immediate) {
      gsap.fromTo(bird.root.scale, { x: 0.94, y: 0.94, z: 0.94 }, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'elastic.out(1, 0.5)' });
    }
    return p;
  }

  return {
    setSpecies,
    setFlapping(v) { flapping = v; },
    setAutoRotate(v) { controls.autoRotate = v; },
    registerHotspots(map) {
      hotspots = Object.entries(map).map(([id, el]) => ({ el, anchor: bird.anchors[id] })).filter((h) => h.anchor);
    },
    focus(id) {
      const anchor = bird.anchors[id];
      if (!anchor) return;
      bird.root.updateMatrixWorld(true);
      anchor.getWorldPosition(v);
      const end = v.clone().add(new THREE.Vector3().subVectors(camera.position, v).setLength(6));
      gsap.to(camera.position, { x: end.x, y: end.y, z: end.z, duration: 1.1, ease: 'power3.inOut' });
      gsap.to(controls.target, { x: v.x * 0.5, y: v.y * 0.5, z: v.z * 0.5, duration: 1.1, ease: 'power3.inOut' });
    },
    resetView() {
      gsap.to(camera.position, { x: 5.5, y: 2.6, z: 7.2, duration: 1.1, ease: 'power3.inOut' });
      gsap.to(controls.target, { x: 0, y: -0.2, z: 0, duration: 1.1, ease: 'power3.inOut' });
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      controls.dispose();
      bird.dispose();
      shadowMat.map.dispose();
      shadowMat.dispose();
      renderer.dispose();
    },
  };
}
