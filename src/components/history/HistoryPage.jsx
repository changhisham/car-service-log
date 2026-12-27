import React, { useMemo, useState } from 'react';
import { History, Trash2 } from 'lucide-react';
import { buildActivity } from '../../domain/activity';
import { yearsIn } from '../../domain/filters';
import { fmtMonth } from '../../utils/date';
import { fmtKm, fmtRM, plural } from '../../utils/format';
import { Button, IconButton } from '../ui/Button';
import { EmptyState, PageHeader } from '../ui/Display';
import { activityIcon, IconTile } from '../ui/Icons';
import { FilterSelect, SearchField, Segments } from '../ui/Fields';

const KINDS = [[null, 'Everything'], ['service', 'Services'], ['fuel', 'Fuel'], ['expense', 'Expenses']];
const BLANK = { kind: null, year: null, search: '' };

export function HistoryPage({ vehicle, onEditEntry, onDeleteEntry, onAdd }) {
  const [filters, setFilters] = useState(BLANK);
  const set = (key) => (value) => setFilters(f => ({ ...f, [key]: value }));
  const all = useMemo(() => buildActivity(vehicle), [vehicle]);
  const q = filters.search.trim().toLowerCase();
  const shown = all.filter(e => (!filters.kind || e.kind === filters.kind) && (!filters.year || e.date.startsWith(filters.year))
    && (!q || `${e.title} ${e.detail}`.toLowerCase().includes(q)));
  const months = [];
  shown.forEach(e => {
    const key = e.date.slice(0, 7);
    if (months.at(-1)?.key !== key) months.push({ key, entries: [] });
    months.at(-1).entries.push(e);
  });

  return (
    <>
      <PageHeader icon={History} title="History">Everything logged for this car, newest first.</PageHeader>
      {all.length === 0 ? (
        <div className="section"><EmptyState title="Nothing logged yet" action={<Button variant="primary" onClick={onAdd}>Log service</Button>}>Services, fill-ups and expenses all show up here.</EmptyState></div>
      ) : (
        <div className="section">
          <div className="toolbar">
            <Segments label="Show" value={filters.kind} onChange={set('kind')} options={KINDS} />
            <SearchField value={filters.search} onChange={set('search')} placeholder="Search history" />
            <FilterSelect label="Year" all="All years" value={filters.year} onChange={set('year')} options={yearsIn(all).map(y => [y, y])} />
            <span className="toolbar-count num">{plural(shown.length, 'entry', 'entries')}, {fmtRM(shown.reduce((s, e) => s + (e.amount || 0), 0))}</span>
          </div>
          {shown.length === 0 && <EmptyState title="No matching entries" action={<Button onClick={() => setFilters(BLANK)}>Clear filters</Button>}>Try a different search or year.</EmptyState>}
          {months.map(m => (
            <section className="journal" key={m.key}>
              <h2>{fmtMonth(m.key, { month: 'long' })}<small>{m.key.slice(0, 4)}</small></h2>
              <ol className="panel num">
                {m.entries.map(e => (
                  <li key={e.id}>
                    <button type="button" className="journal-entry" onClick={() => onEditEntry(e)} aria-label={`Edit ${e.title}, ${e.date}`}>
                      <time dateTime={e.date}>{Number(e.date.slice(8))}</time>
                      <IconTile icon={activityIcon(e)} tone={e.kind} />
                      <span className="journal-text"><b>{e.title}</b>{e.detail && <small>{e.detail}</small>}</span>
                      <span className="journal-odo">{e.odometer ? `${fmtKm(e.odometer)} km` : ''}</span>
                      <span className="journal-amount">{fmtRM(e.amount)}</span>
                    </button>
                    <IconButton icon={Trash2} danger label={`Delete ${e.title}`} onClick={() => onDeleteEntry(e)} />
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
