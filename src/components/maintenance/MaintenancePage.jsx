import React, { useMemo, useState } from 'react';
import { AlertTriangle, BarChart3, CalendarCheck, CalendarClock, ClipboardList, ListChecks, PieChart, Plus, Wallet, Wrench } from 'lucide-react';
import { SERVICE_TYPES, typeMeta } from '../../constants/serviceTypes';
import { filterRecords, isFiltering, yearsIn } from '../../domain/filters';
import { spendForMonth, SPEND_GROUPS } from '../../domain/spend';
import { needsAttention, recordTypeForItem } from '../../domain/upcoming';
import { fmtDate, lastMonths } from '../../utils/date';
import { fmtAmount, fmtKm, fmtRM, plural } from '../../utils/format';
import { Button } from '../ui/Button';
import { EmptyState, PageHeader, Pill, Section, Status } from '../ui/Display';
import { dueIcon, IconTile } from '../ui/Icons';
import { DataTable } from '../ui/DataTable';
import { StatRow } from '../ui/StatCard';
import { SpendChart } from '../charts/SpendChart';
import { Chips, FilterSelect, SearchField } from '../ui/Fields';
import { PhotoViewer } from '../ui/Photos';
import { SpendBreakdown } from '../insights/SpendBreakdown';

const BLANK = { category: null, year: null, search: '' };

