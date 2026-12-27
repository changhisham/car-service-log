import React, { useRef, useState } from 'react';

const REVEAL = 84;

// Swiping left reveals a delete button; it never deletes on release. The
// button calls the same onDelete as everywhere else, so the confirmation
// dialog is always shown.
export function SwipeToDelete({ onDelete, children }) {
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef(null);
  const base = useRef(0);

  const end = () => { setDragging(false); setX(v => (v < -REVEAL / 2 ? -REVEAL : 0)); };
  return (
    <div className="swipe">
      {x < 0 && <button type="button" className="swipe-action" onClick={() => { setX(0); onDelete(); }}>Delete</button>}
      <div
        className={`swipe-content ${dragging ? 'dragging' : ''}`} style={{ transform: x ? `translateX(${x}px)` : undefined }}
        onTouchStart={(e) => { start.current = e.touches[0].clientX; base.current = x; setDragging(true); }}
        onTouchMove={(e) => setX(Math.max(-REVEAL, Math.min(0, base.current + e.touches[0].clientX - start.current)))}
        onTouchEnd={end} onTouchCancel={end}
      >{children}</div>
    </div>
  );
}
