import { typeMeta } from '../constants/serviceTypes';
import { expenseCategoryMeta } from '../constants/expenseCategories';

// Service records, fill-ups and expenses as one newest-first list. Each
// entry keeps the untouched original in `item`, so opening it for editing
// never writes display-only fields back to storage.
export function buildActivity(vehicle) {
  const service = (vehicle?.records || []).map(item => ({
    kind: 'service', item, title: typeMeta(item.type).label, amount: item.cost,
    detail: [item.workshopName, item.notes].filter(Boolean).join('. '),
  }));
  const fuel = (vehicle?.fuelLogs || []).map(item => ({
    kind: 'fuel', item, title: item.fullTank ? 'Full tank' : 'Partial fill', amount: item.totalCost,
    detail: [`${Number(item.litres || 0).toFixed(1)} L`, item.station && `at ${item.station}`].filter(Boolean).join(' '),
  }));
  const expense = (vehicle?.expenses || []).map(item => ({
    kind: 'expense', item, title: expenseCategoryMeta(item.category).label, amount: item.amount, detail: item.description || '',
  }));
  return [...service, ...fuel, ...expense]
    .map(e => ({ ...e, id: `${e.kind}-${e.item.id}`, date: e.item.date, odometer: e.item.odometer }))
    .sort((a, b) => b.date.localeCompare(a.date) || (b.odometer || 0) - (a.odometer || 0));
}
