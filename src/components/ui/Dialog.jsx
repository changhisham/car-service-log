import React, { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Button, IconButton } from './Button';

// Native modal dialog: focus containment, Esc and focus return come from
// the browser. Once something inside has been edited, Esc, the close button
// and a click outside ask before throwing the changes away.
export function Dialog({ title, subtitle, size = '', onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();
  const dirty = useRef(false);
  const pressedOutside = useRef(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el.open) el.showModal();
    return () => el.close();
  }, []);

  const requestClose = () => { if (dirty.current) setConfirming(true); else onClose(); };
  const isOutside = (e) => {
    const r = ref.current.getBoundingClientRect();
    return e.target === ref.current && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
  };

  return (
    <dialog
      ref={ref} className={`dialog ${size}`} aria-labelledby={titleId}
      onCancel={(e) => { if (e.target !== ref.current) return; e.preventDefault(); requestClose(); }}
      onChange={() => { dirty.current = true; }}
      onPointerDown={(e) => { pressedOutside.current = isOutside(e); }}
      onPointerUp={(e) => { if (pressedOutside.current && isOutside(e)) requestClose(); }}
    >
      <div className="dialog-head">
        <div><h1 id={titleId}>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
        <IconButton icon={X} label="Close" onClick={requestClose} />
      </div>
      {confirming && (
        <div className="notice warn" role="alert">
          <span>Your changes haven’t been saved.</span>
          <Button size="small" onClick={onClose}>Discard</Button>
          <Button size="small" autoFocus onClick={() => setConfirming(false)}>Keep editing</Button>
        </div>
      )}
      {children}
    </dialog>
  );
}

// Body and footer shared by every add/edit form. `errors` maps a field to
// its message; saving with any present reveals them and focuses the first.
export function DialogForm({ onSubmit, onCancel, onDelete, saveLabel, deleteLabel = 'Delete', errors = {}, onInvalid, children }) {
  const ref = useRef(null);
  const submit = (e) => {
    e.preventDefault();
    if (Object.values(errors).some(Boolean)) {
      onInvalid?.();
      requestAnimationFrame(() => ref.current?.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }
    onSubmit();
  };
  return (
    <form ref={ref} className="dialog-form" onSubmit={submit} noValidate>
      <div className="dialog-body">{children}</div>
      <div className="dialog-foot">
        {onDelete && <Button variant="danger-quiet" onClick={onDelete}>{deleteLabel}</Button>}
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant="primary" type="submit">{saveLabel}</Button>
      </div>
    </form>
  );
}

export function FormSection({ title, hint, children }) {
  return (
    <section className="form-section">
      <header><h2>{title}</h2>{hint && <p>{hint}</p>}</header>
      <div className="form-grid">{children}</div>
    </section>
  );
}

const DELETE_COPY = {
  vehicle: ['Delete this vehicle?', 'Its service records, fill-ups, expenses and documents are deleted too. This can’t be undone.', 'Delete vehicle'],
  record: ['Delete this service record?', 'The record and its photos are deleted. This can’t be undone.', 'Delete record'],
  fuel: ['Delete this fill-up?', 'Fuel economy is recalculated without it. This can’t be undone.', 'Delete fill-up'],
  expense: ['Delete this expense?', 'This can’t be undone.', 'Delete expense'],
};

export function ConfirmDelete({ kind, name, onCancel, onConfirm }) {
  const [title, body, action] = DELETE_COPY[kind] || DELETE_COPY.record;
  return (
    <Dialog title={title} subtitle={name} size="small" onClose={onCancel}>
      <div className="dialog-body"><p>{body}</p></div>
      <div className="dialog-foot">
        <Button autoFocus onClick={onCancel}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm}>{action}</Button>
      </div>
    </Dialog>
  );
}
