import { expenseCategoryMeta } from '../constants/expenseCategories';

// The three spend groups used by every chart and table, in fixed order so
// a group keeps its colour wherever it appears.
export const SPEND_GROUPS = [
  { key: 'fuel', label: 'Fuel' },
  { key: 'service', label: 'Maintenance' },
  { key: 'expense', label: 'Other expenses' },
];

const sum = (list, field) => list.reduce((s, x) => s + (Number(x[field]) || 0), 0);
const inMonth = (list, month) => (list || []).filter(x => x.date.startsWith(month));

export function spendForMonth(vehicle, month) {
  const fuelLogs = inMonth(vehicle.fuelLogs, month);
  const expenses = inMonth(vehicle.expenses, month);
  const fuel = sum(fuelLogs, 'totalCost');
  const service = sum(inMonth(vehicle.records, month), 'cost');
  const expense = sum(expenses, 'amount');
  const litres = sum(fuelLogs, 'litres');
  const byCategory = {};
  expenses.forEach(e => {
    const { label } = expenseCategoryMeta(e.category);
    byCategory[label] = (byCategory[label] || 0) + (Number(e.amount) || 0);
  });
  return {
    month, fuel, service, expense, byCategory,
    total: fuel + service + expense,
    pricePerLitre: litres > 0 ? fuel / litres : null,
  };
}

// null means there was nothing to compare with, which is not the same as 0%.
export function percentChange(current, previous) {
  if (!previous) return null;
  return Math.round(((current - previous) / previous) * 100);
}
