import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button, IconButton } from '../ui/Button';
import { DialogForm } from '../ui/Dialog';
import { TextField } from '../ui/Fields';
import { uid } from '../../utils/format';

export function MaintenanceScheduleForm({ items, onSave, onCancel }) {
  const [list, setList] = useState(items || []);
  const updateItem = (id, patch) => setList(l => l.map(item => item.id === id ? { ...item, ...patch } : item));
  const removeItem = (id) => setList(l => l.filter(item => item.id !== id));
  const addItem = () => setList(l => [...l, { id: uid(), key: `custom_${uid()}`, label: '', intervalKm: 10000, intervalMonths: 6, lastDate: '', lastOdo: null }]);
  const save = () => onSave(list.map(item => ({
    ...item,
    intervalKm: Number(item.intervalKm) || 10000,
    intervalMonths: Number(item.intervalMonths) || 6,
  })));

  return (
    <DialogForm onSubmit={save} onCancel={onCancel} saveLabel="Save schedule">
      <div className="schedule-form">
        {list.map(item => (
          <fieldset key={item.id}>
            <legend className="sr-only">{item.label || 'New item'}</legend>
            <div className="schedule-form-name">
              <TextField label="Item" value={item.label} onChange={(v) => updateItem(item.id, { label: v })} placeholder="Spark plugs" />
              <IconButton icon={Trash2} danger label={`Remove ${item.label || 'item'}`} onClick={() => removeItem(item.id)} />
            </div>
            <TextField label="Every" type="number" value={item.intervalKm} onChange={(v) => updateItem(item.id, { intervalKm: v })} suffix="km" />
            <TextField label="Or every" type="number" value={item.intervalMonths} onChange={(v) => updateItem(item.id, { intervalMonths: v })} suffix="months" />
            <TextField label="Last done on" type="date" value={item.lastDate || ''} onChange={(v) => updateItem(item.id, { lastDate: v })} />
            <TextField label="Last done at" type="number" value={item.lastOdo ?? ''} onChange={(v) => updateItem(item.id, { lastOdo: v === '' ? null : Number(v) })} suffix="km" />
          </fieldset>
        ))}
        <Button icon={Plus} onClick={addItem}>Add item</Button>
      </div>
    </DialogForm>
  );
}
