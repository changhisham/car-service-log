import React, { useState } from 'react';
import { Car, Cog, Disc3, Droplets, FileText, LayoutGrid, Loader2, NotebookPen, Upload } from 'lucide-react';
import { CAR_INFO_SECTIONS } from '../../constants/carInfoSections';
import { expiryStatus } from '../../domain/reminder';
import { fmtDate } from '../../utils/date';
import { fmtKm, plural } from '../../utils/format';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { Pill } from '../ui/Display';
import { IconTile } from '../ui/Icons';
import { VehicleHero } from '../vehicle/VehicleHero';
import { PhotoStrip, usePhotoUpload } from '../ui/Photos';
import { SectionEditForm } from './SectionEditForm';

const byKey = Object.fromEntries(CAR_INFO_SECTIONS.map(s => [s.key, s]));

const TABS = [
  ['overview', 'All details', LayoutGrid], ['profile', 'Identification', Car], ['tyres', 'Tyres & wheels', Disc3], ['engineSpecs', 'Engine & fluids', Droplets],
  ['documents', 'Documents & expiry', FileText], ['parts', 'Parts & components', Cog], ['photos', 'Ownership & notes', NotebookPen],
];
// Heading icon and colour for each sheet.
const LOOK = {
  Identification: [Car, 'ok'], 'Tyres & wheels': [Disc3, 'neutral'], 'Engine & fluids': [Droplets, 'service'],
  'Documents & expiry': [FileText, 'fuel'], 'Parts & components': [Cog, 'expense'], 'Ownership & notes': [NotebookPen, 'warn'],
};

const show = (f, value) => {
  if (f.type === 'date') return fmtDate(value);
  if (f.type !== 'number') return `${value}${f.suffix ? ` ${f.suffix}` : ''}`;
  const n = Number(value).toLocaleString('en-MY', { useGrouping: !['PSI'].includes(f.suffix) });
  return f.suffix === 'RM' ? `RM ${n}` : `${n}${f.suffix ? ` ${f.suffix}` : ''}`;
};

function Sheet({ title, onEdit, editLabel = 'Edit', children }) {
  const [icon, tone] = LOOK[title];
  return (
    <section className="sheet panel">
      <header><IconTile icon={icon} tone={tone} /><h2>{title}</h2><button type="button" className="link" onClick={onEdit} aria-label={`${editLabel} ${title}`}>{editLabel}</button></header>
      {children}
    </section>
  );
}

const Spec = ({ rows }) => (
  <dl className="spec num">
    {rows.map(([label, value, long]) => <div key={label} className={long ? 'long' : ''}><dt>{label}</dt><dd>{value}</dd></div>)}
  </dl>
);

function FieldSheet({ section, data, onEdit }) {
  const filled = section.fields.filter(f => data[f.key]);
  const missing = section.fields.length - filled.length;
  return (
    <Sheet title={section.title} onEdit={onEdit} editLabel={filled.length ? 'Edit' : 'Add'}>
      {filled.length === 0
        ? <p className="sheet-empty">{section.description}. Nothing added yet.</p>
        : <><Spec rows={filled.map(f => [f.label, show(f, data[f.key]), f.multiline])} />{missing > 0 && <p className="sheet-empty">{plural(missing, 'more detail')} not filled in.</p>}</>}
    </Sheet>
  );
}

function IdentitySheet({ vehicle, onEdit }) {
  const p = vehicle.profile || {};
  const rows = [
    ['Make and model', [vehicle.brand, vehicle.model].filter(Boolean).join(' ')], ['Variant', p.trim], ['Year', vehicle.year], ['Colour', vehicle.color],
    ['Registration number', vehicle.plate], ['Registered', p.registrationDate && fmtDate(p.registrationDate)],
    ['VIN / chassis number', p.vin], ['Engine number', p.engineNumber], ['Odometer', `${fmtKm(vehicle.odometer)} km`],
  ].filter(([, v]) => v);
  return <Sheet title="Identification" onEdit={onEdit}><Spec rows={rows} /></Sheet>;
}

