import React, { useState } from 'react';
import { DialogForm } from '../ui/Dialog';
import { TextField } from '../ui/Fields';
import { PhotoField } from '../ui/Photos';

export function SectionEditForm({ section, initial, onSave, onCancel }) {
  const [data, setData] = useState(() => {
    const base = Object.fromEntries(section.fields.map(f => [f.key, initial?.[f.key] || '']));
    return section.hasAttachments ? { ...base, attachments: initial?.attachments || [] } : base;
  });
  const set = (k) => (v) => setData(s => ({ ...s, [k]: v }));
  return (
    <DialogForm onSubmit={() => onSave(data)} onCancel={onCancel} saveLabel="Save changes">
      {section.note && <p className="form-note">{section.note}</p>}
      <div className="form-grid">
        {section.fields.map(f => (
          <TextField key={f.key} label={f.label} type={f.type || 'text'} value={data[f.key]} onChange={set(f.key)} placeholder={f.placeholder}
            multiline={f.multiline} full={f.multiline} prefix={f.suffix === 'RM' ? 'RM' : undefined} suffix={f.suffix === 'RM' ? undefined : f.suffix} />
        ))}
        {section.hasAttachments && <PhotoField label="Document photos" photos={data.attachments} onChange={set('attachments')} />}
      </div>
    </DialogForm>
  );
}
