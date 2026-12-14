// Two places: a laundry corner with an LG front-load washer (live control-panel display, spinning drum,
// wall clock, window sky) and a street of terrace houses whose sky and window lights follow the hour.
// update() is a pure function of (t, u, opts).
import * as G from '../lib/gl.js';
const { THREE } = G;

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...o });
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function painted(w, h, fn, repeat = [1, 1]) {
  const tex = G.canvasTexture(w, h); tex.draw(fn);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(...repeat);
  return tex;
}
const shadows = (g) => g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

// sky colour for an hour of the day (0..24): night navy, dawn, day blue, dusk orange
const SKY = [[0, 0x0f1a3a], [5.5, 0x1d2a55], [7, 0xf2b38a], [9, 0x9fc9ea], [16, 0x9fc9ea], [18.3, 0xf09a5c], [19.6, 0x3a3a72], [21, 0x111c40], [24, 0x0f1a3a]];
export function skyColor(h, out = new THREE.Color()) {
  h = ((h % 24) + 24) % 24;
  let i = 0; while (i < SKY.length - 2 && h >= SKY[i + 1][0]) i++;
  const [h0, c0] = SKY[i], [h1, c1] = SKY[i + 1];
  return out.set(c0).lerp(new THREE.Color(c1), (h - h0) / (h1 - h0));
}
// 0 at noon .. 1 at night: how much the interior/exterior lights read
export const darkness = (h) => { h = ((h % 24) + 24) % 24; return h < 6 ? 1 : h < 7.5 ? 1 - (h - 6) / 1.5 : h < 18 ? 0 : h < 19.8 ? (h - 18) / 1.8 : 1; };

function wallClock(r = 0.32) {
  const g = new THREE.Group();
  const face = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.05, 40), mat(0xffffff, { roughness: 0.4 })); face.rotation.x = Math.PI / 2; g.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 10, 48), mat(0xa50034, { roughness: 0.4 })); g.add(rim);
  for (let i = 0; i < 12; i++) { const k = box(0.02, i % 3 ? 0.04 : 0.08, 0.01, mat(0x16171a)); const a = (i / 12) * Math.PI * 2; k.position.set(Math.sin(a) * r * 0.82, Math.cos(a) * r * 0.82, 0.03); k.rotation.z = -a; g.add(k); }
  const hh = box(0.03, r * 0.5, 0.012, mat(0x16171a)); hh.geometry.translate(0, r * 0.25, 0); hh.position.z = 0.04; g.add(hh);
  const mh = box(0.02, r * 0.78, 0.012, mat(0xa50034)); mh.geometry.translate(0, r * 0.39, 0); mh.position.z = 0.05; g.add(mh);
  return { group: g, set(hours) { hh.rotation.z = -(hours / 12) * Math.PI * 2; mh.rotation.z = -hours * Math.PI * 2; } };
}

