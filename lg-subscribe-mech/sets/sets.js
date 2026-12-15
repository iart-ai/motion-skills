// One set: an LG front-load washer on a plinth in a cream tiled studio. The shell can turn to
// glass (xray) to show the parts the subscription covers: drum, motor, control board, drain filter.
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

export function washerSet() {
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

  // plinth (the reference's display base), LG wordmark on its front edge
  const plinth = box(2.0, 0.16, 1.8, mat(0xf7f6f3, { roughness: 0.4 })); plinth.position.set(0, 0.08, 0); plinth.receiveShadow = plinth.castShadow = true; scene.add(plinth);
  const word = G.canvasTexture(512, 64);
  word.draw((c, w, h) => { c.fillStyle = '#9a9ca1'; c.font = '700 40px UI, sans-serif'; c.textBaseline = 'middle'; c.fillText('LG Subscribe', 18, h / 2 + 2); });
  const wm0 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.1125), new THREE.MeshBasicMaterial({ map: word, transparent: true, toneMapped: false }));
  wm0.position.set(-0.4, 0.08, 0.901); scene.add(wm0);

  // washer 1.2 x 1.65 x 1.05, front at z = 0.525 (local), standing on the plinth
  const wm = new THREE.Group(); wm.position.set(0, 0.16, 0); scene.add(wm);
  const shellM = mat(0xf3f3f1, { roughness: 0.3, metalness: 0.05, transparent: true });
  const shell = box(1.2, 1.65, 1.05, shellM); shell.position.y = 0.825; shell.castShadow = true; wm.add(shell);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(shell.geometry), new THREE.LineBasicMaterial({ color: 0x8b8f96, transparent: true, opacity: 0 }));
  edges.position.copy(shell.position); wm.add(edges);
  const panel = box(1.18, 0.26, 0.02, mat(0x2b2e34, { roughness: 0.35 })); panel.position.set(0, 1.47, 0.53); wm.add(panel);
  const disp = G.canvasTexture(512, 160);
  const dispMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.156), new THREE.MeshBasicMaterial({ map: disp, toneMapped: false }));
  dispMesh.position.set(0.12, 1.47, 0.542); wm.add(dispMesh);
  const knob = cyl(0.09, 0.05, mat(0xc9ccd1, { metalness: 0.7, roughness: 0.3 }), 28); knob.position.set(-0.38, 1.47, 0.55); wm.add(knob);
  const logo = G.canvasTexture(128, 128);
  logo.draw((c, w, h) => { c.fillStyle = '#A50034'; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 2, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.font = '900 56px Display, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LG', w / 2, h / 2 + 3); });
  const logoMesh = new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), new THREE.MeshBasicMaterial({ map: logo, toneMapped: false })); logoMesh.position.set(0.47, 1.47, 0.542); wm.add(logoMesh);

  const doorY = 0.72;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 16, 60), mat(0xd7dade, { metalness: 0.85, roughness: 0.22 })); ring.position.set(0, doorY, 0.56); wm.add(ring);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.4, 48), new THREE.MeshPhysicalMaterial({ color: 0x8aa0b4, transparent: true, opacity: 0.25, roughness: 0.05 }));
  glass.position.set(0, doorY, 0.575); wm.add(glass);

  // ---- internals (seen when xray > 0). Each highlightable part keeps its own material.
  const parts = {};
  const part = (name, mesh, base) => { parts[name] = { mesh, base: new THREE.Color(base) }; return mesh; };
  // drum: perforated steel tub (open cylinder) + lifters, turns about z
  const drumM = mat(0xb9bec6, { metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide });
  const drum = new THREE.Group(); drum.position.set(0, doorY, -0.02); wm.add(drum);
  const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.8, 40, 1, true), drumM); tub.rotation.x = Math.PI / 2; drum.add(part('drum', tub, 0xb9bec6));
  const backPlate = new THREE.Mesh(new THREE.CircleGeometry(0.43, 40), drumM); backPlate.position.z = -0.4; drum.add(backPlate);
  for (let i = 0; i < 3; i++) { const l = box(0.06, 0.1, 0.72, drumM); const a = (i / 3) * Math.PI * 2; l.position.set(Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0); l.rotation.z = a; drum.add(l); }
  const clothCols = [0xe9574b, 0x4f86c6, 0xf3c14b, 0x6cbf84, 0xffffff, 0xb67ad6];
  const clothes = clothCols.map((c) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 0), mat(c, { flatShading: true })); m.scale.set(1.3, 0.8, 0.8); wm.add(m); return m; });
  // direct-drive motor behind the drum
  const motorM = mat(0x3d434c, { metalness: 0.6, roughness: 0.35 });
  const motor = cyl(0.3, 0.12, motorM); motor.position.set(0, doorY, -0.48); wm.add(part('motor', motor, 0x3d434c));
  const stator = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 10, 36), mat(0xc58b3a, { metalness: 0.7, roughness: 0.3 })); stator.position.set(0, doorY, -0.41); wm.add(stator);
  // control board behind the panel
  const pcbM = mat(0x2f7d4f, { roughness: 0.5 });
  const pcb = box(0.7, 0.16, 0.03, pcbM); pcb.position.set(0, 1.47, 0.44); wm.add(part('board', pcb, 0x2f7d4f));
  for (let i = 0; i < 6; i++) { const ch = box(0.07, 0.05, 0.03, mat(0x16171a)); ch.position.set(-0.27 + i * 0.11, 1.47, 0.47); wm.add(ch); }
  // drain pump + filter, bottom right front
  const filterM = mat(0x6e7782, { roughness: 0.5 });
  const filter = cyl(0.08, 0.2, filterM, 24); filter.position.set(0.4, 0.16, 0.38); wm.add(part('filter', filter, 0x6e7782));
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.4, 0.16, 0.25), new THREE.Vector3(0.45, 0.2, -0.2), new THREE.Vector3(0.5, 1.0, -0.45), new THREE.Vector3(0.62, 1.2, -0.6)]), 40, 0.035, 8), mat(0x4a4f57));
  wm.add(hose);
  // shock absorbers
  [-0.35, 0.35].forEach((x) => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 10), mat(0x2b2e34)); s.position.set(x, 0.3, 0); s.rotation.z = x * 0.6; wm.add(s); });
  const inner = [tub, backPlate, motor, stator, pcb, filter, hose, ...clothes];
  wm.traverse((o) => { if (o.isMesh && o !== shell) { o.castShadow = true; o.receiveShadow = true; } });

  const v = new THREE.Vector3();
  const anchors = {
    panel: new THREE.Vector3(0.12, 1.47, 0.55), door: new THREE.Vector3(0, doorY, 0.6), drum: new THREE.Vector3(-0.3, doorY + 0.3, 0.2),
    motor: new THREE.Vector3(-0.28, doorY, -0.48), board: new THREE.Vector3(-0.3, 1.47, 0.46), filter: new THREE.Vector3(0.4, 0.16, 0.48),
    top: new THREE.Vector3(0, 1.66, 0),
  };
  return {
    scene, camera: cam, bloom: 0,
    // opts: { cam, at, fov, spin (drum turns), xray 0..1, hot: { part: 0..1 }, display: { top, big, col }, hop }
    update(t, u, o) {
      G.lookFrom(cam, o.cam, o.at, o.roll || 0); cam.fov = o.fov || 34; cam.updateProjectionMatrix();
      const x = o.xray || 0;
      shellM.opacity = 1 - 0.86 * x; shellM.depthWrite = x < 0.5; edges.material.opacity = 0.9 * x;
      panel.visible = true;
      inner.forEach((m) => { m.visible = x > 0.02; });
      ring.material.opacity = 1;
      wm.position.y = 0.16 + (o.hop || 0);
      filter.position.z = 0.38 + 0.32 * (o.filterOut || 0);
      drum.rotation.z = -o.spin * Math.PI * 2;
      clothes.forEach((m, i) => {
        const a = (i / clothes.length) * Math.PI * 2 - o.spin * Math.PI * 2 * 0.35;
        const r = 0.22 + 0.06 * Math.sin(i * 1.7 + o.spin * 3);
        m.position.set(Math.cos(a) * r, doorY + Math.sin(a) * r - 0.06, -0.1 + 0.18 * Math.sin(i * 2.1));
        m.rotation.set(i, o.spin * 3 + i, 0);
      });
      for (const [k, p] of Object.entries(parts)) {
        const h = o.hot?.[k] || 0;
        p.mesh.material.color.copy(p.base).lerp(HOT, h * 0.85);
        p.mesh.material.emissive = p.mesh.material.emissive || new THREE.Color();
        p.mesh.material.emissive.copy(HOT).multiplyScalar(h * 0.35);
      }
      const d = o.display || {};
      disp.draw((c, w, h) => {
        c.fillStyle = '#0b0d10'; c.fillRect(0, 0, w, h);
        c.textBaseline = 'middle'; c.textAlign = 'left';
        c.fillStyle = d.col || '#7fd4ff'; c.font = '700 34px UI, sans-serif'; c.fillText(d.top || '', 24, 40);
        c.font = '900 92px Display, sans-serif'; c.fillText(d.big || '', 24, 108);
      });
      scene.updateMatrixWorld();
    },
    project(name, W, H) { v.copy(anchors[name]); wm.localToWorld(v); v.project(cam); return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H]; },
  };
}
