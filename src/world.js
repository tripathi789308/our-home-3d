// The 3D world: builds both versions of the house once, and holds the logic for floors, cut-away views,
// labels, the drone trail and lights. React components call these functions; nothing here touches the DOM.
import * as THREE from 'three';
import * as K from './scene/kit.js';
import { buildSite, COWS, COW_AT } from './scene/site.js';
import { buildNow } from './scene/now.js';
import { buildReno } from './scene/reno.js';
import { buildFlight, EYE } from './flight.js';

export const { HX, HD, L, CUT, SITE, hp, roomAt, target, setLamps, GLASS, inset } = K;
export const FLOOR_NAMES = ['Ground floor', 'First floor', 'Terrace'];
export const PRE = { out: [[-2.5, 14.5, 17], [11.5, 2.6, -9.4]], f0: [[13.0, 18.5, 6.5], [12.5, .5, -10.8]], f1: [[13.0, 21.5, 6.5], [12.5, 3.6, -10.8]], f2: [[-1.5, 20, 10], [12.5, 6.7, -10]] };
export const activeOf = v => ({ f0: 0, f1: 1 }[v] ?? -1);
export const floorOf = v => ({ f0: 0, f1: 1, f2: 2 }[v]);
export const root = new THREE.Group();
export const DS = {};
export const sqft = m2 => Math.round(m2 * 10.764);
export function ftin(m) { let i = Math.round(m / .0254), f = Math.floor(i / 12); i -= f * 12; return f + '′' + (i ? i + '″' : ''); }
function dims(q) { return [q[2] - q[0] - inset(q[0], 'w') - inset(q[2], 'e'), q[3] - q[1] - inset(q[1], 's') - inset(q[3], 'n')]; }

/* lights: soft sky fill, the sun, a small pool of point lights moved to the nearest lamps at night */
export const hemi = new THREE.HemisphereLight('#eef4ff', '#8a7a5e', .35);
export const sun = new THREE.DirectionalLight('#fff1dc', 3.2);
export const POOL = [];
export const stars = (() => {
  const n = 600, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, e = .12 + Math.random() * 1.3, r = 150; p[i * 3] = 10 + Math.cos(a) * Math.cos(e) * r; p[i * 3 + 1] = Math.sin(e) * r; p[i * 3 + 2] = -10 + Math.sin(a) * Math.cos(e) * r; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const s = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false })); s.visible = false; return s;
})();

export function build() {
  root.add(SITE, hemi, sun, sun.target, stars);
  sun.position.set(-6, 30, 12); sun.target.position.set(10, 0, -11);
  sun.castShadow = true;
  const mobile = matchMedia('(max-width: 900px), (pointer: coarse)').matches, SM = mobile ? 2048 : 4096;
  sun.shadow.mapSize.set(SM, SM); Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 });
  sun.shadow.bias = -.0003; sun.shadow.normalBias = .025;
  for (let i = 0; i < 7; i++) { const l = new THREE.PointLight('#ffcf8f', 0, 8, 2); root.add(l); POOL.push(l); }
  buildSite();
  for (const [id, fn] of [['now', buildNow], ['new', buildReno]]) {
    const d = { id, FL: [0, 1, 2].map(() => { const g = new THREE.Group(); root.add(g); return g; }), FURN: [[], [], []], HI: [[], [], []], ANCH: [], ROOMS: [], RM: {}, BP: [] };
    target(d); fn(d);
    for (const r of d.ROOMS) {
      if (r.id === 'terr') { r.area = id === 'new' ? 200 : 135; r.size = id === 'new' ? '≈ 49′ × 52′ (L-shaped)' : '≈ 33′ × 46′'; r.sizeM = id === 'new' ? '≈ 200 m²' : '10.3 × 14 m'; }
      else if (r.r.length === 1) { const [w, h] = dims(r.r[0]); r.area = w * h; r.size = `${ftin(w)} × ${ftin(h)}`; r.sizeM = `${w.toFixed(1)} × ${h.toFixed(1)} m`; }
      else if (r.lp) { r.area = r.r.reduce((s, q) => { const [w, h] = dims(q); return s + Math.max(0, w) * Math.max(0, h); }, 0); r.size = 'open plan'; r.sizeM = `≈ ${r.area.toFixed(0)} m²`; }
      else { const bb = [Math.min(...r.r.map(q => q[0])), Math.min(...r.r.map(q => q[1])), Math.max(...r.r.map(q => q[2])), Math.max(...r.r.map(q => q[3]))]; const [w, h] = dims(bb); r.area = r.r.reduce((s, q) => { const [a, b] = dims(q); return s + a * b; }, 0); r.size = `${ftin(w)} × ${ftin(h)}`; r.sizeM = `${w.toFixed(1)} × ${h.toFixed(1)} m, L-shaped`; }
      const q = r.r[0], lp = r.lp || [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2];
      r.lblPos = hp(lp[0], (r.f === 0 && r.id === 'under' ? 0 : L[r.f]) + .15, lp[1]);
    }
    d.TRAIL.forEach((s, i) => { s.p = { x: s.x, d: s.d, y: s.y ?? (s.f === 'g' ? 0 : L[s.f]) }; s.i = i; s.fl = s.f === 'g' ? -1 : s.f; s.pinPos = hp(s.p.x, s.p.y + .35, s.p.d); });
    d.flight = buildFlight(d);
    d.trailGroups = [0, 1, 2].map(f => { const g = new THREE.Group(); d.FL[f].add(g); return g; });
    d.trailG = new THREE.Group(); SITE.add(d.trailG);
    drawTrail(d);
    DS[id] = d;
  }
}

