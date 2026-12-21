// Blueprint: plumbing, drainage and wiring drawn as 2D sheets from the renovation model's walls, rooms and fixtures.
import React, { useMemo, useState, useEffect, useRef } from 'react';
import * as W from './world.js';
import { set } from './store.js';

const S = 50; // px per metre
const X = x => +(x * S).toFixed(1), Y = d => +(-d * S).toFixed(1);
const P = (x, d) => `${X(x)},${Y(d)}`;
const C = {
  bg: '#0b2f5a', grid: '#2a5a8f', wall: '#e8f1ff', room: '#bcd3f0', fix: '#ffffff',
  cold: '#4fe3ff', hot: '#ff8f6b', soil: '#ffd54f', rain: '#a9b4ff', rise: '#7cf3c0',
  wire: '#ff9ccf', pwr: '#ff6fae', earth: '#a5e07a', note: '#d6e6ff'
};
const SHEETS = [['0', 'Ground floor & yards'], ['1', 'First floor'], ['2', 'Terrace']];

// ---------- helpers ----------
const inR = (q, x, d, m = 0) => x >= q[0] - m && x <= q[2] + m && d >= q[1] - m && d <= q[3] + m;
const area = r => r.r.reduce((a, q) => a + (q[2] - q[0]) * (q[3] - q[1]), 0);
const big = r => r.r.reduce((b, q) => ((q[2] - q[0]) * (q[3] - q[1]) > (b[2] - b[0]) * (b[3] - b[1]) ? q : b), r.r[0]);
const ctr = q => [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2];
const roomAt = (rooms, f, x, d) => rooms.find(r => r.f === f && r.r.some(q => inR(q, x, d, .02))) || rooms.find(r => r.f === f && r.r.some(q => inR(q, x, d, .35)));
const kind = id => /^bed/.test(id) ? 'bed' : /^bath/.test(id) ? 'bath' : id === 'kit' ? 'kit' : ['guest', 'hall', 'sit', 'dining'].includes(id) ? 'hall'
  : id === 'ver' ? 'ver' : ['crop', 'pstore'].includes(id) ? 'store' : ['st0', 'st1', 'land', 'pass', 'stT'].includes(id) ? 'circ' : id === 'pooja' ? 'pooja'
  : id === 'bpor' ? 'wash' : /^b?balc|^bbal/.test(id) ? 'balc' : id === 'under' ? 'court' : id === 'terr' ? 'terr' : 'other';
const L = (pts, o = {}) => ({ t: 'line', pts, ...o });
const ft = m => { const i = Math.round(m * 39.37); return `${Math.floor(i / 12)}′${i % 12}″`; };
const ortho = (a, b, first = 'x') => first === 'x' ? [a, [b[0], a[1]], b] : [a, [a[0], b[1]], b];

// ---------- circuits ----------
const CIRC = {
  C1: ['Lights & fans: guest room, verandah, crop store, stair, family hall', '10 A', '1.5 mm²', 1],
  C2: ['Lights & fans: bedrooms 1–2, bathrooms 1–2, wash area', '10 A', '1.5 mm²', 1],
  C3: ['Outdoor lights: courtyard, yards, gate', '10 A', '1.5 mm²', 1],
  C4: ['Sockets: ground-floor front rooms', '16 A', '2.5 mm²'], C5: ['Sockets: ground-floor back rooms', '16 A', '2.5 mm²'],
  C6: ['Geyser, bathroom 1', '20 A', '4 mm²'], C7: ['Geyser, bathroom 2', '20 A', '4 mm²'],
  C8: ['AC point, bedroom 1', '20 A', '4 mm²'], C9: ['AC point, bedroom 2', '20 A', '4 mm²'],
  C10: ['Wash area: washing machine and sockets', '16 A', '2.5 mm²'], C11: ['Water pump and courtyard power', '20 A', '4 mm²'],
  C12: ['Feeder to the first-floor board (SDB-1)', '40 A DP', '10 mm²'],
  C13: ['Lights & fans: bedrooms 3, 6, bathrooms 3, 6, pooja, store, passage, balcony', '10 A', '1.5 mm²', 1],
  C14: ['Lights & fans: bedrooms 4, 5, 7, bathrooms 4, 5, 7, halls, kitchen, landing', '10 A', '1.5 mm²', 1],
  C15: ['Sockets: first-floor front rooms', '16 A', '2.5 mm²'], C16: ['Sockets: first-floor back rooms and halls', '16 A', '2.5 mm²'],
  C17: ['Kitchen: fridge, microwave, chimney, RO, counter', '20 A', '4 mm²'],
  C18: ['Geyser, bathroom 3', '20 A', '4 mm²'], C19: ['Geyser, bathroom 6', '20 A', '4 mm²'], C20: ['Geyser, bathroom 4', '20 A', '4 mm²'],
  C21: ['Geyser, bathroom 5', '20 A', '4 mm²'], C22: ['Geyser, bathroom 7', '20 A', '4 mm²'],
  C23: ['AC point, bedroom 3', '20 A', '4 mm²'], C24: ['AC point, bedroom 4', '20 A', '4 mm²'], C25: ['AC point, bedroom 5', '20 A', '4 mm²'],
  C26: ['AC point, bedroom 6', '20 A', '4 mm²'], C27: ['AC point, bedroom 7', '20 A', '4 mm²'],
  C28: ['Terrace: lights, sockets, washing machine, tank level controller', '16 A', '2.5 mm²']
};
const LIGHTC = { guest: 'C1', ver: 'C1', crop: 'C1', st0: 'C1', hall: 'C1', bed1: 'C2', bed2: 'C2', bath1: 'C2', bath2: 'C2', bpor: 'C2', under: 'C3',
  bed3: 'C13', bed6: 'C13', bath3: 'C13', bath6: 'C13', pooja: 'C13', pstore: 'C13', pass: 'C13', balc: 'C13',
  bed4: 'C14', bed5: 'C14', bed7: 'C14', bath4: 'C14', bath5: 'C14', bath7: 'C14', dining: 'C14', sit: 'C14', land: 'C14', st1: 'C14', kit: 'C14', bbal: 'C14', bbal5: 'C14', terr: 'C28', stT: 'C28' };
const SOCKC = { guest: 'C4', ver: 'C4', crop: 'C4', st0: 'C4', hall: 'C4', bed1: 'C5', bed2: 'C5', bpor: 'C10', under: 'C11',
  bed3: 'C15', bed6: 'C15', pooja: 'C15', pstore: 'C15', pass: 'C15', balc: 'C15', bed4: 'C16', bed5: 'C16', bed7: 'C16', dining: 'C16', sit: 'C16', land: 'C16', kit: 'C17', bbal: 'C16', bbal5: 'C16', terr: 'C28' };
const GEYC = { bath1: 'C6', bath2: 'C7', bath3: 'C18', bath6: 'C19', bath4: 'C20', bath5: 'C21', bath7: 'C22' };
const ACC = { bed1: 'C8', bed2: 'C9', bed3: 'C23', bed4: 'C24', bed5: 'C25', bed6: 'C26', bed7: 'C27' };

