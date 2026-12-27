import React from 'react';
import { Loader2 } from 'lucide-react';

// variant: default | primary | danger | danger-quiet
export function Button({ variant, size, icon: Icon, block, busy, className = '', children, disabled, type = 'button', ...rest }) {
  const classes = ['btn', variant && `btn-${variant}`, size && `btn-${size}`, block && 'btn-block', className].filter(Boolean).join(' ');
  return (
    <button type={type} className={classes} disabled={disabled || busy} aria-busy={busy || undefined} {...rest}>
      {busy ? <Loader2 size={16} className="spin" aria-hidden="true" /> : Icon && <Icon size={16} aria-hidden="true" />}
      {children}
    </button>
  );
}

export function IconButton({ icon: Icon, label, danger, className = '', ...rest }) {
  return (
    <button type="button" className={`icon-btn ${danger ? 'danger' : ''} ${className}`} aria-label={label} title={label} {...rest}>
      <Icon size={16} aria-hidden="true" />
    </button>
  );
}
