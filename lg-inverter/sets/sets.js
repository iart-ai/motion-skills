// The two places of the film: the house's outside wall with both outdoor units (most of the film),
// and the bedroom with the indoor unit. Each set's update() is a pure function of (t, u, opts).
import * as G from '../lib/gl.js';
import { makeUnit, UH } from './unit.js';
const { THREE } = G;

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...o });
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// a static painted texture (drawn once at build time)
function painted(w, h, fn, repeat = [1, 1]) {
  const tex = G.canvasTexture(w, h); tex.draw(fn);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(...repeat);
  return tex;
}

function windowFrame(w, h, glassColor, frameColor = 0xf7f4ee) {
  const g = new THREE.Group();
  const fm = mat(frameColor, { roughness: 0.5 });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: glassColor, toneMapped: false }));
  g.add(glass);
  [[0, h / 2, w + 0.16, 0.08], [0, -h / 2, w + 0.16, 0.08], [-w / 2, 0, 0.08, h], [w / 2, 0, 0.08, h], [0, 0, 0.05, h], [0, 0, w, 0.05]]
    .forEach(([x, y, bw, bh]) => { const b = box(bw, bh, 0.08, fm); b.position.set(x, y, 0.03); g.add(b); });
  const sill = box(w + 0.3, 0.06, 0.22, fm); sill.position.set(0, -h / 2 - 0.06, 0.1); g.add(sill);
  return { group: g, glass };
}

// ------------------------------------------------------------------ outside wall + both units
export const POS = { biasa: [0, 1.0, 0], inv: [0, -1.05, 0], window: [2.75, 2.7, -0.42] };

