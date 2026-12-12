import * as THREE from 'three';
import gsap from 'gsap';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// A stylised, procedurally built bird that can morph between species presets.
// Palette keys: back, belly, head, wing, tip, tail, beak, eye, leg
// Shape keys: beakL, beakW, beakH, headS, tailL, wingS, bodyS, neck, legL

export const PRESETS = [
  {
    id: 'eagle', name: 'Bald eagle', sci: 'Haliaeetus leucocephalus', sound: 'screech',
    note: 'Broad wings with finger-like tip feathers cut turbulence, so an eagle can soar for hours on rising air.',
    palette: { back: '#4a2f1d', belly: '#5a3a24', head: '#f6f3ec', wing: '#3d2717', tip: '#2a190e', tail: '#f6f3ec', beak: '#f2b632', eye: '#f7d54a', leg: '#f2b632' },
    shape: { beakL: 0.95, beakW: 1.25, beakH: 1.35, headS: 1.0, tailL: 0.85, wingS: 1.3, bodyS: 1.05, neck: 0, legL: 0.9 },
  },
  {
    id: 'macaw', name: 'Scarlet macaw', sci: 'Ara macao', sound: 'squawk',
    note: 'A long tail steadies a heavy-bodied parrot in dense forest. The strong, curved bill doubles as a third foot for climbing.',
    palette: { back: '#d92b1c', belly: '#e83a22', head: '#e83a22', wing: '#f7c818', tip: '#1f63d6', tail: '#1f63d6', beak: '#f5eedc', eye: '#f8f6ee', leg: '#4b4b52' },
    shape: { beakL: 0.8, beakW: 1.4, beakH: 1.6, headS: 1.0, tailL: 1.9, wingS: 1.0, bodyS: 1.0, neck: 0, legL: 0.7 },
  },
  {
    id: 'kingfisher', name: 'Common kingfisher', sci: 'Alcedo atthis', sound: 'trill',
    note: 'A dagger-shaped bill and a compact body let it enter water headfirst with almost no splash.',
    palette: { back: '#13a8cf', belly: '#f48a25', head: '#1495bd', wing: '#1479a8', tip: '#0d5b86', tail: '#1479a8', beak: '#17181c', eye: '#101114', leg: '#e4572e' },
    shape: { beakL: 2.0, beakW: 0.8, beakH: 0.8, headS: 1.05, tailL: 0.4, wingS: 0.72, bodyS: 0.78, neck: 0, legL: 0.5 },
  },
  {
    id: 'flamingo', name: 'Greater flamingo', sci: 'Phoenicopterus roseus', sound: 'honk',
    note: 'Long legs and neck let it feed in deeper water. Black flight feathers are hidden until it opens its wings.',
    palette: { back: '#f58aa6', belly: '#f9a9bd', head: '#f9a9bd', wing: '#f58aa6', tip: '#25232c', tail: '#f58aa6', beak: '#fbe0d4', eye: '#25232c', leg: '#f58aa6' },
    shape: { beakL: 1.25, beakW: 1.0, beakH: 1.05, headS: 0.85, tailL: 0.55, wingS: 1.15, bodyS: 0.95, neck: 1.45, legL: 2.6 },
  },
  {
    id: 'owl', name: 'Snowy owl', sci: 'Bubo scandiacus', sound: 'hoot',
    note: 'Soft fringes on the flight feathers muffle the sound of flight, and a wide face dish funnels sound to the ears.',
    palette: { back: '#f3f1ed', belly: '#fcfbf8', head: '#fcfbf8', wing: '#e8e4dc', tip: '#62605d', tail: '#e8e4dc', beak: '#2d2c2e', eye: '#ffd23f', leg: '#ebe6dc' },
    shape: { beakL: 0.35, beakW: 0.75, beakH: 0.75, headS: 1.4, tailL: 0.6, wingS: 1.1, bodyS: 1.12, neck: 0, legL: 0.75 },
  },
  {
    id: 'toucan', name: 'Toco toucan', sci: 'Ramphastos toco', sound: 'squawk',
    note: 'The enormous bill is hollow and light. It reaches fruit on thin branches and helps the bird lose heat.',
    palette: { back: '#17171b', belly: '#fff8e3', head: '#17171b', wing: '#17171b', tip: '#0c0c0f', tail: '#17171b', beak: '#ff8a1f', eye: '#2aa8e0', leg: '#8fa3ad' },
    shape: { beakL: 2.3, beakW: 1.7, beakH: 1.8, headS: 1.0, tailL: 0.85, wingS: 0.78, bodyS: 0.95, neck: 0, legL: 0.65 },
  },
];