// ---------- plumbing (hand-laid routes that follow the model) ----------
const STACK = { bath1: 'S1', bath5: 'S1', bath2: 'S2', bath4: 'S2', bath7: 'S3', bath3: 'S4', bath6: 'S4', kit: 'W1', bpor: 'G1', hall: 'G2' };
const STP = { S1: [9.3, 15.95, 'Soil & waste stack S1 (110 mm), bathrooms 1 and 5'], S2: [.5, 15.95, 'Soil & waste stack S2 (110 mm), bathrooms 2 and 4'],
  S3: [-4.45, 13.25, 'Soil & waste stack S3 (110 mm) on the pillar, bathroom 7'], S4: [-2.3, 2.15, 'Soil & waste stack S4 (110 mm) in a boxed duct, bathrooms 3 and 6'],
  W1: [-4.45, 6.7, 'Kitchen waste stack W1 (75 mm) on the pillar'], G1: [3.5, 15.95, 'Gully trap G1, wash area'], G2: [4.6, -.55, 'Gully trap G2, hall wash basin'] };
const ENTRY = { // where the water branch enters each wet room, per floor
  0: { bath2: [.35, 13.65], bpor: [2.6, 13.65], bath1: [5.85, 13.65], hall: [4.6, 5.0] },
  1: { bath4: [.35, 13.65], bath5: [5.85, 13.65], bath3: [-.6, 1.0], bath6: [-2.45, 1.0], kit: [-1.4, 6.3], bath7: [-2.75, 12.4] }
};
const MAINS = {
  0: [[[.35, 7.6], [.35, 13.65], [5.85, 13.65]], [[.35, 7.6], [.35, 7.3], [4.6, 7.3], [4.6, .6], [5.1, .45]], [[.35, 7.6], [-.3, 7.6], [-.3, 14.6], [-.6, 14.95]]],
  1: [[[.35, 7.6], [.35, 13.65], [5.85, 13.65]], [[.35, 7.6], [-.6, 7.6], [-.6, 1.0], [-2.45, 1.0]], [[-.6, 7.6], [-.6, 12.4], [-2.75, 12.4]], [[-.6, 6.3], [-1.4, 6.3]]],
  2: [[[1.5, 8.3], [.35, 8.3], [.35, 7.6]], [[2.9, 8.3], [3.8, 8.3], [3.8, 9.9], [4.3, 9.9]]]
};
const TAPS = { 0: [[5.1, .45, 'Tap on the verandah'], [-.3, 7.6, 'Courtyard tap'], [-.6, 14.95, 'Water to the cow trough']], 1: [], 2: [[4.3, 9.9, 'Taps for the utility sink and washing machine']] };
const UG = { // underground drains on the ground sheet
  ic: [['IC1', -2.3, 2.6], ['IC2', -3.6, 6.7], ['IC3', -3.6, 10.2], ['IC4', -3.6, 13.25], ['IC5', -.5, 13.95], ['IC6', .6, 16.25], ['IC7', 3.5, 16.25], ['IC8', 4.25, 16.25], ['IC9', 6.8, 16.25], ['IC10', 9.3, 16.25], ['IC11', 1.2, -.55]],
  runs: [[[-2.3, 2.15], [-2.3, 2.6], [-3.6, 2.6], [-3.6, 6.7], [-3.6, 10.2], [-3.6, 13.25], [-3.6, 13.95], [-.5, 13.95], [.6, 16.25], [3.5, 16.25], [4.25, 16.25], [4.45, 17.05]],
    [[9.3, 15.95], [9.3, 16.25], [6.8, 16.25], [4.25, 16.25]], [[.5, 15.95], [.6, 16.25]], [[3.5, 15.95], [3.5, 16.25]], [[-4.45, 13.25], [-3.6, 13.25]],
    [[-4.45, 6.7], [-3.9, 6.7], [-3.6, 6.7]], [[4.6, -.55], [1.2, -.55], [-2.3, -.55], [-2.3, 2.6]]],
  st: [4.45, 16.5, 7.45, 17.6], sp: [8.7, 17.3, .6], gt: [-3.9, 6.7]
};
const RWP = [[-4.5, -.4], [9.6, -.4], [9.6, 15.9], [-.15, 15.9], [-4.5, 13.3]];
const TANKS = [[.95, 8.3], [2.35, 8.3]];

function useData() {
  return useMemo(() => {
    const d = W.DS.new; if (!d || !d.WALLS) return null;
    const rooms = d.ROOMS, bp = d.BP.filter(o => !(o.k === 'lantern' && o.x === 0 && o.d === 0));
    for (const o of bp) if (o.x != null && (!o.room || !d.RM[o.room])) { const r = roomAt(rooms, o.f, o.x, o.d); o.room = r ? r.id : null; }
    // doors per floor
    const doors = [];
    for (const w of d.WALLS) for (const o of w.o || []) if (o.k === 'door') doors.push({ f: w.f, a: w.a, c: w.c, at: o.at, w: o.w, x: w.a === 'x' ? o.at : w.c, d: w.a === 'x' ? w.c : o.at });
    const sheets = {};
    for (const f of [0, 1, 2]) sheets[f] = build(f, rooms.filter(r => r.f === f), bp.filter(o => o.f === f), doors.filter(o => o.f === f), d);
    return { rooms, walls: d.WALLS, sheets };
  }, [W.DS.new]);
}