// ------------------------------------------------------------------ laundry corner
export function laundrySet() {
  const scene = new THREE.Scene(), cam = G.camera(36);
  scene.environment = G.ENV;
  const { key } = G.keyLights(scene, { key: 1.9, rim: 0.8, fill: 0.8, keyPos: [-3, 6, 5], rimPos: [4, 3, -2], keyColor: 0xfff1df, rimColor: 0xd8e6ff });
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
  const lamp = new THREE.PointLight(0xffd9a0, 0, 8, 1.6); lamp.position.set(0.2, 2.6, 1.2); scene.add(lamp);

  const tiles = painted(256, 256, (c, w, h) => { c.fillStyle = '#E9E2D6'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,100,80,0.25)'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4); }, [8, 8]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), mat(0xffffff, { map: tiles, roughness: 0.6 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const wallTex = painted(512, 512, (c, w, h) => {
    c.fillStyle = '#EFE7DA'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#A9C9BC'; c.fillRect(0, h * 0.55, w, h * 0.45);
    c.strokeStyle = 'rgba(60,90,80,0.25)'; c.lineWidth = 3;
    for (let y = h * 0.55; y < h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, h * 0.55); c.lineTo(x, h); c.stroke(); }
  });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), mat(0xffffff, { map: wallTex, roughness: 0.85 })); back.position.set(0, 2, -1.2); back.receiveShadow = true; scene.add(back);
  const side = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), mat(0xe6ddcf, { roughness: 0.9 })); side.rotation.y = Math.PI / 2; side.position.set(-2.4, 2, 1.5); side.receiveShadow = true; scene.add(side);

  // window with the sky behind it
  const skyM = new THREE.MeshBasicMaterial({ color: 0x9fc9ea, toneMapped: false });
  const win = new THREE.Group(); win.position.set(1.55, 2.45, -1.18); scene.add(win);
  win.add(new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.9), skyM));
  const fm = mat(0xffffff, { roughness: 0.5 });
  [[0, 0.47, 1.12, 0.06], [0, -0.47, 1.12, 0.06], [-0.53, 0, 0.06, 0.96], [0.53, 0, 0.06, 0.96], [0, 0, 0.04, 0.9]].forEach(([x, y, w, h]) => { const b = box(w, h, 0.06, fm); b.position.set(x, y, 0.03); win.add(b); });
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.09, 24), new THREE.MeshBasicMaterial({ color: 0xfff6d8, toneMapped: false })); moon.position.set(0.25, 0.2, 0.005); win.add(moon);

  const clock = wallClock(0.3); clock.group.position.set(-0.6, 2.75, -1.15); scene.add(clock.group);

  // shelf + bottles
  const shelf = box(1.3, 0.05, 0.3, mat(0xb08a64)); shelf.position.set(-0.15, 2.05, -1.04); scene.add(shelf);
  const rnd = mulberry(3), cols = [0xf2a5a5, 0x9fd3c7, 0xf6d28b, 0xa9bde8, 0xffffff];
  for (let i = 0; i < 6; i++) { const h = 0.18 + rnd() * 0.16; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, h, 14), mat(cols[i % 5], { roughness: 0.35 })); b.position.set(-0.7 + i * 0.21, 2.08 + h / 2, -1.04); scene.add(b); }
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.42, 20, 1, true), mat(0x6f9bd1, { side: THREE.DoubleSide })); basket.position.set(-1.5, 0.21, 0.2); scene.add(basket);
  const pile = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), mat(0xf4f0e8, { flatShading: true })); pile.scale.set(1, 0.5, 1); pile.position.set(-1.5, 0.43, 0.2); scene.add(pile);

  // LG front-load washer: 1.2 x 1.65 x 1.05, front at z = 0.525
  const wm = new THREE.Group(); wm.position.set(0.3, 0, -0.6); scene.add(wm);
  const bodyM = mat(0xf3f3f1, { roughness: 0.3, metalness: 0.05 });
  const body = box(1.2, 1.65, 1.05, bodyM); body.position.y = 0.825; wm.add(body);
  const panelM = mat(0x2b2e34, { roughness: 0.35 });
  const panel = box(1.18, 0.26, 0.02, panelM); panel.position.set(0, 1.47, 0.53); wm.add(panel);
  const disp = G.canvasTexture(512, 160);
  const dispMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.156), new THREE.MeshBasicMaterial({ map: disp, toneMapped: false }));
  dispMesh.position.set(0.12, 1.47, 0.542); wm.add(dispMesh);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 28), mat(0xc9ccd1, { metalness: 0.7, roughness: 0.3 })); knob.rotation.x = Math.PI / 2; knob.position.set(-0.38, 1.47, 0.55); wm.add(knob);
  const logo = G.canvasTexture(128, 128);
  logo.draw((c, w, h) => { c.fillStyle = '#A50034'; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 2, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.font = '900 56px Display, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LG', w / 2, h / 2 + 3); });
  const logoMesh = new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), new THREE.MeshBasicMaterial({ map: logo, toneMapped: false })); logoMesh.position.set(0.47, 1.47, 0.542); wm.add(logoMesh);
  // door: chrome ring, dark glass, drum + tumbling clothes behind it
  const doorY = 0.72;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 16, 60), mat(0xd7dade, { metalness: 0.85, roughness: 0.22 })); ring.position.set(0, doorY, 0.56); wm.add(ring);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.4, 48), new THREE.MeshPhysicalMaterial({ color: 0x8aa0b4, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0, envMapIntensity: 1.4 }));
  glass.position.set(0, doorY, 0.575); wm.add(glass);
  const drumBack = new THREE.Mesh(new THREE.CircleGeometry(0.4, 40), mat(0x3a3f47, { metalness: 0.6, roughness: 0.4 })); drumBack.position.set(0, doorY, 0.53); wm.add(drumBack);
  const drum = new THREE.Group(); drum.position.set(0, doorY, 0.535); wm.add(drum);
  const clothCols = [0xe9574b, 0x4f86c6, 0xf3c14b, 0x6cbf84, 0xffffff, 0xb67ad6];
  const clothes = clothCols.map((c, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0), mat(c, { flatShading: true })); m.scale.set(1.3, 0.8, 0.5); drum.add(m); return m; });
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.39, 40, Math.PI * 1.15, Math.PI * 0.7), new THREE.MeshBasicMaterial({ color: 0x8fc8ef, transparent: true, opacity: 0.5 })); water.position.set(0, doorY, 0.545); wm.add(water);
  shadows(wm);

  const v = new THREE.Vector3(), bg = new THREE.Color();
  const anchors = { panel: new THREE.Vector3(0.12, 1.47, 0.55), door: new THREE.Vector3(0, doorY, 0.6), clock: new THREE.Vector3(-0.6, 2.75, -1.1) };
  return {
    scene, camera: cam, bloom: 0,
    // opts: { cam, at, hour (clock + sky), spin (drum turns), running 0..1, display: { top, big, col } }
    update(t, u, o) {
      G.lookFrom(cam, o.cam, o.at, o.roll || 0); cam.fov = o.fov || 36; cam.updateProjectionMatrix();
      clock.set(o.hour);
      skyColor(o.hour, bg); skyM.color.copy(bg);
      const dk = darkness(o.hour);
      moon.visible = dk > 0.5;
      scene.background = bg.clone().lerp(new THREE.Color(0xe9e2d6), 0.75);
      key.intensity = 1.9 - 0.9 * dk; lamp.intensity = 3.5 * dk;
      drum.rotation.z = -o.spin * Math.PI * 2;
      clothes.forEach((m, i) => {
        const a = (i / clothes.length) * Math.PI * 2 + o.spin * Math.PI * 2 * 0.15 * (i % 2 ? 1 : -1);
        const r = 0.2 + 0.08 * Math.sin(i * 1.7 + o.spin * 3);
        m.position.set(Math.cos(a) * r, Math.sin(a) * r - 0.05, 0.02);
        m.rotation.set(i, o.spin * 4 + i, 0);
      });
      water.visible = o.running > 0.5;
      const d = o.display || {};
      disp.draw((c, w, h) => {
        c.fillStyle = '#0b0d10'; c.fillRect(0, 0, w, h);
        c.textBaseline = 'middle'; c.textAlign = 'left';
        c.fillStyle = d.col || '#7fd4ff'; c.font = '700 34px UI, sans-serif'; c.fillText(d.top || '', 24, 40);
        c.font = '900 92px Display, sans-serif'; c.fillText(d.big || '', 24, 108);
      });
      scene.updateMatrixWorld();
    },
    project(name, W, H) { v.copy(anchors[name]); (name === 'clock' ? scene : wm).localToWorld(v); v.project(cam); return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H]; },
  };
}

