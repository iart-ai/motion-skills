// One set: an LG WashTower (WT1410NHB look: Platinum Black body, chrome-ringed tinted doors, black centre
// control strip) on a plinth in a cream tiled studio. The shell can turn to glass (xray) to show the
// washer drum, AI Direct Drive motor, TurboWash 360 nozzles and the dryer drum.
// update() is a pure function of (t, u, opts).
import * as G from '../lib/gl.js';
const { THREE } = G;

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (r, d, m, seg = 40) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, seg), m); c.rotation.x = Math.PI / 2; return c; };
function painted(w, h, fn, repeat = [1, 1]) {
  const tex = G.canvasTexture(w, h); tex.draw(fn);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(...repeat);
  return tex;
}
const HOT = new THREE.Color(0xa50034);
// tower: 0.72 wide, 1.9 tall, 0.76 deep; washer 0..0.9, control strip 0.9..1.04, dryer 1.04..1.9
const TW = 0.72, TD = 0.76, WY = 0.45, DY = 1.47, PY = 0.97, FZ = TD / 2;

export function towerSet() {
  const scene = new THREE.Scene(), cam = G.camera(34);
  scene.environment = G.ENV;
  scene.background = new THREE.Color(0xe6dccb);
  const { key } = G.keyLights(scene, { key: 2.0, rim: 1.0, fill: 0.9, keyPos: [-3, 6, 5], rimPos: [4, 3, -3], keyColor: 0xfff1df, rimColor: 0xdfe8ff });
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });

  const tile = (c, w, h) => { c.fillStyle = '#E2D3BC'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(140,115,85,0.22)'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4); };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), mat(0xffffff, { map: painted(256, 256, tile, [12, 12]), roughness: 0.7 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), mat(0xffffff, { map: painted(256, 256, tile, [16, 8]), roughness: 0.85 }));
  back.position.set(0, 3.5, -2.2); back.receiveShadow = true; scene.add(back);
  const plinth = box(1.5, 0.14, 1.4, mat(0xf7f6f3, { roughness: 0.4 })); plinth.position.set(0, 0.07, 0); plinth.receiveShadow = plinth.castShadow = true; scene.add(plinth);

  const wt = new THREE.Group(); wt.position.set(0, 0.14, 0); scene.add(wt);
  const shells = [];
  const shell = (y0, y1, color) => {
    const m = mat(color, { roughness: 0.32, metalness: 0.45, transparent: true });
    const b = box(TW, y1 - y0, TD, m); b.position.y = (y0 + y1) / 2; b.castShadow = true; wt.add(b);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry), new THREE.LineBasicMaterial({ color: 0x8b8f96, transparent: true, opacity: 0 }));
    e.position.copy(b.position); wt.add(e);
    shells.push({ m, e });
  };
  shell(0, 0.9, 0x2e3034);      // platinum black washer
  shell(1.04, 1.9, 0x2e3034);   // platinum black dryer
  const strip = box(TW, 0.14, TD, mat(0x1b1d20, { roughness: 0.3 })); strip.position.y = PY; wt.add(strip);
  const disp = G.canvasTexture(512, 128);
  const dispMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.115), new THREE.MeshBasicMaterial({ map: disp, toneMapped: false }));
  dispMesh.position.set(0, PY, FZ + 0.002); wt.add(dispMesh);
  const logo = G.canvasTexture(128, 64);
  logo.draw((c, w, h) => { c.fillStyle = '#d8d8d8'; c.font = '900 44px Display, sans-serif'; c.textBaseline = 'middle'; c.fillText('LG', 6, h / 2 + 2); });
  const logoMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.04), new THREE.MeshBasicMaterial({ map: logo, transparent: true, toneMapped: false }));
  logoMesh.position.set(-0.28, 1.84, FZ + 0.002); wt.add(logoMesh);

  // two dark round doors
  const doorM = new THREE.MeshPhysicalMaterial({ color: 0x1c2636, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.92 });
  const doors = [WY, DY].map((y) => {
    const g = new THREE.Group(); g.position.set(0, y, FZ + 0.01); wt.add(g);
    const d = new THREE.Mesh(new THREE.CircleGeometry(0.28, 56), doorM); g.add(d);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.022, 10, 56), mat(0xc9ccd1, { metalness: 0.85, roughness: 0.22 })); g.add(rim);
    return g;
  });

  // ---- internals (seen when xray > 0)
  const parts = {};
  const part = (name, mesh, base) => { parts[name] = { mesh, base: new THREE.Color(base) }; return mesh; };
  const drumM = () => mat(0xb9bec6, { metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide });
  const mkDrum = (y, name) => {
    const g = new THREE.Group(); g.position.set(0, y, -0.02); wt.add(g);
    const m = drumM();
    const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.56, 40, 1, true), m); tub.rotation.x = Math.PI / 2; g.add(part(name, tub, 0xb9bec6));
    const bp = new THREE.Mesh(new THREE.CircleGeometry(0.3, 40), m); bp.position.z = -0.28; g.add(bp);
    for (let i = 0; i < 3; i++) { const l = box(0.05, 0.07, 0.5, m); const a = (i / 3) * Math.PI * 2; l.position.set(Math.cos(a) * 0.26, Math.sin(a) * 0.26, 0); l.rotation.z = a; g.add(l); }
    return { g, tub, bp };
  };
  const wd = mkDrum(WY, 'washdrum'), dd = mkDrum(DY, 'drydrum');
  const clothCols = [0xe9574b, 0x4f86c6, 0xf3c14b, 0x6cbf84, 0xffffff, 0xb67ad6];
  const mkClothes = (y) => clothCols.map((c) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.085, 0), mat(c, { flatShading: true })); m.scale.set(1.3, 0.8, 0.8); m.userData.y = y; wt.add(m); return m; });
  const clothes = [...mkClothes(WY), ...mkClothes(DY)];
  // AI Direct Drive motor behind the washer drum
  const motor = cyl(0.22, 0.09, mat(0x3d434c, { metalness: 0.6, roughness: 0.35 })); motor.position.set(0, WY, -0.34); wt.add(part('motor', motor, 0x3d434c));
  const stator = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.028, 10, 36), mat(0xc58b3a, { metalness: 0.7, roughness: 0.3 })); stator.position.set(0, WY, -0.29); wt.add(stator);
  // TurboWash 360 nozzles round the washer door: jets of water toward the centre
  const nozM = mat(0x4f86c6, { roughness: 0.3 });
  const jetM = new THREE.MeshBasicMaterial({ color: 0x7fc4f0, transparent: true, opacity: 0.0, toneMapped: false });
  const jets = [];
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i / 4) * Math.PI * 2;
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), nozM); n.position.set(Math.cos(a) * 0.29, WY + Math.sin(a) * 0.29, 0.27); wt.add(part(`noz${i}`, n, 0x4f86c6));
    const j = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.26, 12, 1, true), jetM);
    j.position.set(Math.cos(a) * 0.17, WY + Math.sin(a) * 0.17, 0.2); j.rotation.z = a + Math.PI / 2; wt.add(j); jets.push(j);
  }
  const inner = [wd.tub, wd.bp, dd.tub, dd.bp, motor, stator, ...clothes];
  wt.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  const v = new THREE.Vector3();
  const anchors = {
    panel: new THREE.Vector3(0.18, PY, FZ), washer: new THREE.Vector3(-0.2, WY + 0.2, 0.2), dryer: new THREE.Vector3(-0.2, DY + 0.2, 0.2),
    motor: new THREE.Vector3(-0.2, WY, -0.34), jets: new THREE.Vector3(0.2, WY + 0.2, 0.27), top: new THREE.Vector3(0, 1.9, 0),
  };
  return {
    scene, camera: cam, bloom: 0,
    // opts: { cam, at, fov, spin, dspin, xray 0..1, hot: { part: 0..1 }, jets 0..1, split 0..1, display: { top, big, col }, hop }
    update(t, u, o) {
      G.lookFrom(cam, o.cam, o.at, o.roll || 0); cam.fov = o.fov || 34; cam.updateProjectionMatrix();
      const x = o.xray || 0;
      shells.forEach(({ m, e }) => { m.opacity = 1 - 0.86 * x; m.depthWrite = x < 0.5; e.material.opacity = 0.9 * x; });
      doorM.opacity = 0.92 - 0.6 * x;
      inner.forEach((m) => { m.visible = x > 0.02; });
      // "split": the dryer lifts off the washer to show they are two machines in one body
      const sp = o.split || 0;
      wt.position.y = 0.14 + (o.hop || 0);
      const lift = 0.22 * sp;
      wt.children.forEach((c) => { if (c.userData.top === undefined) c.userData.top = c.position.y > 1.0 && c !== strip && c !== dispMesh; if (c.userData.y0 === undefined) c.userData.y0 = c.position.y; });
      wt.children.forEach((c) => { if (c.userData.top && !clothes.includes(c)) c.position.y = c.userData.y0 + lift; });
      wd.g.rotation.z = -o.spin * Math.PI * 2; dd.g.rotation.z = -(o.dspin || 0) * Math.PI * 2;
      clothes.forEach((m, i) => {
        const top = i >= 6, s = top ? (o.dspin || 0) : o.spin, k = i % 6;
        const a = (k / 6) * Math.PI * 2 - s * Math.PI * 2 * 0.35;
        const r = 0.15 + 0.05 * Math.sin(k * 1.7 + s * 3);
        m.position.set(Math.cos(a) * r, m.userData.y + Math.sin(a) * r - 0.04 + (top ? lift : 0), -0.08 + 0.12 * Math.sin(k * 2.1));
        m.rotation.set(k, s * 3 + k, 0);
      });
      jetM.opacity = 0.75 * (o.jets || 0);
      jets.forEach((j, i) => { j.scale.set(1, 0.6 + 0.4 * Math.abs(Math.sin(t * 9 + i)), 1); });
      for (const [k, p] of Object.entries(parts)) {
        const h = k.startsWith('noz') ? o.hot?.jets || 0 : o.hot?.[k] || 0;
        p.mesh.material.color.copy(p.base).lerp(HOT, h * 0.85);
        p.mesh.material.emissive.copy(HOT).multiplyScalar(h * 0.35);
      }
      const d = o.display || {};
      disp.draw((c, w, h) => {
        c.fillStyle = '#0b0d10'; c.fillRect(0, 0, w, h);
        c.textBaseline = 'middle'; c.textAlign = 'left';
        c.fillStyle = d.col || '#7fd4ff'; c.font = '700 30px UI, sans-serif'; c.fillText(d.top || '', 22, 36);
        c.font = '900 64px Display, sans-serif'; c.fillText(d.big || '', 22, 90);
      });
      scene.updateMatrixWorld();
    },
    project(name, W, H) { v.copy(anchors[name]); wt.localToWorld(v); v.project(cam); return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H]; },
  };
}