function build(f, rooms, bp, doors, d) {
  const E = [], Pl = [], wires = [];
  const add = (o) => { E.push(o); return o; };
  const DB = f === 0 ? [4.4, 6.0, 'MDB'] : f === 1 ? [5.6, 4.15, 'SDB-1'] : null;
  for (const r of rooms) {
    const k = kind(r.id), q = big(r), [cx, cd] = ctr(q), A = area(r), mine = bp.filter(o => o.room === r.id);
    if (['terr', 'stT'].includes(r.id) && f === 2) continue;
    // switchboard at the main door
    // switchboard beside the room's entrance door (a door to its own bathroom or balcony is not the entrance)
    const cands = [];
    for (const dr of doors) {
      for (const qq of r.r) {
        const onX = dr.a === 'x' && (Math.abs(dr.d - qq[1]) < .25 || Math.abs(dr.d - qq[3]) < .25) && dr.x > qq[0] - .05 && dr.x < qq[2] + .05;
        const onD = dr.a === 'd' && (Math.abs(dr.x - qq[0]) < .25 || Math.abs(dr.x - qq[2]) < .25) && dr.d > qq[1] - .05 && dr.d < qq[3] + .05;
        if (!onX && !onD) continue;
        const [qcx, qcd] = ctr(qq);
        let p, oth;
        if (onX) { const n = Math.sign(qcd - dr.d) || 1; let x = dr.x + dr.w / 2 + .22; if (x > qq[2] - .1) x = dr.x - dr.w / 2 - .22; p = [x, dr.d + n * .18]; oth = [dr.x, dr.d - n * .4]; }
        else { const n = Math.sign(qcx - dr.x) || 1; let dd = dr.d + dr.w / 2 + .22; if (dd > qq[3] - .1) dd = dr.d - dr.w / 2 - .22; p = [dr.x + n * .18, dd]; oth = [dr.x - n * .4, dr.d]; }
        const o = rooms.find(rr => rr !== r && rr.r.some(z => inR(z, oth[0], oth[1])));
        cands.push({ p, score: o && ['bath', 'balc', 'wash'].includes(kind(o.id)) && k !== 'bath' ? 1 : 0 });
        break;
      }
    }
    cands.sort((a, b) => a.score - b.score);
    let sb = cands.length ? cands[0].p : null;
    if (!sb && k !== 'court' && k !== 'balc') sb = DB ? [Math.min(Math.max(DB[0], q[0] + .15), q[2] - .15), Math.min(Math.max(DB[1], q[1] + .15), q[3] - .15)] : [q[0] + .2, cd];
    if (k === 'balc' && r.id === 'balc') sb = [4.45, .35]; // switched from the passage, by the balcony door
    if (k === 'balc' && r.id !== 'balc') sb = [q[0] + .25, q[1] + .2];
    if (k === 'court') sb = [-.15, 7.1];
    const lc = LIGHTC[r.id] || 'C3', sc = SOCKC[r.id] || lc;
    const pts = [];
    const P0 = (t, x, dd, c, lbl) => { const o = add({ t, x, d: dd, c, room: r.id, lbl }); pts.push(o); return o; };
    // lights from the model, then make up to about one point per 10 m²
    const lights = mine.filter(o => ['light', 'pendant', 'sconce', 'lantern', 'chandelier'].includes(o.k));
    for (const o of lights) P0(o.k === 'sconce' || o.k === 'lantern' ? 'wl' : o.k === 'pendant' ? 'pend' : 'lt', o.x, o.d, lc);
    const need = k === 'court' ? 0 : Math.max(k === 'bath' || k === 'circ' || k === 'store' || k === 'balc' ? 1 : 2, Math.round(A / 10)) - lights.filter(o => o.k !== 'sconce' && o.k !== 'lantern').length;
    if (need > 0) { const longX = q[2] - q[0] >= q[3] - q[1]; for (let i = 0; i < need; i++) { const u = (i + 1) / (need + 1); P0('lt', longX ? q[0] + (q[2] - q[0]) * u : cx + (need > 1 ? 0 : 0), longX ? cd : q[1] + (q[3] - q[1]) * u, lc); } }
    // fans
    if (['bed', 'hall', 'kit', 'ver', 'pooja'].includes(k)) { const n = A > 20 ? 2 : 1, longX = q[2] - q[0] >= q[3] - q[1]; for (let i = 0; i < n; i++) { const u = (i + 1) / (n + 1); let x = longX ? q[0] + (q[2] - q[0]) * u : cx, dd = longX ? cd : q[1] + (q[3] - q[1]) * u; if (pts.some(p => Math.hypot(p.x - x, p.d - dd) < .5)) dd += .6; P0('fan', x, dd, lc); } }
    // bathrooms: exhaust, mirror light, geyser
    if (k === 'bath') {
      const sh = mine.find(o => o.k === 'shower'), bs = mine.find(o => o.k === 'basin'), gy = mine.find(o => o.k === 'geyser');
      if (sh) P0('exh', sh.x, sh.d, lc);
      if (bs) P0('wl', bs.x, bs.d, lc, 'mirror light');
      const g = gy ? [gy.x, gy.d] : sh ? [sh.x + (cx - sh.x) * .35, sh.d + (cd - sh.d) * .35] : [cx, cd];
      P0('geyser', g[0], g[1], GEYC[r.id] || lc);
    }
    if (k === 'kit') { const ch = mine.find(o => o.k === 'chimney') || bp.find(o => o.k === 'chimney'); if (ch) P0('s6', ch.x + .2, ch.d, sc, 'chimney'); }
    // sockets
    const sock = (t, x, dd, lbl, c = sc) => P0(t, x, dd, c, lbl);
    if (k === 'bed') {
      const b = mine.find(o => o.k === 'bed');
      if (b) { const [w, l] = b.a || [1.5, 2], th = (b.rot || 0) * Math.PI / 180, hx = -Math.sin(th), hd = Math.cos(th), sx = Math.cos(th), sd = Math.sin(th), hx0 = b.x + hx * (l / 2 - .1), hd0 = b.d + hd * (l / 2 - .1);
        for (const s of [-1, 1]) sock('s6', hx0 + sx * s * (w / 2 + .3), hd0 + sd * s * (w / 2 + .3), 'bedside');
        P0('sw2', hx0 + sx * (w / 2 + .3), hd0 + sd * (w / 2 + .3) + .001, lc, '2-way switch at the bed'); }
      const dk = mine.find(o => o.k === 'desk'); if (dk) sock('s6', dk.x, dk.d, 'desk');
      const ac = mine.find(o => o.k === 'ac');
      if (ac) sock('ac', ac.x, ac.d, 'AC', ACC[r.id]);
      else if (b) { const th = (b.rot || 0) * Math.PI / 180, hx = -Math.sin(th), hd = Math.cos(th); let x = b.x, dd = b.d; for (let i = 0; i < 60 && inR(q, x - hx * .1, dd - hd * .1); i++) { x -= hx * .1; dd -= hd * .1; } sock('ac', x, dd, 'AC', ACC[r.id]); }
    }
    if (k === 'hall') { for (const [u, v] of [[.12, .12], [.88, .12], [.12, .88], [.88, .88]]) sock('s6', q[0] + (q[2] - q[0]) * u, q[1] + (q[3] - q[1]) * v, null); const tv = mine.find(o => o.k === 'tv'); if (tv) sock('s16', tv.x, tv.d, 'TV'); }
    if (k === 'kit') { for (const o of bp.filter(o => o.k === 'baseRun')) { const len = (o.a && o.a[0]) || 1.5, th = (o.rot || 0) * Math.PI / 180, ux = Math.cos(th), ud = Math.sin(th), n = Math.max(1, Math.round(len / 1.4)); for (let i = 0; i < n; i++) { const t = (i + .5) / n - .5; sock('s16', o.x + ux * t * len, o.d + ud * t * len, 'counter'); } }
      const fr = mine.find(o => o.k === 'fridge'); if (fr) sock('s16', fr.x, fr.d, 'fridge'); const sk = bp.find(o => o.k === 'sink'); if (sk) sock('s6', sk.x + .35, sk.d - .5, 'RO purifier'); }
    if (k === 'ver') { sock('s6', q[0] + .4, q[3] - .3, null); sock('s6', q[2] - .4, q[3] - .3, null); }
    if (k === 'wash') { sock('s16', q[2] - .4, q[3] - .25, 'washing machine'); sock('s6', q[0] + .5, q[1] + .3, null); }
    if (k === 'court') { sock('s16', -.2, 9.6, 'pump starter', 'C11'); sock('s16', -.2, 4.0, 'chaff cutter / power tools', 'C11'); }
    if (['pooja', 'store', 'circ'].includes(k) && r.id !== 'st0' && r.id !== 'st1') sock('s6', q[0] + .3, q[1] + .3, null);
    if (k === 'balc' && r.id === 'balc') { sock('s6', -3.0, -.15, 'weatherproof'); sock('s6', 7.0, -.15, 'weatherproof'); }
    if (sb) { const o = add({ t: 'sb', x: sb[0], d: sb[1], c: [...new Set(pts.map(p => p.c))].sort((a, b) => +a.slice(1) - +b.slice(1)).join(' '), room: r.id }); for (const p of pts) wires.push({ a: [o.x, o.d], b: [p.x, p.d], pwr: ['s16', 'ac', 'geyser', 's6'].includes(p.t) }); }
  }
  // outdoor (ground): gate lights, meter, DB, inverter, earth pits
  if (f === 0) {
    for (const o of bp.filter(o => o.k === 'lantern' && !o.room)) add({ t: 'wl', x: o.x, d: o.d, c: 'C3' });
    add({ t: 'meter', x: 3.9, d: -.2, lbl: 'Meter and main switch' });
    add({ t: 'inv', x: 4.45, d: 7.0, lbl: 'Inverter and batteries' });
    add({ t: 'earth', x: 8.6, d: -2.3, lbl: 'Earth pit E1' }); add({ t: 'earth', x: 6.2, d: -2.6, lbl: 'Earth pit E2' });
    add({ t: 'pump', x: -.7, d: 10.2, lbl: 'Water pump at your source' });
  }
  if (f === 2) {
    const wm = bp.find(o => o.k === 'washer'); if (wm) add({ t: 's16', x: wm.x + .4, d: wm.d, c: 'C28', lbl: 'washing machine' });
    const tp = [add({ t: 'lvl', x: 3.8, d: 7.45, c: 'C28', lbl: 'Tank level controller (switches the pump)' }),
      add({ t: 's6', x: 6.5, d: -.25, c: 'C28', lbl: 'weatherproof, for the string lights' }), add({ t: 's6', x: 9.75, d: 6.0, c: 'C28', lbl: 'weatherproof' }),
      add({ t: 'lt', x: 5.0, d: 3.5, c: 'C28', lbl: 'terrace light' }), add({ t: 'lt', x: 4.85, d: 10.9, c: 'C28', lbl: 'utility corner light' }), add({ t: 'lt', x: 2.2, d: 8.3, c: 'C28', lbl: 'stair cabin light' })];
    if (wm) tp.push(E.find(o => o.lbl === 'washing machine'));
    const o = add({ t: 'sb', x: 3.78, d: 8.15, c: 'C28', room: 'terr' }); for (const p of tp) wires.push({ a: [o.x, o.d], b: [p.x, p.d], pwr: ['s16', 's6'].includes(p.t) });
  }
  if (DB) add({ t: 'db', x: DB[0], d: DB[1], lbl: DB[2] });
  // ---------- plumbing ----------
  const wet = {};
  for (const o of bp.filter(o => ['wc', 'basin', 'shower', 'sink', 'counter', 'washer'].includes(o.k))) { (wet[o.room || '?'] = wet[o.room || '?'] || []).push(o); }
  for (const m of MAINS[f] || []) Pl.push(L(m, { s: 'cold' }));
  for (const [rid, list] of Object.entries(wet)) {
    const en = (ENTRY[f] || {})[rid];
    for (const o of list) {
      if (o.k === 'counter') continue;
      if (en) Pl.push(L(ortho(en, [o.x, o.d], 'x'), { s: 'cold', thin: 1 }));
      const st = STP[STACK[rid]];
      if (st) Pl.push(L(ortho([o.x, o.d], [st[0], st[1]], o.k === 'wc' ? 'd' : 'x'), { s: o.k === 'wc' ? 'soil' : 'waste' }));
    }
    const geo = E.find(e => e.t === 'geyser' && e.room === rid);
    if (geo) for (const o of list.filter(o => o.k === 'shower' || o.k === 'basin')) Pl.push(L(ortho([geo.x, geo.d], [o.x, o.d], 'd'), { s: 'hot' }));
    if (list.some(o => o.k === 'shower')) for (const o of list.filter(o => o.k === 'shower')) E.push({ t: 'ft', x: o.x, d: o.d, plumb: 1 });
  }
  if (f === 2) { const wm = bp.find(o => o.k === 'washer'); if (wm) Pl.push(L([[wm.x, wm.d], [4.3, 9.9]], { s: 'cold', thin: 1 }), L([[wm.x, wm.d], [4.3, 15.85], [3.5, 15.95]], { s: 'waste' })); }
  const stacks = Object.entries(STP).filter(([k]) => f === 0 ? true : f === 1 ? ['S1', 'S2', 'S3', 'S4', 'W1'].includes(k) : ['S1', 'S2', 'S3', 'S4', 'W1', 'G1'].includes(k));
  return { E, Pl, wires, stacks };
}

