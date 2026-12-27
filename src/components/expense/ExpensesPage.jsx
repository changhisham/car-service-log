import React, { useState } from 'react';
import { CalendarDays, CalendarRange, Plus, Receipt, Tag, Wallet } from 'lucide-react';
import { EXPENSE_CATEGORIES, expenseCategoryMeta } from '../../constants/expenseCategories';
import { filterExpenses, isFiltering, yearsIn } from '../../domain/filters';
import { fmtDate, fmtMonth, lastMonths } from '../../utils/date';
import { fmtAmount, fmtRM, plural } from '../../utils/format';
import { percentChange, spendForMonth } from '../../domain/spend';
import { Button } from '../ui/Button';
import { EmptyState, PageHeader } from '../ui/Display';
import { IconTile } from '../ui/Icons';
import { StatRow, Trend } from '../ui/StatCard';
import { DataTable } from '../ui/DataTable';
import { FilterSelect, SearchField } from '../ui/Fields';

const BLANK = { category: null, year: null, search: '' };
const total = (list) => list.reduce((s, e) => s + (e.amount || 0), 0);

export function ExpensesPage({ vehicle, onAdd, onEdit, onDelete }) {
  const [filters, setFilters] = useState(BLANK);
  const set = (key) => (value) => setFilters(f => ({ ...f, [key]: value }));
  const { expenses } = vehicle;
  const shown = filterExpenses(expenses, filters);
  const years = yearsIn(expenses);
  // Category totals follow the year and search but not the category itself,
  // so the list stays whole while you click through it.
  const inScope = filterExpenses(expenses, { ...filters, category: null });
  const categories = EXPENSE_CATEGORIES
    .map(c => ({ ...c, total: total(inScope.filter(e => e.category === c.key)), any: expenses.some(e => e.category === c.key) }))
    .filter(c => c.any).sort((a, b) => b.total - a.total);
  const recent = lastMonths(6).map(m => spendForMonth(vehicle, m).expense);
  const [thisMonth, lastMonth] = lastMonths(2).reverse();
  const thisYear = expenses.filter(e => e.date.startsWith(thisMonth.slice(0, 4)));
  const totals = EXPENSE_CATEGORIES.map(c => ({ ...c, total: total(expenses.filter(e => e.category === c.key)) })).sort((a, b) => b.total - a.total);
  const months = {};
  shown.forEach(e => { const m = e.date.slice(0, 7); months[m] = (months[m] || 0) + (e.amount || 0); });

  const columns = [
    { key: 'date', header: 'Date', nowrap: true, render: e => fmtDate(e.date) },
    { key: 'category', header: 'Category', nowrap: true, render: e => <div className="with-tile"><IconTile icon={expenseCategoryMeta(e.category).icon} tone="expense" /><strong>{expenseCategoryMeta(e.category).label}</strong></div> },
    { key: 'description', header: 'Description', render: e => e.description || <span className="muted">–</span> },
    { key: 'amount', header: 'Amount (RM)', right: true, render: e => fmtAmount(e.amount) },
  ];

  return (
    <>
      <PageHeader icon={Receipt} title="Expenses" actions={<Button variant="primary" icon={Plus} onClick={onAdd}>Add expense</Button>}>Insurance, tolls, parking and anything else that isn’t a service or fuel.</PageHeader>
      {expenses.length === 0 ? (
        <div className="section"><EmptyState title="No expenses yet" action={<Button variant="primary" onClick={onAdd}>Add expense</Button>}>Start with the big yearly ones: insurance and road tax.</EmptyState></div>
      ) : (
        <>
        <StatRow items={[
          { label: 'This month', icon: CalendarDays, tone: 'expense', value: fmtRM(recent[5]), note: <Trend pct={percentChange(recent[5], recent[4])} versus={fmtMonth(lastMonth, { month: 'short' })} />, trend: recent },
          { label: `So far in ${thisMonth.slice(0, 4)}`, icon: CalendarRange, tone: 'ok', value: fmtRM(total(thisYear)), note: plural(thisYear.length, 'expense') },
          { label: 'Biggest category', icon: Tag, tone: 'warn', value: totals[0].label, note: `${fmtRM(totals[0].total)} in total` },
          { label: 'All time', icon: Wallet, tone: 'expense', value: fmtRM(total(expenses)), note: plural(expenses.length, 'expense') },
        ]} />
        <div className="ledger">
          <aside className="panel">
            <h2>By category</h2>
            <div className="category-list num" role="group" aria-label="Filter by category">
              <button type="button" aria-pressed={!filters.category} onClick={() => set('category')(null)}><span>All expenses</span><b>{fmtAmount(total(inScope))}</b></button>
              {categories.map(c => (
                <button type="button" key={c.key} aria-pressed={filters.category === c.key} onClick={() => set('category')(filters.category === c.key ? null : c.key)}><span><c.icon size={15} aria-hidden="true" />{c.label}</span><b>{fmtAmount(c.total)}</b><i className="share"><i style={{ width: `${total(inScope) ? (c.total / total(inScope)) * 100 : 0}%` }} /></i></button>
              ))}
            </div>
          </aside>
          <div className="panel">
            <div className="toolbar">
              <SearchField value={filters.search} onChange={set('search')} placeholder="Search description" />
              <span className="phone-only"><FilterSelect label="Category" all="All categories" value={filters.category} onChange={set('category')} options={categories.map(c => [c.key, c.label])} /></span>
              {years.length > 1 && <FilterSelect label="Year" all="All years" value={filters.year} onChange={set('year')} options={years.map(y => [y, y])} />}
              {isFiltering(filters) && <button type="button" className="link" onClick={() => setFilters(BLANK)}>Clear</button>}
              <span className="toolbar-count num">{plural(shown.length, 'expense')}, {fmtRM(total(shown))}</span>
            </div>
            {shown.length === 0 ? <EmptyState title="No matching expenses" action={<Button onClick={() => setFilters(BLANK)}>Clear filters</Button>}>Try a different search, category or year.</EmptyState> : (
              <DataTable caption="Expenses by month" noun="expense" columns={columns} rows={shown} onEdit={onEdit} onDelete={onDelete}
                groupBy={e => { const m = e.date.slice(0, 7); return { key: m, label: fmtMonth(m), aside: fmtAmount(months[m]) }; }}
                compact={e => ({ icon: <IconTile icon={expenseCategoryMeta(e.category).icon} tone="expense" />, title: expenseCategoryMeta(e.category).label, amount: fmtRM(e.amount), meta: e.description, aside: fmtDate(e.date) })} />
            )}
          </div>
        </div>
        </>
      )}
    </>
  );
}
