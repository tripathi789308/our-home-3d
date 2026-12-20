// The 3D view: react-three-fiber canvas with image-based lighting, ambient occlusion, bloom for lamps at night,
// orbit controls for the dollhouse views and the drone camera for the flight.
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import { EffectComposer, N8AO, Bloom, ToneMapping, SMAA } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as W from './world.js';
import { sample, EYE } from './flight.js';
import { S, set, useStore, on, subscribe } from './store.js';

export const MOBILE = matchMedia('(max-width: 900px), (pointer: coarse)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const D = () => W.DS[S.design];
const dirOf = (yaw, pitch) => { const y = yaw * Math.PI / 180, p = pitch * Math.PI / 180; return new THREE.Vector3(Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)); };
export const cam = { pos: new THREE.Vector3(), yaw: 0 };   // read by the minimap

/* lighting environment, sky, fog; re-applied on day/night */
function Atmosphere() {
  const { gl, scene, invalidate } = useThree();
  const mode = useStore(s => s.mode);
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
    scene.fog = new THREE.Fog('#e4eaec', 75, 180);
    pm.dispose();
  }, []);
  useEffect(() => {
    const night = mode === 'night';
    scene.background = night ? W.SKY.night : W.SKY.day;
    scene.environmentIntensity = night ? .05 : .75;
    scene.fog.color.set(night ? '#0b1226' : '#e6ebec');
    W.setNight(night);
    gl.shadowMap.needsUpdate = true; invalidate();
  }, [mode]);
  return null;
}

/* applies the design / view / options to the world whenever they change */
function Sync() {
  const { gl, camera, invalidate } = useThree();
  const design = useStore(s => s.design), view = useStore(s => s.view), furn = useStore(s => s.furn), trail = useStore(s => s.trail), flying = useStore(s => s.flying), mode = useStore(s => s.mode), sel = useStore(s => s.sel);
  useEffect(() => {
    const d = W.useDesign(design);
    W.showFloors(d, flying ? 'fly' : view);
    W.applyCut(flying ? -1 : W.activeOf(view), furn);
    W.trailVisible(d, view, trail, flying);
    W.refreshLights(d, { night: mode === 'night', view, flying, cam: camera.position, room: null });
    gl.shadowMap.needsUpdate = true; invalidate();
  }, [design, view, furn, trail, flying, mode]);
  const prevSel = useRef(null);
  useEffect(() => {
    const d = D();
    for (const id of [prevSel.current]) { const r = id && d.RM[id]; if (r && r.fmat) r.fmat.emissive.set('#000'); }
    const r = sel && d.RM[sel]; if (r && r.fmat) { r.fmat.emissive.set('#c4522f'); r.fmat.emissiveIntensity = .3; }
    prevSel.current = sel; invalidate();
  }, [sel, design]);
  return null;
}

/* room labels and flight pins (HTML, only on the floor being looked at) */
function Labels() {
  const design = useStore(s => s.design), view = useStore(s => s.view), labels = useStore(s => s.labels), trail = useStore(s => s.trail), flying = useStore(s => s.flying), sel = useStore(s => s.sel);
  if (flying) return null;
  const d = W.DS[design], lf = W.floorOf(view);
  if (lf === undefined) return null;
  return <>
    {labels && d.ROOMS.filter(r => r.f === lf && !r.nolabel).map(r =>
      <Html key={design + r.id} position={r.lblPos} center zIndexRange={[30, 0]}>
        <div className={'lbl' + (sel === r.id ? ' on' : '')} onPointerDown={e => e.stopPropagation()} onClick={e => { e.stopPropagation(); set({ sel: r.id }); }}>{r.name}<small>{r.size}</small></div>
      </Html>)}
    {trail && d.TRAIL.filter(s => s.fl === lf || (lf === 0 && s.fl < 0)).map(s => {
      const ch = d.flight.chapters.findIndex(c => c.i === s.i);
      return <Html key={design + 'p' + s.i} position={s.pinPos} center zIndexRange={[40, 0]}>
        <button className="pin" title={s.n} aria-label={`Fly to ${s.n}`} onPointerDown={e => e.stopPropagation()} onClick={e => { e.stopPropagation(); startFlight(ch, true); }}>{ch + 1}</button>
      </Html>;
    })}
  </>;
}

