// One set: an LG PuriCare WD518AN (slim 17 cm tankless water purifier, scale x4) on a kitchen counter in a teal
// kitchen. Glass shell (xray) shows the water path: inlet -> filter A1 (Pre Carbon Block+, 9 heavy metals) ->
// filter B (UF, virus/bacteria) -> stainless pipe -> UVnano outlet -> cup. Heavy-metal specks stop at A1, germs stop
// at B, minerals pass. The front parts move for the filter change: drip tray out, dispenser head turned aside,
// filter cover off, A1 tilted + twisted out, new A1 in. update() is a pure function of (t, u, opts).
import * as G from '../lib/gl.js';
const { THREE } = G;

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const hash = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const HOT = new THREE.Color(0xe5484d);
const FZ = 0.8;                                   // body front face
const PA = new THREE.Vector3(-0.17, 0.42, 0.42), PB = new THREE.Vector3(0.17, 0.42, 0.42);   // filter centres

export function purifierSet() {
  const scene = new THREE.Scene(), cam = G.camera(34);
  scene.environment = G.ENV;
  scene.background = new THREE.Color(0x2c3a3c);
  const { key } = G.keyLights(scene, { key: 2.2, rim: 0.9, fill: 0.6, keyPos: [-2.5, 5, 4], rimPos: [4, 3, -2], keyColor: 0xffe8cc, rimColor: 0xbfe0ff });
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 20 });
  const lamp = new THREE.PointLight(0xffd9a8, 2.0, 6, 1.6); lamp.position.set(0.8, 2.4, 1.8); scene.add(lamp);

  // kitchen: counter (top at y = 0), teal tiled wall, shelf with jars and a plant
  const counter = box(6, 0.12, 2.4, mat(0xb08a64, { roughness: 0.5 })); counter.position.set(0, -0.06, 0.2); counter.receiveShadow = true; scene.add(counter);
  const cab = box(6, 1.8, 2.3, mat(0x3f5554, { roughness: 0.8 })); cab.position.set(0, -1.02, 0.2); scene.add(cab);
  const tiles = G.canvasTexture(256, 256);
  tiles.draw((c, w, h) => { c.fillStyle = '#5d7a78'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(30,50,50,0.35)'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h / 2 - 6); c.strokeRect(3, h / 2 + 3, w - 6, h / 2 - 6); });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(10, 6);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), mat(0xffffff, { map: tiles, roughness: 0.9 })); wall.position.set(0, 2, -1.0); wall.receiveShadow = true; scene.add(wall);
  const shelf = box(3, 0.06, 0.3, mat(0x8a6446)); shelf.position.set(0.3, 2.1, -0.84); scene.add(shelf);
  [0xf2f2ee, 0xd98ea8, 0x9fd3c7, 0xf6d28b].forEach((c, i) => { const j = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.26, 16), mat(c, { roughness: 0.3 })); j.position.set(-0.6 + i * 0.3, 2.26, -0.84); scene.add(j); });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.2, 18), mat(0xc77b52)); pot.position.set(1.3, 0.1, -0.5); scene.add(pot);
  for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.42, 6), mat(0x4f8f4c, { flatShading: true })); const a = (i / 7) * Math.PI * 2; l.position.set(1.3 + Math.cos(a) * 0.07, 0.38, -0.5 + Math.sin(a) * 0.07); l.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); scene.add(l); }

  // ---------------------------------------------------------------- the purifier
  const pu = new THREE.Group(); scene.add(pu);
  const shellM = mat(0xeceae6, { roughness: 0.35, metalness: 0.03, transparent: true });
  // body: open at the front (the front is the filter cover below and the dispenser column above)
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.6, 1.6), [shellM, shellM, shellM, shellM, new THREE.MeshBasicMaterial({ visible: false }), shellM]);
  body.position.set(0, 0.8, 0); body.castShadow = true; pu.add(body);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry), new THREE.LineBasicMaterial({ color: 0x9aa0a6, transparent: true, opacity: 0 }));
  edges.position.copy(body.position); pu.add(edges);
  // dispenser column: control panel + tap; turns about a vertical axis on its back edge
  const head = new THREE.Group(); head.position.set(0, 0.8, FZ); pu.add(head);
  const colM = mat(0xe4e2de, { roughness: 0.3, transparent: true });
  const column = box(0.6, 0.8, 0.26, colM); column.position.set(0, 0.4, 0.13); column.castShadow = true; head.add(column);
  const disp = G.canvasTexture(256, 384);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.66), new THREE.MeshBasicMaterial({ map: disp, transparent: true, toneMapped: false }));
  panel.position.set(0, 0.42, 0.262); head.add(panel);
  const tap = new THREE.Group(); head.add(tap);
  const tapBlock = box(0.3, 0.22, 0.2, colM); tapBlock.position.set(0, -0.11, 0.14); tapBlock.castShadow = true; tap.add(tapBlock);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 16), mat(0xc9ccd1, { metalness: 0.8, roughness: 0.25 })); nozzle.position.set(0, -0.25, 0.16); tap.add(nozzle);
  const uvM = new THREE.MeshBasicMaterial({ color: 0x9a6bff, transparent: true, opacity: 0, toneMapped: false });
  const uv = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 8, 24), uvM); uv.rotation.x = Math.PI / 2; uv.position.set(0, -0.23, 0.16); tap.add(uv);
  const uvCone = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xb48cff, transparent: true, opacity: 0, side: THREE.DoubleSide, toneMapped: false, depthWrite: false }));
  uvCone.position.set(0, -0.12, 0.16); tap.add(uvCone);
  // filter cover (lower front) and drip tray
  const cover = box(0.66, 0.76, 0.05, shellM); cover.position.set(0, 0.4, FZ + 0.025); cover.castShadow = true; pu.add(cover);
  const tray = new THREE.Group(); pu.add(tray);
  const trayBox = box(0.4, 0.045, 0.32, mat(0xcfcdc8, { roughness: 0.4 })); trayBox.position.set(0, 0.03, FZ + 0.17); tray.add(trayBox);
  const grill = box(0.34, 0.01, 0.26, mat(0x9b9a96, { roughness: 0.4 })); grill.position.set(0, 0.055, FZ + 0.17); tray.add(grill);

  // filters
  const mkFilter = (label, band) => {
    const g = new THREE.Group();
    const bodyM = mat(0xf3f3f0, { roughness: 0.5 });
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.56, 32), bodyM); g.add(c);
    const bnd = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.122, 0.08, 32), mat(band, { roughness: 0.5 })); bnd.position.y = 0.18; g.add(bnd);
    const tex = G.canvasTexture(128, 128);
    tex.draw((x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#16171A'; x.font = '900 70px Display, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, w / 2, h / 2 + 4); });
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.15), new THREE.MeshBasicMaterial({ map: tex })); lab.position.set(0, -0.02, 0.122); g.add(lab);
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    return { g, bodyM, c };
  };
  const fA = mkFilter('A1', 0xe88a3a), fB = mkFilter('B', 0x3e9bd6);
  const pivotA = new THREE.Group(); pivotA.position.set(PA.x, PA.y - 0.28, PA.z); pu.add(pivotA); fA.g.position.y = 0.28; pivotA.add(fA.g);
  fB.g.position.copy(PB); pu.add(fB.g);
  const fA2 = mkFilter('A1', 0xe88a3a); pu.add(fA2.g);           // the new filter A1
  // pipes: inlet hose (from behind) -> A1 bottom; A1 top -> B bottom; B top -> stainless pipe to the tap
  const tube = (pts, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 64, r, 10), m);
  const hoseM = mat(0x5a8fc0, { roughness: 0.5, transparent: true, opacity: 0.9 }), steel = mat(0xc9ccd1, { metalness: 0.85, roughness: 0.25 });
  const P_IN = [[0.6, 0.12, -1.4], [0.3, 0.1, -0.8], [0.1, 0.08, -0.2], [-0.17, 0.08, 0.2], [-0.17, 0.14, 0.42]];
  const P_AB = [[-0.17, 0.7, 0.42], [-0.1, 0.78, 0.42], [0.1, 0.78, 0.42], [0.17, 0.72, 0.42], [0.25, 0.4, 0.3], [0.17, 0.12, 0.42]];
  const P_OUT = [[0.17, 0.7, 0.42], [0.2, 0.95, 0.42], [0.1, 1.0, 0.7], [0.0, 0.85, 0.9], [0, 0.58, 0.96]];
  const inner = [tube(P_IN, 0.025, hoseM), tube(P_AB, 0.02, hoseM), tube(P_OUT, 0.022, steel)];
  inner.forEach((m) => pu.add(m));
  // one long path for the flow particles (through the filters' insides)
  const path = new THREE.CatmullRomCurve3([...P_IN, [-0.17, 0.42, 0.42], ...P_AB, [0.17, 0.42, 0.42], ...P_OUT, [0, 0.4, 0.96], [0, 0.18, 0.96]].map((p) => new THREE.Vector3(...p)));
  const sA = 0.24, sB = 0.56;                                    // path params where A1 and B sit
  const dropM = new THREE.MeshStandardMaterial({ color: 0x7fc4f0, roughness: 0.1, transparent: true, opacity: 0.85, emissive: 0x1e5b8a, emissiveIntensity: 0.5 });
  const drops = Array.from({ length: 46 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), dropM); pu.add(m); return m; });
  const metalM = mat(0x6b4a2e, { roughness: 0.8, flatShading: true }), germM = mat(0x58c26b, { roughness: 0.6, emissive: 0x1a5a24, emissiveIntensity: 0.4 }), minM = mat(0xdff6ff, { emissive: 0x88ccee, emissiveIntensity: 0.6 });
  const metals = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.022, 0), metalM); pu.add(m); return m; });
  const germs = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.02, 1), germM); pu.add(m); return m; });
  const minerals = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.014, 0), minM); pu.add(m); return m; });
  // cup under the tap
  const cupG = new THREE.Group(); cupG.position.set(0, 0.06, FZ + 0.16); pu.add(cupG);
  const cupM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.3, side: THREE.DoubleSide });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.2, 24, 1, true), cupM); cup.position.y = 0.1; cupG.add(cup);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.062, 1, 24), new THREE.MeshStandardMaterial({ color: 0x8fd0f0, transparent: true, opacity: 0.7, roughness: 0.1 })); cupG.add(water);
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 10), new THREE.MeshBasicMaterial({ color: 0xa8dcff, transparent: true, opacity: 0.8 })); pu.add(stream);
  // steam puffs for hot-water sterilisation
  const steamM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0, depthWrite: false });
  const steam = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.04 + hash(i) * 0.03, 10, 8), steamM); pu.add(m); return m; });
  pu.traverse((o) => { if (o.isMesh && o !== body && !drops.includes(o)) { o.receiveShadow = true; } });

  const v = new THREE.Vector3(), p = new THREE.Vector3();
  const anchors = {
    A: () => v.copy(PA).setZ(PA.z + 0.13), B: () => v.copy(PB).setZ(PB.z + 0.13), panel: () => v.set(0, 1.25, FZ + 0.27),
    tap: () => v.set(0, 0.58 - 0.0, FZ + 0.16), inlet: () => v.set(0.1, 0.08, -0.2), pipe: () => v.set(0.1, 1.0, 0.7),
    cover: () => v.set(0, 0.4, FZ + 0.05), L: () => v.set(-0.34, 1.62, FZ), R: () => v.set(0.34, 1.62, FZ), tray: () => v.set(0, 0.05, FZ + 0.3), cup: () => v.set(0, 0.2, FZ + 0.16), top: () => v.set(0, 1.6, 0.3),
  };
  return {
    scene, camera: cam, bloom: 0,
    // opts: { cam, at, fov, xray, flow 0..1, metals 0..1 (trapped at A1), germs 0..1 (trapped at B), minerals 0..1,
    //         uv 0..1, steam 0..1, tapDrop 0..1, cup 0..1 (fill), pour 0..1, tray 0..1 (out), headTurn 0..1, cover 0..1 (off),
    //         aOut 0..1 (old A1: tilt, twist, out), aIn 0..1 (new A1: in, twist, push), hot{A,B,pipe}, display{ big, small, col, mode } }
    update(t, u, o) {
      G.lookFrom(cam, o.cam, o.at, o.roll || 0); cam.fov = o.fov || 34; cam.updateProjectionMatrix();
      const x = o.xray || 0;
      shellM.opacity = 1 - 0.82 * x; shellM.depthWrite = x < 0.5; colM.opacity = 1 - 0.6 * x; colM.depthWrite = x < 0.5;
      edges.material.opacity = 0.8 * x;
      const showIn = x > 0.02 || (o.cover || 0) > 0.05;
      inner.forEach((m) => { m.visible = showIn; });
      fB.g.visible = showIn;
      // filter change parts
      tray.position.z = 0.45 * (o.tray || 0);
      head.rotation.y = -(Math.PI / 2) * (o.headTurn || 0);
      cover.position.z = FZ + 0.025 + 0.7 * (o.cover || 0); cover.position.y = 0.4 - 0.05 * (o.cover || 0);
      cover.visible = (o.cover || 0) < 0.98;
      const ao = o.aOut || 0, tilt = Math.min(1, ao / 0.35), twist = Math.min(1, Math.max(0, (ao - 0.35) / 0.3)), out = Math.max(0, (ao - 0.65) / 0.35);
      pivotA.rotation.x = -tilt * 0.5;                            // lift (tilted forward on its foot)
      fA.g.rotation.y = twist * Math.PI * 0.6;                    // counter-clockwise from the front
      pivotA.position.set(PA.x - out * 0.6, PA.y - 0.28 + out * 0.15, PA.z + out * 0.9);
      fA.g.visible = showIn && ao < 0.999;
      fA.bodyM.color.set(0xb9aa8f);                               // a used filter, a little stained
      const ai = o.aIn || 0, mv = Math.min(1, ai / 0.5), tw = Math.min(1, Math.max(0, (ai - 0.5) / 0.3)), push = Math.max(0, (ai - 0.8) / 0.2);
      fA2.g.visible = ai > 0.001;
      fA2.g.position.set(PA.x - (1 - mv) * 0.7, PA.y + (1 - mv) * 0.2, PA.z + (1 - mv) * 1.0 + 0.04 * (1 - push));
      fA2.g.rotation.set(0, -(1 - tw) * Math.PI * 0.6, 0);
      // tap drops toward the cup
      tap.position.y = -0.28 * (o.tapDrop || 0);
      // display
      const d = o.display || {};
      disp.draw((c, w, h) => {
        c.fillStyle = 'rgba(235,233,229,0.0)'; c.fillRect(0, 0, w, h);
        c.fillStyle = '#9aa0a6'; c.font = '700 22px UI, sans-serif'; c.textAlign = 'center'; c.fillText('LG', w / 2, 34);
        c.fillStyle = d.col || '#5aa9e6'; c.font = '900 74px Display, sans-serif'; c.fillText(d.big || '250', w / 2, 120);
        c.font = '700 22px UI, sans-serif'; c.fillStyle = '#7d8288'; c.fillText(d.small || 'ml', w / 2, 152);
        const btn = [['SEJUK', '#5aa9e6'], ['BIASA', '#9aa0a6'], ['PANAS', '#e5484d'], ['ISIPADU', '#9aa0a6']];
        btn.forEach(([s, col], i) => {
          const y = 200 + i * 40, on = d.press === i;
          c.fillStyle = on ? col : 'rgba(0,0,0,0)'; c.beginPath(); c.arc(w / 2 - 70, y - 7, 9, 0, Math.PI * 2); c.fill();
          c.strokeStyle = col; c.lineWidth = 2.5; c.stroke();
          c.fillStyle = on ? col : '#7d8288'; c.font = '700 20px UI, sans-serif'; c.textAlign = 'left'; c.fillText(s, w / 2 - 50, y); c.textAlign = 'center';
        });
        if (d.drop) { c.fillStyle = d.drop; c.beginPath(); c.moveTo(w / 2, 345); c.quadraticCurveTo(w / 2 + 20, 372, w / 2, 378); c.quadraticCurveTo(w / 2 - 20, 372, w / 2, 345); c.fill(); }
      });
      // water and particles
      const fl = o.flow || 0;
      drops.forEach((m, i) => {
        m.visible = fl > 0.01 && showIn && x > 0.3;
        if (!m.visible) return;
        const s = ((t * 0.12 + i / drops.length) % 1) * Math.min(1, fl * 1.2);
        path.getPointAt(Math.min(0.999, s), p); m.position.copy(p);
      });
      const trap = (arr, amt, sStop, centre, seed) => arr.forEach((m, i) => {
        m.visible = amt > 0.01 && x > 0.3;
        if (!m.visible) return;
        const s = Math.min(sStop, amt * 1.3 - i * 0.035);
        if (s >= sStop - 0.001) {                                  // stuck on the filter's skin
          const a = hash(i, seed) * Math.PI * 2, yy = (hash(i, seed + 1) - 0.5) * 0.42;
          m.position.set(centre.x + Math.cos(a) * 0.125, centre.y + yy, centre.z + Math.sin(a) * 0.125);
        } else if (s > 0) { path.getPointAt(s, p); m.position.copy(p); } else m.visible = false;
        m.rotation.set(i, t * 2 + i, 0);
      });
      trap(metals, o.metals || 0, sA, PA, 3);
      trap(germs, o.germs || 0, sB, PB, 7);
      minerals.forEach((m, i) => {
        m.visible = (o.minerals || 0) > 0.01 && x > 0.3;
        if (!m.visible) return;
        path.getPointAt((t * 0.1 + i / minerals.length) % 0.999, p); m.position.copy(p);
      });
      const hot = o.hot || {};
      fA.c.material.emissive.copy(HOT).multiplyScalar((hot.A || 0) * 0.3); fB.c.material.emissive.copy(HOT).multiplyScalar((hot.B || 0) * 0.3);
      inner[2].material.emissive.set(0xffffff).multiplyScalar((hot.pipe || 0) * 0.25);
      // UV at the outlet
      uvM.opacity = o.uv || 0; uvCone.material.opacity = 0.35 * (o.uv || 0) * (0.7 + 0.3 * Math.sin(t * 10));
      // cup + pour
      const fill = o.cup || 0;
      cupG.visible = (o.cupShow ?? 1) > 0.5;
      water.visible = fill > 0.01; water.scale.y = Math.max(0.001, fill * 0.17); water.position.y = 0.012 + fill * 0.085;
      const nozY = 0.8 - 0.25 - 0.28 * (o.tapDrop || 0), topY = 0.06 + 0.02 + fill * 0.17;
      stream.visible = (o.pour || 0) > 0.5 && cupG.visible; stream.scale.y = Math.max(0.001, nozY - topY); stream.position.set(0, (nozY + topY) / 2, FZ + 0.16);
      // steam
      steamM.opacity = 0.55 * (o.steam || 0);
      steam.forEach((m, i) => { const k = (t * 0.6 + i / steam.length) % 1; m.position.set(Math.sin(i * 2.1) * 0.06 * k, nozY + 0.02 - 0.1 + k * 0.5, FZ + 0.16 + Math.cos(i) * 0.04); m.scale.setScalar(0.6 + k); });
      scene.updateMatrixWorld();
    },
    project(name, W, H) { anchors[name](); pu.localToWorld(v); v.project(cam); return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H]; },
  };
}
