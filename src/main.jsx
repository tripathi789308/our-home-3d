// Entry: show the page at once, build the 3D house in the next moment, then start the app.
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import * as W from './world.js';
import { S, set, subscribe, emit } from './store.js';
import { startFlight, flightT } from './Viewer.jsx';

const hot = window.claude?.hot;
function boot(saved = {}) {
  const hash = location.hash.slice(1);
  const st = {};
  for (const k of ['top', 'labels', 'furn', 'trail']) if (typeof saved[k] === 'boolean') st[k] = saved[k];
  if (saved.mode === 'night') st.mode = 'night';
  st.design = hash === 'today' ? 'now' : hash === 'plan' ? 'new' : saved.design === 'now' ? 'now' : 'new';
  st.view = ['out', 'f0', 'f1', 'f2'].includes(saved.view) ? saved.view : 'out';
  set(st);
  createRoot(document.getElementById('root')).render(<App />);
  setTimeout(() => {
    try { W.build(); }
    catch (e) { const m = document.getElementById('msg'); if (m) m.textContent = 'The 3D view could not start: ' + e.message; throw e; }
    set({ ready: true });
    window.__booted = true; clearTimeout(window.__bootTimer);
    requestAnimationFrame(() => {
      if (saved.sel) set({ sel: saved.sel });
      if (hash === 'walk' || hash === 'fly') startFlight(0);
    });
  }, 40);
  // keep the view across a page reload
  subscribe(() => hot?.snapshot?.(() => ({ design: S.design, view: S.view, mode: S.mode, top: S.top, labels: S.labels, furn: S.furn, trail: S.trail, sel: S.sel })));
}
hot?.ready ? hot.ready(boot) : boot(hot?.data ?? {});
window.__app = { S, set, emit, startFlight, W, seek: t => { flightT.v = t; set({ t }); } };
