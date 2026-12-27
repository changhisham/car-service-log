import React, { useMemo } from 'react';
import { useWidth } from '../../hooks/useWidth';

const YEAR = 365;
const LANE = 29;

// Entries within a few days of each other share one marker, so "engine oil"
// and "oil filter" read as one visit.
function group(entries) {
  const groups = [];
  entries.filter(e => e.days <= YEAR).forEach(e => {
    const day = Math.max(0, e.days);
    const prev = groups[groups.length - 1];
    if (prev && day - prev.day <= 5 && prev.tone === e.tone) prev.labels.push(e.label);
    else groups.push({ day, tone: e.tone, labels: [e.label] });
  });
  return groups.map(g => ({ ...g, text: g.labels.length > 2 ? `${g.labels[0]} and ${g.labels.length - 1} more` : g.labels.join(', ') }));
}

// The year ahead as a road: a sign for each service and document stands on
// the day it falls due. Decorative for screen readers, since the list below it carries
// the same entries in full.
export function DueTimeline({ entries }) {
  const [ref, width] = useWidth(900);
  const labelled = width >= 480;
  const groups = useMemo(() => group(entries), [entries]);

  const placed = useMemo(() => {
    const items = groups.map(g => {
      const x = (g.day / YEAR) * width;
      const w = g.text.length * 7.6 + 24;
      const flip = x + w > width;
      return { ...g, x, flip, from: flip ? x - w : x, to: flip ? x : x + w };
    });
    // Right to left, each label sits one lane above every marker it would
    // run across, so no marker line cuts through a label.
    for (let i = items.length - 1; i >= 0; i--) {
      const item = items[i];
      const crossed = items.slice(i + 1).filter(o => o.x <= item.to + 6 || o.from <= item.to + 6);
      item.lane = crossed.length ? Math.max(...crossed.map(o => o.lane)) + 1 : 0;
    }
    return items;
  }, [groups, width]);

  const lanes = labelled ? Math.max(1, ...placed.map(p => p.lane + 1)) : 1;
  const months = Array.from({ length: 12 }, (_, i) => {
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth() + i + 1, 1);
    return { label: d.toLocaleDateString('en-GB', { month: 'short' }), year: d.getMonth() === 0 ? d.getFullYear() : null, x: ((d - now) / 86400000 / YEAR) * width };
  }).filter(m => m.x < width - 24);

  return (
    <div className="due" ref={ref} aria-hidden="true" style={{ '--lanes': lanes }}>
      <div className="due-plot">
        {placed.map((p, i) => (
          <div key={i} className={`due-mark ${p.tone} ${p.flip ? 'flip' : ''}`} style={{ left: p.x, height: labelled ? (p.lane + 1) * LANE + 4 : 30 }}>
            {labelled && <span>{p.text}</span>}
          </div>
        ))}
      </div>
      <div className="due-axis">
        <b>Today</b>
        {months.map((m, i) => (
          <span key={i} style={{ left: m.x }}>{m.x > 44 && (labelled || i % 3 === 2) ? (labelled && m.year ? `${m.label} ${m.year}` : m.label) : ''}</span>
        ))}
      </div>
    </div>
  );
}
