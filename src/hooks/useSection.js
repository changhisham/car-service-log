import { useCallback, useEffect, useRef, useState } from 'react';

const read = (known) => {
  const key = window.location.hash.slice(1);
  return known.includes(key) ? key : 'overview';
};

// The open section lives in the URL hash, so reload keeps your place and
// the browser/phone back button moves between sections instead of leaving.
export function useSection(known) {
  const keys = useRef(known);
  const [section, setSection] = useState(() => read(known));
  useEffect(() => {
    const onPop = () => setSection(read(keys.current));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const go = useCallback((next) => {
    if (read(keys.current) !== next) {
      try { window.history.pushState(null, '', `#${next}`); } catch { /* sandboxed frame */ }
    }
    setSection(next);
    document.getElementById('root').scrollTo(0, 0);
  }, []);
  return [section, go];
}