// ---------- drawing ----------
function Walls({ walls, f }) {
  const out = [];
  walls.filter(w => w.f === f).forEach((w, i) => {
    const t = w.t ?? .23, ops = (w.o || []).map(o => [o.at - o.w / 2, o.at + o.w / 2, o]).sort((a, b) => a[0] - b[0]);
    let s = w.s; const segs = [];
    for (const [a, b] of ops) { if (a > s) segs.push([s, a]); s = Math.max(s, b); }
    if (w.e > s) segs.push([s, w.e]);
    for (const [a, b] of segs) {
      if (w.a === 'x') out.push(<rect key={i + 's' + a} x={X(a)} y={Y(w.c + t / 2)} width={X(b) - X(a)} height={t * S} fill={C.wall} opacity=".92" />);
      else out.push(<rect key={i + 's' + a} x={X(w.c - t / 2)} y={Y(b)} width={t * S} height={(b - a) * S} fill={C.wall} opacity=".92" />);
    }
    for (const [a, b, o] of ops) {
      const k = i + 'o' + a;
      if (o.k === 'win' || o.k === 'vent' || o.k === 'grill') {
        if (w.a === 'x') out.push(<g key={k} stroke={C.wall} strokeWidth="1.2"><line x1={X(a)} y1={Y(w.c + t / 2)} x2={X(b)} y2={Y(w.c + t / 2)} /><line x1={X(a)} y1={Y(w.c)} x2={X(b)} y2={Y(w.c)} /><line x1={X(a)} y1={Y(w.c - t / 2)} x2={X(b)} y2={Y(w.c - t / 2)} /></g>);
        else out.push(<g key={k} stroke={C.wall} strokeWidth="1.2"><line x1={X(w.c - t / 2)} y1={Y(a)} x2={X(w.c - t / 2)} y2={Y(b)} /><line x1={X(w.c)} y1={Y(a)} x2={X(w.c)} y2={Y(b)} /><line x1={X(w.c + t / 2)} y1={Y(a)} x2={X(w.c + t / 2)} y2={Y(b)} /></g>);
      } else if (o.k === 'door') {
        const hinge = o.hinge === 'e' ? b : a, other = o.hinge === 'e' ? a : b, sd = o.side || 1, ww = o.w;
        let h, tip, oth;
        if (w.a === 'x') { h = [hinge, w.c]; tip = [hinge, w.c + sd * ww]; oth = [other, w.c]; } else { h = [w.c, hinge]; tip = [w.c + sd * ww, hinge]; oth = [w.c, other]; }
        const sweep = ((tip[0] - h[0]) * (oth[1] - h[1]) - (tip[1] - h[1]) * (oth[0] - h[0])) > 0 ? 0 : 1;
        out.push(<g key={k} stroke={C.wall} fill="none" strokeWidth="1"><line x1={X(h[0])} y1={Y(h[1])} x2={X(tip[0])} y2={Y(tip[1])} strokeWidth="1.6" /><path d={`M${P(...tip)} A${ww * S},${ww * S} 0 0 ${sweep} ${P(...oth)}`} strokeDasharray="3 3" opacity=".7" /></g>);
      }
    }
  });
  return <g>{out}</g>;
}

