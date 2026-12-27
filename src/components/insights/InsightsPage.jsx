import React, { useMemo, useState } from 'react';
import { BarChart3, ClipboardList, Gauge, PieChart, Route, TrendingUp, Wallet } from 'lucide-react';
import { fmtKm, fmtRM } from '../../utils/format';
import { lastMonths } from '../../utils/date';
import { calculateFuelStats } from '../../domain/fuel';
import { estimateMileageRate, getOdometerHistory } from '../../domain/odometer';
import { spendForMonth } from '../../domain/spend';
import { EmptyState, PageHeader, Section } from '../ui/Display';
import { StatRow } from '../ui/StatCard';
import { Segments } from '../ui/Fields';
import { SpendChart } from '../charts/SpendChart';
import { SpendBreakdown } from './SpendBreakdown';

export function InsightsPage({ vehicle, summary }) {
  const [span, setSpan] = useState(12);
  const months = useMemo(() => lastMonths(span).map(m => spendForMonth(vehicle, m)), [vehicle, span]);
  const readings = getOdometerHistory(vehicle);
  const tracked = readings.length > 1 ? readings.at(-1).odometer - readings[0].odometer : 0;
  const rate = estimateMileageRate(vehicle);
  const fuel = calculateFuelStats(vehicle);
  const row = (label, value) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>;

  return (
    <>
      <PageHeader icon={BarChart3} title="Insights">What this car costs to own, across services, fuel and everything else you’ve logged.</PageHeader>
      <StatRow items={[
        { label: 'Total spent', icon: Wallet, tone: 'ok', value: fmtRM(summary.total), note: 'services, fuel and expenses', trend: months.slice(-6).map(m => m.total) },
        { label: 'Cost per km', icon: Route, tone: 'service', value: tracked > 0 ? fmtRM(summary.total / tracked) : '–', note: tracked > 0 ? `over ${fmtKm(tracked)} km` : 'Needs two readings' },
        { label: 'Driven per month', icon: TrendingUp, tone: 'fuel', value: rate ? `${fmtKm(rate.perMonth)} km` : '–', note: rate ? 'on average' : 'Needs two readings' },
        { label: 'Odometer', icon: Gauge, tone: 'expense', value: `${fmtKm(vehicle.odometer)} km`, note: 'current reading' },
      ]} />
      <Section icon={BarChart3} title="Spending by month" action={<Segments small label="Period" value={span} onChange={setSpan} options={[[6, '6 months'], [12, '12 months']]} />}>
        {months.some(m => m.total) ? <SpendChart months={months} /> : <EmptyState>No costs logged in this period.</EmptyState>}
      </Section>
      <div className="split">
        <Section icon={PieChart} title="Where the money goes"><SpendBreakdown summary={summary} /></Section>
        <Section icon={ClipboardList} title="What’s in the log">
          <dl className="spec num">
            {row('Service records', vehicle.records.length)}
            {row('Fill-ups', vehicle.fuelLogs.length)}
            {row('Expenses', vehicle.expenses.length)}
            {row('Fuel bought', `${fmtKm(Math.round(fuel.totalLitres))} L`)}
            {row('Fuel economy', fuel.avgKmPerL ? `${fuel.avgKmPerL.toFixed(1)} km/L` : '–')}
            {row('Yearly distance', rate ? `${fmtKm(rate.perYear)} km` : '–')}
          </dl>
        </Section>
      </div>
    </>
  );
}
