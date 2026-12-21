// Gallery: renders of the renovation plan, with a full-screen viewer (arrows, swipe, keyboard).
import React, { useEffect, useState, useRef } from 'react';
import { set } from './store.js';

export const PICS = [
  ['front-day', 'Front from the road, by day', 'Outside'],
  ['front-night', 'Front at night, with the balcony lights and the centre window', 'Outside'],
  ['centre-night', 'Centre window and balcony lights, close up', 'Outside'],
  ['corner-day', 'Corner view from the road', 'Outside'],
  ['corner-night', 'Corner view at night', 'Outside'],
  ['balcony-night', 'On the front balcony at night', 'Outside'],
  ['aerial', 'The whole plot from above', 'Outside'],
  ['courtyard', 'Covered courtyard under the new wing, cow shed at the end', 'Outside'],
  ['cowshed', 'Cow shed and fodder store', 'Outside'],
  ['plan-ground', 'Ground floor plan, road on the left', 'Plans'],
  ['plan-first', 'First floor plan, road on the left', 'Plans'],
  ['verandah', 'Verandah', 'Ground floor'],
  ['guest', 'Guest sitting room', 'Ground floor'],
  ['hall', 'Family sitting hall', 'Ground floor'],
  ['bed1', 'Bedroom 1', 'Ground floor'],
  ['bath1', 'Bathroom 1, larger', 'Ground floor'],
  ['sit', 'Sitting and dining hall, first floor', 'First floor'],
  ['open', 'Open hall, kept empty, looking into the kitchen', 'First floor'],
  ['kitchen', 'Kitchen', 'First floor'],
  ['pooja', 'Pooja room', 'First floor'],
  ['bed3', 'Bedroom 3 with the big arched window', 'First floor'],
  ['bed6', 'Bedroom 6', 'First floor'],
  ['bed5', 'Bedroom 5', 'First floor'],
  ['terrace', 'Roof terrace', 'Terrace'],
  ['today-front', 'Today: the house as it is now', 'Before']
];
const base = () => (typeof window !== 'undefined' && window.GALLERY_BASE) || '';
export const src = (k, thumb) => base() + 'gallery/' + (thumb ? 't/' : '') + k + '.jpg';

export default function Gallery() {
  const [i, setI] = useState(-1);
  const tx = useRef(null);
  const close = () => set({ gal: false });
  useEffect(() => {
    const k = e => {
      if (e.key === 'Escape') { if (i >= 0) setI(-1); else close(); }
      if (i >= 0 && e.key === 'ArrowRight') setI((i + 1) % PICS.length);
      if (i >= 0 && e.key === 'ArrowLeft') setI((i - 1 + PICS.length) % PICS.length);
    };
    addEventListener('keydown', k); document.body.classList.add('modal-open');
    return () => { removeEventListener('keydown', k); document.body.classList.remove('modal-open'); };
  }, [i]);
  const groups = [...new Set(PICS.map(p => p[2]))];
  return <div className="modal gal" role="dialog" aria-modal="true" aria-label="Gallery">
    <div className="m-head"><h2>Gallery <span>{PICS.length} views of the renovation plan</span></h2><button className="m-x" aria-label="Close the gallery" onClick={close}>×</button></div>
    <div className="gal-body">
      {groups.map(g => <section key={g}><h3>{g}</h3><div className="gal-grid">
        {PICS.map((p, k) => p[2] !== g ? null : <button key={p[0]} className="gal-item" onClick={() => setI(k)}><img src={src(p[0], 1)} alt={p[1]} loading="lazy" /><span>{p[1]}</span></button>)}
      </div></section>)}
    </div>
    {i >= 0 && <div className="lightbox" onTouchStart={e => { tx.current = e.touches[0].clientX; }} onTouchEnd={e => { if (tx.current == null) return; const dx = e.changedTouches[0].clientX - tx.current; if (Math.abs(dx) > 40) setI((i + (dx < 0 ? 1 : -1) + PICS.length) % PICS.length); tx.current = null; }}>
      <img src={src(PICS[i][0])} alt={PICS[i][1]} />
      <p><b>{i + 1} / {PICS.length}</b> {PICS[i][1]}</p>
      <button className="lb-prev" aria-label="Previous picture" onClick={() => setI((i - 1 + PICS.length) % PICS.length)}>‹</button>
      <button className="lb-next" aria-label="Next picture" onClick={() => setI((i + 1) % PICS.length)}>›</button>
      <button className="m-x lb-x" aria-label="Close the picture" onClick={() => setI(-1)}>×</button>
    </div>}
  </div>;
}
