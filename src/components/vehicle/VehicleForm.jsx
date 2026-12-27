import React, { useState } from 'react';
import { DialogForm, FormSection } from '../ui/Dialog';
import { TextField } from '../ui/Fields';
import { PhotoField } from '../ui/Photos';
import { uid } from '../../utils/format';

export function VehicleForm({ initial, onSave, onCancel }) {
  const [v, setV] = useState(() => initial ? {
    ...initial,
    brand: initial.brand || '',
    lastServiceDate: initial.lastServiceDate || '',
    lastServiceOdo: (initial.lastServiceOdo === null || initial.lastServiceOdo === undefined) ? '' : initial.lastServiceOdo,
    trim: initial.profile?.trim || '',
    registrationDate: initial.profile?.registrationDate || '',
    vin: initial.profile?.vin || '',
    engineNumber: initial.profile?.engineNumber || '',
  } : {
    id: uid(), plate: '', brand: '', model: '', year: '', color: '', odometer: '',
    photo: null, roadTaxExpiry: '', insuranceExpiry: '',
    intervalKm: 10000, intervalMonths: 6,
    lastServiceDate: '', lastServiceOdo: '',
    trim: '', registrationDate: '', vin: '', engineNumber: '',
  });
  const [checked, setChecked] = useState(false);
  const set = (k) => (val) => setV(s => ({ ...s, [k]: val }));
  const errors = {
    plate: !v.plate.trim() && 'Enter the plate number.',
    odometer: v.odometer === '' && 'Enter the current reading.',
    brand: !v.brand.trim() && 'Enter the brand.',
    model: !v.model.trim() && 'Enter the model.',
  };
  const err = (k) => (checked ? errors[k] : null) || null;
  const save = () => {
    const { trim, registrationDate, vin, engineNumber, ...rest } = v;
    onSave({ ...rest, profile: { ...(v.profile || {}), trim, registrationDate, vin, engineNumber } });
  };
  return (
    <DialogForm onSubmit={save} onCancel={onCancel} errors={errors} onInvalid={() => setChecked(true)} saveLabel={initial ? 'Save changes' : 'Add vehicle'}>
      <FormSection title="Vehicle">
        <TextField label="Plate number" required value={v.plate} onChange={(s) => set('plate')(s.toUpperCase())} placeholder="WXY 1234" error={err('plate')} />
        <TextField label="Odometer" required type="number" value={v.odometer} onChange={set('odometer')} suffix="km" placeholder="78420" error={err('odometer')} />
        <TextField label="Brand" required value={v.brand} onChange={set('brand')} placeholder="Perodua" error={err('brand')} />
        <TextField label="Model" required value={v.model} onChange={set('model')} placeholder="Myvi 1.5 AV" error={err('model')} />
        <TextField label="Year" value={v.year} onChange={set('year')} placeholder="2021" inputMode="numeric" />
        <TextField label="Colour" value={v.color} onChange={set('color')} placeholder="Putih Mutiara" />
        <PhotoField single label="Photo" photos={v.photo ? [v.photo] : []} onChange={([p]) => set('photo')(p || null)} />
      </FormSection>
      <FormSection title="Expiry dates" hint="Reminders start 30 days before.">
        <TextField label="Road tax" type="date" value={v.roadTaxExpiry} onChange={set('roadTaxExpiry')} />
        <TextField label="Insurance" type="date" value={v.insuranceExpiry} onChange={set('insuranceExpiry')} />
      </FormSection>
      <FormSection title="Service interval" hint="Due at whichever comes first.">
        <TextField label="Every" type="number" value={v.intervalKm} onChange={set('intervalKm')} suffix="km" />
        <TextField label="Or every" type="number" value={v.intervalMonths} onChange={set('intervalMonths')} suffix="months" />
      </FormSection>
      <FormSection title="Last service" hint="Used until you log a service here.">
        <TextField label="Date" type="date" value={v.lastServiceDate} onChange={set('lastServiceDate')} />
        <TextField label="Odometer then" type="number" value={v.lastServiceOdo} onChange={set('lastServiceOdo')} suffix="km" />
      </FormSection>
      <FormSection title="Identification" hint="From the registration card.">
        <TextField label="Variant" value={v.trim} onChange={set('trim')} placeholder="1.5 AV" />
        <TextField label="Registration date" type="date" value={v.registrationDate} onChange={set('registrationDate')} />
        <TextField label="VIN / chassis number" value={v.vin} onChange={set('vin')} />
        <TextField label="Engine number" value={v.engineNumber} onChange={set('engineNumber')} />
      </FormSection>
    </DialogForm>
  );
}
