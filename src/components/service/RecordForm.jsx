import React, { useState } from 'react';
import { DialogForm, FormSection } from '../ui/Dialog';
import { SelectField, TextField } from '../ui/Fields';
import { PhotoField } from '../ui/Photos';
import { SERVICE_TYPES } from '../../constants/serviceTypes';
import { uid } from '../../utils/format';
import { todayISO } from '../../utils/date';

// preset: starting values ({ type, notes }) when opened from a schedule item.
export function RecordForm({ initial, preset, currentOdo, onSave, onCancel, onDelete }) {
  const [r, setR] = useState(() => initial ? {
    ...initial,
    photos: initial.photos || (initial.photo ? [initial.photo] : []),
    workshopName: initial.workshopName || '',
    workshopPhone: initial.workshopPhone || '',
    workshopLocation: initial.workshopLocation || '',
  } : {
    id: uid(), date: todayISO(), odometer: currentOdo || '', type: 'oil', cost: '', notes: '', photos: [],
    workshopName: '', workshopPhone: '', workshopLocation: '', ...preset,
  });
  const [checked, setChecked] = useState(false);
  const set = (k) => (val) => setR(s => ({ ...s, [k]: val }));
  const errors = { date: !r.date && 'Choose the service date.', odometer: r.odometer === '' && 'Enter the reading at the service.' };
  const err = (k) => (checked ? errors[k] : null) || null;
  return (
    <DialogForm onSubmit={() => onSave(r)} onCancel={onCancel} onDelete={onDelete} errors={errors} onInvalid={() => setChecked(true)} saveLabel={initial ? 'Save changes' : 'Log service'}>
      <FormSection title="Service">
        <SelectField full label="Type" value={r.type} onChange={set('type')} options={SERVICE_TYPES.map(t => ({ value: t.key, label: t.label }))} />
        <TextField label="Date" required type="date" value={r.date} onChange={set('date')} error={err('date')} />
        <TextField label="Odometer" required type="number" value={r.odometer} onChange={set('odometer')} suffix="km" error={err('odometer')} />
        <TextField label="Cost" type="number" value={r.cost} onChange={set('cost')} prefix="RM" placeholder="185" />
      </FormSection>
      <FormSection title="Workshop" hint="Optional">
        <TextField full label="Name" value={r.workshopName} onChange={set('workshopName')} placeholder="Ahmad Auto Service" />
        <TextField label="Phone" type="tel" value={r.workshopPhone} onChange={set('workshopPhone')} placeholder="012-345 6789" />
        <TextField label="Location" value={r.workshopLocation} onChange={set('workshopLocation')} placeholder="Petaling Jaya" />
      </FormSection>
      <FormSection title="Notes and photos" hint="Optional">
        <TextField full multiline label="Notes" value={r.notes} onChange={set('notes')} placeholder="Parts used, anything worth remembering" />
        <PhotoField label="Photos and receipts" photos={r.photos} onChange={set('photos')} />
      </FormSection>
    </DialogForm>
  );
}
