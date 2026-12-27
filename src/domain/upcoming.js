import { todayISO, daysBetween, fmtSpan } from '../utils/date';
import { fmtKm } from '../utils/format';
import { expiryStatus } from './reminder';
import { calculateSchedule, RECORD_TYPE_TO_SCHEDULE_KEY } from './maintenanceSchedule';
import { estimateMileageRate } from './odometer';

// The record type that moves a schedule item's baseline when it is logged,
// or null when no type does and the item has to be marked done by hand.
export function recordTypeForItem(item) {
  const match = Object.entries(RECORD_TYPE_TO_SCHEDULE_KEY).find(([, key]) => key && key === item.key);
  return match ? match[0] : null;
}

function serviceEntry(item, perMonth) {
  // Projected day the km limit is reached at the vehicle's usual mileage;
  // the entry falls due on that or the date limit, whichever is sooner.
  const kmDays = perMonth ? Math.round((item.kmLeft / perMonth) * 30) : null;
  const byKm = item.kmLeft <= 0 || (kmDays !== null && kmDays < item.daysLeft);
  const days = byKm && kmDays !== null ? kmDays : item.daysLeft;
  let remaining;
  if (item.kmLeft < 0) remaining = `${fmtKm(-item.kmLeft)} km over`;
  else if (item.kmLeft === 0 || item.daysLeft === 0) remaining = 'Due now';
  else if (item.daysLeft < 0) remaining = `${fmtSpan(item.daysLeft)} late`;
  else remaining = byKm ? `${fmtKm(item.kmLeft)} km left` : `${fmtSpan(item.daysLeft)} left`;
  return {
    key: item.id, kind: 'service', label: item.label, item,
    tone: item.overdue ? 'bad' : item.soon ? 'warn' : 'ok',
    status: item.overdue ? 'Overdue' : item.soon ? 'Due soon' : 'On track',
    days: item.overdue ? Math.min(days, 0) : Math.max(days, 1),
    remaining,
    limit: `${fmtKm(item.dueOdo)} km`,
    dueDate: item.dueDate,
  };
}

function documentEntry(key, label, iso) {
  const { tone } = expiryStatus(iso);
  const days = daysBetween(todayISO(), iso);
  return {
    key, kind: 'document', label, tone, days, dueDate: iso,
    status: tone === 'bad' ? 'Expired' : tone === 'warn' ? 'Expires soon' : 'Valid',
    remaining: days < 0 ? `${fmtSpan(days)} ago` : days === 0 ? 'Today' : `${fmtSpan(days)} left`,
  };
}

// Everything on this vehicle with a due date, soonest first: scheduled
// services plus the documents that expire.
export function calculateUpcoming(vehicle) {
  if (!vehicle) return [];
  const perMonth = estimateMileageRate(vehicle)?.perMonth || null;
  const documents = [
    ['road_tax', 'Road tax', vehicle.roadTaxExpiry],
    ['insurance', 'Insurance', vehicle.insuranceExpiry],
    ['inspection', 'Inspection', vehicle.documents?.inspectionExpiry],
    ['warranty', 'Warranty', vehicle.ownership?.warrantyExpiry],
  ].filter(([, , iso]) => iso).map(args => documentEntry(...args));
  // A warranty that has run out is history, not something to act on.
  const relevant = documents.filter(d => !(d.key === 'warranty' && d.tone === 'bad'));
  const services = calculateSchedule(vehicle).filter(i => i.known).map(i => serviceEntry(i, perMonth));
  return [...relevant, ...services].sort((a, b) => a.days - b.days);
}

export const needsAttention = (entry) => entry.tone === 'bad' || entry.tone === 'warn';

