import React, { useState } from 'react';
import { fmtAmount } from '../../utils/format';
import { EmptyState } from '../ui/Display';
import { Segments } from '../ui/Fields';

const VIEWS = [['category', 'Category'], ['year', 'Year'], ['trend', '6 months']];

// Ranked amounts with a share bar. summary comes from domain/cost.js.
export function SpendBreakdown({ summary }) {
  const [view, setView] = useState('category');
  const rows = view === 'category' ? summary.byCategory : view === 'year' ? summary.byYear : summary.byMonth.map(m => [m.label, m.total]).reverse();
  const max = Math.max(1, ...rows.map(r => r[1]));
  if (!summary.total) return <EmptyState inline>Costs appear here once you’ve logged some.</EmptyState>;
  return (
    <>
      <Segments small label="Group spending by" value={view} onChange={setView} options={VIEWS} />
      <table className="table compact shares">
        <caption className="sr-only">Spending by {view}</caption>
        <thead className="sr-only"><tr><th scope="col">Group</th><th scope="col">RM</th></tr></thead>
        <tbody>
          {rows.map(([label, amount]) => (
            <tr key={label}><td>{label}<span className="share"><i style={{ width: `${(amount / max) * 100}%`, visibility: amount ? undefined : 'hidden' }} /></span></td><td className="right">{fmtAmount(amount)}</td></tr>
          ))}
        </tbody>
        {view !== 'trend' && <tfoot><tr><td>All time (RM)</td><td className="right">{fmtAmount(summary.total)}</td></tr></tfoot>}
      </table>
    </>
  );
}