export function wallSet() {
  const scene = new THREE.Scene(), cam = G.camera(34);
  scene.environment = G.ENV;
  scene.background = new THREE.Color(0x9fc6e2);
  const { key } = G.keyLights(scene, { key: 2.3, rim: 1.0, fill: 0.9, keyPos: [-5, 7, 8], rimPos: [6, 4, -2], keyColor: 0xfff1df, rimColor: 0xcfe2ff });
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); key.shadow.bias = -0.0004;

  // wall: cream render with faint brick courses
  const brick = painted(512, 512, (c, w, h) => {
    c.fillStyle = '#E6D3B5'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(140,100,70,0.22)'; c.lineWidth = 3;
    for (let r = 0; r < 8; r++) {
      const y = r * 64; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
      for (let k = 0; k < 4; k++) { const x = k * 128 + (r % 2) * 64; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 64); c.stroke(); }
    }
  }, [5, 5]);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), mat(0xffffff, { map: brick, roughness: 0.9 }));
  wall.position.set(0, 1.5, -0.52); wall.receiveShadow = true; scene.add(wall);
  // skirting + ground
  const skirt = box(14, 0.3, 0.1, mat(0xb9a58c)); skirt.position.set(0, -2.45, -0.47); scene.add(skirt);
  const paving = painted(256, 256, (c, w, h) => {
    c.fillStyle = '#9EA79C'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(70,80,70,0.25)'; c.lineWidth = 4;
    c.strokeRect(2, 2, w - 4, h - 4);
  }, [10, 6]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), mat(0xffffff, { map: paving, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -2.6, 3.4); ground.receiveShadow = true; scene.add(ground);
  // low-poly shrubs
  const rnd = mulberry(7), leaf = mat(0x5f9e5a, { flatShading: true, roughness: 0.8 }), leaf2 = mat(0x4b8549, { flatShading: true, roughness: 0.8 });
  [[-2.1, 0.55], [-1.5, 0.35], [2.0, 0.5], [2.6, 0.7], [1.5, 0.3]].forEach(([x, r], i) => {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), i % 2 ? leaf : leaf2);
    b.position.set(x, -2.6 + r * 0.7, 0.1 + rnd() * 0.4); b.rotation.set(rnd(), rnd() * 3, rnd()); b.castShadow = true; scene.add(b);
  });
  // window (the bedroom we came from), warm light inside
  const win = windowFrame(1.3, 1.5, 0x9cc6e4); win.group.position.set(...POS.window); scene.add(win.group);
  const pipeM = mat(0xf4f1ea, { roughness: 0.5 });
  // insulated pipe run from each unit up the wall to the window
  const runs = [[POS.biasa, 0.0], [POS.inv, 0.12]].map(([p, dx]) => {
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(p[0] + 1.04, p[1] + 0.3, -0.4), new THREE.Vector3(p[0] + 1.6 + dx, p[1] + 0.3, -0.45),
      new THREE.Vector3(p[0] + 1.8 + dx, p[1] + 0.8, -0.46), new THREE.Vector3(2.2 + dx, 1.9, -0.46)]);
    const m = new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.045, 10), pipeM); m.castShadow = true; scene.add(m); return m;
  });

  const biasa = makeUnit({ inverter: false }), inv = makeUnit({ inverter: true });
  biasa.group.position.set(...POS.biasa); inv.group.position.set(...POS.inv);
  scene.add(biasa.group, inv.group);

  const v = new THREE.Vector3();
  const set = {
    scene, camera: cam, bloom: 0, units: { biasa, inv },
    // opts: { cam:[x,y,z], at:[x,y,z], drop:{biasa,inv} 0..1 (1 = on the wall), states:{biasa,inv} }
    update(t, u, o) {
      G.lookFrom(cam, o.cam, o.at, o.roll || 0);
      cam.fov = o.fov || 34; cam.updateProjectionMatrix();
      const db = o.drop?.biasa ?? 1, di = o.drop?.inv ?? 1;
      biasa.group.position.set(POS.biasa[0], POS.biasa[1] + (1 - db) * 6, POS.biasa[2]);
      inv.group.position.set(POS.inv[0], POS.inv[1] + (1 - di) * 6, POS.inv[2]);
      biasa.set({ t, ...o.states.biasa }); inv.set({ t, ...o.states.inv });
      runs.forEach((r) => { r.visible = db > 0.98 && di > 0.98; });
      cam.updateMatrixWorld(); scene.updateMatrixWorld();
    },
    // screen position (canvas px) of a unit's anchor, after update()
    project(which, name, W, H) {
      const un = which === 'biasa' ? biasa : inv;
      v.copy(un.anchors[name]); un.group.localToWorld(v); v.project(cam);
      return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H, v.z];
    },
  };
  return set;
}

