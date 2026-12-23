import React, { useEffect, useRef } from 'react';
import { RING_BANDS } from '../../data/j1407bBands';

const colors = { bright: '#ffdf9c', mid: '#d7ab6f', dark: '#94704b' };

export default function RingDiagram({ lang, onClose }) {
  const dialog = useRef(null);
  const uz = lang === 'uz';
  useEffect(() => { dialog.current?.showModal(); }, []);
  const bands = RING_BANDS.map(b => (
    <circle key={b.inner} r={(b.inner + b.outer) / 2} fill="none" stroke={colors[b.tint]}
      strokeOpacity={b.density} strokeWidth={b.outer - b.inner} />
  ));
  return (
    <dialog ref={dialog} onCancel={onClose} aria-labelledby="ring-heading"
      className="m-auto w-[min(92vw,40rem)] rounded-2xl bg-slate-950 text-white p-5 backdrop:bg-black/80">
      <div className="flex justify-between items-center gap-4">
        <h2 id="ring-heading">{uz ? 'J1407b halqa modeli' : 'J1407b ring model'}</h2>
        <button autoFocus onClick={onClose} aria-label={uz ? 'Yopish' : 'Close'}>✕</button>
      </div>
      <svg viewBox="-13 -7 26 14" role="img" aria-label={uz ? 'Oraliqlari ko‘rinadigan konsentrik halqalar' : 'Concentric rings with gaps'}>
        <defs>
          <clipPath id="cz-ring-front"><rect x="-13" y="0" width="26" height="13"/></clipPath>
          <radialGradient id="cz-planet" cx="28%" cy="28%"><stop stopColor="#ffe6b2"/><stop offset="1" stopColor="#805331"/></radialGradient>
        </defs>
        <g transform="rotate(-12)">
          <g transform="scale(1 .38)">{bands}</g>
          <circle r="1" fill="url(#cz-planet)"/>
          <g transform="scale(1 .38)" clipPath="url(#cz-ring-front)">{bands}</g>
        </g>
      </svg>
      <p className="text-sm text-slate-300">{uz ? 'Halqalar 2007-yilda kuzatilgan yulduz xiralashuvining taxminiy modelidir. O‘lchamlar ko‘rgazmali.' : 'An illustrative ring model for the dimming observed in 2007. Dimensions are schematic.'}</p>
    </dialog>
  );
}