// Road tax and insurance dates belong to the vehicle itself, so those rows
// open the vehicle form; the rest is the documents section.
function DocumentsSheet({ vehicle, onEdit, onEditVehicle, onSaveSection }) {
  const docs = vehicle.documents || {};
  const attachments = docs.attachments || [];
  const upload = usePhotoUpload(added => onSaveSection('documents', { ...docs, attachments: [...attachments, ...added] }));
  const expiry = (label, iso, open) => {
    const s = expiryStatus(iso);
    return <div key={label}><dt>{label}</dt><dd>{iso ? <><Pill tone={s.tone}>{s.tone === 'ok' ? 'Valid' : s.text}</Pill> {fmtDate(iso)}</> : <button type="button" className="link" onClick={open}>Add date</button>}</dd></div>;
  };
  return (
    <Sheet title="Documents & expiry" onEdit={onEdit}>
      <dl className="spec num">
        {expiry('Road tax', vehicle.roadTaxExpiry, onEditVehicle)}
        {expiry('Insurance', vehicle.insuranceExpiry, onEditVehicle)}
        {expiry('Inspection (Puspakom)', docs.inspectionExpiry, onEdit)}
        {docs.insuranceProvider && <div><dt>Insurance provider</dt><dd>{docs.insuranceProvider}</dd></div>}
        {docs.insurancePolicyNumber && <div><dt>Policy number</dt><dd>{docs.insurancePolicyNumber}</dd></div>}
      </dl>
      <div className="attachments">
        {attachments.length > 0 ? <PhotoStrip photos={attachments} title="Documents" /> : <p className="sheet-empty">Keep photos of your grant, road tax and cover note here.</p>}
        {upload.input}
        <Button size="small" onClick={upload.open} disabled={upload.busy}>{upload.busy ? <Loader2 size={14} className="spin" /> : <Upload size={14} aria-hidden="true" />}{upload.busy ? 'Adding' : 'Upload photos'}</Button>
        {upload.error && <p className="field-error" role="alert">{upload.error}</p>}
      </div>
    </Sheet>
  );
}

export function CarInfoPage({ vehicle, reminder, roadTax, insurance, onService, initialTab, onSaveSection, onEditVehicle, onDeleteVehicle }) {
  const [tab, setTab] = useState(initialTab || 'overview');
  const [editingKey, setEditingKey] = useState(null);
  const editing = byKey[editingKey];
  const sheet = (key) => <FieldSheet key={key} section={byKey[key]} data={vehicle[key] || {}} onEdit={() => setEditingKey(key)} />;
  const sheets = {
    profile: <IdentitySheet key="profile" vehicle={vehicle} onEdit={onEditVehicle} />,
    tyres: sheet('tyres'), engineSpecs: sheet('engineSpecs'),
    documents: <DocumentsSheet key="documents" {...{ vehicle, onEditVehicle, onSaveSection }} onEdit={() => setEditingKey('documents')} />,
    parts: sheet('parts'), photos: sheet('ownership'),
  };

  return (
    <>
      <VehicleHero {...{ vehicle, reminder, roadTax, insurance, onService, onEditVehicle }} />
      <div className="details">
        <nav className="details-index" aria-label="Car detail sections">
          {TABS.map(([key, label, Icon]) => <button type="button" key={key} aria-current={tab === key || undefined} onClick={() => setTab(key)}><Icon size={17} aria-hidden="true" />{label}</button>)}
        </nav>
        <div className={tab === 'overview' ? 'sheets' : 'sheets single'}>{tab === 'overview' ? Object.values(sheets) : sheets[tab]}</div>
      </div>
      <footer className="page-end">
        <p>Deleting this vehicle also removes its service, fuel and expense records.</p>
        <Button variant="danger-quiet" onClick={onDeleteVehicle}>Delete vehicle</Button>
      </footer>
      {editing && (
        <Dialog title={editing.title} subtitle={editing.description} size="wide" onClose={() => setEditingKey(null)}>
          <SectionEditForm section={editing} initial={vehicle[editing.key]} onCancel={() => setEditingKey(null)} onSave={(data) => { onSaveSection(editing.key, data); setEditingKey(null); }} />
        </Dialog>
      )}
    </>
  );
}