/* the flight path drawn as a dashed line on each floor */
function drawTrail(d) {
  const mat = new THREE.LineDashedMaterial({ color: '#ff6a3d', dashSize: .3, gapSize: .18, depthTest: false, depthWrite: false, transparent: true, opacity: .9 });
  for (const sg of d.flight.segs) {
    let run = [], fl = null;
    const flush = () => { if (run.length > 1) { const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(run), mat); ln.computeLineDistances(); ln.renderOrder = 5; (fl < 0 ? d.trailG : d.trailGroups[fl]).add(ln); } };
    for (let j = 0; j <= sg.N; j += 3) {
      const p = sg.pos[j], y = p.y - EYE;
      if (y > L[2] + 2) { flush(); run = []; fl = null; continue; }
      const f = y < .3 ? -1 : y < L[1] - .3 ? 0 : y < L[2] - .3 ? 1 : 2;
      const v = new THREE.Vector3(p.x, y + .06, p.z);
      if (f !== fl && run.length) { run.push(v); flush(); run = [run[run.length - 1]]; }
      fl = f; run.push(v);
    }
    flush();
  }
}

export function useDesign(id) {
  const D = DS[id]; target(D);
  for (const k in DS) { const v = k === id; DS[k].FL.forEach(g => g.visible = v); DS[k].trailG.visible = v; }
  (COW_AT[id] || []).forEach(([x, dd, r], i) => { const c = COWS[i]; if (c) { c.position.set(x, 0, -dd); c.rotation.y = r * Math.PI / 180; } });
  return D;
}
export function showFloors(D, v) { const vis = { out: [1, 1, 1], f0: [1, 0, 0], f1: [1, 1, 0], f2: [1, 1, 1], fly: [1, 1, 1] }[v]; D.FL.forEach((g, i) => g.visible = !!vis[i]); }
export function applyCut(active, furn) {
  for (const d of Object.values(DS)) {
    d.FL.forEach((g, f) => g.traverse(o => {
      const c = o.userData.cl; if (!c) return;
      let top = c.y1; if (f === active) top = Math.min(c.y1, L[f] + CUT);
      if (top <= c.y0 + .01 || (c.hide && top < c.y1 - .001)) { o.visible = false; return; }
      o.visible = true; o.scale.y = (top - c.y0) / (c.y1 - c.y0); o.position.y = (c.y0 + top) / 2 - c.b;
    }));
    d.FL.forEach((g, f) => { const hi = new Set(d.HI[f]); d.FURN[f].forEach(o => o.visible = furn && !(f === active && hi.has(o))); d.HI[f].forEach(o => { if (!d.FURN[f].includes(o)) o.visible = f !== active; }); });
  }
}
export function trailVisible(D, view, on, flying) {
  const lf = floorOf(view);
  for (const d of Object.values(DS)) { d.trailGroups.forEach((g, f) => g.visible = on && d === D && !flying && f === lf); d.trailG.visible = on && d === D && !flying && lf === 0; }
}

/* sky textures, fog and lamp levels for day and night */
const skyTex = stops => K.ctex(4, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, w, h); });
export const SKY = { day: skyTex([[0, '#5f93c6'], [.5, '#a9c6e0'], [.82, '#e3ebee'], [1, '#efe9df']]), night: skyTex([[0, '#03081a'], [.6, '#0f1a36'], [1, '#243055']]) };

export function refreshLights(D, { night, view, flying, cam, room }) {
  let list = []; POOL.forEach(l => l.intensity = 0);
  if (flying) {
    POOL[0].position.copy(cam); POOL[0].intensity = night ? 1.2 : 0; POOL[0].distance = 6; POOL[0].color.set('#ffd9a8');
    hemi.intensity = night ? .04 : .3;
    if (night) list = D.ANCH.filter(a => Math.abs(a.p.y - cam.y) < 2.2).sort((a, b) => (a.room === room ? -100 : 0) + a.p.distanceTo(cam) - ((b.room === room ? -100 : 0) + b.p.distanceTo(cam))).slice(0, POOL.length - 1);
  } else {
    hemi.intensity = night ? (view === 'out' ? .12 : .25) : .35;
    hemi.color.set(night ? (view === 'out' ? '#4a5a8a' : '#c9b49a') : '#eef4ff'); hemi.groundColor.set(night ? '#141218' : '#8a7a5e');
    if (night) {
      if (view === 'out' || view === 'f2') list = D.EXT.slice(0, POOL.length - 1).map(e => ({ p: e.p, i: e.i * 1.4, col: e.col || '#ffcf8f', dist: 10 }));
      else { const f = floorOf(view), seen = new Set(); list = D.ANCH.filter(a => a.f === f).sort((a, b) => b.i - a.i).filter(a => !seen.has(a.room) && seen.add(a.room)).slice(0, POOL.length - 1); }
    }
  }
  list.forEach((a, k) => { const l = POOL[k + 1]; l.position.copy(a.p); l.color.set(a.col || '#ffcf8f'); l.intensity = a.i * (flying ? 1 : 1.5); l.distance = a.dist || 8; });
  const glow = night && !flying; GLASS.emissive.set(glow ? '#ffbf70' : '#000000'); GLASS.emissiveIntensity = glow ? .9 : 0; GLASS.opacity = glow ? .8 : .22;
}

export function setNight(night) {
  sun.intensity = night ? .25 : 3.2; sun.color.set(night ? '#9fb4ff' : '#fff1dc'); sun.castShadow = !night;
  stars.visible = night; setLamps(night);
}
