// Outdoor aircond unit, built in code: casing, sliding front panel, fan, copper coil, compressor,
// gas pipe with flowing particles, and a control box (relay for "biasa", glowing PCB for inverter).
// Local frame: centre of the box, front faces +z, 2.0 x 1.4 x 0.8 units.
import * as G from '../lib/gl.js';
const { THREE } = G;

export const UW = 2.0, UH = 1.4, UD = 0.8;

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, envMapIntensity: 0.9, ...o });
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);

export function makeUnit({ inverter = false } = {}) {
  const g = new THREE.Group();
  const shell = mat(0xdedbd4, { roughness: 0.42 });
  const dark = mat(0x2a2d33, { roughness: 0.6 });
  const T = 0.05;
  // casing (open front)
  const back = box(UW, UH, T, shell); back.position.z = -UD / 2 + T / 2; g.add(back);
  const top = box(UW, T, UD, shell); top.position.y = UH / 2 - T / 2; g.add(top);
  const bot = box(UW, T, UD, shell); bot.position.y = -UH / 2 + T / 2; g.add(bot);
  const lft = box(T, UH, UD, shell); lft.position.x = -UW / 2 + T / 2; g.add(lft);
  const rgt = box(T, UH, UD, shell); rgt.position.x = UW / 2 - T / 2; g.add(rgt);
  const inner = mat(0xd9d4cc, { roughness: 0.7 });
  const divider = box(0.03, UH - 2 * T, UD - T, inner); divider.position.set(0.3, 0, 0.02); g.add(divider);
  // back wall inside a touch darker so the parts read against it
  const backIn = box(UW - 2 * T, UH - 2 * T, 0.01, mat(0xc9c2b8, { roughness: 0.8 })); backIn.position.z = -UD / 2 + T + 0.006; g.add(backIn);

  // copper coil behind the fan: horizontal tubes (instanced) + aluminium fins
  const copper = mat(0xc06a3a, { metalness: 0.75, roughness: 0.32, emissive: new THREE.Color(0xff5a1a), emissiveIntensity: 0 });
  const rows = 11, tube = new THREE.CylinderGeometry(0.022, 0.022, 1.16, 10);
  const coil = new THREE.InstancedMesh(tube, copper, rows);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2));
  for (let i = 0; i < rows; i++) {
    m4.compose(new THREE.Vector3(-0.36, -0.55 + i * 0.11, -0.26), q, new THREE.Vector3(1, 1, 1));
    coil.setMatrixAt(i, m4);
  }
  g.add(coil);
  const fins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, 1.16, 0.09), mat(0xaeb6be, { metalness: 0.6, roughness: 0.4 }), 26);
  for (let i = 0; i < 26; i++) { m4.makeTranslation(-0.92 + i * 0.045, 0, -0.28); fins.setMatrixAt(i, m4); }
  g.add(fins);

  // fan: shroud ring, hub, three pitched blades
  const fan = new THREE.Group(); fan.position.set(-0.36, 0, 0.12); g.add(fan);
  const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.035, 12, 48), dark); shroud.position.copy(fan.position); g.add(shroud);
  const bladeM = mat(0x8a929c, { metalness: 0.3, roughness: 0.45, side: THREE.DoubleSide });
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 20), dark); hub.rotation.x = Math.PI / 2; fan.add(hub);
  for (let i = 0; i < 3; i++) {
    const arm = new THREE.Group(); arm.rotation.z = (i * Math.PI * 2) / 3; fan.add(arm);
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.26, 20, -0.5, 1.0), bladeM);
    b.scale.set(1, 1.5, 1); b.position.set(0.22, 0, 0); b.rotation.set(0.35, 0, -0.2); arm.add(b);
  }

  // compressor: dark capsule with a heat band that glows with the load
  const comp = new THREE.Group(); comp.position.set(0.66, -0.3, -0.02); g.add(comp);
  const cyl = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.32, 8, 24), mat(0x3b3f46, { metalness: 0.55, roughness: 0.38 })); comp.add(cyl);
  const bandM = mat(0x5a2a1a, { emissive: new THREE.Color(0xff4a10), emissiveIntensity: 0, metalness: 0.4, roughness: 0.4 });
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.196, 0.196, 0.16, 32, 1, true), bandM); comp.add(band);
  const feet = box(0.46, 0.05, 0.36, dark); feet.position.y = -0.37; comp.add(feet);

  // gas pipe: compressor top -> up -> across to the coil's right end
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.66, -0.02, -0.02), new THREE.Vector3(0.66, 0.2, -0.1), new THREE.Vector3(0.5, 0.32, -0.2),
    new THREE.Vector3(0.24, 0.42, -0.24), new THREE.Vector3(0.2, 0.55, -0.26), new THREE.Vector3(0.24, 0.6, -0.26)]);
  const pipe = new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.028, 10), copper); g.add(pipe);
  const gasN = 14;
  const gasM = new THREE.MeshBasicMaterial({ color: 0xffa04a, toneMapped: false });
  const gas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 10, 8), gasM, gasN); g.add(gas);

  // control box: inverter = green PCB with chips + red LG LED; biasa = grey relay box with a switch
  const ctrl = new THREE.Group(); ctrl.position.set(0.66, 0.4, 0.0); g.add(ctrl);
  let led = null, ledM = null, sw = null;
  if (inverter) {
    const pcb = box(0.5, 0.34, 0.02, mat(0x1d6a4b, { roughness: 0.5 })); ctrl.add(pcb);
    const chipM = mat(0x16181b, { roughness: 0.4 });
    [[-0.13, 0.07, 0.12, 0.1], [0.06, 0.08, 0.08, 0.08], [0.15, -0.07, 0.1, 0.06], [-0.1, -0.09, 0.16, 0.05]].forEach(([x, y, w, h]) => {
      const c = box(w, h, 0.025, chipM); c.position.set(x, y, 0.02); ctrl.add(c);
    });
    const capM = mat(0x2f5fa8, { roughness: 0.35 });
    [-0.2, -0.16].forEach((x) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.06, 14), capM); c.rotation.x = Math.PI / 2; c.position.set(x, -0.1, 0.04); ctrl.add(c); });
    ledM = new THREE.MeshStandardMaterial({ color: 0x5a0a1f, emissive: new THREE.Color(0xff2050), emissiveIntensity: 0 });
    led = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), ledM); led.position.set(0.2, 0.12, 0.03); ctrl.add(led);
    // traces glow with the LED
    for (let i = 0; i < 5; i++) { const tr = box(0.32, 0.006, 0.004, ledM); tr.position.set(0.0, -0.14 + i * 0.012 + (i > 2 ? 0.22 : 0), 0.012); ctrl.add(tr); }
  } else {
    const rel = box(0.34, 0.26, 0.12, mat(0x9aa0a8, { roughness: 0.5 })); ctrl.add(rel);
    const base = box(0.1, 0.06, 0.05, dark); base.position.set(0, -0.02, 0.08); ctrl.add(base);
    sw = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.03), mat(0xd23b2b)); sw.geometry.translate(0, 0.06, 0);
    sw.position.set(0, -0.02, 0.1); ctrl.add(sw);
  }

  // front panel (slides right + forward to open): frame + round grille + solid right plate
  const panel = new THREE.Group(); g.add(panel);
  const plate = box(0.72, UH - 0.08, 0.04, shell); plate.position.set(0.62, 0, UD / 2); panel.add(plate);
  const leftFr = [[-0.36, UH / 2 - 0.05, 1.28, 0.1], [-0.36, -UH / 2 + 0.05, 1.28, 0.1], [-UW / 2 + 0.04, 0, 0.08, UH]];
  leftFr.forEach(([x, y, w, h]) => { const b = box(w, h, 0.04, shell); b.position.set(x, y, UD / 2); panel.add(b); });
  const grilleM = mat(0x4a4f57, { roughness: 0.5 });
  for (let r = 1; r <= 4; r++) { const t = new THREE.Mesh(new THREE.TorusGeometry(r * 0.135, 0.008, 6, 48), grilleM); t.position.set(-0.36, 0, UD / 2 + 0.01); panel.add(t); }
  for (let i = 0; i < 4; i++) { const b = box(0.012, 1.1, 0.01, grilleM); b.rotation.z = (i * Math.PI) / 4; b.position.set(-0.36, 0, UD / 2 + 0.012); panel.add(b); }
  // brand plate on the solid side
  const tag = G.canvasTexture(256, 96);
  tag.draw((c, w, h) => {
    c.fillStyle = inverter ? '#A50034' : '#7c828b'; c.beginPath(); c.roundRect(0, 0, w, h, 18); c.fill();
    c.fillStyle = '#fff'; c.font = '900 52px Display, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(inverter ? 'LG' : '—', w / 2, h / 2 + 3);
  });
  const tagMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.13), new THREE.MeshBasicMaterial({ map: tag, toneMapped: false }));
  tagMesh.position.set(0.62, 0.45, UD / 2 + 0.022); panel.add(tagMesh);
  if (inverter) { const stripe = box(0.72, 0.03, 0.005, mat(0xa50034)); stripe.position.set(0.62, -UH / 2 + 0.12, UD / 2 + 0.022); panel.add(stripe); }
  panel.userData.tag = tag;

  // wall brackets
  [-0.7, 0.7].forEach((x) => {
    const a = box(0.06, 0.06, UD + 0.25, dark); a.position.set(x, -UH / 2 - 0.05, -0.1); g.add(a);
    const b = box(0.06, 0.5, 0.06, dark); b.position.set(x, -UH / 2 - 0.3, -UD / 2 - 0.08); g.add(b);
  });

  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  const v = new THREE.Vector3();
  // state: { open 0..1, speed 0..1 (load), fanPhase (turns), gasPhase (0..1 cycles), heat 0..1, led 0..1, sw 0|1, t }
  function set(s) {
    panel.position.set(s.open * 0.35, 0, s.open * 1.6);
    panel.rotation.y = s.open * -0.5;
    panel.visible = s.open < 0.995;
    fan.rotation.z = -s.fanPhase * Math.PI * 2;
    // a running compressor hums: tiny shake scaled by load
    const j = 0.004 * s.speed;
    comp.position.set(0.66 + j * Math.sin(s.t * 97), -0.3 + j * Math.sin(s.t * 131 + 1), -0.02);
    bandM.emissiveIntensity = 2.4 * s.heat;
    copper.emissiveIntensity = 0.35 * s.heat;
    gas.visible = s.speed > 0.01;
    for (let i = 0; i < gasN; i++) {
      const p = (((s.gasPhase + i / gasN) % 1) + 1) % 1;
      curve.getPointAt(p, v);
      const sc = s.speed > 0.01 ? 1 : 0;
      m4.compose(v, new THREE.Quaternion(), new THREE.Vector3(sc, sc, sc));
      gas.setMatrixAt(i, m4);
    }
    gas.instanceMatrix.needsUpdate = true;
    if (ledM) ledM.emissiveIntensity = 3 * s.led;
    if (sw) sw.rotation.x = s.sw ? -0.5 : 0.5;
  }
  // named anchor points (unit-local) for 2-D callouts
  const anchors = {
    comp: new THREE.Vector3(0.66, -0.3, 0.2), fan: new THREE.Vector3(-0.36, 0.0, 0.15), coil: new THREE.Vector3(-0.85, 0.45, -0.2),
    pipe: new THREE.Vector3(0.45, 0.33, -0.18), ctrl: new THREE.Vector3(0.66, 0.4, 0.06), front: new THREE.Vector3(0, 0, UD / 2),
    top: new THREE.Vector3(0, UH / 2, 0),
  };
  return { group: g, set, anchors };
}

// Integrate a speed function once at build time so phase(t) is a pure lookup (no frame state).
export function phaseTable(speed, dur, step = 1 / 480) {
  const n = Math.ceil(dur / step) + 2, P = new Float64Array(n);
  for (let i = 1; i < n; i++) P[i] = P[i - 1] + speed((i - 0.5) * step) * step;
  return (t) => {
    const x = Math.max(0, t) / step, i = Math.min(n - 2, Math.floor(x)), f = x - i;
    return P[i] + (P[i + 1] - P[i]) * f;
  };
}
