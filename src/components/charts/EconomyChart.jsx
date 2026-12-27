import React, { useState } from 'react';
import { useWidth } from '../../hooks/useWidth';
import { fmtDate } from '../../utils/date';
import { fmtKm } from '../../utils/format';

const HEIGHT = 190, TOP = 16, BOTTOM = 26, LEFT = 34, RIGHT = 70;

// km/L for each full-to-full stretch, with the average as a reference line.
export function EconomyChart({ segments, average }) {
  const [ref, width] = useWidth();
  const [hover, setHover] = useState(null);
  const values = segments.map(s => s.kmPerL);
  const lo = Math.floor(Math.min(...values) - 0.5), hi = Math.ceil(Math.max(...values) + 0.5);
  const step = Math.max(1, Math.ceil((hi - lo) / 4));
  const ticks = []; for (let t = lo; t <= hi; t += step) ticks.push(t);
  const plotW = width - LEFT - RIGHT, plotH = HEIGHT - TOP - BOTTOM;
  const x = (i) => LEFT + (segments.length > 1 ? (i / (segments.length - 1)) * plotW : plotW / 2);
  const y = (v) => TOP + plotH - ((v - lo) / (hi - lo)) * plotH;
  const last = segments.length - 1;
  const short = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });
  const nearest = (e) => {
    const px = e.clientX - ref.current.getBoundingClientRect().left;
    setHover(Math.max(0, Math.min(last, Math.round(((px - LEFT) / plotW) * last))));
  };
  const tip = hover !== null && segments[hover];
  const avgClash = Math.abs(y(average) - y(values[last])) < 18;

  return (
    <div className="chart" ref={ref} onPointerMove={nearest} onPointerLeave={() => setHover(null)}>
      <svg height={HEIGHT} role="img" aria-label={`Fuel economy per tank, averaging ${average.toFixed(1)} km per litre. Each value is in the fill-ups table.`}>
        {ticks.map(t => <g key={t}><line className="grid" x1={LEFT} x2={LEFT + plotW} y1={y(t)} y2={y(t)} /><text x={LEFT - 10} y={y(t) + 4} textAnchor="end">{t}</text></g>)}
        <line x1={LEFT} x2={LEFT + plotW} y1={y(average)} y2={y(average)} stroke="var(--ink-3)" strokeWidth="1.5" strokeDasharray="6 4" />
        {!avgClash && <text x={LEFT + plotW + 10} y={y(average) + 4}>avg {average.toFixed(1)}</text>}
        <polyline points={segments.map((s, i) => `${x(i)},${y(s.kmPerL)}`).join(' ')} fill="none" stroke="var(--series-fuel)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {tip && <line x1={x(hover)} x2={x(hover)} y1={TOP} y2={TOP + plotH} stroke="var(--line-strong)" />}
        <circle cx={x(hover ?? last)} cy={y(values[hover ?? last])} r="5" fill="var(--series-fuel)" stroke="var(--surface)" strokeWidth="2" />
        <text className="strong" x={LEFT + plotW + 10} y={y(values[last]) + 4}>{values[last].toFixed(1)}</text>
        <text x={LEFT} y={HEIGHT - 6}>{short(segments[0].toDate)}</text>
        <text x={LEFT + plotW} y={HEIGHT - 6} textAnchor="end">{short(segments[last].toDate)}</text>
      </svg>
      {tip && (
        <div className="chart-tip" style={{ top: 0, ...(hover <= last / 2 ? { left: x(hover) + 12 } : { right: width - x(hover) + 12 }) }}>
          <b>{fmtDate(tip.toDate)}</b>
          <div><span>Economy</span><span>{tip.kmPerL.toFixed(1)} km/L</span></div>
          <div><span>Distance</span><span>{fmtKm(tip.km)} km</span></div>
          <div><span>Fuel used</span><span>{tip.litres.toFixed(1)} L</span></div>
        </div>
      )}
    </div>
  );
}
