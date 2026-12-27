import React, { useId } from 'react';
import { Search } from 'lucide-react';

function Field({ id, label, required, hint, error, full, children }) {
  return (
    <div className={`field ${full ? 'full' : ''}`}>
      <label className="field-label" htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}</label>
      {children}
      {error ? <div className="field-error" id={`${id}-note`}>{error}</div> : hint && <div className="field-hint" id={`${id}-note`}>{hint}</div>}
    </div>
  );
}

// prefix/suffix are unit labels drawn inside the box (RM, km, L).
export function TextField({ label, value, onChange, type = 'text', prefix, suffix, required, hint, error, full, multiline, ...rest }) {
  const id = useId();
  const Tag = multiline ? 'textarea' : 'input';
  return (
    <Field {...{ id, label, required, hint, error, full }}>
      <div className={`field-control ${prefix ? 'has-start' : ''} ${suffix ? 'has-end' : ''}`}>
        {prefix && <span className="affix start">{prefix}</span>}
        <Tag
          id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)}
          {...(multiline ? { rows: 3 } : { type, step: type === 'number' ? 'any' : undefined, inputMode: type === 'number' ? 'decimal' : undefined })}
          aria-required={required || undefined} aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${id}-note` : undefined} {...rest}
        />
        {suffix && <span className="affix end">{suffix}</span>}
      </div>
    </Field>
  );
}

export function SelectField({ label, value, onChange, options, full }) {
  const id = useId();
  return (
    <Field {...{ id, label, full }}>
      <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Field>
  );
}

export function SearchField({ value, onChange, placeholder }) {
  return (
    <div className="search">
      <Search size={15} aria-hidden="true" />
      <input className="input" type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </div>
  );
}

// A filter select: the first option clears the filter.
export function FilterSelect({ label, value, onChange, all, options }) {
  return (
    <select className="input" aria-label={label} value={value || ''} onChange={(e) => onChange(e.target.value || null)}>
      <option value="">{all}</option>
      {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
    </select>
  );
}

export function Segments({ label, value, onChange, options, small }) {
  return (
    <div className={`segments ${small ? 'small' : ''}`} role="group" aria-label={label}>
      {options.map(([v, text]) => <button type="button" key={text} aria-pressed={value === v} onClick={() => onChange(v)}>{text}</button>)}
    </div>
  );
}

// One-tap filter. options: [value, label, icon]; null shows everything.
export function Chips({ label, value, onChange, options }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map(([key, text, Icon]) => (
        <button type="button" key={text} aria-pressed={value === key} onClick={() => onChange(key)}>{Icon && <Icon size={14} aria-hidden="true" />}{text}</button>
      ))}
    </div>
  );
}
