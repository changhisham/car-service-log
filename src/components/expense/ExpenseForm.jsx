import React, { useState } from 'react';
import { DialogForm } from '../ui/Dialog';
import { SelectField, TextField } from '../ui/Fields';
import { EXPENSE_CATEGORIES } from '../../constants/expenseCategories';
import { uid } from '../../utils/format';
import { todayISO } from '../../utils/date';

export function ExpenseForm({ initial, onSave, onCancel, onDelete }) {
  const [e, setE] = useState(initial || {
    id: uid(), date: todayISO(), category: 'parking', amount: '', description: '',
  });
  const [checked, setChecked] = useState(false);
  const set = (k) => (val) => setE(s => ({ ...s, [k]: val }));
  const errors = { date: !e.date && 'Choose the date.', amount: e.amount === '' && 'Enter the amount.' };
  const err = (k) => (checked ? errors[k] : null) || null;
  return (
    <DialogForm onSubmit={() => onSave(e)} onCancel={onCancel} onDelete={onDelete} errors={errors} onInvalid={() => setChecked(true)} saveLabel={initial ? 'Save changes' : 'Add expense'}>
      <div className="form-grid">
        <TextField label="Amount" required type="number" value={e.amount} onChange={set('amount')} prefix="RM" placeholder="25" error={err('amount')} />
        <TextField label="Date" required type="date" value={e.date} onChange={set('date')} error={err('date')} />
        <SelectField full label="Category" value={e.category} onChange={set('category')} options={EXPENSE_CATEGORIES.map(c => ({ value: c.key, label: c.label }))} />
        <TextField full label="Description" value={e.description} onChange={set('description')} placeholder="Touch ’n Go reload, PLUS highway" />
      </div>
    </DialogForm>
  );
}