function Fixture({ o }) {
  const st = { stroke: C.fix, fill: 'none', strokeWidth: 1.1 }, a = o.a || [], tr = `translate(${X(o.x)},${Y(o.d)}) rotate(${-(o.rot || 0)})`;
  const r = (w, h, y = 0, x = 0) => <rect x={(x - w / 2) * S} y={(y - h / 2) * S} width={w * S} height={h * S} rx="2" />;
  let body = null;
  switch (o.k) {
    case 'wc': body = <>{r(.6, .18, -.25)}<ellipse cx="0" cy={.08 * S} rx={.19 * S} ry={.26 * S} /></>; break;
    case 'basin': body = <>{r(a[0] || .6, .48)}<ellipse cx="0" cy={.02 * S} rx={(a[0] || .6) * .22 * S} ry={.13 * S} /></>; break;
    case 'shower': { const w = a[0] || .9, h = a[1] || .9; body = <>{r(w, h)}<line x1={-w / 2 * S} y1={-h / 2 * S} x2={w / 2 * S} y2={h / 2 * S} opacity=".5" /><line x1={w / 2 * S} y1={-h / 2 * S} x2={-w / 2 * S} y2={h / 2 * S} opacity=".5" /></>; break; }
    case 'sink': body = <>{r(.5, .4)}{r(.38, .28)}</>; break;
    case 'counter': body = r(a[0] || 1.2, .6); break;
    case 'baseRun': body = r(a[0] || 1.5, .56); break;
    case 'breakfast': body = r(a[0] || 1.2, .52); break;
    case 'bed': { const w = a[0] || 1.5, l = a[1] || 2; body = <>{r(w, l)}<line x1={-w / 2 * S} y1={(-l / 2 + .4) * S} x2={w / 2 * S} y2={(-l / 2 + .4) * S} opacity=".6" /></>; break; }
    case 'desk': body = r(a[0] || 1, .55); break;
    case 'fridge': body = r(.88, .68); break;
    case 'hob': body = <>{r(.72, .46)}<circle cx={-.2 * S} cy="0" r={.08 * S} /><circle cx={.2 * S} cy="0" r={.08 * S} /></>; break;
    case 'tv': body = r(a[0] || 1.5, .42); break;
    case 'washer': body = <>{r(.6, .58)}<circle cx="0" cy="0" r={.2 * S} /></>; break;
    default: return null;
  }
  return <g transform={tr} {...st} opacity=".85">{body}</g>;
}

function Sym({ o, lyr }) {
  const x = X(o.x), y = Y(o.d), tt = <title>{(o.lbl ? o.lbl[0].toUpperCase() + o.lbl.slice(1) : NAMES[o.t] || o.t) + (o.c ? ' · ' + o.c : '')}</title>;
  const w = { stroke: '#fff', strokeWidth: 1.3, fill: 'none' }, pf = { fill: C.pwr, stroke: '#fff', strokeWidth: 1 };
  switch (o.t) {
    case 'lt': return <g {...w}>{tt}<circle cx={x} cy={y} r="7" /><line x1={x - 5} y1={y - 5} x2={x + 5} y2={y + 5} /><line x1={x + 5} y1={y - 5} x2={x - 5} y2={y + 5} /></g>;
    case 'pend': return <g {...w}>{tt}<circle cx={x} cy={y} r="7" /><circle cx={x} cy={y} r="2.5" fill="#fff" /></g>;
    case 'wl': return <g {...w}>{tt}<path d={`M${x - 7},${y} A7,7 0 0 1 ${x + 7},${y} Z`} fill="#fff" fillOpacity=".25" /></g>;
    case 'fan': return <g {...w}>{tt}<circle cx={x} cy={y} r="9" strokeDasharray="2 2" />{[0, 120, 240].map(a => <line key={a} x1={x} y1={y} x2={x + 8 * Math.cos(a * Math.PI / 180)} y2={y + 8 * Math.sin(a * Math.PI / 180)} />)}</g>;
    case 'exh': return <g {...w}>{tt}<rect x={x - 7} y={y - 7} width="14" height="14" /><circle cx={x} cy={y} r="5" /></g>;
    case 's6': return <g {...w}>{tt}<path d={`M${x - 6},${y + 3} A6,6 0 0 1 ${x + 6},${y + 3} Z`} /><line x1={x} y1={y - 3} x2={x} y2={y - 8} /></g>;
    case 's16': return <g {...pf}>{tt}<path d={`M${x - 7},${y + 3} A7,7 0 0 1 ${x + 7},${y + 3} Z`} /><line x1={x - 3} y1={y - 4} x2={x - 3} y2={y - 9} stroke="#fff" /><line x1={x + 3} y1={y - 4} x2={x + 3} y2={y - 9} stroke="#fff" /></g>;
    case 'ac': return <g>{tt}<rect x={x - 11} y={y - 6} width="22" height="12" fill={C.pwr} stroke="#fff" /><text x={x} y={y + 3.5} fontSize="9" fill="#fff" textAnchor="middle" fontWeight="700">AC</text></g>;
    case 'geyser': return <g>{tt}<circle cx={x} cy={y} r="8" fill={C.pwr} stroke="#fff" /><text x={x} y={y + 3.5} fontSize="9" fill="#fff" textAnchor="middle" fontWeight="700">G</text></g>;
    case 'sb': return <g>{tt}<rect x={x - 6} y={y - 6} width="12" height="12" fill="#fff" /><text x={x + 9} y={y - 7} fontSize="9" fill={C.wire}>{o.c}</text></g>;
    case 'sw2': return <g {...w}>{tt}<circle cx={x} cy={y} r="3.5" fill="#fff" /><line x1={x} y1={y} x2={x + 7} y2={y - 7} /></g>;
    case 'db': return <g>{tt}<rect x={x - 16} y={y - 9} width="32" height="18" fill={C.pwr} stroke="#fff" strokeWidth="1.5" /><text x={x} y={y + 4} fontSize="9" fill="#fff" textAnchor="middle" fontWeight="700">{o.lbl}</text></g>;
    case 'meter': return <g>{tt}<rect x={x - 12} y={y - 9} width="24" height="18" fill="none" stroke="#fff" strokeWidth="1.5" /><text x={x} y={y + 4} fontSize="10" fill="#fff" textAnchor="middle" fontWeight="700">M</text></g>;
    case 'inv': return <g>{tt}<rect x={x - 14} y={y - 8} width="28" height="16" fill="none" stroke="#fff" strokeWidth="1.5" /><text x={x} y={y + 3.5} fontSize="8.5" fill="#fff" textAnchor="middle" fontWeight="700">INV</text></g>;
    case 'earth': return <g stroke={C.earth} strokeWidth="1.6">{tt}<line x1={x} y1={y - 10} x2={x} y2={y} /><line x1={x - 9} y1={y} x2={x + 9} y2={y} /><line x1={x - 6} y1={y + 4} x2={x + 6} y2={y + 4} /><line x1={x - 3} y1={y + 8} x2={x + 3} y2={y + 8} /></g>;
    case 'lvl': return <g>{tt}<rect x={x - 10} y={y - 7} width="20" height="14" fill="none" stroke="#fff" /><text x={x} y={y + 3.5} fontSize="8" fill="#fff" textAnchor="middle">WLC</text></g>;
    case 'pump': return <g>{tt}<circle cx={x} cy={y} r="11" fill="none" stroke={C.rise} strokeWidth="1.8" /><text x={x} y={y + 4} fontSize="10" fill={C.rise} textAnchor="middle" fontWeight="700">P</text></g>;
    case 'ft': return <g stroke={C.soil} fill="none" strokeWidth="1.2">{tt}<circle cx={x} cy={y} r="4.5" /><line x1={x - 3} y1={y} x2={x + 3} y2={y} /></g>;
    default: return null;
  }
}
const NAMES = { lt: 'Ceiling light point', pend: 'Pendant light', wl: 'Wall light', fan: 'Ceiling fan point', exh: 'Exhaust fan', s6: '6 A socket', s16: '16 A power socket', ac: 'AC point (16 A)', geyser: 'Geyser point (16 A)', sb: 'Switchboard', sw2: 'Two-way switch', db: 'Distribution board', meter: 'Energy meter', inv: 'Inverter', earth: 'Earth pit', lvl: 'Water-level controller', pump: 'Water pump', ft: 'Floor trap' };

