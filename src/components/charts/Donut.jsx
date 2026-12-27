import React from 'react';
import { fmtAmount } from '../../utils/format';

const R = 52, C = 2 * Math.PI * R, GAP = 3;

// parts: [group key, amount]. The table beside it carries the same numbers.
export function Donut({ parts, total }) {
  const shown = parts.filter(([, v]) => v > 0);
  let at = 0;
  return (
    <div className="donut num" aria-hidden="true">
      <svg viewBox="0 0 128 128">
        <circle cx="64" cy="64" r={R} fill="none" stroke="var(--surface-2)" strokeWidth="17" />
        {shown.map(([key, v]) => {
          const len = (v / total) * C, from = at;
          at += len;
          return <circle key={key} cx="64" cy="64" r={R} fill="none" stroke={`var(--series-${key})`} strokeWidth="17" strokeDasharray={`${Math.max(len - (shown.length > 1 ? GAP : 0), 1)} ${C}`} strokeDashoffset={-from} transform="rotate(-90 64 64)" />;
        })}
      </svg>
      <div><b>{fmtAmount(total)}</b><small>RM total</small></div>
    </div>
  );
}
