import React from 'react';
import { BarChart3, Car, ChevronRight, Cog, FileText, History, ListChecks, Settings } from 'lucide-react';
import { VERSION } from '../../constants/navigation';
import { fmtKm } from '../../utils/format';
import { Plate } from '../ui/Display';
import { IconTile } from '../ui/Icons';
import { CarArt } from '../ui/CarArt';

// Phone-only hub for everything that isn't in the bottom bar.
export function MorePage({ vehicle, dueCount, onSelect, onCarInfo, onReminders }) {
  const groups = [
    ['This car', [
      [Car, 'ok', 'Car details', 'Specs, tyres, fluids and parts', () => onCarInfo('overview')],
      [FileText, 'ok', 'Documents & expiry', 'Road tax, insurance and inspection', () => onCarInfo('documents')],
      [Cog, 'ok', 'Parts & components', 'Battery, brakes, bulbs and wipers', () => onCarInfo('parts')],
    ]],
    ['Records', [
      [History, 'fuel', 'History', 'Services, fuel and expenses in one list', () => onSelect('history')],
      [BarChart3, 'expense', 'Insights', 'What the car costs to own', () => onSelect('insights')],
      [ListChecks, 'service', 'Service schedule', dueCount ? `${dueCount} due now or soon` : 'Intervals and last-done dates', onReminders],
    ]],
    ['App', [[Settings, 'neutral', 'Settings and help', 'Account, reminders and version', () => onSelect('settings')]]],
  ];
  return (
    <>
      <div className="more-head">
        {vehicle.photo ? <img src={vehicle.photo} alt="" /> : <CarArt color={vehicle.color} />}
        <div><h1>{[vehicle.brand, vehicle.model].filter(Boolean).join(' ') || 'Your vehicle'}</h1><p className="num"><Plate>{vehicle.plate}</Plate> {fmtKm(vehicle.odometer)} km</p></div>
      </div>
      {groups.map(([title, items]) => (
        <section className="more-group" key={title}>
          <h2>{title}</h2>
          <div className="panel">{items.map(([icon, tone, label, note, onClick]) => <button type="button" key={label} onClick={onClick}><IconTile icon={icon} tone={tone} /><span><b>{label}</b><small>{note}</small></span><ChevronRight size={18} aria-hidden="true" /></button>)}</div>
        </section>
      ))}
      <p className="app-version">Version {VERSION}</p>
    </>
  );
}
