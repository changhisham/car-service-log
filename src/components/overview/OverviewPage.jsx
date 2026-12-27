import React, { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, CalendarClock, ChevronRight, Clock3, Equal, FileText, Fuel, Gauge, Lightbulb, Moon, Paperclip, PieChart, Receipt, Sun, Wallet, Wrench } from 'lucide-react';
import { fmtAmount, fmtRM } from '../../utils/format';
import { fmtDate, fmtMonth, lastMonths, prevMonth } from '../../utils/date';
import { percentChange, spendForMonth, SPEND_GROUPS } from '../../domain/spend';
import { expiryStatus } from '../../domain/reminder';
import { buildActivity } from '../../domain/activity';
import { needsAttention, recordTypeForItem } from '../../domain/upcoming';
import { Button } from '../ui/Button';
import { EmptyState, Pill, Section } from '../ui/Display';
import { activityIcon, dueIcon, IconTile } from '../ui/Icons';
import { StatRow, Trend } from '../ui/StatCard';
import { Donut } from '../charts/Donut';
import { DueTimeline } from '../charts/DueTimeline';
import { SpendChart } from '../charts/SpendChart';
import { VehicleHero } from '../vehicle/VehicleHero';

const shortMonth = (m) => fmtMonth(m, { month: 'short' });