function Sheet({ data, f, show }) {
  const sh = data.sheets[f], rooms = data.rooms.filter(r => r.f === f);
  const vb = [-6.2 * S, -19.2 * S, 17.6 * S, 23.6 * S];
  const pl = o => o.pts.map(p => P(p[0], p[1])).join(' ');
  const pipe = { cold: { stroke: C.cold, strokeWidth: 2.2 }, hot: { stroke: C.hot, strokeWidth: 1.8, strokeDasharray: '7 3' }, soil: { stroke: C.soil, strokeWidth: 3, strokeDasharray: '9 4' }, waste: { stroke: C.soil, strokeWidth: 1.8, strokeDasharray: '4 3' } };
  return <svg className="bp-svg" viewBox={vb.join(' ')} xmlns="http://www.w3.org/2000/svg" role="img" aria-label={'Blueprint, ' + SHEETS[f][1]}>
    <defs><pattern id="bpgrid" width={S} height={S} patternUnits="userSpaceOnUse"><path d={`M ${S} 0 L 0 0 0 ${S}`} fill="none" stroke={C.grid} strokeWidth=".6" /></pattern>
      <marker id="arwR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill={C.rain} /></marker>
      <marker id="arw" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill={C.soil} /></marker></defs>
    <rect x={vb[0]} y={vb[1]} width={vb[2]} height={vb[3]} fill={C.bg} />
    <rect x={vb[0]} y={vb[1]} width={vb[2]} height={vb[3]} fill="url(#bpgrid)" />
    {/* site */}
    {f === 0 && <g fill="none" stroke={C.note} strokeWidth="1.4" opacity=".7">
      <polyline points={[P(-4.715, -3.27), P(-4.715, 18.27), P(9.685, 18.27), P(9.685, -3.27)].join(' ')} strokeDasharray="10 5" />
      <line x1={X(-4.715)} y1={Y(-3.27)} x2={X(6.15)} y2={Y(-3.27)} strokeDasharray="10 5" /><line x1={X(8.75)} y1={Y(-3.27)} x2={X(9.685)} y2={Y(-3.27)} strokeDasharray="10 5" />
      <rect x={X(-4.6)} y={Y(18.27)} width={(4.45) * S} height={(18.27 - 14.5) * S} strokeDasharray="4 4" />
      <text x={X(-2.4)} y={Y(16.6)} fontSize="11" fill={C.note} stroke="none" textAnchor="middle">Cow shed</text>
      <text x={X(7.45)} y={Y(-3.7)} fontSize="11" fill={C.note} stroke="none" textAnchor="middle">Gate</text>
    </g>}
    <text x={X(-2.6)} y={Y(-4.0)} fontSize="13" fill={C.note} textAnchor="middle" letterSpacing="3">ROAD ↓</text>
    {/* rooms */}
    {rooms.map(r => { const q = big(r), [cx, cd] = ctr(q), name = r.name.replace(' (new)', ''), hw = Math.min(name.length * .105, q[2] - q[0]) / 2 + .1;
      // place the name where it covers the fewest symbols: top, bottom or middle of the room
      const marks = [...sh.E, ...W.DS.new.BP.filter(o => o.f === f && o.x != null)];
      const spot = [[cx, q[3] - .32], [cx, q[1] + .62], [cx, cd + .15]].map(([x, d]) => [x, d, marks.filter(o => Math.abs(o.x - x) < hw + .15 && o.d < d + .3 && o.d > d - .62).length])
        .sort((a, b) => a[2] - b[2])[0];
      return <g key={r.id}>
      {r.r.map((qq, i) => <rect key={i} x={X(qq[0])} y={Y(qq[3])} width={(qq[2] - qq[0]) * S} height={(qq[3] - qq[1]) * S} fill={C.room} opacity=".06" />)}
      <text x={X(spot[0])} y={Y(spot[1]) + 4} fontSize="10.5" fill={C.room} textAnchor="middle" fontWeight="700" opacity=".95">{name}</text>
      {(q[2] - q[0]) * (q[3] - q[1]) > 4 && <text x={X(spot[0])} y={Y(spot[1]) + 16} fontSize="9" fill={C.room} textAnchor="middle" opacity=".7">{ft(q[2] - q[0])} × {ft(q[3] - q[1])}</text>}
    </g>; })}
    {f === 2 && <g opacity=".28"><Walls walls={data.walls} f={1} /></g>}
    <Walls walls={data.walls} f={f} />
    {f === 2 && <g stroke={C.rain} strokeWidth="1.4" fill="none" opacity=".85">{[[2.6, 3.0, -4.3, -.2], [6.5, 3.0, 9.4, -.2], [6.8, 12.6, 9.4, 15.6], [2.0, 12.6, -.05, 15.6], [-2.4, 10.8, -4.3, 13.1]].map(([a, b, c2, d2], i) => { const t0 = .45, t1 = .8, x0 = a + (c2 - a) * t0, d0 = b + (d2 - b) * t0, x1 = a + (c2 - a) * t1, d1 = b + (d2 - b) * t1; return <g key={i}><line x1={X(x0)} y1={Y(d0)} x2={X(x1)} y2={Y(d1)} markerEnd="url(#arwR)" /></g>; })}
      <text x={X(6.2)} y={Y(1.2)} fontSize="10" fill={C.rain} stroke="none">Roof falls to the rain-water outlets</text></g>}
    {W.DS.new.BP.filter(o => o.f === f && o.x != null).map((o, i) => <Fixture key={i} o={o} />)}
    {f === 2 && <g>{TANKS.map(([x, d], i) => <g key={i}><circle cx={X(x)} cy={Y(d)} r={.55 * S} fill="none" stroke={C.cold} strokeWidth="2" /><text x={X(x)} y={Y(d) + 4} fontSize="10" fill={C.cold} textAnchor="middle">1000 L</text></g>)}
      <rect x={X(-4.85)} y={Y(13.55)} width={4.6 * S} height={13.0 * S} fill="none" stroke={C.note} strokeDasharray="3 5" opacity=".5" />
      <text x={X(-2.55)} y={Y(7.2)} fontSize="11" fill={C.note} textAnchor="middle" opacity=".8">Optional rooftop solar</text></g>}
    {show.plumb && <g fill="none" strokeLinejoin="round">
      {sh.Pl.map((o, i) => <polyline key={i} points={pl(o)} {...pipe[o.s]} strokeWidth={o.thin ? 1.5 : pipe[o.s].strokeWidth} />)}
      {/* risers */}
      {f !== 2 && <><circle cx={X(.35)} cy={Y(7.6)} r="7" stroke={C.cold} strokeWidth="2" /><circle cx={X(.35)} cy={Y(7.6)} r="3" fill={C.cold} />
        <circle cx={X(.65)} cy={Y(7.4)} r="5" stroke={C.rise} strokeWidth="2" /></>}
      {f === 2 && <><polyline points={[P(.65, 7.4), P(.65, 8.3), P(.4, 8.3)].join(' ')} stroke={C.rise} strokeWidth="2" strokeDasharray="6 3" /><circle cx={X(.65)} cy={Y(7.4)} r="5" stroke={C.rise} strokeWidth="2" /><circle cx={X(.35)} cy={Y(7.6)} r="7" stroke={C.cold} strokeWidth="2" /><polyline points={[P(2.95, 8.3), P(3.3, 8.3), P(3.3, 9.6)].join(' ')} stroke={C.rain} strokeWidth="1.6" strokeDasharray="2 3" /></>}
      {f === 0 && <polyline points={[P(-.7, 10.2), P(-.15, 10.2), P(-.15, 7.4), P(.65, 7.4)].join(' ')} stroke={C.rise} strokeWidth="2.2" strokeDasharray="8 4" />}
      {sh.stacks.map(([k, [x, d, lbl]]) => <g key={k}><title>{lbl}</title><circle cx={X(x)} cy={Y(d)} r={k[0] === 'G' ? 6 : 8} fill={C.bg} stroke={C.soil} strokeWidth="2.2" />{k[0] !== 'G' && <circle cx={X(x)} cy={Y(d)} r="3" fill={C.soil} />}<text x={X(x) + 10} y={Y(d) - 8} fontSize="10" fill={C.soil} fontWeight="700">{k}</text></g>)}
      {(TAPS[f] || []).map(([x, d, lbl], i) => <g key={i}><title>{lbl}</title><polygon points={`${X(x)},${Y(d) - 7} ${X(x) + 6},${Y(d) + 4} ${X(x) - 6},${Y(d) + 4}`} fill={C.cold} /></g>)}
      {f === 0 && <g>
        {UG.runs.map((r, i) => <polyline key={i} points={r.map(p => P(...p)).join(' ')} stroke={C.soil} strokeWidth="3.2" opacity=".95" markerEnd={i === 0 ? 'url(#arw)' : undefined} />)}
        {UG.ic.map(([n, x, d]) => <g key={n}><title>{'Inspection chamber ' + n}</title><rect x={X(x) - 8} y={Y(d) - 8} width="16" height="16" fill={C.bg} stroke={C.soil} strokeWidth="2" /><text x={X(x) + 10} y={Y(d) + 14} fontSize="9" fill={C.soil}>{n}</text></g>)}
        <g><title>Septic tank, about 3.0 × 1.1 m for 15 people; size to be confirmed</title><rect x={X(UG.st[0])} y={Y(UG.st[3])} width={(UG.st[2] - UG.st[0]) * S} height={(UG.st[3] - UG.st[1]) * S} fill="none" stroke={C.soil} strokeWidth="2.4" /><line x1={X(UG.st[0] + 2)} y1={Y(UG.st[3])} x2={X(UG.st[0] + 2)} y2={Y(UG.st[1])} stroke={C.soil} strokeDasharray="4 3" /><text x={X((UG.st[0] + UG.st[2]) / 2)} y={Y((UG.st[1] + UG.st[3]) / 2) + 4} fontSize="11" fill={C.soil} textAnchor="middle" fontWeight="700">SEPTIC TANK</text></g>
        <polyline points={[P(UG.st[2], 17.05), P(UG.sp[0] - UG.sp[2], 17.2)].join(' ')} stroke={C.soil} strokeWidth="2.6" />
        <g><title>Soak pit, about 1.2 m across and 2 m deep</title><circle cx={X(UG.sp[0])} cy={Y(UG.sp[1])} r={UG.sp[2] * S} fill="none" stroke={C.soil} strokeWidth="2.2" strokeDasharray="5 3" /><text x={X(UG.sp[0])} y={Y(UG.sp[1]) + 4} fontSize="9.5" fill={C.soil} textAnchor="middle">SOAK PIT</text></g>
        <g><title>Grease trap for the kitchen waste</title><rect x={X(UG.gt[0]) - 7} y={Y(UG.gt[1]) - 7} width="14" height="14" fill={C.bg} stroke={C.soil} strokeWidth="1.6" /><text x={X(UG.gt[0])} y={Y(UG.gt[1]) - 10} fontSize="8.5" fill={C.soil} textAnchor="middle">GT</text></g>
        {RWP.map(([x, d], i) => <g key={i}><title>Rain-water pipe from the roof</title><circle cx={X(x)} cy={Y(d)} r="5" fill="none" stroke={C.rain} strokeWidth="2" /></g>)}
        <polyline points={[P(-4.5, -.4), P(-4.5, -1.6), P(1.6, -1.6), P(1.6, -2.2)].join(' ')} stroke={C.rain} strokeWidth="1.8" strokeDasharray="2 3" />
        <polyline points={[P(9.6, -.4), P(9.6, -1.6), P(2.8, -1.6), P(2.8, -2.2)].join(' ')} stroke={C.rain} strokeWidth="1.8" strokeDasharray="2 3" />
        <g><title>Rain-water recharge pit (optional)</title><circle cx={X(2.2)} cy={Y(-2.45)} r={.55 * S} fill="none" stroke={C.rain} strokeWidth="2" /><text x={X(2.2)} y={Y(-2.45) + 4} fontSize="8.5" fill={C.rain} textAnchor="middle">RECHARGE</text></g>
      </g>}
      {f === 2 && RWP.map(([x, d], i) => <circle key={i} cx={X(x)} cy={Y(d)} r="5" fill="none" stroke={C.rain} strokeWidth="2" />)}
    </g>}
    {show.elec && <g>
      {sh.wires.map((w, i) => { const mx = (w.a[0] + w.b[0]) / 2, md = (w.a[1] + w.b[1]) / 2, dx = w.b[0] - w.a[0], dd = w.b[1] - w.a[1], k = .18; return <path key={i} d={`M${P(...w.a)} Q${P(mx - dd * k, md + dx * k)} ${P(...w.b)}`} fill="none" stroke={C.wire} strokeWidth={w.pwr ? 1.3 : 1} strokeDasharray={w.pwr ? '5 3' : undefined} opacity=".75" />; })}
      {f === 0 && <><polyline points={[P(2.0, -4.0), P(2.0, -1.0), P(3.9, -.4)].join(' ')} fill="none" stroke={C.pwr} strokeWidth="2.6" /><text x={X(2.05)} y={Y(-3.6)} fontSize="9.5" fill={C.pwr}>Service cable from the pole</text>
        <polyline points={[P(3.9, -.2), P(4.6, .5), P(4.6, 6.0)].join(' ')} fill="none" stroke={C.pwr} strokeWidth="2.2" /><polyline points={[P(8.6, -2.3), P(6.2, -2.6), P(4.75, -2.6), P(4.75, 6.0), P(4.4, 6.0)].join(' ')} fill="none" stroke={C.earth} strokeWidth="1.4" strokeDasharray="6 4" /></>}
      {f === 1 && <polyline points={[P(4.4, 6.0), P(5.6, 4.15)].join(' ')} fill="none" stroke={C.pwr} strokeWidth="2.2" />}
      {f !== 2 && <circle cx={X(4.4)} cy={Y(6.0)} r="5" fill={C.pwr} />}
      {sh.E.filter(o => !o.plumb).map((o, i) => <Sym key={i} o={o} />)}
    </g>}
    {show.plumb && sh.E.filter(o => o.plumb).map((o, i) => <Sym key={'p' + i} o={o} />)}
    {/* title block */}
    <g transform={`translate(${X(10.9)},${Y(-4.4)})`}><rect x="-300" y="-54" width="300" height="54" fill={C.bg} stroke={C.note} strokeWidth="1" /><text x="-290" y="-34" fontSize="13" fill="#fff" fontWeight="700">OUR HOME · {SHEETS[f][1].toUpperCase()}</text><text x="-290" y="-17" fontSize="10" fill={C.note}>Water, drainage and wiring · renovation plan</text><text x="-290" y="-5" fontSize="9" fill={C.note}>Indicative layout · Dec 2026 · grid squares are 1 m</text></g>
  </svg>;
}