// ------------------------------------------------------------------ bedroom with the indoor unit
export function roomSet() {
  const scene = new THREE.Scene(), cam = G.camera(40);
  scene.environment = G.ENV;
  scene.background = new THREE.Color(0xdfe9f1);
  const { key } = G.keyLights(scene, { key: 1.6, rim: 0.7, fill: 1.0, keyPos: [3, 6, 5], rimPos: [-4, 3, -2], keyColor: 0xfff3e2, rimColor: 0xd6e6ff });
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 25 });
  const wallM = mat(0xbcd3e3, { roughness: 0.95 }), wallM2 = mat(0xa9c3d6, { roughness: 0.95 });
  const wood = painted(256, 256, (c, w, h) => {
    c.fillStyle = '#C9A27E'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(90,60,30,0.12)';
    for (let i = 0; i < 8; i++) c.fillRect(0, i * 32, w, 2);
  }, [4, 4]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), mat(0xffffff, { map: wood, roughness: 0.8 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), wallM); back.position.set(0, 2, -3); back.receiveShadow = true; scene.add(back);
  const right = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), wallM2); right.rotation.y = -Math.PI / 2; right.position.set(3, 2, 1); right.receiveShadow = true; scene.add(right);
  const left = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), wallM2); left.rotation.y = Math.PI / 2; left.position.set(-3, 2, 1); scene.add(left);
  // bed
  const bed = new THREE.Group(); bed.position.set(-0.6, 0, -1.9); scene.add(bed);
  const frame = box(1.9, 0.35, 2.2, mat(0x8a6a4f)); frame.position.y = 0.18; bed.add(frame);
  const head = box(1.9, 0.9, 0.1, mat(0x7a5c43)); head.position.set(0, 0.6, -1.08); bed.add(head);
  const mattress = box(1.8, 0.2, 2.1, mat(0xf6f3ee)); mattress.position.y = 0.45; bed.add(mattress);
  const blanket = box(1.86, 0.12, 1.35, mat(0x4f78a8, { roughness: 0.9 })); blanket.position.set(0, 0.56, 0.4); bed.add(blanket);
  [-0.45, 0.45].forEach((x) => { const p = box(0.7, 0.14, 0.4, mat(0xffffff)); p.position.set(x, 0.62, -0.75); bed.add(p); });
  const side = box(0.5, 0.5, 0.45, mat(0x9c7b5e)); side.position.set(0.75, 0.25, -2.6); scene.add(side);
  const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.25, 16, 1, true), mat(0xffe8c0, { emissive: new THREE.Color(0xffd79a), emissiveIntensity: 0.5, side: THREE.DoubleSide }));
  lamp.position.set(0.75, 0.75, -2.6); scene.add(lamp);
  bed.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  // window on the right wall (we leave through it)
  const win = windowFrame(1.3, 1.5, 0xbfe3fb); win.group.rotation.y = -Math.PI / 2; win.group.position.set(2.98, 1.7, 0.2); scene.add(win.group);

  // indoor unit on the back wall, with a live display texture
  const iu = new THREE.Group(); iu.position.set(-0.6, 2.85, -2.85); scene.add(iu);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 1.5, 8, 16), mat(0xfbfbf9, { roughness: 0.35 }));
  body.rotation.z = Math.PI / 2; body.scale.set(1, 1, 0.75); iu.add(body);
  const flap = box(1.45, 0.04, 0.12, mat(0xe4e6e8, { roughness: 0.4 })); flap.position.set(0, -0.14, 0.08); iu.add(flap);
  const disp = G.canvasTexture(256, 96);
  const dispMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.135), new THREE.MeshBasicMaterial({ map: disp, transparent: true, toneMapped: false }));
  dispMesh.position.set(0.5, 0.02, 0.125); iu.add(dispMesh);
  iu.traverse((o) => { if (o.isMesh) o.castShadow = true; });

  // cold air: instanced streaks falling from the flap
  const N = 90, rnd = mulberry(11);
  const air = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.22, 0.012), new THREE.MeshBasicMaterial({ color: 0x7cc4f2, transparent: true, opacity: 0.75, toneMapped: false }), N);
  const seeds = Array.from({ length: N }, () => [rnd() * 1.4 - 0.7, rnd(), rnd() * 0.3, 0.5 + rnd() * 0.5]);
  scene.add(air);
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.55, 0, 0)), pv = new THREE.Vector3(), sv = new THREE.Vector3();

  return {
    scene, camera: cam, bloom: 0,
    // opts: { cam, at, temp (number shown), air 0..1 }
    update(t, u, o) {
      G.lookFrom(cam, o.cam, o.at, o.roll || 0);
      cam.fov = o.fov || 40; cam.updateProjectionMatrix();
      disp.draw((c, w, h) => {
        c.fillStyle = '#0d1a24'; c.beginPath(); c.roundRect(0, 0, w, h, 14); c.fill();
        c.fillStyle = '#7fd4ff'; c.font = '900 70px Display, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(`${o.temp}°C`, w / 2, h / 2 + 4);
      });
      seeds.forEach(([x, ph, z, sp], i) => {
        const p = (t * 0.6 * sp + ph) % 1;
        pv.set(-0.6 + x, 2.7 - p * 2.2, -2.7 + z + p * 1.4);
        const s = o.air * Math.sin(Math.PI * p);
        sv.set(s, s, s); m4.compose(pv, qq, sv); air.setMatrixAt(i, m4);
      });
      air.instanceMatrix.needsUpdate = true;
      scene.updateMatrixWorld();
    },
  };
}

export { UH };
