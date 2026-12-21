// A tiny shared store for the app state (design, view, day/night, flight), readable from React and the 3D loop.
import { useSyncExternalStore } from 'react';

const listeners = new Set();
export const S = {
  ready: false, design: 'new', view: 'out', mode: 'day', top: false, labels: true, furn: true, trail: true, sel: null,
  flying: false, playing: false, speed: 1, t: 0, chapter: 0, fade: 0, bp: false, gal: false,
};
export function set(patch) {
  let changed = false;
  for (const k in patch) if (S[k] !== patch[k]) { S[k] = patch[k]; changed = true; }
  if (changed) { snapshot = { ...S }; listeners.forEach(l => l()); }
}
let snapshot = { ...S };
const sub = l => { listeners.add(l); return () => listeners.delete(l); };
export function useStore(sel) { return useSyncExternalStore(sub, () => sel(snapshot)); }
export const subscribe = sub;

/* commands the 3D view listens for (camera moves, jumps in the flight) */
const bus = new EventTarget();
export const emit = (type, detail) => bus.dispatchEvent(new CustomEvent(type, { detail }));
export const on = (type, fn) => { const h = e => fn(e.detail); bus.addEventListener(type, h); return () => bus.removeEventListener(type, h); };
