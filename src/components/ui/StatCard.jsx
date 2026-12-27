import React from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { IconTile } from './Icons';
import { Sparkline } from '../charts/Sparkline';

// Change against an earlier period, for costs: less is good.
export function Trend({ pct, versus }) {
  if (pct === null) return <small className="trend">None in {versus}</small>;
  if (pct === 0) return <small className="trend">Same as {versus}</small>;
  const Icon = pct > 0 ? TrendingUp : TrendingDown;
  return <small className={`trend ${pct > 0 ? 'up' : 'down'}`}><Icon size={14} aria-hidden="true" />{Math.abs(pct)}% {pct > 0 ? 'more' : 'less'} than {versus}</small>;
}

export function StatCard({ icon, tone, label, value, note, trend }) {
  return (
    <div className="stat">
      <dt><IconTile icon={icon} tone={tone} />{label}</dt>
      <dd><b>{value}</b>{note && (typeof note === 'string' ? <small>{note}</small> : note)}</dd>
      {trend?.filter(v => v > 0).length > 1 && <Sparkline values={trend} tone={tone} />}
    </div>
  );
}

export const StatRow = ({ items }) => <dl className="stats num">{items.map(i => <StatCard key={i.label} {...i} />)}</dl>;
