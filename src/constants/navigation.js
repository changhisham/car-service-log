import { BarChart3, Car, Fuel, Gauge, History, Menu, Receipt, Wrench } from 'lucide-react';
import { version } from '../../package.json';

// package.json is the only place the version is set: npm version <level> --no-git-tag-version
export const VERSION = version;

// Desktop navigation, in order. `nav` marks the ones that also sit in the phone's
// bottom bar; the rest are reached from More.
export const SECTIONS = [
  { key: 'overview', label: 'Overview', icon: Gauge, nav: true },
  { key: 'logbook', label: 'Maintenance', icon: Wrench, nav: true },
  { key: 'fuel', label: 'Fuel', icon: Fuel, nav: true },
  { key: 'expenses', label: 'Expenses', icon: Receipt, nav: true },
  { key: 'history', label: 'History', icon: History },
  { key: 'insights', label: 'Insights', icon: BarChart3 },
  { key: 'carinfo', label: 'Car details', icon: Car },
];

export const PHONE_NAV = [...SECTIONS.filter(s => s.nav), { key: 'more', label: 'More', icon: Menu }];
export const SECTION_KEYS = [...SECTIONS.map(s => s.key), 'more', 'settings'];
