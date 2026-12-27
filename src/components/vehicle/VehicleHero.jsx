import React from 'react';
import { CalendarDays, Gauge, Pencil, ShieldCheck, Wrench } from 'lucide-react';
import { fmtKm } from '../../utils/format';
import { fmtDate, fmtSpan } from '../../utils/date';
import { getOdometerHistory } from '../../domain/odometer';
import { Plate, Status } from '../ui/Display';
import { CarArt } from '../ui/CarArt';

// The car at a glance, on Overview and Car details. onCarInfo is left out
// where the page already is Car details.
export function VehicleHero({ vehicle, reminder, roadTax, insurance, onEditVehicle, onCarInfo, onService }) {
  const lastReading = getOdometerHistory(vehicle).at(-1);
  const details = [vehicle.year, vehicle.color, vehicle.profile?.trim].filter(Boolean).join(', ');
  const nextTone = !reminder.known ? 'neutral' : reminder.overdue ? 'bad' : reminder.soon ? 'warn' : 'ok';
  const documentFact = (label, iso, state, icon) => ({
    label, icon, tone: iso ? state.tone : 'neutral', value: iso ? fmtDate(iso) : 'No date added',
    status: !iso ? 'Not tracked' : state.tone === 'ok' ? 'Valid' : state.text, onClick: onEditVehicle,
  });
  const facts = [
    {
      label: 'Next service', icon: Wrench, used: reminder.known ? Math.max(0, Math.min(1, reminder.pct)) : null, tone: nextTone, onClick: onService,
      value: reminder.known ? `${fmtKm(reminder.dueOdo)} km or ${fmtDate(reminder.dueDate)}` : 'Log a service to start tracking',
      status: !reminder.known ? 'Not tracked' : reminder.overdue ? 'Overdue' : reminder.soon ? 'Due soon' : reminder.byKm ? `${fmtKm(reminder.kmLeft)} km left` : `${fmtSpan(reminder.daysLeft)} left`,
    },
    documentFact('Road tax', vehicle.roadTaxExpiry, roadTax, CalendarDays),
    documentFact('Insurance', vehicle.insuranceExpiry, insurance, ShieldCheck),
  ];
  return (
    <section className="hero">
      <div className="hero-main">
        <Plate>{vehicle.plate}</Plate>
        <h1>{[vehicle.brand, vehicle.model].filter(Boolean).join(' ') || 'Your vehicle'}</h1>
        {details && <p>{details}</p>}
        <div className="odometer">
          <Gauge size={20} aria-hidden="true" />
          <span className="num"><b>{fmtKm(vehicle.odometer)}</b> km</span>
          {lastReading && <small>Last reading {fmtDate(lastReading.date)}</small>}
        </div>
      </div>
      <div className="hero-actions">
        {onCarInfo && <button type="button" className="hero-btn" onClick={onCarInfo}>Car details</button>}
        <button type="button" className="hero-btn" onClick={onEditVehicle}><Pencil size={14} aria-hidden="true" />Edit vehicle</button>
      </div>
      {vehicle.photo
        ? <img className="hero-photo" src={vehicle.photo} alt={`${vehicle.brand || ''} ${vehicle.model || ''}`} />
        : <CarArt color={vehicle.color} />}
      <div className="hero-facts">
        {facts.map(f => (
          <button type="button" key={f.label} onClick={f.onClick}>
            <f.icon size={20} aria-hidden="true" />
            <span className="hero-fact-label">{f.label}</span><Status tone={f.tone}>{f.status}</Status><b className="num">{f.value}</b>
            {f.used != null && <span className={`meter ${f.tone}`}><i style={{ width: `${f.used * 100}%` }} /></span>}
          </button>
        ))}
      </div>
    </section>
  );
}
