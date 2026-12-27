import React, { useMemo, useState } from 'react';
import { Activity, BarChart3, Droplets, Fuel, Gauge, ListOrdered, Plus, Route, Trophy } from 'lucide-react';
import { calculateFuelStats } from '../../domain/fuel';
import { filterFuelEntries, isFiltering, yearsIn } from '../../domain/filters';
import { fmtDate, lastMonths } from '../../utils/date';
import { fmtAmount, fmtKm, fmtRM, plural } from '../../utils/format';
import { spendForMonth, SPEND_GROUPS } from '../../domain/spend';
import { Button } from '../ui/Button';
import { EmptyState, PageHeader, Section } from '../ui/Display';
import { IconTile } from '../ui/Icons';
import { StatRow } from '../ui/StatCard';
import { DataTable } from '../ui/DataTable';
import { FilterSelect, SearchField, Segments } from '../ui/Fields';
import { SpendChart } from '../charts/SpendChart';
import { EconomyChart } from '../charts/EconomyChart';

const BLANK = { tankType: null, year: null, search: '' };

// Economy always comes from the full history: it is measured between
// consecutive full tanks, so filtering first would corrupt it. Filters only
// narrow which fill-ups are listed.
export function FuelPage({ vehicle, onAdd, onEdit, onDelete }) {
  const [filters, setFilters] = useState(BLANK);
  const set = (key) => (value) => setFilters(f => ({ ...f, [key]: value }));
  const stats = useMemo(() => calculateFuelStats(vehicle), [vehicle]);
  const months = useMemo(() => lastMonths(6).map(m => spendForMonth(vehicle, m)), [vehicle]);
  const economy = Object.fromEntries(stats.segments.map(s => [s.toId, s.kmPerL]));
  const shown = filterFuelEntries(stats.entries, filters).reverse();
  const years = yearsIn(stats.entries);
  const bestTank = [...stats.segments].sort((a, b) => b.kmPerL - a.kmPerL)[0];

  const columns = [
    { key: 'date', header: 'Date', nowrap: true, sort: f => f.date, render: f => fmtDate(f.date) },
    { key: 'station', header: 'Station', sort: f => f.station || '', render: f => <div className="with-tile"><IconTile icon={f.fullTank ? Fuel : Droplets} tone="fuel" /><div><strong>{f.station || 'Fill-up'}</strong><span className="sub">{f.fullTank ? 'Full tank' : 'Partial fill'}</span></div></div> },
    { key: 'odo', header: 'Odometer (km)', right: true, sort: f => f.odometer, render: f => fmtKm(f.odometer) },
    { key: 'litres', header: 'Litres', right: true, sort: f => f.litres, render: f => fmtAmount(f.litres) },
    { key: 'price', header: 'RM per litre', right: true, sort: f => f.pricePerLitre, render: f => f.pricePerLitre ? fmtAmount(f.pricePerLitre) : '–' },
    { key: 'economy', header: 'km/L', right: true, sort: f => economy[f.id], render: f => economy[f.id] ? economy[f.id].toFixed(1) : <span className="muted">–</span> },
    { key: 'cost', header: 'Cost (RM)', right: true, sort: f => f.totalCost, render: f => <strong>{fmtAmount(f.totalCost)}</strong> },
  ];

  return (
    <>
      <PageHeader icon={Fuel} title="Fuel" actions={<Button variant="primary" icon={Plus} onClick={onAdd}>Log fill-up</Button>}>Economy is measured from one full tank to the next.</PageHeader>
      {stats.entries.length === 0 ? (
        <div className="section"><EmptyState title="No fill-ups logged yet" action={<Button variant="primary" onClick={onAdd}>Log fill-up</Button>}>Log two full tanks and you’ll see how far each litre takes you.</EmptyState></div>
      ) : (
        <>
          <StatRow items={[
            { label: 'Average economy', icon: Gauge, tone: 'fuel', value: stats.avgKmPerL ? `${stats.avgKmPerL.toFixed(1)} km/L` : '–', note: stats.avgLPer100km ? `${stats.avgLPer100km.toFixed(1)} L/100 km` : 'Needs two full tanks', trend: stats.segments.slice(-10).map(s => s.kmPerL) },
            { label: 'Best tank', icon: Trophy, tone: 'warn', value: bestTank ? `${bestTank.kmPerL.toFixed(1)} km/L` : '–', note: bestTank ? fmtDate(bestTank.toDate) : 'Needs two full tanks' },
            { label: 'Fuel cost per km', icon: Route, tone: 'expense', value: stats.avgCostPerKm ? fmtRM(stats.avgCostPerKm) : '–', note: 'across full tanks' },
            { label: 'Total fuel spend', icon: Fuel, tone: 'fuel', value: fmtRM(stats.totalSpent), note: `${fmtKm(Math.round(stats.totalLitres))} L in ${plural(stats.entries.length, 'fill-up')}`, trend: months.map(m => m.fuel) },
          ]} />
          <div className="split even">
          <Section icon={Activity} title="Economy per tank" note="Kilometres per litre. Higher is better.">
            {stats.segments.length >= 2 ? <EconomyChart segments={stats.segments} average={stats.avgKmPerL} /> : <EmptyState inline>The chart starts after three full-tank fill-ups.</EmptyState>}
          </Section>
          <Section icon={BarChart3} title="Fuel by month" note="Last six months, in RM.">
            {months.some(m => m.fuel > 0) ? <SpendChart months={months} groups={SPEND_GROUPS.filter(g => g.key === 'fuel')} /> : <EmptyState inline>No fill-ups in the last six months.</EmptyState>}
          </Section>
          </div>
          <Section icon={ListOrdered} title="Fill-ups">
            <div className="toolbar">
              <SearchField value={filters.search} onChange={set('search')} placeholder="Search station" />
              <Segments label="Tank" value={filters.tankType} onChange={set('tankType')} options={[[null, 'All'], ['full', 'Full tank'], ['partial', 'Partial']]} />
              {years.length > 1 && <FilterSelect label="Year" all="All years" value={filters.year} onChange={set('year')} options={years.map(y => [y, y])} />}
              {isFiltering(filters) && <button type="button" className="link" onClick={() => setFilters(BLANK)}>Clear</button>}
              <span className="toolbar-count num">{plural(shown.length, 'fill-up')}, {fmtRM(shown.reduce((s, f) => s + (f.totalCost || 0), 0))}</span>
            </div>
            {shown.length === 0 ? <EmptyState title="No matching fill-ups" action={<Button onClick={() => setFilters(BLANK)}>Clear filters</Button>}>Try a different station, tank type or year.</EmptyState> : (
              <DataTable caption="Fill-ups" noun="fill-up" columns={columns} rows={shown} onEdit={onEdit} onDelete={onDelete}
                compact={f => ({ icon: <IconTile icon={f.fullTank ? Fuel : Droplets} tone="fuel" />, title: f.station || 'Fill-up', amount: fmtRM(f.totalCost), meta: `${fmtDate(f.date)}, ${fmtKm(f.odometer)} km`, aside: `${f.litres.toFixed(1)} L${economy[f.id] ? `, ${economy[f.id].toFixed(1)} km/L` : f.fullTank ? '' : ' partial'}` })} />
            )}
          </Section>
        </>
      )}
    </>
  );
}
