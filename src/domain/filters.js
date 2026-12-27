const matchesYear = (x, year) => !year || x.date.startsWith(year);
const matchesText = (parts, search) => {
  const q = (search || '').trim().toLowerCase();
  return !q || parts.filter(Boolean).join(' ').toLowerCase().includes(q);
};

export const yearsIn = (list) => [...new Set((list || []).map(x => x.date.slice(0, 4)))].sort().reverse();

export const filterRecords = (records, f) => records.filter(r =>
  (!f.category || r.type === f.category) && matchesYear(r, f.year)
  && matchesText([r.notes, r.workshopName, r.workshopLocation], f.search));

export const filterFuelEntries = (entries, f) => entries.filter(x =>
  (!f.tankType || (f.tankType === 'full') === !!x.fullTank) && matchesYear(x, f.year)
  && matchesText([x.station], f.search));

export const filterExpenses = (expenses, f) => expenses.filter(e =>
  (!f.category || e.category === f.category) && matchesYear(e, f.year)
  && matchesText([e.description], f.search));

export const isFiltering = (f) => Object.values(f).some(Boolean);