function Schedule({ schedule, entries, odometer, onLogItem, onMarkDone, onManage }) {
  const byId = Object.fromEntries(entries.map(e => [e.key, e]));
  const order = (i) => byId[i.id]?.days ?? Infinity;
  const rows = [...schedule].sort((a, b) => order(a) - order(b));
  if (!rows.length) return <EmptyState title="No scheduled items" action={<Button onClick={onManage}>Add items</Button>}>Add the parts and fluids you want reminders for.</EmptyState>;
  return (
    <ul className="schedule num">
      {rows.map(item => {
        const e = byId[item.id];
        const used = e ? Math.max(0, Math.min(1, Math.max((odometer - item.lastOdo) / item.intervalKm, 1 - item.daysLeft / (item.intervalMonths * 30.4)))) : 0;
        return (
          <li key={item.id}>
            <IconTile icon={dueIcon(item.key)} tone={e ? e.tone : 'neutral'} />
            <div className="schedule-what"><b>{item.label || 'Unnamed item'}</b>{e && <Pill tone={e.tone}>{e.status}</Pill>}<small>Every {fmtKm(item.intervalKm)} km or {plural(Number(item.intervalMonths), 'month')}</small></div>
            <div className="schedule-last"><small>Last done</small>{e ? <>{fmtKm(item.lastOdo)} km<small>{fmtDate(item.lastDate)}</small></> : <span className="muted">Not recorded</span>}</div>
            <div className="schedule-due">
              <Status tone={e ? e.tone : 'neutral'}>{e ? e.remaining : 'Not tracked'}</Status>
              {e && <span className={`meter ${e.tone}`}><i style={{ width: `${used * 100}%` }} /></span>}
              {e && <small>Due {e.limit} or {fmtDate(e.dueDate)}</small>}
            </div>
            <div className="schedule-actions">
              <Button size="small" className={recordTypeForItem(item) ? '' : 'wide-only'} onClick={() => onLogItem(item)}>Log service</Button>
              {!recordTypeForItem(item) && <Button size="small" onClick={() => onMarkDone(item)}>Mark done</Button>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function MaintenancePage({ vehicle, schedule, upcoming, costSummary, onAdd, onLogItem, onMarkDone, onManageSchedule, onEdit, onDelete }) {
  const [filters, setFilters] = useState(BLANK);
  const [viewing, setViewing] = useState(null); // { record, index }
  const set = (key) => (value) => setFilters(f => ({ ...f, [key]: value }));
  const records = vehicle.records;
  const months = useMemo(() => lastMonths(12).map(m => spendForMonth(vehicle, m)), [vehicle]);
  const due = upcoming.filter(e => e.kind === 'service' && needsAttention(e)).length;
  const next = upcoming.find(e => e.kind === 'service');
  const usedTypes = SERVICE_TYPES.filter(t => records.some(r => r.type === t.key));
  const shown = filterRecords(records, filters);
  const years = yearsIn(records);
  const workshop = (r) => [r.workshopName, r.workshopLocation].filter(Boolean).join(', ');

  const columns = [
    { key: 'date', header: 'Date', nowrap: true, sort: r => r.date, render: r => fmtDate(r.date) },
    { key: 'type', header: 'Service', sort: r => typeMeta(r.type).label, render: r => (
      <div className="with-tile"><IconTile icon={typeMeta(r.type).icon} tone="service" /><div><strong>{typeMeta(r.type).label}</strong>{r.notes && <span className="sub">{r.notes}</span>}
        {r.photos.length > 0 && <button type="button" className="link small" onClick={() => setViewing({ record: r, index: 0 })}>{plural(r.photos.length, 'photo')}</button>}</div></div>
    ) },
    { key: 'workshop', header: 'Workshop', render: r => r.workshopName || r.workshopLocation
      ? <>{r.workshopName || r.workshopLocation}<span className="sub">{[r.workshopName && r.workshopLocation, r.workshopPhone].filter(Boolean).join(', ')}</span></> : <span className="muted">–</span> },
    { key: 'odo', header: 'Odometer (km)', right: true, sort: r => r.odometer, render: r => fmtKm(r.odometer) },
    { key: 'cost', header: 'Cost (RM)', right: true, sort: r => r.cost, render: r => fmtAmount(r.cost) },
  ];

  return (
    <>
      <PageHeader icon={Wrench} title="Maintenance" actions={<><Button icon={ListChecks} onClick={onManageSchedule}>Edit schedule</Button><Button variant="primary" icon={Plus} onClick={onAdd}>Log service</Button></>}>
        Each item falls due by distance or date, whichever comes first.
      </PageHeader>
      <StatRow items={[
        { label: 'Needs attention', icon: AlertTriangle, tone: due ? 'bad' : 'ok', value: due, note: due ? `${due === 1 ? 'item is' : 'items are'} due or due soon` : 'Everything is on track' },
        { label: 'Next due', icon: CalendarClock, tone: next?.tone || 'neutral', value: next ? next.label : '–', note: next ? next.remaining : 'Add last-done dates' },
        { label: 'Last service', icon: CalendarCheck, tone: 'ok', value: records[0] ? fmtDate(records[0].date) : '–', note: records[0] ? typeMeta(records[0].type).label : 'Nothing logged yet' },
        { label: 'Spent on services', icon: Wallet, tone: 'service', value: fmtRM(costSummary.total), note: `${plural(records.length, 'record')} in total` },
      ]} />
      <Section icon={ListChecks} title="Service schedule" count={due}>
        <Schedule {...{ schedule, onLogItem, onMarkDone }} odometer={vehicle.odometer} entries={upcoming} onManage={onManageSchedule} />
      </Section>
      <Section icon={ClipboardList} title="Service records">
        {records.length === 0 ? (
          <EmptyState title="No services logged yet" action={<Button variant="primary" onClick={onAdd}>Log service</Button>}>Log an oil change and the engine oil item above starts counting from it.</EmptyState>
        ) : (
          <>
            <div className="toolbar">
              <SearchField value={filters.search} onChange={set('search')} placeholder="Search notes or workshop" />
              {years.length > 1 && <FilterSelect label="Year" all="All years" value={filters.year} onChange={set('year')} options={years.map(y => [y, y])} />}
              {isFiltering(filters) && <button type="button" className="link" onClick={() => setFilters(BLANK)}>Clear</button>}
              <span className="toolbar-count num">{plural(shown.length, 'record')}, {fmtRM(shown.reduce((s, r) => s + (r.cost || 0), 0))}</span>
            </div>
            {usedTypes.length > 1 && <Chips label="Service type" value={filters.category} onChange={set('category')} options={[[null, 'All'], ...usedTypes.map(t => [t.key, t.label, t.icon])]} />}
            {shown.length === 0 ? <EmptyState title="No matching records" action={<Button onClick={() => setFilters(BLANK)}>Clear filters</Button>}>Try a different search, type or year.</EmptyState> : (
              <DataTable caption="Service records" noun="record" columns={columns} rows={shown} onEdit={onEdit} onDelete={onDelete}
                compact={r => ({ icon: <IconTile icon={typeMeta(r.type).icon} tone="service" />, title: typeMeta(r.type).label, amount: fmtRM(r.cost), meta: workshop(r) || r.notes || `${fmtKm(r.odometer)} km`, aside: fmtDate(r.date) })} />
            )}
          </>
        )}
      </Section>
      {records.length > 0 && (
        <div className="split even">
          <Section icon={PieChart} title="Service spending"><SpendBreakdown summary={costSummary} /></Section>
          <Section icon={BarChart3} title="Last 12 months" note="Service costs by month, in RM.">
            {months.some(m => m.service > 0) ? <SpendChart months={months} groups={SPEND_GROUPS.filter(g => g.key === 'service')} /> : <EmptyState inline>No services in the last 12 months.</EmptyState>}
          </Section>
        </div>
      )}
      {viewing && <PhotoViewer photos={viewing.record.photos} title={`${typeMeta(viewing.record.type).label}, ${fmtDate(viewing.record.date)}`} index={viewing.index}
        step={d => setViewing(v => ({ ...v, index: (v.index + d + v.record.photos.length) % v.record.photos.length }))} onClose={() => setViewing(null)} />}
    </>
  );
}
