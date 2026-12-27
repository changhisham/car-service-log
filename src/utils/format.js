export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const fmtKm = (n) =>
  (n === null || n === undefined || isNaN(n)) ? '—' : Number(n).toLocaleString('en-MY');

export const fmtRM = (n) =>
  `RM ${Number(n || 0).toLocaleString('en-MY', { minimumFractionDigits: Number.isInteger(Number(n || 0)) ? 0 : 2, maximumFractionDigits: 2 })}`;

// Two fixed decimals, no currency: for table columns whose header already
// says RM, so the decimal points line up.
export const fmtAmount = (n) =>
  Number(n || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const plural = (n, one, many = `${one}s`) => `${Number(n).toLocaleString('en-MY')} ${n === 1 ? one : many}`;