/* camera: orbit + tweens for the dollhouse views, drone flight when flying */
let controlsRef = null, saved = null;
export function startFlight(chapter = 0, approach = false) {
  const d = D(), c = d.flight.chapters[Math.max(0, Math.min(d.flight.chapters.length - 1, chapter))];
  const t = chapter <= 0 && !approach ? 0 : Math.max(0, c.t - (approach ? 3.5 : 0));
  set({ flying: true, playing: true, t, sel: null, chapter: Math.max(0, chapter) });
  flightT.v = t; look.yaw = look.pitch = 0;
}
export const flightT = { v: 0 };
const look = { yaw: 0, pitch: 0, drag: null };

function Rig() {
  const { camera, gl, invalidate, size } = useThree();
  const ctl = useRef(), tw = useRef(null), out = useRef({}), lastUi = useRef(0), lastLights = useRef(0), wasFlying = useRef(false);
  const flying = useStore(s => s.flying);
  controlsRef = ctl;
  const presetFor = v => { if (S.top && v !== 'out') { const y = W.L[W.floorOf(v)]; return [[12.5, y + 28, -10.98], [12.5, y, -11]]; } return W.PRE[v]; };
  const flyTo = (pos, tgt, ms = 800) => {
    const P = new THREE.Vector3(...pos), T = new THREE.Vector3(...tgt);
    if (size.width < size.height) P.sub(T).multiplyScalar(1.6).add(T);
    tw.current = { p0: camera.position.clone(), t0: ctl.current.target.clone(), P, T, s: performance.now(), ms: reduced ? 0 : ms }; invalidate();
  };
  useEffect(() => on('preset', ({ view, jump }) => { const p = presetFor(view); if (jump) { camera.position.set(...p[0]); ctl.current.target.set(...p[1]); if (size.width < size.height) camera.position.sub(ctl.current.target).multiplyScalar(1.6).add(ctl.current.target); ctl.current.update(); invalidate(); } else flyTo(p[0], p[1]); }), [size]);
  useEffect(() => on('focus', ({ id }) => {
    const r = D().RM[id]; if (!r) return; const t = r.lblPos;
    if (S.top) flyTo([t.x, t.y + 14, t.z + .02], [t.x, t.y, t.z]); else flyTo([t.x + 1.5, t.y + 9, t.z + 7.5], [t.x, t.y, t.z]);
  }), []);
  useEffect(() => {
    if (flying && !wasFlying.current) { saved = { pos: camera.position.clone(), tgt: ctl.current.target.clone() }; camera.fov = MOBILE ? 76 : 68; camera.updateProjectionMatrix(); }
    if (!flying && wasFlying.current && saved) { camera.position.copy(saved.pos); ctl.current.target.copy(saved.tgt); camera.fov = 42; camera.updateProjectionMatrix(); ctl.current.update(); const f = document.getElementById('fade'); if (f) f.style.opacity = 0; }
    wasFlying.current = flying; invalidate();
  }, [flying]);
  // look around with a drag while flying; wheel zooms
  useEffect(() => {
    const el = gl.domElement;
    const down = e => { if (!S.flying) return; look.drag = { x: e.clientX, y: e.clientY, yaw: look.yaw, pitch: look.pitch }; el.setPointerCapture(e.pointerId); };
    const move = e => { if (!S.flying || !look.drag) return; const k = MOBILE ? .3 : .2; look.yaw = look.drag.yaw - (e.clientX - look.drag.x) * k; look.pitch = Math.max(-60, Math.min(60, look.drag.pitch + (e.clientY - look.drag.y) * k)); invalidate(); };
    const up = () => { look.drag = null; };
    const wheel = e => { if (!S.flying) return; e.preventDefault(); camera.fov = Math.max(35, Math.min(95, camera.fov + e.deltaY * .04)); camera.updateProjectionMatrix(); invalidate(); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('wheel', wheel, { passive: false });
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('wheel', wheel); };
  }, []);
  // picking rooms in floor views
  useEffect(() => {
    const el = gl.domElement, ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let dn = null;
    const pd = e => { dn = [e.clientX, e.clientY]; };
    const pu = e => {
      if (S.flying || !dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6) return; const f = W.floorOf(S.view); if (f === undefined) return;
      const rc = el.getBoundingClientRect(); pt.set((e.clientX - rc.left) / rc.width * 2 - 1, -(e.clientY - rc.top) / rc.height * 2 + 1); ray.setFromCamera(pt, camera);
      const vis = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
      const d = D(), hit = ray.intersectObject(d.FL[f], true).find(h => vis(h.object) && !h.object.isLine);
      if (!hit) { set({ sel: null }); return; }
      const p = hit.point.clone().addScaledVector(ray.ray.direction, -.06);
      const r = W.roomAt(f, p.x - W.HX, -p.z - W.HD, d.ROOMS) || W.roomAt(f, hit.point.x - W.HX, -hit.point.z - W.HD, d.ROOMS);
      set({ sel: r && !r.nolabel ? r.id : null });
    };
    el.addEventListener('pointerdown', pd); el.addEventListener('pointerup', pu);
    return () => { el.removeEventListener('pointerdown', pd); el.removeEventListener('pointerup', pu); };
  }, []);
  useEffect(() => subscribe(() => invalidate()), []);
  useEffect(() => { const p = presetFor(S.view); camera.position.set(...p[0]); ctl.current.target.set(...p[1]); if (size.width < size.height) camera.position.sub(ctl.current.target).multiplyScalar(1.6).add(ctl.current.target); ctl.current.update(); invalidate(); }, []);

  useFrame((state, dt) => {
    dt = Math.min(dt, .1);
    if (tw.current && !S.flying) {
      const a = tw.current, u = a.ms ? Math.min(1, (performance.now() - a.s) / a.ms) : 1, e = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
      camera.position.lerpVectors(a.p0, a.P, e); ctl.current.target.lerpVectors(a.t0, a.T, e); ctl.current.update();
      if (u >= 1) tw.current = null; invalidate();
    }
    if (!S.flying) { cam.pos.copy(camera.position); return; }
    const d = D(), F = d.flight;
    if (S.playing) {
      flightT.v += dt * S.speed;
      if (!look.drag) { look.yaw *= Math.exp(-dt * 1.2); look.pitch *= Math.exp(-dt * 1.2); }
      if (flightT.v >= F.T) { flightT.v = F.T; set({ playing: false }); }
      invalidate();
    }
    const s = sample(F, flightT.v, out.current);
    camera.position.copy(s.pos);
    camera.lookAt(s.pos.clone().add(dirOf(s.yaw + look.yaw, s.pitch + look.pitch)));
    cam.pos.copy(s.pos); cam.yaw = s.yaw + look.yaw;
    const f = document.getElementById('fade'); if (f) f.style.opacity = s.fade;
    const now = performance.now();
    if (now - lastUi.current > 120) { lastUi.current = now; set({ t: flightT.v, chapter: s.chapter }); drawMini(document.getElementById('mini')); }
    if (now - lastLights.current > 400) {
      lastLights.current = now; const ch = F.chapters[s.chapter], st = ch && d.TRAIL[ch.i];
      W.refreshLights(d, { night: S.mode === 'night', view: S.view, flying: true, cam: camera.position, room: st && st.room });
    }
    W.POOL[0].position.copy(camera.position);
  });
  return <OrbitControls ref={ctl} makeDefault enabled={!flying} enableDamping dampingFactor={.1} maxPolarAngle={Math.PI * .495} minDistance={2} maxDistance={90} onChange={() => invalidate()} />;
}

