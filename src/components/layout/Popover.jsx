import React, { useEffect, useRef, useState } from 'react';

// A button with a panel under it. Closes on outside press, Esc, or when
// `children` calls close(). Arrow keys move between the panel's buttons.
export function Popover({ label, trigger, className = '', align = 'start', children }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  const button = useRef(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e) => { if (!wrap.current.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  const onKeyDown = (e) => {
    if (!open) return;
    if (e.key === 'Escape') { setOpen(false); button.current.focus(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const items = [...wrap.current.querySelectorAll('.popover button')];
    const i = items.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1);
    items[(i + items.length) % items.length]?.focus();
  };

  return (
    <div className="popover-wrap" ref={wrap} onKeyDown={onKeyDown} onBlur={(e) => { if (e.relatedTarget && !wrap.current.contains(e.relatedTarget)) setOpen(false); }}>
      <button ref={button} type="button" className={className} aria-label={label} aria-expanded={open} onClick={() => setOpen(o => !o)}>{trigger}</button>
      {open && <div className={`popover ${align}`}>{children(() => setOpen(false))}</div>}
    </div>
  );
}
