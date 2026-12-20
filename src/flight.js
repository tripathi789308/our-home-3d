// Drone flight: one smooth path through every room, built from each design's trail of stops.
// The path is a centripetal Catmull-Rom curve through the doorway points; the drone slows near each room,
// hovers there for a moment with a gentle pan, then moves on. Teleports (no physical route) become short fades.
import * as THREE from 'three';
import {hp} from './scene/kit.js';

export const EYE = 1.6;            // drone height above the floor
const DWELL = 1.9;                 // seconds hovering in each room
const GAP = 1.0;                   // seconds of fade between unconnected parts of the flight
const STEP = 0.05;                 // sample spacing along the path (m)
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const angDiff = (a, b) => ((b - a) % 360 + 540) % 360 - 180;

function boxBlur(a, r) {
  const n = a.length, out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0, c = 0;
    for (let k = Math.max(0, i - r); k <= Math.min(n - 1, i + r); k++) { s += a[k]; c++; }
    out[i] = s / c;
  }
  return out;
}

export function buildFlight(D) {
  const P = v => hp(v.x, v.y + EYE, v.d);
  // 1. split the trail into connected runs; collect control points with the stop each one marks
  const runs = [];
  let cur = null;
  D.TRAIL.forEach((s, i) => {
    if (i === 0 || s.tp) {
      cur = []; runs.push(cur);
      if (i === 0) { const p = s.p; cur.push({ p: hp(p.x - 8, 17, p.d - 30), stop: null }, { p: hp(p.x - 3, 7.5, p.d - 13), stop: null }); }
    } else for (const v of (s.via || [])) cur.push({ p: P(v), stop: null });
    cur.push({ p: P(s.p), stop: i });
  });

  const F = { segs: [], chapters: [], T: 0 };
  let t0 = 0;
  runs.forEach((raw, ri) => {
    // drop points that sit on top of each other (keep the stop)
    const items = [];
    for (const it of raw) {
      const last = items[items.length - 1];
      if (last && last.p.distanceTo(it.p) < 0.15) { if (it.stop !== null) { last.p = it.p; last.stop = it.stop; } continue; }
      items.push({ ...it });
    }
    if (items.length === 1) items.push({ p: items[0].p.clone().add(new THREE.Vector3(0.02, 0, 0.02)), stop: null });
    const curve = new THREE.CatmullRomCurve3(items.map(i => i.p), false, 'centripetal', 0.5);
    curve.arcLengthDivisions = Math.max(200, items.length * 60);
    const lens = curve.getLengths(), div = curve.arcLengthDivisions, len = lens[div];
    const N = Math.max(2, Math.ceil(len / STEP)), ds = len / N;
    const pos = curve.getSpacedPoints(N);
    const arcAt = k => { const tt = k / (items.length - 1) * div, i0 = Math.min(div - 1, Math.floor(tt)), f = tt - i0; return lens[i0] + (lens[i0 + 1] - lens[i0]) * f; };
    const stops = [];
    items.forEach((it, k) => { if (it.stop !== null) stops.push({ i: it.stop, j: Math.min(N, Math.round(arcAt(k) / ds)) }); });

    // 2. orientation along the path: follow the direction of travel, turn towards each room's view near the stop
    const yaw = new Float32Array(N + 1), pitch = new Float32Array(N + 1), near = new Int32Array(N + 1), nd = new Float32Array(N + 1);
    let prevYaw = null;
    for (let j = 0; j <= N; j++) {
      const tg = curve.getTangentAt(Math.min(1, j / N));
      // look ahead along the path (about 1.4 m) so the drone turns into corners instead of facing the wall
      const ah = pos[Math.min(N, j + 28)], dx = ah.x - pos[j].x, dz = ah.z - pos[j].z;
      const yT = Math.hypot(dx, dz) > .3 ? Math.atan2(dx, -dz) * 180 / Math.PI : Math.atan2(tg.x, -tg.z) * 180 / Math.PI;
      yaw[j] = prevYaw === null ? yT : prevYaw + angDiff(prevYaw, yT); prevYaw = yaw[j];
      pitch[j] = Math.max(-28, Math.min(22, Math.asin(Math.max(-1, Math.min(1, tg.y))) * 180 / Math.PI * 0.55)) - 6;
      let b = -1, bd = 1e9;
      for (let q = 0; q < stops.length; q++) { const d = Math.abs(stops[q].j - j) * ds; if (d < bd) { bd = d; b = q; } }
      near[j] = b; nd[j] = bd;
    }
    let ys = boxBlur(boxBlur(yaw, 14), 14), ps = boxBlur(boxBlur(pitch, 10), 10);
    for (let j = 0; j <= N; j++) {
      const q = near[j]; if (q < 0) continue;
      const s = D.TRAIL[stops[q].i]; if (s.yaw == null) continue;
      const w = sm(1 - nd[j] / 2.2);
      ys[j] = ys[j] + angDiff(ys[j], s.yaw) * w;
      ps[j] = ps[j] + (-5 - ps[j]) * w;
    }

    // 3. timing: cruise, slow down near rooms (faster in the open sky), hover at each stop
    const tm = new Float64Array(N + 1), dwellAt = new Map(stops.map(s => [s.j, s]));
    for (let j = 1; j <= N; j++) {
      const y = pos[j - 1].y, vmax = y > 12 ? 5 : y > 9 ? 2.6 : 1.5;
      const v = vmax * (0.25 + 0.75 * sm(nd[j - 1] / 1.6));
      tm[j] = tm[j - 1] + ds / v + (dwellAt.has(j - 1) ? DWELL : 0);
    }
    const last = dwellAt.has(N) ? DWELL : 0;
    const seg = { pos, yaw: ys, pitch: ps, tm, N, dwellAt, t0, dur: tm[N] + last, first: ri === 0, last: ri === runs.length - 1 };
    for (const s of stops) { s.t = t0 + tm[s.j]; F.chapters.push({ i: s.i, t: s.t, seg: F.segs.length }); }
    F.segs.push(seg);
    t0 += seg.dur + (ri < runs.length - 1 ? GAP : 0);
  });
  F.T = t0;
  F.chapters.sort((a, b) => a.t - b.t);
  return F;
}