function count(data) {
  const all = [0, 1, 2].flatMap(f => data.sheets[f].E), c = t => all.filter(o => o.t === t).length, bp = W.DS.new.BP;
  return {
    elec: [['Ceiling light points', c('lt') + c('pend')], ['Wall and outdoor lights', c('wl')], ['Ceiling fan points', c('fan')], ['Exhaust fans', c('exh')], ['6 A sockets', c('s6')], ['16 A power sockets', c('s16')], ['AC points', c('ac')], ['Geyser points', c('geyser')], ['Switchboards', c('sb')], ['Two-way switches at beds', c('sw2')]],
    plumb: [['WCs', bp.filter(o => o.k === 'wc').length], ['Wash basins', bp.filter(o => o.k === 'basin').length], ['Showers with floor traps', bp.filter(o => o.k === 'shower').length], ['Sinks (kitchen, wash area)', bp.filter(o => o.k === 'sink').length], ['Geysers', c('geyser')], ['Outdoor and service taps', Object.values(TAPS).flat().length], ['Soil and waste stacks', 5], ['Gully traps', 2], ['Inspection chambers', UG.ic.length], ['Rain-water pipes', RWP.length]]
  };
}

export default function Blueprint() {
  const data = useData();
  const [f, setF] = useState('0'), [show, setShow] = useState({ plumb: true, elec: true }), [z, setZ] = useState(1);
  const box = useRef(); const [dim, setDim] = useState([1000, 700]);
  useEffect(() => { const el = box.current; if (!el) return; const ro = new ResizeObserver(() => setDim([el.clientWidth, el.clientHeight])); ro.observe(el); return () => ro.disconnect(); }, [!!data]);
  useEffect(() => { const k = e => { if (e.key === 'Escape') set({ bp: false }); }; addEventListener('keydown', k); document.body.classList.add('modal-open'); return () => { removeEventListener('keydown', k); document.body.classList.remove('modal-open'); }; }, []);
  if (!data) return null;
  const n = count(data), used = new Set([0, 1, 2].flatMap(ff => data.sheets[ff].E.map(o => o.c)).filter(Boolean).flatMap(s => s.split(' ')));
  return <div className="modal bp" role="dialog" aria-modal="true" aria-label="Blueprint">
    <div className="m-head">
      <h2>Blueprint <span>water, drainage and wiring</span></h2>
      <button className="m-x" aria-label="Close the blueprint" onClick={() => set({ bp: false })}>×</button>
    </div>
    <div className="m-bar">
      <div className="seg" role="group" aria-label="Sheet">{SHEETS.map(([k, t]) => <button key={k} aria-pressed={f === k} onClick={() => setF(k)}>{t}</button>)}</div>
      <label><input type="checkbox" checked={show.plumb} onChange={e => setShow({ ...show, plumb: e.target.checked })} />Water & drainage</label>
      <label><input type="checkbox" checked={show.elec} onChange={e => setShow({ ...show, elec: e.target.checked })} />Electrical</label>
      <div className="seg zoom" role="group" aria-label="Zoom"><button onClick={() => setZ(Math.max(.6, z / 1.25))} aria-label="Zoom out">−</button><button onClick={() => setZ(1)}>Fit</button><button onClick={() => setZ(Math.min(4, z * 1.25))} aria-label="Zoom in">+</button></div>
      <button className="ghost" onClick={() => print()}>Print / save PDF</button>
    </div>
    <div className="bp-body">
      <div className="bp-canvas" ref={box}><div style={{ width: Math.round(z * (innerWidth < 900 ? dim[0] : Math.min(dim[0], (dim[1] - 4) * 17.6 / 23.6))) + 'px' }}><Sheet data={data} f={+f} show={show} /></div></div>
      <div className="bp-side">
        <h3>Key</h3>
        <ul className="key">
          {show.plumb && <>
            <li><i style={{ borderTop: `3px solid ${C.cold}` }} />Cold water (CPVC)</li>
            <li><i style={{ borderTop: `3px dashed ${C.hot}` }} />Hot water from the geyser</li>
            <li><i style={{ borderTop: `3px dashed ${C.soil}` }} />Soil and waste pipes</li>
            <li><i style={{ borderTop: `4px solid ${C.soil}` }} />Underground drain, to the septic tank</li>
            <li><i style={{ borderTop: `3px dashed ${C.rise}` }} />Pump line up to the tanks</li>
            <li><i style={{ borderTop: `3px dotted ${C.rain}` }} />Rain water</li>
            <li><b className="ksym" style={{ borderColor: C.soil, borderRadius: '50%' }} />Stack (S1–S4, W1) · ☐ inspection chamber</li>
          </>}
          {show.elec && <>
            <li><b className="ksym" style={{ background: '#fff' }} />Switchboard, with its circuits</li>
            <li>⊗ Light point · ◐ wall light · ✳ fan · ▣ exhaust fan</li>
            <li>◠ 6 A socket · <span style={{ color: C.pwr }}>◠</span> 16 A power socket</li>
            <li><span className="tag">AC</span> AC point · <span className="tag">G</span> geyser point</li>
            <li><i style={{ borderTop: `2px solid ${C.wire}` }} />Wiring from the switchboard</li>
            <li><i style={{ borderTop: `3px solid ${C.pwr}` }} />Mains, feeder, <span style={{ color: C.earth }}>earthing</span></li>
          </>}
        </ul>
        <h3>Water and drainage</h3>
        <p>Two 1,000 L tanks sit on the stair room. A pump line rises through the stair shaft and the down-take comes back down beside it, with a valve on each floor. First-floor pipes in the new wing run under its slab, in the open courtyard, so they are easy to reach. Every WC drains into a 110 mm stack. The stacks of the bathrooms above and below line up, then join underground drains with inspection chambers that lead to the septic tank and soak pit in the back yard.</p>
        <table className="bpt"><tbody>{n.plumb.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody></table>
        <p className="small">Sizes: down-take 32 mm, branches 25 mm, fixture pipes 15–20 mm CPVC; soil 110 mm, waste 75/50 mm, underground 110–160 mm uPVC SWR; rain-water pipes 110 mm.</p>
        <h3>Electrical</h3>
        <p>The meter and main switch are on the front wall by the verandah. The main board (MDB) is in the family hall, with the inverter beside it, and a feeder runs up to the first-floor board (SDB-1). Each room has a switchboard by its door, every bed has a two-way switch, and each geyser and AC gets its own circuit. Two earth pits are in the front yard.</p>
        <table className="bpt"><tbody>{n.elec.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody></table>
        <h3>Circuits</h3>
        <table className="bpt circ"><thead><tr><th>No.</th><th>What it feeds</th><th>MCB</th><th>Wire</th></tr></thead>
          <tbody>{Object.entries(CIRC).filter(([k]) => used.has(k) || k === 'C12').map(([k, v]) => <tr key={k}><td>{k}</td><td>{v[0]}{v[3] ? ' · on inverter' : ''}</td><td>{v[1]}</td><td>{v[2]}</td></tr>)}</tbody></table>
        <p className="small">Incoming: 10 mm² copper to a 63 A double-pole MCB with a 30 mA RCCB. Use FR-grade copper wire, ISI-marked MCBs and modular switches, and a separate green earth wire to every socket.</p>
        <p className="note">This is a planning layout, drawn from the 3D model, for discussion and costing. Your licensed electrician and plumber should check it on site and make the final drawings, following IS 732 for wiring and the National Building Code for plumbing. Confirm the septic-tank size and the soak-pit distance from any well or borewell with them.</p>
      </div>
    </div>
  </div>;
}