// ------------------------------------------------------------------ street of terrace houses
export function streetSet() {
  const scene = new THREE.Scene(), cam = G.camera(38);
  scene.environment = G.ENV;
  const { key } = G.keyLights(scene, { key: 2.0, rim: 0.8, fill: 0.9, keyPos: [-6, 8, 6], rimPos: [6, 4, -4], keyColor: 0xfff1df, rimColor: 0xd8e6ff });
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -12, right: 12, top: 8, bottom: -8, near: 1, far: 40 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), mat(0x8fb07a, { roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(60, 3.2), mat(0x4a4d55, { roughness: 0.9 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, 4.2); road.receiveShadow = true; scene.add(road);
  for (let i = -14; i < 15; i++) { const s = box(1.0, 0.01, 0.12, mat(0xf2efe6)); s.position.set(i * 2, 0.02, 4.2); scene.add(s); }

  const walls = [0xf1e3c8, 0xe9d2c0, 0xdfe6d2, 0xf0dccf, 0xe2dcef, 0xf1e3c8, 0xe9d2c0];
  const roofM = mat(0xc4553b, { roughness: 0.6, flatShading: true });
  const winMs = [];
  for (let i = 0; i < 7; i++) {
    const h = new THREE.Group(); h.position.set((i - 3) * 3.0, 0, 0); scene.add(h);
    const b = box(2.9, 2.6, 3, mat(walls[i])); b.position.y = 1.3; h.add(b);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 2.95, 3, 1), roofM); roof.rotation.z = Math.PI / 2; roof.rotation.y = 0; roof.scale.set(1, 1, 1.1); roof.rotation.x = Math.PI / 2;
    roof.rotation.set(0, Math.PI / 2, Math.PI / 2); roof.scale.set(0.62, 1, 1.05); roof.position.set(0, 3.12, 0); roof.rotation.order = 'XYZ';
    const r2 = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.1, 4, 1), roofM); r2.rotation.y = Math.PI / 4; r2.scale.set(1, 1, 1.05); r2.position.set(0, 3.15, 0); h.add(r2);
    const wM = new THREE.MeshStandardMaterial({ color: 0x3b4a5c, emissive: new THREE.Color(0xffc56b), emissiveIntensity: 0, roughness: 0.3 });
    winMs.push(wM);
    [[-0.75, 1.5], [0.75, 1.5]].forEach(([x, y]) => { const w = box(0.8, 0.8, 0.05, wM); w.position.set(x, y, 1.52); h.add(w); });
    const door = box(0.6, 1.1, 0.05, mat(0x7a5c43)); door.position.set(0, 0.55, 1.52); h.add(door);
    const gate = box(2.9, 0.7, 0.05, mat(0x2f3338, { metalness: 0.5, roughness: 0.4 })); gate.position.set(0, 0.35, 2.4); h.add(gate);
    shadows(h);
  }
  // trees + poles
  const leaf = mat(0x4f8f4c, { flatShading: true }), trunk = mat(0x7b5a3c);
  [-9.5, -4.5, 4.5, 9.5].forEach((x) => { const tr = box(0.18, 1.2, 0.18, trunk); tr.position.set(x, 0.6, 3.0); scene.add(tr); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75, 0), leaf); c.position.set(x, 1.6, 3.0); c.castShadow = true; scene.add(c); });
  const sun = new THREE.Mesh(new THREE.SphereGeometry(1.2, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe6a6, toneMapped: false, fog: false }));
  scene.add(sun);
  const bg = new THREE.Color();
  return {
    scene, camera: cam, bloom: 0,
    // opts: { cam, at, hour, lights: [0..1] per house (window glow) }
    update(t, u, o) {
      G.lookFrom(cam, o.cam, o.at, o.roll || 0); cam.fov = o.fov || 38; cam.updateProjectionMatrix();
      skyColor(o.hour, bg); scene.background = bg;
      const dk = darkness(o.hour);
      key.intensity = 2.0 - 1.6 * dk;
      key.color.set(0xfff1df).lerp(new THREE.Color(0xffa060), clamp01((o.hour - 16.5) / 2) * (1 - dk));
      // sun arc 6..19, moon after
      const day = clamp01((o.hour - 6) / 13);
      sun.position.set(-14 + 28 * day, 2 + 10 * Math.sin(Math.PI * day), -18);
      sun.material.color.set(dk > 0.6 ? 0xf3f0e0 : 0xffe0a0);
      sun.scale.setScalar(dk > 0.6 ? 0.6 : 1);
      if (dk > 0.6) sun.position.set(8, 9, -18);
      winMs.forEach((m, i) => { m.emissiveIntensity = 2.2 * (o.lights?.[i] ?? 0); });
      scene.updateMatrixWorld();
    },
  };
}
const clamp01 = (x) => Math.min(1, Math.max(0, x));