// Individual feather blade along +x, lying in the XZ plane (rounded tip, slight camber).
function feather(len, width, depth = 0.012) {
  const sh = new THREE.Shape();
  sh.moveTo(0, 0);
  sh.bezierCurveTo(len * 0.3, width * 0.9, len * 0.8, width * 0.85, len, 0);
  sh.bezierCurveTo(len * 0.8, -width * 0.55, len * 0.3, -width * 0.7, 0, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 10 });
  g.rotateX(Math.PI / 2);
  return g;
}
function placed(g, x, y, z, rotY, tilt = 0) {
  g = g.clone();
  g.rotateX(tilt);
  g.rotateY(rotY);
  g.translate(x, y, z);
  return g;
}

function wingShapes() {
  // primaries: fan of long feathers at the tip. secondaries + coverts: inner wing.
  const prim = [];
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    prim.push(placed(feather(1.25 - t * 0.35, 0.2 - t * 0.04), 1.55 + t * 0.35, 0.0 + t * 0.006, 0.25 - t * 0.5, -0.12 + t * 0.95, 0));
  }
  const sec = [];
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    sec.push(placed(feather(1.05 - t * 0.2, 0.2), 0.15 + t * 1.45, -0.012 * i, -0.28 - t * 0.12, 1.35 + t * -0.25, 0));
  }
  const cov = new THREE.Shape();
  cov.moveTo(0, 0.18); cov.bezierCurveTo(0.5, 0.62, 1.7, 0.58, 2.35, 0.12);
  cov.bezierCurveTo(1.7, -0.05, 0.9, -0.32, 0, -0.34); cov.closePath();
  const c = new THREE.ExtrudeGeometry(cov, { depth: 0.07, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 16 });
  c.rotateX(Math.PI / 2);
  c.translate(0, 0.04, 0);
  return [mergeGeometries([c, ...sec]), mergeGeometries(prim)];
}

function tailGeometry() {
  const parts = [];
  for (let i = 0; i < 9; i++) {
    const t = i / 8 - 0.5;
    parts.push(placed(feather(1.9 - Math.abs(t) * 0.5, 0.2), 0, -0.012 * Math.abs(i - 4), 0, -Math.PI / 2 + t * 0.85, 0));
  }
  return mergeGeometries(parts);
}

