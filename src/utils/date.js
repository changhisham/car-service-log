// A date's calendar day where the user is. toISOString() would give the UTC
// day instead, which in Malaysia is still yesterday until 8am.
const localISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const todayISO = () => localISO(new Date());

export const fmtDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const daysBetween = (fromISO, toISO) => {
  const a = new Date(fromISO + 'T00:00:00');
  const b = new Date(toISO + 'T00:00:00');
  return Math.round((b - a) / 86400000);
};

export const addMonths = (iso, months) => {
  const d = new Date(iso + 'T00:00:00');
  d.setMonth(d.getMonth() + months);
  return localISO(d);
};

export const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

export const fmtMonth = (key, opts = { month: 'long', year: 'numeric' }) => {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-GB', opts);
};

export const prevMonth = (key) => {
  const [y, m] = key.split('-').map(Number);
  return monthKey(new Date(y, m - 2, 1));
};

// Oldest first, ending with the current month.
export const lastMonths = (n) => {
  const now = new Date();
  return Array.from({ length: n }, (_, i) => monthKey(new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1)));
};

// "12 days", "5 months": coarse on purpose, for "how long until" copy.
export const fmtSpan = (days) => {
  const d = Math.abs(days);
  if (d < 60) return `${d} ${d === 1 ? 'day' : 'days'}`;
  const m = Math.round(d / 30.4);
  return m < 24 ? `${m} months` : `${Math.round(m / 12)} years`;
};