function Effects() {
  const night = useStore(s => s.mode) === 'night';
  return <EffectComposer multisampling={MOBILE ? 0 : 4} enableNormalPass={false}>
    <N8AO aoRadius={.85} distanceFalloff={.7} intensity={MOBILE ? 2.2 : 2.8} quality={MOBILE ? 'performance' : 'medium'} halfRes={MOBILE} color="#1a1410" />
    <Bloom mipmapBlur luminanceThreshold={1.05} luminanceSmoothing={.25} intensity={night ? .85 : 0} />
    <ToneMapping mode={ToneMappingMode.AGX} />
    {MOBILE ? <SMAA /> : <></>}
  </EffectComposer>;
}

export default function Viewer() {
  const ready = useStore(s => s.ready);
  return <Canvas id="view" shadows="soft" flat dpr={[1, MOBILE ? 1.4 : 2]} frameloop="demand"
    gl={{ antialias: false, powerPreference: 'high-performance', stencil: false, preserveDrawingBuffer: false }}
    camera={{ fov: 42, near: .05, far: 420, position: [-2.5, 14.5, 17] }}
    onCreated={({ gl }) => { gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true; window.__gl = gl; }}>
    {ready && <>
      <primitive object={W.root} />
      <Atmosphere /><Sync /><Rig /><Labels /><Effects />
    </>}
  </Canvas>;
}

