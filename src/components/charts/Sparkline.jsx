import React from 'react';

// Shape of the last few periods, oldest first. The card beside it carries
// the actual figure, so this is hidden from screen readers.
export function Sparkline({ values, tone = 'fuel' }) {
  const max = Math.max(...values), min = Math.min(...values);
  const points = values.map((v, i) => [(i / (values.length - 1)) * 100, 28 - ((v - min) / (max - min || 1)) * 24]);
  const line = points.map(p => p.join(' ')).join('L');
  return (
    <div className={`spark ${tone}`} aria-hidden="true">
      <svg viewBox="0 0 100 32" preserveAspectRatio="none"><path className="spark-area" d={`M${line}L100 32L0 32Z`} /><path className="spark-line" d={`M${line}`} /></svg>
      <i style={{ top: `${(points.at(-1)[1] / 32) * 100}%` }} />
    </div>
  );
}
