import { useSyncExternalStore } from 'react';

// The theme choice is per device, so it lives in localStorage rather than in
// the synced garage. Nothing stored means "match my device". index.html
// applies the same rule before first paint; keep the two in step.
const KEY = 'garage-log-theme';
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
const listeners = new Set();

function read() {
  try {
    const stored = localStorage.getItem(KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  } catch { return 'system'; }
}

let choice = read();

function apply() {
  const dark = choice === 'dark' || (choice === 'system' && systemDark.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  listeners.forEach(notify => notify());
}

systemDark.addEventListener('change', apply);
window.addEventListener('storage', (e) => {
  if (e.key === KEY || e.key === null) { choice = read(); apply(); }
});

export function setTheme(next) {
  choice = next;
  try {
    if (next === 'system') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
  } catch { /* still applies until the page is closed */ }
  apply();
}

const subscribe = (notify) => { listeners.add(notify); return () => listeners.delete(notify); };

export const useTheme = () => ({
  choice: useSyncExternalStore(subscribe, () => choice),
  systemDark: useSyncExternalStore(subscribe, () => systemDark.matches),
});