/* little map of the current floor during the flight */
const MB = { x0: -9.5, x1: 11.5, d0: -6, d1: 19 };
export function drawMini(canvas) {
  if (!canvas) return; const d = D(), c = canvas.getContext('2d'), dpr = Math.min(devicePixelRatio, 2), cw = canvas.clientWidth, ch = canvas.clientHeight;
  if (canvas.width !== Math.round(cw * dpr)) { canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); }
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, cw, ch);
  const s = Math.min(cw / (MB.x1 - MB.x0), ch / (MB.d1 - MB.d0)), ox = (cw - (MB.x1 - MB.x0) * s) / 2, oy = (ch - (MB.d1 - MB.d0) * s) / 2, X = x => ox + (x - MB.x0) * s, Y = dd => oy + (MB.d1 - dd) * s;
  const y = cam.pos.y - EYE, f = y < L1() - .3 ? 0 : y < L2() - .3 ? 1 : 2;
  const chap = d.flight.chapters[S.chapter], cur = chap && d.TRAIL[chap.i];
  c.fillStyle = 'rgba(255,250,243,.92)'; c.fillRect(0, 0, cw, ch);
  c.strokeStyle = '#b08b70'; c.lineWidth = 1; c.strokeRect(X(3.77 - W.HX), Y(21.9 - W.HD), (18.4 - 3.77) * s, 22 * s);
  for (const r of d.ROOMS) {
    if (r.f !== f || (r.id === 'terr' && f !== 2)) continue;
    for (const q of r.r) { c.fillStyle = cur && r.id === cur.room ? '#f2b594' : r.id === 'under' ? '#e9e2d6' : '#efe6d8'; c.fillRect(X(q[0]), Y(q[3]), (q[2] - q[0]) * s, (q[3] - q[1]) * s); c.strokeStyle = '#6d5d51'; c.strokeRect(X(q[0]), Y(q[3]), (q[2] - q[0]) * s, (q[3] - q[1]) * s); }
  }
  const px = cam.pos.x - W.HX, pd = -cam.pos.z - W.HD, a = cam.yaw * Math.PI / 180;
  c.fillStyle = 'rgba(178,67,42,.28)'; c.beginPath(); c.moveTo(X(px), Y(pd)); c.arc(X(px), Y(pd), 26, -Math.PI / 2 + a - .5, -Math.PI / 2 + a + .5); c.closePath(); c.fill();
  c.fillStyle = '#b2432a'; c.beginPath(); c.arc(X(px), Y(pd), 4.5, 0, 7); c.fill();
  c.fillStyle = '#2b211b'; c.font = '600 11px Hind,system-ui,sans-serif'; c.fillText(W.FLOOR_NAMES[f], 6, ch - 6);
}
const L1 = () => W.L[1], L2 = () => W.L[2];
