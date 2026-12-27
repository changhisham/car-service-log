import React from 'react';
import { AirVent, BadgeCheck, CalendarDays, ClipboardCheck, Disc3, Droplet, Droplets, Filter, Fuel, ShieldCheck, Thermometer, Wind, Wrench } from 'lucide-react';
import { typeMeta } from '../../constants/serviceTypes';
import { expenseCategoryMeta } from '../../constants/expenseCategories';

// tone: fuel | service | expense | ok | warn | bad | neutral
export const IconTile = ({ icon: Icon, tone = 'neutral' }) => <span className={`tile ${tone}`} aria-hidden="true"><Icon size={18} /></span>;

const DUE_ICONS = {
  engine_oil: Droplet, oil_filter: Filter, air_filter: Wind, cabin_filter: AirVent, brake_fluid: Disc3, coolant: Thermometer, transmission_fluid: Droplets,
  road_tax: CalendarDays, insurance: ShieldCheck, inspection: ClipboardCheck, warranty: BadgeCheck,
};
export const dueIcon = (key) => DUE_ICONS[key] || Wrench;

export const activityIcon = (entry) => (
  entry.kind === 'fuel' ? Fuel : entry.kind === 'service' ? typeMeta(entry.item.type).icon : expenseCategoryMeta(entry.item.category).icon
);
