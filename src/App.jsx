// Page UI in React: toolbar, drone-flight controls with room chapters, room card, minimap and the side panel.
import React, { useEffect, useRef, useState, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import * as W from './world.js';
import Viewer, { startFlight, flightT, drawMini, MOBILE } from './Viewer.jsx';
import { S, set, useStore, emit } from './store.js';
import Blueprint from './Blueprint.jsx';
import Gallery from './Gallery.jsx';

const D = d => W.DS[d];
const fmt = t => { t = Math.max(0, Math.round(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };

function Seg({ items, value, onPick, label }) {
  return <div className="seg" role="group" aria-label={label}>
    {items.map(([k, txt]) => <button key={k} aria-pressed={value === k} onClick={() => onPick(k)}>{txt}</button>)}
  </div>;
}

function Toolbar() {
  const s = useStore(x => x);
  const pickView = v => { set({ view: v, sel: null }); emit('preset', { view: v }); };
  return <div className="tools" id="tools">
    <Seg label="Version" value={s.design} onPick={k => { set({ design: k, sel: null }); }} items={[['now', 'Today'], ['new', 'Renovation plan']]} />
    <Seg label="View" value={s.view} onPick={pickView} items={[['out', 'Outside'], ['f0', 'Ground'], ['f1', 'First'], ['f2', 'Terrace']]} />
    <Seg label="Light" value={s.mode} onPick={k => set({ mode: k })} items={[['day', 'Day'], ['night', 'Night']]} />
    <button className="primary" onClick={() => { const d = D(s.design), c = s.sel ? d.flight.chapters.findIndex(c => d.TRAIL[c.i].room === s.sel) : -1; startFlight(c >= 0 ? c : 0, c >= 0); }}>▶ Drone flight</button>
    <button className="ghost" onClick={() => { set({ design: 'new', bp: true }); }}>Blueprint</button>
    <button className="ghost" onClick={() => set({ gal: true })}>Gallery</button>
    <div className="opts">
      <label><input type="checkbox" checked={s.top} onChange={e => { set({ top: e.target.checked }); const v = s.view === 'out' && e.target.checked ? 'f0' : s.view; set({ view: v }); emit('preset', { view: v }); }} />Top-down</label>
      <label><input type="checkbox" checked={s.labels} onChange={e => set({ labels: e.target.checked })} />Labels</label>
      <label><input type="checkbox" checked={s.furn} onChange={e => set({ furn: e.target.checked })} />Furniture</label>
      <label><input type="checkbox" checked={s.trail} onChange={e => set({ trail: e.target.checked })} />Flight path</label>
    </div>
  </div>;
}

function FlightBar() {
  const s = useStore(x => x), d = D(s.design), F = d.flight, ch = F.chapters[s.chapter], st = ch && d.TRAIL[ch.i], room = st && st.room && d.RM[st.room];
  const jump = k => { k = Math.max(0, Math.min(F.chapters.length - 1, k)); flightT.v = F.chapters[k].t; set({ t: flightT.v, chapter: k }); };
  useEffect(() => {
    const key = e => {
      if (e.target.closest && e.target.closest('input,textarea')) return;
      if (e.key === ' ') { e.preventDefault(); set({ playing: !S.playing }); }
      else if (e.key === 'ArrowRight') jump(S.chapter + 1); else if (e.key === 'ArrowLeft') jump(S.chapter - 1); else if (e.key === 'Escape') set({ flying: false, playing: false });
    };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, []);
  return <div className="tools walk" id="wtools">
    <button className="icon" aria-label="End the flight" onClick={() => set({ flying: false, playing: false })}>✕</button>
    <button className="icon" aria-label="Previous room" onClick={() => jump(s.chapter - 1)}>◀</button>
    <button className="icon play" aria-label={s.playing ? 'Pause' : 'Play'} onClick={() => { if (!s.playing && flightT.v >= F.T - .05) flightT.v = 0; set({ playing: !s.playing }); }}>{s.playing ? '❚❚' : '▶'}</button>
    <button className="icon" aria-label="Next room" onClick={() => jump(s.chapter + 1)}>▶▶</button>
    <div id="w-name" aria-live="polite"><b>{st ? st.n : ''}</b><small>Room {s.chapter + 1} of {F.chapters.length}{room ? ' · ' + room.size : ''}</small></div>
    <Seg label="Speed" value={s.speed} onPick={k => set({ speed: k })} items={[[.5, '½×'], [1, '1×'], [2, '2×']]} />
    <Seg label="Light" value={s.mode} onPick={k => set({ mode: k })} items={[['day', 'Day'], ['night', 'Night']]} />
  </div>;
}

function Scrubber() {
  const s = { t: useStore(x => x.t), design: useStore(x => x.design), chapter: useStore(x => x.chapter) }, d = D(s.design), F = d.flight, bar = useRef();
  const seek = e => { const rc = bar.current.getBoundingClientRect(), u = Math.max(0, Math.min(1, (e.clientX - rc.left) / rc.width)); flightT.v = u * F.T; set({ t: flightT.v }); };
  const drag = useRef(false);
  return <div className="scrub">
    <div className="track" ref={bar} role="slider" aria-label="Flight position" aria-valuemin={0} aria-valuemax={Math.round(F.T)} aria-valuenow={Math.round(s.t)} tabIndex={0}
      onPointerDown={e => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); seek(e); }} onPointerMove={e => drag.current && seek(e)} onPointerUp={() => drag.current = false}>
      <div className="fill" style={{ width: (s.t / F.T * 100) + '%' }} />
      {F.chapters.map((c, k) => <i key={k} className={k === s.chapter ? 'on' : ''} style={{ left: (c.t / F.T * 100) + '%' }} title={d.TRAIL[c.i].n} />)}
    </div>
    <span className="time">{fmt(s.t)} / {fmt(F.T)}</span>
  </div>;
}

function Mini() { return <canvas id="mini" aria-label="Map of this floor" />; }

function RoomCard() {
  const sel = useStore(x => x.sel), design = useStore(x => x.design);
  const d = D(design), r = sel && d.RM[sel]; if (!r) return null;
  const ch = d.flight.chapters.findIndex(c => d.TRAIL[c.i].room === r.id);
  return <div id="card">
    <button className="x" aria-label="Close" onClick={() => set({ sel: null })}>×</button>
    <h3>{r.name}{r.sub ? <span> ({r.sub})</span> : null}</h3>
    <p className="sz">{r.size} · {r.sizeM}{r.area > 1 ? ` · ≈ ${W.sqft(r.area).toLocaleString('en-IN')} sq ft` : ''}</p>
    <span className="src">{W.FLOOR_NAMES[r.f]} · {design === 'new' ? 'renovation plan' : r.seen ? 'seen in your photos' : 'from your sketch, not in photos'}</span>
    {r.fin && <p className="fin">{r.fin}</p>}
    {r.lt && <p className="fin"><b>Lighting:</b> {r.lt}</p>}
    {r.items.length > 0 && <ul>{r.items.map((i, k) => <li key={k}>{i}</li>)}</ul>}
    {ch >= 0 && <button className="go" onClick={() => startFlight(ch, true)}>Fly into this room</button>}
  </div>;
}

/* the side panel: static text from the page, plus lists React keeps up to date */
function Aside() {
  const ref = useRef(), [slots, setSlots] = useState(null), design = useStore(x => x.design), flying = useStore(x => x.flying);
  useLayoutEffect(() => {
    const tpl = document.getElementById('aside-static'); ref.current.innerHTML = tpl ? tpl.innerHTML : '';
    setSlots({ rooms: ref.current.querySelector('#rooms'), stops: ref.current.querySelector('#stops'), sched: ref.current.querySelector('#sched') });
  }, []);
  useEffect(() => {
    ref.current.querySelectorAll('.only-now').forEach(e => e.hidden = design !== 'now');
    ref.current.querySelectorAll('.only-new').forEach(e => e.hidden = design !== 'new');
  }, [design, slots]);
  const d = D(design), toStage = () => document.getElementById('stage').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  return <aside ref={ref}>
    {slots && slots.rooms && createPortal([0, 1, 2].map(f => { const rs = d.ROOMS.filter(r => r.f === f && !r.nolabel); return rs.length ? <React.Fragment key={f}><h3>{W.FLOOR_NAMES[f]}</h3>
      {rs.map(r => <button key={r.id} onClick={() => { if (S.flying) set({ flying: false, playing: false }); const v = ['f0', 'f1', 'f2'][r.f]; if (S.view !== v) set({ view: v }); set({ sel: r.id }); emit('focus', { id: r.id }); toStage(); }}>
        <span>{r.name}{design === 'now' && !r.seen ? <em>Not in photos</em> : null}</span><span>{r.size}</span></button>)}</React.Fragment> : null; }), slots.rooms)}
    {slots && slots.stops && createPortal(d.flight.chapters.map((c, k) => <li key={k}><button onClick={() => { startFlight(k, true); toStage(); }}><i>{k + 1}</i>{d.TRAIL[c.i].n}</button></li>), slots.stops)}
    {slots && slots.sched && createPortal((() => { const sch = d.ROOMS.filter(r => r.fin); return sch.length ? <table className="stack"><thead><tr><th>Room</th><th>Finishes</th><th>Lighting</th></tr></thead>
      <tbody>{sch.map(r => <tr key={r.id}><td>{r.name}</td><td>{r.fin}</td><td>{r.lt || ''}</td></tr>)}</tbody></table> : null; })(), slots.sched)}
  </aside>;
}

export default function App() {
  const ready = useStore(x => x.ready), flying = useStore(x => x.flying), sel = useStore(x => x.sel), bp = useStore(x => x.bp), gal = useStore(x => x.gal);
  useEffect(() => { document.body.classList.toggle('walking', flying); }, [flying]);
  return <>
    {flying ? <FlightBar /> : <Toolbar />}
    <div className="wrap">
      <section className="stage" id="stage" aria-label="3D model of the house">
        <Viewer />
        {!ready && <p id="msg">Building the 3D house…</p>}
        <div id="fade" />
        {ready && flying && <><Mini /><Scrubber /><p id="whint">{MOBILE ? 'Drag to look around' : 'Drag to look around · space to pause'}</p></>}
        {ready && !flying && sel && <RoomCard />}
        {!flying && <p className="hint">Drag to turn · scroll to zoom · right-drag to move · click a room · orange numbers start the flight there</p>}
      </section>
      {ready ? <Aside /> : <aside />}
    </div>
    {ready && bp && <Blueprint />}
    {gal && <Gallery />}
  </>;
}
