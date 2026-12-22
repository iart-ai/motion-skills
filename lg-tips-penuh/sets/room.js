// One set: a moody laundry corner (teal wall, wood shelf, plant, bottles) with a white LG front-load washer
// (opening door, drum with a load that either tumbles lift-and-drop or sits packed, soap bubbles, glass shell
// x-ray with motor + shock absorbers), a chibi character, and two laundry baskets (heavy vs light).
// update() is a pure function of (t, u, opts).
import * as G from '../lib/gl.js';
const { THREE } = G;

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (r, d, m, seg = 40) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, seg), m); c.rotation.x = Math.PI / 2; return c; };
const cap = (r, len, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 16), m);
const hash = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const HOT = new THREE.Color(0xe5484d);
const DOOR_Y = 0.72, DZ = 0.525;

export function roomSet() {
  const scene = new THREE.Scene(), cam = G.camera(34);
  scene.environment = G.ENV;
  scene.background = new THREE.Color(0x2c3a3c);
  const { key } = G.keyLights(scene, { key: 2.2, rim: 0.9, fill: 0.55, keyPos: [-2.5, 5, 4], rimPos: [4, 3, -2], keyColor: 0xffe8cc, rimColor: 0xbfe0ff });
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
  const lamp = new THREE.PointLight(0xffd9a8, 2.2, 6, 1.6); lamp.position.set(0.6, 2.3, 1.6); scene.add(lamp);

  // room
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), mat(0x6b625a, { roughness: 0.8 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), mat(0x5d7a78, { roughness: 0.9 })); back.position.set(0, 3, -1.1); back.receiveShadow = true; scene.add(back);
  const side = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), mat(0x55706e, { roughness: 0.9 })); side.rotation.y = Math.PI / 2; side.position.set(-2.6, 3, 2); side.receiveShadow = true; scene.add(side);
  const wood = mat(0x8a6446, { roughness: 0.55 });
  [1.95, 2.55].forEach((y, k) => { const s = box(3.4, 0.06, 0.32, wood); s.position.set(0.2, y, -0.94); s.castShadow = s.receiveShadow = true; scene.add(s); });
  const bcol = [0xa4c8e8, 0xf2f2ee, 0xd98ea8, 0x9fd3c7, 0xf6d28b];
  for (let i = 0; i < 6; i++) { const h = 0.2 + hash(i, 3) * 0.2; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, h, 16), mat(bcol[i % 5], { roughness: 0.3 })); b.position.set(-0.9 + i * 0.24, 1.98 + h / 2, -0.94); b.castShadow = true; scene.add(b); }
  // plant on the top shelf
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.2, 18), mat(0xc77b52)); pot.position.set(1.2, 2.68, -0.94); scene.add(pot);
  for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.42, 6), mat(0x4f8f4c, { flatShading: true })); const a = (i / 7) * Math.PI * 2; l.position.set(1.2 + Math.cos(a) * 0.07, 2.95, -0.94 + Math.sin(a) * 0.07); l.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); scene.add(l); }
  // folded towels on the lower shelf
  [0x9fc1d9, 0xe7e2d6, 0xd7a7b5].forEach((c, i) => { const tw = box(0.36, 0.07, 0.26, mat(c, { roughness: 0.95 })); tw.position.set(1.2, 2.02 + i * 0.075, -0.94); scene.add(tw); });

  // ---------------------------------------------------------------- washer
  const wm = new THREE.Group(); wm.position.set(-0.35, 0, -0.35); scene.add(wm);
  const shellM = mat(0xf1f1ef, { roughness: 0.3, metalness: 0.05, transparent: true });
  // the box has no front face; the front is a panel with a real round opening, so the drum shows through the door glass
  const shell = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.65, 1.05), [shellM, shellM, shellM, shellM, new THREE.MeshBasicMaterial({ visible: false }), shellM]);
  shell.position.y = 0.825; shell.castShadow = true; wm.add(shell);
  const fs = new THREE.Shape(); fs.moveTo(-0.6, 0); fs.lineTo(0.6, 0); fs.lineTo(0.6, 1.65); fs.lineTo(-0.6, 1.65); fs.closePath();
  const hole = new THREE.Path(); hole.absarc(0, DOOR_Y, 0.41, 0, Math.PI * 2, true); fs.holes.push(hole);
  const front = new THREE.Mesh(new THREE.ShapeGeometry(fs, 48), shellM); front.position.z = DZ; front.castShadow = true; wm.add(front);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(shell.geometry), new THREE.LineBasicMaterial({ color: 0x9aa0a6, transparent: true, opacity: 0 }));
  edges.position.copy(shell.position); wm.add(edges);
  const panel = box(1.18, 0.26, 0.02, mat(0x2b2e34, { roughness: 0.35 })); panel.position.set(0, 1.47, DZ + 0.005); wm.add(panel);
  const disp = G.canvasTexture(512, 160);
  const dispMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.156), new THREE.MeshBasicMaterial({ map: disp, toneMapped: false }));
  dispMesh.position.set(0.12, 1.47, DZ + 0.017); wm.add(dispMesh);
  const knob = cyl(0.09, 0.05, mat(0xc9ccd1, { metalness: 0.7, roughness: 0.3 }), 28); knob.position.set(-0.38, 1.47, DZ + 0.025); wm.add(knob);
  const logo = G.canvasTexture(128, 128);
  logo.draw((c, w, h) => { c.fillStyle = '#A50034'; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 2, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.font = '900 56px Display, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LG', w / 2, h / 2 + 3); });
  const logoMesh = new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), new THREE.MeshBasicMaterial({ map: logo, toneMapped: false })); logoMesh.position.set(0.47, 1.47, DZ + 0.017); wm.add(logoMesh);
  // dark cavity behind the door so the drum reads through the glass
  // gasket: a short dark sleeve from the opening back to the drum
  const gasket = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.43, 0.16, 48, 1, true), mat(0x2a2d31, { side: THREE.DoubleSide, roughness: 0.7 })); gasket.rotation.x = Math.PI / 2; gasket.position.set(0, DOOR_Y, DZ - 0.08); wm.add(gasket);
  // door on a hinge at its left edge
  const hinge = new THREE.Group(); hinge.position.set(-0.42, DOOR_Y, DZ + 0.04); wm.add(hinge);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 16, 60), mat(0xd7dade, { metalness: 0.85, roughness: 0.22 })); ring.position.x = 0.42; hinge.add(ring);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.4, 48), new THREE.MeshPhysicalMaterial({ color: 0x9fb4c6, transparent: true, opacity: 0.22, roughness: 0.05 }));
  glass.position.set(0.42, 0, 0.012); hinge.add(glass);

  // drum (always there; seen through the glass, or through the shell in x-ray)
  const drumM = mat(0xb9bec6, { metalness: 0.8, roughness: 0.32, side: THREE.DoubleSide });
  const drum = new THREE.Group(); drum.position.set(0, DOOR_Y, -0.02); wm.add(drum);
  const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.8, 40, 1, true), drumM); tub.rotation.x = Math.PI / 2; drum.add(tub);
  const bp = new THREE.Mesh(new THREE.CircleGeometry(0.43, 40), drumM); bp.position.z = -0.4; drum.add(bp);
  for (let i = 0; i < 3; i++) { const l = box(0.07, 0.1, 0.72, drumM); const a = (i / 3) * Math.PI * 2; l.position.set(Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0); l.rotation.z = a; drum.add(l); }
  // the load
  const ccols = [0xe9574b, 0x4f86c6, 0xf3c14b, 0x6cbf84, 0xf4f1ea, 0xb67ad6, 0x2f4f7f, 0xf09a7a, 0x8fd0e6];
  const N = 28;
  const clothes = Array.from({ length: N }, (_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 1), mat(ccols[i % ccols.length], { flatShading: true, roughness: 0.9 })); m.scale.set(1.25, 0.8, 0.85); wm.add(m); return m; });
  // overflow pile pushed out of the open door
  const pile = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 1), mat(ccols[(i + 3) % ccols.length], { flatShading: true, roughness: 0.9 })); m.scale.set(1.3, 0.75, 0.9); wm.add(m); return m; });
  // suds
  const sudM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, transparent: true, opacity: 0.9 });
  const suds = Array.from({ length: 34 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.025 + hash(i, 5) * 0.035, 12, 8), sudM); wm.add(m); return m; });
  // internals for x-ray
  const motorM = mat(0x3d434c, { metalness: 0.6, roughness: 0.35 });
  const motor = cyl(0.3, 0.12, motorM); motor.position.set(0, DOOR_Y, -0.47); wm.add(motor);
  const shockM = mat(0x2b2e34, { metalness: 0.4, roughness: 0.4 });
  const shocks = [-0.33, 0.33].map((x) => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 12), shockM); s.position.set(x, 0.3, 0); s.rotation.z = x * 0.7; wm.add(s); return s; });
  const inner = [motor, ...shocks];

  // ---------------------------------------------------------------- character (the user's mascot: red/white polo
  // with LG on the sleeve, charcoal trousers, white-and-red sneakers, black undercut, warm brown skin)
  const ch = new THREE.Group(); scene.add(ch);
  const skin = mat(0xa8673f, { roughness: 0.65 }), pants = mat(0x2f3033, { roughness: 0.9 }), red = mat(0xd0202a, { roughness: 0.6 }), white = mat(0xf4f4f2, { roughness: 0.6 });
  const polo = G.canvasTexture(512, 256);
  polo.draw((c, w, h) => {                       // u wraps the body; the front faces +z at u = 0.25
    c.fillStyle = '#d0202a'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#f4f4f2'; c.beginPath(); c.moveTo(w * 0.1, 0); c.lineTo(w * 0.4, 0); c.lineTo(w * 0.25, h * 0.62); c.closePath(); c.fill();
    c.strokeStyle = '#f4f4f2'; c.lineWidth = 7; [0.14, 0.36].forEach((x) => { c.beginPath(); c.moveTo(w * x, h * 0.3); c.lineTo(w * x, h); c.stroke(); });
    c.fillStyle = '#d0202a'; c.font = '900 22px Display, sans-serif'; c.textAlign = 'center'; c.fillText('PIONEER', w * 0.29, h * 0.2);
  });
  const legs = [-0.1, 0.1].map((x) => { const l = cap(0.085, 0.5, pants); l.position.set(x, 0.38, 0); ch.add(l); return l; });
  [-0.1, 0.1].forEach((x) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 10), white); s.scale.set(1, 0.55, 1.5); s.position.set(x, 0.06, 0.04); ch.add(s);
    const sole = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 10, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45), red); sole.scale.set(1.02, 0.55, 1.52); sole.position.copy(s.position); ch.add(sole);
  });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.36, 6, 24), mat(0xffffff, { map: polo, roughness: 0.6 })); body.position.y = 0.98; ch.add(body);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 8, 20), red); collar.rotation.x = Math.PI / 2; collar.position.y = 1.27; ch.add(collar);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 12), skin); neck.position.y = 1.3; ch.add(neck);
  const headG = new THREE.Group(); headG.position.y = 1.5; ch.add(headG);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 24), skin); head.scale.set(0.95, 1.08, 1); headG.add(head);
  [-1, 1].forEach((sd) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), skin); e.scale.set(0.6, 1, 0.8); e.position.set(0.19 * sd, -0.01, -0.01); headG.add(e); });
  const hairM = mat(0x15120f, { roughness: 0.75 });
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.208, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.4), hairM);    // the slicked top
  hair.scale.set(1, 1.15, 1.05); hair.position.y = 0.035; hair.rotation.x = -0.12; headG.add(hair);
  const eyeW = mat(0xffffff, { roughness: 0.3 }), iris = mat(0x3b2416, { roughness: 0.3 }), brow = mat(0x15120f);
  [-0.075, 0.075].forEach((x) => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.038, 14, 10), eyeW); e.position.set(x, 0.02, 0.17); headG.add(e);
    const ir = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 8), iris); ir.position.set(x, 0.02, 0.198); headG.add(ir);
    const b = box(0.07, 0.014, 0.02, brow); b.position.set(x, 0.08, 0.18); b.rotation.z = x > 0 ? -0.12 : 0.12; headG.add(b);
  });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), skin); nose.position.set(0, -0.03, 0.2); headG.add(nose);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.007, 6, 16, Math.PI), mat(0x7a3b2e)); smile.position.set(0, -0.085, 0.185); smile.rotation.z = Math.PI; headG.add(smile);
  const arms = [-1, 1].map((sd) => {
    const g = new THREE.Group(); g.position.set(0.25 * sd, 1.18, 0); ch.add(g);
    const sleeve = cap(0.075, 0.12, red); sleeve.position.y = -0.09; g.add(sleeve);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.025, 16), white); band.position.y = -0.2; g.add(band);
    const fore = cap(0.058, 0.26, skin); fore.position.y = -0.36; g.add(fore);
    const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), skin); hnd.position.y = -0.53; g.add(hnd);
    return g;
  });
  const watch = box(0.07, 0.05, 0.07, mat(0x111111, { roughness: 0.3 })); watch.position.y = -0.46; arms[1].add(watch);
  ch.traverse((o) => { if (o.isMesh) o.castShadow = true; });

  // ---------------------------------------------------------------- baskets (rule 2)
  const mkBasket = (x, cols, big) => {
    const g = new THREE.Group(); g.position.set(x, 0, 0.75); scene.add(g);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.27, 0.4, 24, 1, true), mat(0xd9d4c9, { side: THREE.DoubleSide, roughness: 0.8 })); b.position.y = 0.2; g.add(b);
    const bot = new THREE.Mesh(new THREE.CircleGeometry(0.27, 24), mat(0xd9d4c9)); bot.rotation.x = -Math.PI / 2; bot.position.y = 0.01; g.add(bot);
    cols.forEach((c, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(big ? 0.15 : 0.11, 1), mat(c, { flatShading: true, roughness: 0.95 })); m.scale.set(1.3, big ? 0.7 : 0.55, 1); const a = i * 2.4; m.position.set(Math.cos(a) * 0.14, 0.36 + (i % 3) * 0.07, Math.sin(a) * 0.14); m.rotation.y = a; g.add(m); });
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    return g;
  };
  const heavy = mkBasket(-0.85, [0x2f4f7f, 0x3a5f92, 0xe9e1cf, 0x274066, 0xd6cfbd], true);
  const light = mkBasket(0.25, [0xf4f1ea, 0xf09a7a, 0x8fd0e6, 0xf3c14b, 0xb67ad6, 0xffffff], false);

  wm.traverse((o) => { if (o.isMesh && o !== shell && o !== front) { o.castShadow = true; o.receiveShadow = true; } });

  const v = new THREE.Vector3(), q = new THREE.Vector3();
  const local = {
    panel: [0.12, 1.47, DZ], door: [0, DOOR_Y, DZ], drumTop: [0, DOOR_Y + 0.4, DZ], drumGap: [0, DOOR_Y + 0.4 - 0.2, DZ], drumL: [-0.4, DOOR_Y, DZ],
    motor: [-0.3, DOOR_Y, -0.47], shock: [0.33, 0.3, 0.1], centre: [0, DOOR_Y, DZ],
  };
  return {
    scene, camera: cam, bloom: 0,
    // opts: { cam, at, fov, spin, load: 'tumble'|'packed'|'none', count, pileK 0..1, door 0..1 (open), suds: 'ring'|'all'|null,
    //         xray, hot{motor,shock}, shake, char{ x, z, ry, armR, armL, bob, nod }, baskets 0..1, display{top,big,col} }
    update(t, u, o) {
      G.lookFrom(cam, o.cam, o.at, o.roll || 0); cam.fov = o.fov || 34; cam.updateProjectionMatrix();
      const x = o.xray || 0;
      shellM.opacity = 1 - 0.85 * x; shellM.depthWrite = x < 0.5; edges.material.opacity = 0.9 * x;
      inner.forEach((m) => { m.visible = x > 0.02; });
      motorM.color.set(0x3d434c).lerp(HOT, (o.hot?.motor || 0) * 0.85); motorM.emissive.copy(HOT).multiplyScalar((o.hot?.motor || 0) * 0.35);
      shockM.color.set(0x2b2e34).lerp(HOT, (o.hot?.shock || 0) * 0.85); shockM.emissive.copy(HOT).multiplyScalar((o.hot?.shock || 0) * 0.35);
      // overloaded shake: a fast small wobble of the whole machine
      const sh = o.shake || 0;
      wm.rotation.z = sh * 0.035 * Math.sin(t * 38); wm.position.x = -0.35 + sh * 0.02 * Math.sin(t * 31 + 1); wm.rotation.y = sh * 0.02 * Math.sin(t * 27);
      hinge.rotation.y = -(o.door || 0) * 1.9;
      const s = o.spin || 0;
      drum.rotation.z = -s * Math.PI * 2;
      // load
      const mode = o.load || 'none', n = mode === 'packed' ? N : mode === 'tumble' ? (o.count || 11) : 0;
      clothes.forEach((m, i) => {
        m.visible = i < n;
        if (!m.visible) return;
        let px, py, pz;
        if (mode === 'packed') {
          // a solid wad turning with the drum: rings of items filling the whole drum, pressed to the glass
          const ring = i < 1 ? 0 : i < 8 ? 1 : i < 18 ? 2 : 3, k = [1, 7, 10, 10][ring], j = i - [0, 1, 8, 18][ring];
          const a = (j / k) * Math.PI * 2 - s * Math.PI * 2 + ring;
          const r = [0, 0.13, 0.25, 0.35][ring];
          px = Math.cos(a) * r; py = DOOR_Y + Math.sin(a) * r; pz = 0.25 - (i % 3) * 0.2;
          m.rotation.set(i, a, i * 0.5);
        } else {
          // lift and drop: carried up the side by the lifters, then falls back to the bottom
          const p = (s * 1.0 + i / n + hash(i) * 0.15) % 1, rr = 0.33;
          const a0 = -Math.PI / 2 - 0.2, a1 = Math.PI * 0.32;
          if (p < 0.62) { const a = a0 + (a1 - a0) * (p / 0.62); px = Math.cos(a) * rr; py = DOOR_Y + Math.sin(a) * rr; }
          else {
            const k = (p - 0.62) / 0.38, sx = Math.cos(a1) * rr, sy = Math.sin(a1) * rr, ex = -0.08 + hash(i, 2) * 0.16, ey = -0.3;
            px = sx + (ex - sx) * k; py = DOOR_Y + sy + (ey - sy) * k * k;
          }
          pz = 0.2 - (i % 3) * 0.22;
          m.rotation.set(i + s * 4, i * 0.7 + s * 3, 0);
        }
        m.position.set(px, py, pz);
      });
      // pile spilling out of the open door
      const pk = o.pileK || 0;
      pile.forEach((m, i) => {
        m.visible = pk > i / pile.length;
        const a = (i / pile.length) * Math.PI * 2 + 0.4, r = 0.12 + (i % 3) * 0.1;
        m.position.set(Math.cos(a) * r, DOOR_Y + Math.sin(a) * r * 0.9, DZ + 0.06 + (i % 2) * 0.08);
        m.rotation.set(i, i * 1.3, 0);
      });
      // suds: 'ring' = stuck at the drum wall only (can't reach the middle), 'all' = everywhere
      suds.forEach((m, i) => {
        m.visible = !!o.suds;
        if (!m.visible) return;
        const a = (i / suds.length) * Math.PI * 2 - s * 1.2 + hash(i) * 0.4;
        const r = o.suds === 'ring' ? 0.34 + hash(i, 7) * 0.06 : hash(i, 7) * 0.36;
        m.position.set(Math.cos(a) * r, DOOR_Y + Math.sin(a) * r + 0.01 * Math.sin(t * 3 + i), 0.27);
      });
      // character
      const c = o.char || { x: 1.0, z: 0.35, ry: -0.9 };
      ch.visible = c.show !== false;
      ch.position.set(c.x, (c.bob || 0), c.z); ch.rotation.y = c.ry;
      arms[1].rotation.x = -(c.armR || 0); arms[1].rotation.z = 0.15;
      arms[0].rotation.x = -(c.armL || 0); arms[0].rotation.z = -0.15;
      headG.rotation.x = c.nod || 0; headG.rotation.z = c.tilt || 0;
      legs.forEach((l, i) => { l.rotation.x = 0; });
      const bk = o.baskets || 0;
      heavy.visible = light.visible = bk > 0.01;
      heavy.scale.setScalar(Math.max(0.001, bk)); light.scale.setScalar(Math.max(0.001, bk));
      const d = o.display || {};
      disp.draw((cc, w, h) => {
        cc.fillStyle = '#0b0d10'; cc.fillRect(0, 0, w, h);
        cc.textBaseline = 'middle'; cc.textAlign = 'left';
        cc.fillStyle = d.col || '#7fd4ff'; cc.font = '700 34px UI, sans-serif'; cc.fillText(d.top || '', 24, 40);
        cc.font = '900 92px Display, sans-serif'; cc.fillText(d.big || '', 24, 108);
      });
      scene.updateMatrixWorld();
    },
    project(name, W, H) {
      if (name === 'head') v.set(0, 1.5, 0), ch.localToWorld(v);
      else if (name === 'heavy' || name === 'light') v.set(0, 0.5, 0), (name === 'heavy' ? heavy : light).localToWorld(v);
      else v.set(...local[name]), wm.localToWorld(v);
      v.project(cam); return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H];
    },
  };
}
