import * as THREE from 'three';

const COUNT = 96;
const TINTS = ['#fff1d6', '#ffc58a', '#ff8fa3', '#7fe7ee', '#ffffff', '#ffd9a8'];

// One low-poly bird: a dart body plus two wings. Nose points along +z.
function birdGeometry() {
  const v = [];
  const tri = (a, b, c) => v.push(...a, ...b, ...c);
  const nose = [0, 0, 1.0], tail = [0, 0.02, -0.9], top = [0, 0.26, -0.1], bot = [0, -0.18, -0.1];
  const l = [-0.17, 0, -0.1], r = [0.17, 0, -0.1];
  tri(nose, top, l); tri(nose, r, top); tri(nose, l, bot); tri(nose, bot, r);
  tri(top, tail, l); tri(top, r, tail); tri(l, tail, bot); tri(bot, tail, r);
  // wings (double sided in the shader)
  const wing = (s) => {
    tri([0.1 * s, 0.02, 0.4], [1.7 * s, 0.0, -0.35], [0.1 * s, 0.02, -0.6]);
    tri([0.1 * s, 0.02, -0.1], [1.7 * s, 0.0, -0.35], [1.0 * s, 0.0, -0.95]);
  };
  wing(-1); wing(1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  return g;
}

const vertexShader = /* glsl */ `
  uniform float uTime;
  attribute float aPhase;
  attribute vec3 aTint;
  varying vec3 vView;
  varying vec3 vTint;
  varying float vWing;
  void main() {
    vec3 p = position;
    float flap = sin(uTime * 9.0 + aPhase) * abs(p.x) * 0.5;
    p.y += flap;
    p.z -= abs(flap) * 0.12;
    vWing = abs(position.x);
    vTint = aTint;
    vec4 mv = modelViewMatrix * instanceMatrix * vec4(p, 1.0);
    vView = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uFog;
  varying vec3 vView;
  varying vec3 vTint;
  varying float vWing;
  void main() {
    vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));
    float d = abs(dot(n, normalize(vec3(0.35, 0.9, 0.55))));
    vec3 c = mix(vTint, vec3(1.0), smoothstep(0.3, 1.7, vWing) * 0.22);
    c *= 0.42 + 0.78 * d;
    float fog = smoothstep(26.0, 62.0, -vView.z);
    c = mix(c, uFog, fog);
    gl_FragColor = linearToOutputTexel(vec4(c, 1.0));
  }
`;

export function createFlock(canvas, container) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    return { setScroll() {}, scatter() {}, dispose() {} };
  }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  camera.position.set(0, 0, 30);

  // --- flock mesh
  const geometry = birdGeometry();
  const phase = new Float32Array(COUNT);
  const tint = new Float32Array(COUNT * 3);
  const color = new THREE.Color();
  for (let i = 0; i < COUNT; i++) {
    phase[i] = Math.random() * Math.PI * 2;
    color.set(TINTS[i % TINTS.length]);
    tint.set([color.r, color.g, color.b], i * 3);
  }
  geometry.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phase, 1));
  geometry.setAttribute('aTint', new THREE.InstancedBufferAttribute(tint, 3));

  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uFog: { value: new THREE.Color('#5d3f7a') } },
  });
  const mesh = new THREE.InstancedMesh(geometry, material, COUNT);
  mesh.frustumCulled = false;
  scene.add(mesh);

  // --- floating dust for depth
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(300 * 3);
  for (let i = 0; i < 300; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 70;
    dustPos[i * 3 + 1] = (Math.random() - 0.5) * 40;
    dustPos[i * 3 + 2] = -25 + Math.random() * 40;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: '#ffe4cf', size: 0.14, transparent: true, opacity: 0.55, depthWrite: false })
  );
  scene.add(dust);

  // --- boids state
  const pos = [], vel = [], ringR = [], zOff = [], size = [], bank = new Float32Array(COUNT), heading = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    pos.push(new THREE.Vector3((Math.random() - 0.5) * 30, (Math.random() - 0.5) * 16, (Math.random() - 0.5) * 12));
    vel.push(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).setLength(6));
    ringR.push(3.5 + (i % 8) * 0.95);
    zOff.push((Math.random() - 0.5) * 9);
    size.push(0.5 + Math.random() * 0.45);
  }
  const dummy = new THREE.Object3D();
  const target = new THREE.Vector3();
  const goal = new THREE.Vector3();
  const acc = new THREE.Vector3(), ali = new THREE.Vector3(), coh = new THREE.Vector3(), sep = new THREE.Vector3(), tmp = new THREE.Vector3(), tan = new THREE.Vector3();

  const pointer = { x: 0, y: 0, last: -10 };
  let half = { w: 20, h: 14 };
  let scatterUntil = 0;
  let scrollP = 0;
  let running = false;
  let visible = true;
  let raf = 0;
  const clock = new THREE.Clock();

  function resize() {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const hh = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 30;
    half = { w: hh * camera.aspect, h: hh };
  }

  function onPointer(e) {
    const rect = container.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    pointer.last = clock.elapsedTime;
  }

  function step(dt, t) {
    const scattering = t < scatterUntil;
    const R2 = 49, S2 = 5.8;
    const idle = t - pointer.last > 3;
    if (idle) goal.set(Math.sin(t * 0.32) * half.w * 0.55, Math.cos(t * 0.23) * half.h * 0.35 + 1, 0);
    else goal.set(pointer.x * half.w, pointer.y * half.h, 0);
    target.lerp(goal, 1 - Math.pow(0.02, dt));

    for (let i = 0; i < COUNT; i++) {
      const p = pos[i], v = vel[i];
      ali.set(0, 0, 0); coh.set(0, 0, 0); sep.set(0, 0, 0);
      let n = 0;
      for (let j = 0; j < COUNT; j++) {
        if (j === i) continue;
        const d2 = p.distanceToSquared(pos[j]);
        if (d2 < R2) {
          n++;
          ali.add(vel[j]);
          coh.add(pos[j]);
          if (d2 < S2) sep.add(tmp.subVectors(p, pos[j]).multiplyScalar(1 / (d2 + 0.15)));
        }
      }
      acc.set(0, 0, 0);
      if (n) {
        ali.divideScalar(n).sub(v).multiplyScalar(0.7);
        coh.divideScalar(n).sub(p).multiplyScalar(scattering ? 0 : 0.22);
        acc.add(ali).add(coh);
      }
      acc.addScaledVector(sep, 7);

      // orbit the pointer on a personal ring radius
      tmp.subVectors(target, p);
      tmp.z = 0;
      const dist = tmp.length() + 0.0001;
      tmp.divideScalar(dist);
      acc.addScaledVector(tmp, (dist - ringR[i]) * 0.55);
      tan.set(-tmp.y, tmp.x, 0);
      acc.addScaledVector(tan, 2.4);
      acc.z += (zOff[i] - p.z) * 0.5;

      if (scattering) acc.addScaledVector(tmp, -22);

      v.addScaledVector(acc, dt);
      const maxSpeed = scattering ? 15 : reduce ? 5 : 9.5;
      const speed = v.length();
      if (speed > maxSpeed) v.multiplyScalar(maxSpeed / speed);
      else if (speed < 4) v.multiplyScalar(4 / (speed + 0.0001));
      p.addScaledVector(v, dt);

      // soft bounds
      const bx = half.w * 1.25, by = half.h * 1.2;
      if (p.x > bx) v.x -= 20 * dt; else if (p.x < -bx) v.x += 20 * dt;
      if (p.y > by) v.y -= 20 * dt; else if (p.y < -by) v.y += 20 * dt;

      const h = Math.atan2(v.y, v.x);
      let dh = h - heading[i];
      if (dh > Math.PI) dh -= Math.PI * 2;
      if (dh < -Math.PI) dh += Math.PI * 2;
      heading[i] = h;
      bank[i] += (THREE.MathUtils.clamp(-dh * 14, -1.0, 1.0) - bank[i]) * Math.min(1, dt * 6);

      dummy.position.copy(p);
      dummy.lookAt(p.x + v.x, p.y + v.y, p.z + v.z);
      dummy.rotateZ(bank[i]);
      dummy.scale.setScalar(size[i]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    material.uniforms.uTime.value = t;
    step(dt, t);
    dust.rotation.y = t * 0.01;
    dust.position.y = Math.sin(t * 0.1) * 0.6;
    camera.position.x += (pointer.x * 1.6 - camera.position.x) * 0.03;
    camera.position.y += (pointer.y * 0.8 - scrollP * 9 - camera.position.y) * 0.05;
    camera.position.z = 30 + scrollP * 10;
    camera.lookAt(0, -scrollP * 9, 0);
    renderer.render(scene, camera);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) clock.getDelta();
  });
  io.observe(container);
  window.addEventListener('pointermove', onPointer, { passive: true });
  if (!running) {
    running = true;
    clock.start();
    frame();
  }

  return {
    setScroll(p) {
      scrollP = p;
    },
    scatter() {
      scatterUntil = clock.elapsedTime + 0.9;
    },
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointer);
      ro.disconnect();
      io.disconnect();
      geometry.dispose();
      material.dispose();
      dustGeo.dispose();
      dust.material.dispose();
      renderer.dispose();
    },
  };
}