/* where the drone is at time t: position, yaw/pitch (degrees), how dark the fade is, and the current room */
export function sample(F, t, out = {}) {
  t = Math.max(0, Math.min(F.T, t));
  let k = 0;
  while (k < F.segs.length - 1 && t > F.segs[k].t0 + F.segs[k].dur) k++;
  let sg = F.segs[k], local = t - sg.t0, fade = 0;
  if (local > sg.dur && k < F.segs.length - 1) { sg = F.segs[k + 1]; local = 0; fade = 1; }
  else {
    if (!sg.last) fade = Math.max(fade, sm((local - (sg.dur - 0.45)) / 0.45));
    if (!sg.first) fade = Math.max(fade, 1 - sm(local / 0.45));
  }
  const { tm, N, pos } = sg;
  let lo = 0, hi = N;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tm[m] <= local) lo = m; else hi = m; }
  const j = lo, dw = sg.dwellAt.get(j);
  let a = j, b = Math.min(N, j + 1), f = 0, pan = 0;
  if (dw && local < tm[j] + DWELL) {
    const tau = (local - tm[j]) / DWELL; b = a; pan = Math.pow(Math.sin(Math.PI * tau), 2) * 11 * (dw.i % 2 ? -1 : 1);
  } else if (b > a) {
    const start = tm[j] + (dw ? DWELL : 0); f = Math.max(0, Math.min(1, (local - start) / Math.max(1e-6, tm[b] - start)));
  }
  out.pos = (out.pos || new THREE.Vector3()).lerpVectors(pos[a], pos[b], f);
  out.yaw = sg.yaw[a] + (sg.yaw[b] - sg.yaw[a]) * f + pan;
  out.pitch = sg.pitch[a] + (sg.pitch[b] - sg.pitch[a]) * f;
  out.fade = fade;
  let ch = 0;
  for (let c = 0; c < F.chapters.length; c++) if (F.chapters[c].t <= t + 1.6) ch = c;
  out.chapter = ch;
  return out;
}
