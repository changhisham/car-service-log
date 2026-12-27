import React, { useState } from 'react';
import { useWidth } from '../../hooks/useWidth';
import { SPEND_GROUPS } from '../../domain/spend';
import { fmtRM } from '../../utils/format';
import { fmtMonth } from '../../utils/date';

const HEIGHT = 210, TOP = 14, BOTTOM = 26, LEFT = 46;

// Clean axis ceiling: 1, 2, 3, 4, 5 or 8 times a power of ten, in 2-4 steps.
function axis(max) {
  const pow = 10 ** Math.floor(Math.log10(Math.max(max, 10)));
  const top = [1, 2, 3, 4, 5, 8, 10].find(m => m * pow >= max) * pow;
  const steps = { 1: 2, 2: 2, 3: 3, 4: 4, 5: 5, 8: 4, 10: 2 }[top / pow];
  return { top, ticks: Array.from({ length: steps + 1 }, (_, i) => (top / steps) * i) };
}

const topRounded = (x, y, w, h) => {
  const r = Math.min(4, h, w / 2);
  return `M${x} ${y + h}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h}Z`;
};

// Stacked monthly columns. months: results of spendForMonth, oldest first.
export function SpendChart({ months, groups = SPEND_GROUPS }) {
  const [ref, width] = useWidth();
  const [hover, setHover] = useState(null);
  const plotH = HEIGHT - TOP - BOTTOM;
  const totals = months.map(m => groups.reduce((s, g) => s + m[g.key], 0));
  const { top, ticks } = axis(Math.max(...totals));
  const band = (width - LEFT) / months.length;
  const bar = Math.min(24, band * 0.6);
  const y = (v) => TOP + plotH - (v / top) * plotH;
  const tip = hover !== null && months[hover];
  const everyLabel = band > 32 ? 1 : 2;

  return (
    <figure>
      {groups.length > 1 && (
        <div className="legend" style={{ marginBottom: 12 }}>
          {groups.map(g => <span key={g.key}><i className="swatch" style={{ background: `var(--series-${g.key})` }} />{g.label}</span>)}
        </div>
      )}
      <div className="chart" ref={ref} onPointerLeave={() => setHover(null)}>
        <svg height={HEIGHT} role="group" aria-label="Spending by month">
          {ticks.map(t => (
            <g key={t}><line className="grid" x1={LEFT} x2={width} y1={y(t)} y2={y(t)} /><text x={LEFT - 10} y={y(t) + 4} textAnchor="end">{t.toLocaleString('en-MY')}</text></g>
          ))}
          {months.map((m, i) => {
            const x = LEFT + band * i + (band - bar) / 2;
            const parts = groups.filter(g => m[g.key] > 0);
            let base = y(0);
            return (
              <g key={m.month} opacity={hover === null || hover === i ? 1 : 0.45}>
                {parts.map((g, n) => {
                  const h = (m[g.key] / top) * plotH;
                  const gap = n > 0 && h > 3 ? 2 : 0; // surface gap between segments
                  const seg = Math.max(h - gap, 1);
                  base -= h;
                  const fill = `var(--series-${g.key})`;
                  return n === parts.length - 1
                    ? <path key={g.key} d={topRounded(x, base, bar, seg)} fill={fill} />
                    : <rect key={g.key} x={x} y={base} width={bar} height={seg} fill={fill} />;
                })}
                {i % everyLabel === (months.length - 1) % everyLabel && (
                  <text x={x + bar / 2} y={HEIGHT - 6} textAnchor="middle" className={i === months.length - 1 ? 'strong' : ''}>{fmtMonth(m.month, { month: 'short' })}</text>
                )}
                <rect className="hit" x={LEFT + band * i} y={0} width={band} height={HEIGHT} tabIndex={0} role="img"
                  aria-label={`${fmtMonth(m.month)}: ${fmtRM(totals[i])}`}
                  onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} />
              </g>
            );
          })}
        </svg>
        {tip && (
          <div className="chart-tip" style={{ top: 0, ...(hover < months.length / 2 ? { left: LEFT + band * (hover + 1) } : { right: width - LEFT - band * hover }) }}>
            <b>{fmtMonth(tip.month)}</b>
            {groups.map(g => <div key={g.key}><span><i className="swatch" style={{ background: `var(--series-${g.key})` }} />{g.label}</span><span>{fmtRM(tip[g.key])}</span></div>)}
            {groups.length > 1 && <div><b>Total</b><b>{fmtRM(totals[hover])}</b></div>}
          </div>
        )}
      </div>
    </figure>
  );
}