// subtle scale / barb pattern used as a bump map so plumage catches the light
function plumageTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 12) {
    for (let x = -12; x < 256; x += 16) {
      const ox = (y / 12) % 2 ? 8 : 0;
      const gr = g.createRadialGradient(x + ox, y, 1, x + ox, y, 11);
      gr.addColorStop(0, '#d8d8d8');
      gr.addColorStop(1, '#505050');
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(x + ox, y, 8, 11, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function buildBird() {
  const root = new THREE.Group();
  const mats = {};
  const plume = plumageTexture();
  const mk = (key, side = THREE.FrontSide) => {
    const soft = ['back', 'belly', 'head', 'wing', 'tip', 'tail'].includes(key);
    mats[key] = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, roughness: soft ? 0.7 : 0.35, metalness: 0, side,
      bumpMap: soft ? plume : null, bumpScale: soft ? 1.4 : 0,
      sheen: soft ? 1 : 0, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffffff),
      clearcoat: key === 'beak' || key === 'eye' ? 1 : 0, clearcoatRoughness: 0.15,
    });
    return mats[key];
  };
  ['back', 'belly', 'head', 'beak', 'eye', 'leg'].forEach((k) => mk(k));
  ['wing', 'tip', 'tail'].forEach((k) => mk(k, THREE.DoubleSide));
  const pupilMat = new THREE.MeshPhysicalMaterial({ color: 0x050505, roughness: 0.15, clearcoat: 1 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 36), mats.back);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 30), mats.belly);
  root.add(body, belly);

  // head, eyes, beak
  const headG = new THREE.Group();
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 40, 30), mats.head);
  headG.add(head);
  [-1, 1].forEach((s) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 18), mats.eye);
    eye.position.set(0.26 * s, 0.1, 0.28);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), pupilMat);
    pupil.position.set(0.31 * s, 0.1, 0.32);
    headG.add(eye, pupil);
  });
  const beakGeo = new THREE.ConeGeometry(0.22, 1, 28, 8);
  beakGeo.rotateX(Math.PI / 2);
  beakGeo.translate(0, 0, 0.5);
  const beak = new THREE.Mesh(beakGeo, mats.beak);
  beak.position.set(0, -0.06, 0.38);
  headG.add(beak);
  root.add(headG);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 1, 10).rotateX(Math.PI / 2), mats.head);
  root.add(neck);

  // wings
  const [wingGeo, tipGeo] = wingShapes();
  const wings = [-1, 1].map((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(0.72 * side, 0.28, 0.15);
    pivot.add(new THREE.Mesh(wingGeo, mats.wing), new THREE.Mesh(tipGeo, mats.tip));
    root.add(pivot);
    return { pivot, side };
  });

  // tail
  const tail = new THREE.Mesh(tailGeometry(), mats.tail);
  tail.position.set(0, 0.06, -1.05);
  root.add(tail);

  // legs and feet
  const legs = [-1, 1].map((side) => {
    const g = new THREE.Group();
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1, 6), mats.leg);
    const foot = new THREE.Group();
    for (let i = -1; i <= 1; i++) {
      const toe = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.38, 5).rotateX(Math.PI / 2), mats.leg);
      toe.position.z = 0.19;
      toe.rotation.y = i * 0.45;
      const holder = new THREE.Group();
      holder.add(toe);
      holder.rotation.y = i * 0.5;
      foot.add(holder);
    }
    g.add(shin, foot);
    root.add(g);
    return { g, shin, foot, side };
  });

  // anchors for hotspot labels
  const mkAnchor = (parent, x, y, z) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const anchors = {
    beak: mkAnchor(beak, 0, 0, 0.75),
    eye: mkAnchor(headG, 0.34, 0.2, 0.3),
    wing: mkAnchor(wings[1].pivot, 1.9, 0.1, -0.1),
    tail: mkAnchor(tail, 0, 0, -1.5),
    talons: mkAnchor(legs[1].foot, 0, -0.05, 0.3),
  };

  // morphable state
  const state = { beakL: 1, beakW: 1, beakH: 1, headS: 1, tailL: 1, wingS: 1, bodyS: 1, neck: 0, legL: 1 };
  const up = new THREE.Vector3(0, 0, 1);
  const A = new THREE.Vector3();
  const B = new THREE.Vector3();
  const D = new THREE.Vector3();

  function applyState() {
    const s = state;
    const bs = s.bodyS;
    body.scale.set(0.85 * bs, 0.8 * bs, 1.3 * bs);
    belly.scale.set(0.74 * bs, 0.68 * bs, 1.0 * bs);
    belly.position.set(0, -0.2 * bs, 0.3 * bs);

    B.set(0, 0.6 * bs + s.neck * 0.95, 0.98 * bs + s.neck * 0.5);
    headG.position.copy(B);
    headG.scale.setScalar(s.headS);
    beak.scale.set(s.beakW, s.beakH, 0.8 * s.beakL);

    A.set(0, 0.3 * bs, 0.6 * bs);
    D.subVectors(B, A);
    const len = D.length();
    neck.visible = s.neck > 0.05;
    neck.position.copy(A).addScaledVector(D, 0.5);
    neck.quaternion.setFromUnitVectors(up, D.normalize());
    const thick = 1 - Math.min(s.neck, 1.5) * 0.28;
    neck.scale.set(thick, thick, len);

    wings.forEach(({ pivot, side }) => {
      pivot.position.set(0.72 * bs * side, 0.28 * bs, 0.15);
      pivot.scale.set(side * s.wingS, 1, 1 + (s.wingS - 1) * 0.35);
    });

    tail.scale.set(0.55 + 0.45 * s.tailL, 1, s.tailL);
    tail.position.set(0, 0.06, -1.05 * bs);

    legs.forEach(({ g, shin, foot, side }) => {
      const L = s.legL;
      g.position.set(0.3 * side * bs, -0.62 * bs, 0.1);
      shin.scale.set(1, 0.75 * L, 1);
      shin.position.y = -0.375 * L;
      foot.position.y = -0.75 * L;
    });
  }
  applyState();

  function setPalette(palette, duration = 0.9) {
    Object.entries(palette).forEach(([key, hex]) => {
      const c = new THREE.Color(hex);
      if (!mats[key]) return;
      if (duration === 0) mats[key].color.copy(c);
      else gsap.to(mats[key].color, { r: c.r, g: c.g, b: c.b, duration, ease: 'power2.inOut' });
    });
  }

  function setShape(shape, duration = 1.1) {
    if (duration === 0) {
      Object.assign(state, shape);
      applyState();
      return;
    }
    gsap.to(state, { ...shape, duration, ease: 'power3.inOut', onUpdate: applyState });
  }

  function setWingAngle(angle) {
    wings.forEach(({ pivot }) => {
      pivot.rotation.z = angle;
      pivot.rotation.x = -Math.abs(angle) * 0.12;
    });
  }

  function dispose() {
    root.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
    });
    Object.values(mats).forEach((m) => m.dispose());
    plume.dispose();
    pupilMat.dispose();
  }

  return { root, anchors, setPalette, setShape, setWingAngle, dispose };
}