function Greeting() {
  const hour = new Date().getHours();
  const Icon = hour >= 6 && hour < 18 ? Sun : Moon;
  return (
    <div className="greeting">
      <IconTile icon={Icon} tone="warn" />
      <div><p>{hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}</p><small>Your garage at a glance</small></div>
      <time>{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</time>
    </div>
  );
}

function QuickActions({ onFuel, onService, onExpense, onDocuments }) {
  const actions = [
    ['Log fill-up', 'Litres, price, station', Fuel, 'fuel', onFuel], ['Log service', 'Workshop, parts, cost', Wrench, 'service', onService],
    ['Add expense', 'Toll, parking, repairs', Receipt, 'expense', onExpense], ['Add document', 'Road tax, cover note', Paperclip, 'ok', () => onDocuments()],
  ];
  return (
    <div className="log-actions" role="group" aria-label="Add to the log">
      {actions.map(([label, hint, icon, tone, onClick]) => (
        <button type="button" key={label} onClick={onClick}><IconTile icon={icon} tone={tone} /><span>{label}<small>{hint}</small></span><ChevronRight size={16} aria-hidden="true" /></button>
      ))}
    </div>
  );
}

function MonthStats({ months }) {
  const now = months.at(-1), before = months.at(-2);
  const stat = (label, key, icon, tone) => ({
    label, icon, tone, value: fmtRM(now[key]), trend: months.map(m => m[key]),
    note: <Trend pct={percentChange(now[key], before[key])} versus={shortMonth(before.month)} />,
  });
  return <StatRow items={[
    stat('Spent this month', 'total', Wallet, 'ok'), stat('Fuel', 'fuel', Fuel, 'fuel'), stat('Maintenance', 'service', Wrench, 'service'),
    { label: 'Fuel price', icon: Gauge, tone: 'expense', value: now.pricePerLitre ? `${fmtRM(now.pricePerLitre)}/L` : '–', trend: months.map(m => m.pricePerLitre).filter(Boolean),
      note: now.pricePerLitre ? <Trend pct={percentChange(now.pricePerLitre, before.pricePerLitre)} versus={shortMonth(before.month)} /> : 'No fill-ups this month' },
  ]} />;
}

function Upcoming({ entries, untracked, onLogItem, onMarkDone, onEditVehicle, onDocuments, onViewAll, onManageSchedule }) {
  const urgent = entries.filter(needsAttention);
  // Everything urgent, topped up to five with what comes next.
  const shown = entries.slice(0, Math.max(5, urgent.length));
  const action = (e) => {
    if (e.kind === 'service') return recordTypeForItem(e.item) ? ['Log service', () => onLogItem(e.item)] : ['Mark done', () => onMarkDone(e.item)];
    return e.key === 'road_tax' || e.key === 'insurance' ? ['Update date', onEditVehicle] : ['Update date', () => onDocuments(e.key)];
  };
  const note = !entries.length ? undefined : urgent.length ? 'Services and renewals over the next 12 months.' : 'Nothing needs attention right now.';
  return (
    <Section icon={CalendarClock} title="Upcoming maintenance" count={urgent.length} note={note} action={<button type="button" className="link" onClick={onViewAll}>Full schedule</button>}>
      {entries.length === 0 ? (
        <EmptyState title="No due dates yet" action={<Button onClick={onManageSchedule}>Set up schedule</Button>}>Enter when each item was last done and its due date is worked out from then on.</EmptyState>
      ) : (
        <>
          <DueTimeline entries={entries} />
          <ul className="due-list num">
            {shown.map(e => {
              const [label, onClick] = action(e);
              return (
                <li key={e.key}>
                  <IconTile icon={dueIcon(e.item?.key || e.key)} tone={e.tone} />
                  <div className="due-what"><b>{e.label}</b><Pill tone={e.tone}>{e.status}</Pill><small>{e.limit ? `${e.limit} or ${fmtDate(e.dueDate)}` : fmtDate(e.dueDate)}</small></div>
                  <span className={`due-left ${e.tone}`}>{e.remaining}</span>
                  <Button size="small" onClick={onClick}>{label}</Button>
                </li>
              );
            })}
          </ul>
          {untracked > 0 && <p className="muted due-note">{untracked} schedule {untracked === 1 ? 'item has' : 'items have'} no last-done date. <button type="button" className="link" onClick={onManageSchedule}>Add dates</button></p>}
        </>
      )}
    </Section>
  );
}

function FuelInsight({ months, onInsights }) {
  const [group, setGroup] = useState('fuel');
  const now = months.at(-1), before = months.at(-2);
  const pct = percentChange(now.fuel, before.fuel);
  const [thisMonth, lastMonth] = [now, before].map(m => fmtMonth(m.month, { month: 'long' }));
  const Icon = !pct ? Equal : pct > 0 ? ArrowUpRight : ArrowDownRight;
  const [headline, detail] = pct === null ? ['No fuel comparison yet', `Nothing was logged in ${lastMonth}.`]
    : pct === 0 ? ['Fuel spending is steady', `About the same as ${lastMonth}.`]
    : [`Fuel spending is ${pct > 0 ? 'up' : 'down'} ${Math.abs(pct)}%`, `${fmtRM(Math.abs(now.fuel - before.fuel))} ${pct > 0 ? 'more' : 'less'} so far in ${thisMonth} than in all of ${lastMonth}.`];
  return (
    <Section icon={Lightbulb} title="Insights" action={<button type="button" className="link" onClick={onInsights}>Open insights</button>}>
      <div className="insight">
        <div className={`insight-callout ${pct > 0 ? 'up' : ''}`}><span><Icon size={24} aria-hidden="true" /></span><b>{headline}</b><p>{detail}</p></div>
        <div>
          <div className="insight-head"><h3>Last six months</h3><select className="input month-select" aria-label="Costs shown" value={group} onChange={e => setGroup(e.target.value)}>{SPEND_GROUPS.map(g => <option key={g.key} value={g.key}>{g.label}</option>)}<option value="">All costs</option></select></div>
          {months.some(m => m.total > 0)
            ? <SpendChart months={months} groups={group ? SPEND_GROUPS.filter(g => g.key === group) : SPEND_GROUPS} />
            : <EmptyState inline>No costs logged in the last six months.</EmptyState>}
        </div>
      </div>
    </Section>
  );
}

function CostBreakdown({ vehicle }) {
  const options = useMemo(() => lastMonths(12).reverse(), []);
  const [month, setMonth] = useState(options[0]);
  const now = spendForMonth(vehicle, month), before = spendForMonth(vehicle, prevMonth(month));
  const rows = [
    ['Fuel', now.fuel, 'fuel'], ['Maintenance', now.service, 'service'],
    ...Object.entries(now.byCategory).sort((a, b) => b[1] - a[1]).map(([label, v]) => [label, v, 'expense']),
  ];
  return (
    <Section icon={PieChart} title="Cost breakdown" action={
      <select className="input month-select" aria-label="Month" value={month} onChange={e => setMonth(e.target.value)}>
        {options.map(m => <option key={m} value={m}>{fmtMonth(m, { month: 'short', year: 'numeric' })}</option>)}
      </select>
    }>
      {now.total === 0 ? <EmptyState inline>No costs logged in {fmtMonth(month)}.</EmptyState> : (
        <>
          <div className="month">
            <Donut total={now.total} parts={SPEND_GROUPS.map(g => [g.key, now[g.key]])} />
            <table className="table compact">
              <caption className="sr-only">Spending in {fmtMonth(month)}</caption>
              <thead className="sr-only"><tr><th scope="col">Category</th><th scope="col">RM</th><th scope="col">Share</th></tr></thead>
              <tbody>
                {rows.map(([label, v, g]) => (
                  <tr key={label}><td><i className="swatch" style={{ background: `var(--series-${g})` }} />{label}</td><td className="right"><strong>{fmtAmount(v)}</strong></td><td className="right muted">{Math.round((v / now.total) * 100)}%</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="month-foot"><Trend pct={percentChange(now.total, before.total)} versus={shortMonth(before.month)} /></p>
        </>
      )}
    </Section>
  );
}

function Documents({ vehicle, onEditVehicle, onDocuments }) {
  const docs = [
    ['road_tax', 'Road tax', vehicle.roadTaxExpiry, onEditVehicle], ['insurance', 'Insurance', vehicle.insuranceExpiry, onEditVehicle],
    ['inspection', 'Inspection', vehicle.documents?.inspectionExpiry, () => onDocuments('inspection')], ['warranty', 'Warranty', vehicle.ownership?.warrantyExpiry, () => onDocuments('warranty')],
  ].filter(([key, , iso]) => iso || key === 'road_tax' || key === 'insurance');
  return (
    <Section icon={FileText} title="Documents" action={<button type="button" className="link" onClick={() => onDocuments()}>View all</button>}>
      <ul className="docs num">
        {docs.map(([key, label, iso, onClick]) => {
          const state = expiryStatus(iso);
          return (
            <li key={key}><button type="button" onClick={onClick}>
              <IconTile icon={dueIcon(key)} tone={iso ? state.tone : 'neutral'} />
              <span><b>{label}</b><small>{!iso ? 'No date added' : `${state.tone === 'bad' ? 'Expired' : 'Until'} ${fmtDate(iso)}`}</small></span>
              <Pill tone={iso ? state.tone : 'neutral'}>{!iso ? 'Add date' : state.tone === 'ok' ? 'Valid' : state.text}</Pill>
              <ChevronRight size={16} aria-hidden="true" />
            </button></li>
          );
        })}
      </ul>
    </Section>
  );
}

function RecentActivity({ vehicle, onEditEntry, onHistory, onFuel }) {
  const entries = useMemo(() => buildActivity(vehicle).slice(0, 6), [vehicle]);
  return (
    <Section icon={Clock3} title="Recent activity" action={entries.length > 0 && <button type="button" className="link" onClick={onHistory}>All history</button>}>
      {entries.length === 0 ? <EmptyState inline action={<Button onClick={onFuel}>Log a fill-up</Button>}>Services, fill-ups and expenses appear here as you log them.</EmptyState> : (
        <ol className="trail num">
          {entries.map(e => (
            <li key={e.id}>
              <button type="button" onClick={() => onEditEntry(e)}>
                <IconTile icon={activityIcon(e)} tone={e.kind} />
                <span><b>{e.title}</b><small>{fmtDate(e.date)}{e.detail && `, ${e.detail}`}</small></span>
                <strong>{fmtRM(e.amount)}</strong>
              </button>
            </li>
          ))}
        </ol>
      )}
    </Section>
  );
}

export function OverviewPage(props) {
  const { vehicle, upcoming, schedule } = props;
  const months = useMemo(() => lastMonths(6).map(m => spendForMonth(vehicle, m)), [vehicle]);
  return (
    <>
      <Greeting />
      <VehicleHero {...props} />
      <QuickActions {...props} />
      <MonthStats months={months} />
      <div className="dash">
        <div>
          <Upcoming {...props} entries={upcoming} untracked={schedule.filter(i => !i.known).length} />
          <FuelInsight months={months} onInsights={props.onInsights} />
        </div>
        <div>
          <CostBreakdown vehicle={vehicle} />
          <Documents {...props} />
          <RecentActivity {...props} />
        </div>
      </div>
    </>
  );
}
