import React, { useState, useEffect } from 'react';
import { DialogForm } from '../ui/Dialog';
import { TextField } from '../ui/Fields';
import { uid } from '../../utils/format';
import { todayISO } from '../../utils/date';

export function FuelForm({ initial, currentOdo, onSave, onCancel, onDelete }) {
  const [f, setF] = useState(initial || {
    id: uid(), date: todayISO(), odometer: currentOdo || '', litres: '', pricePerLitre: '', totalCost: '', fullTank: true, station: '',
  });
  const [checked, setChecked] = useState(false);
  const set = (k) => (val) => setF(s => ({ ...s, [k]: val }));

  // Auto-fill total cost from litres × price/L when both are present and
  // the user hasn't typed a total themselves.
  const [totalTouched, setTotalTouched] = useState(!!initial);
  useEffect(() => {
    if (totalTouched) return;
    const l = Number(f.litres), p = Number(f.pricePerLitre);
    if (l > 0 && p > 0) setF(s => ({ ...s, totalCost: (l * p).toFixed(2) }));
  }, [f.litres, f.pricePerLitre, totalTouched]);

  const errors = {
    date: !f.date && 'Choose the date.', odometer: f.odometer === '' && 'Enter the reading at the pump.', litres: f.litres === '' && 'Enter how many litres went in.',
  };
  const err = (k) => (checked ? errors[k] : null) || null;
  return (
    <DialogForm onSubmit={() => onSave(f)} onCancel={onCancel} onDelete={onDelete} errors={errors} onInvalid={() => setChecked(true)} saveLabel={initial ? 'Save changes' : 'Log fill-up'}>
      <div className="form-grid">
        <TextField label="Date" required type="date" value={f.date} onChange={set('date')} error={err('date')} />
        <TextField label="Odometer" required type="number" value={f.odometer} onChange={set('odometer')} suffix="km" error={err('odometer')} />
        <TextField label="Litres" required type="number" value={f.litres} onChange={set('litres')} suffix="L" placeholder="38.2" error={err('litres')} />
        <TextField label="Price per litre" type="number" value={f.pricePerLitre} onChange={set('pricePerLitre')} prefix="RM" placeholder="2.05" />
        <TextField label="Total cost" type="number" value={f.totalCost} onChange={(v) => { setTotalTouched(true); set('totalCost')(v); }} prefix="RM" placeholder="78.31" hint={totalTouched ? undefined : 'Worked out from litres and price.'} />
        <TextField label="Station" value={f.station} onChange={set('station')} placeholder="Petronas, Shell" />
        <label className="check full"><input type="checkbox" checked={f.fullTank} onChange={(e) => set('fullTank')(e.target.checked)} /><span>Filled to full<small>Fuel economy is measured between full tanks.</small></span></label>
      </div>
    </DialogForm>
  );
}
