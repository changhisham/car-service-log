import React, { useEffect, useMemo, useRef, useState } from 'react';
import { isFirebaseConfigured } from './firebase';
import { useAuth } from './hooks/useAuth';
import { useVehicles } from './hooks/useVehicles';
import { useSection } from './hooks/useSection';
import { SECTION_KEYS } from './constants/navigation';
import { calculateReminder, expiryStatus } from './domain/reminder';
import { calculateCostSummary, calculateOwnershipCostSummary } from './domain/cost';
import { calculateSchedule } from './domain/maintenanceSchedule';
import { calculateUpcoming, needsAttention, recordTypeForItem } from './domain/upcoming';
import { fmtKm } from './utils/format';
import { todayISO } from './utils/date';
import { AppHeader, PhoneNav } from './components/layout/AppHeader';
import { OverviewPage } from './components/overview/OverviewPage';
import { MaintenancePage } from './components/maintenance/MaintenancePage';
import { MaintenanceScheduleForm } from './components/maintenance/MaintenanceScheduleForm';
import { FuelPage } from './components/fuel/FuelPage';
import { FuelForm } from './components/fuel/FuelForm';
import { ExpensesPage } from './components/expense/ExpensesPage';
import { ExpenseForm } from './components/expense/ExpenseForm';
import { HistoryPage } from './components/history/HistoryPage';
import { InsightsPage } from './components/insights/InsightsPage';
import { CarInfoPage } from './components/carinfo/CarInfoPage';
import { MorePage } from './components/more/MorePage';
import { SettingsPage } from './components/settings/SettingsPage';
import { VehicleForm } from './components/vehicle/VehicleForm';
import { RecordForm } from './components/service/RecordForm';
import { ConfirmDelete, Dialog } from './components/ui/Dialog';
import { EmptyState, LoadingScreen, Notice, Toast } from './components/ui/Display';
import { CarArt } from './components/ui/CarArt';
import { Button } from './components/ui/Button';
import LoginPage from './components/auth/LoginPage';
import FirebaseSetupPage from './components/auth/FirebaseSetupPage';

// Top-level: gate everything behind configuration and auth state. Garage
// (below) is only ever mounted once a real user is signed in, so
// useVehicles/storage.js can safely assume auth.currentUser exists.
export default function App() {
  return isFirebaseConfigured ? <SignedInGate /> : <FirebaseSetupPage />;
}

function SignedInGate() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <LoginPage />;
  return <Garage userEmail={user.email} />;
}

// Which record kind each activity entry deletes and edits as.
const KIND = { service: 'record', fuel: 'fuel', expense: 'expense' };

// Garage is page-level composition only: which section and dialog are open,
// and wiring useVehicles() into the pages. Loading and saving live in
// hooks/useVehicles.js, reminder and cost maths in domain/.
function Garage({ userEmail }) {
  const garage = useVehicles();
  const { vehicles, activeId, setActiveId, active, saveState, loadError, reload, retrySave } = garage;
  const [section, setSection] = useSection(SECTION_KEYS);
  const [carInfoTab, setCarInfoTab] = useState('overview');
  // The one open dialog: { kind, item?, preset? }. No item means "add".
  const [dialog, setDialog] = useState(null);
  const [toDelete, setToDelete] = useState(null); // { kind, id, name }
  const [toast, setToast] = useState(null);
  const pendingToast = useRef(null);

  // Confirmations wait for the save to reach storage, so "logged" is true
  // when it's shown. Failures show in the header until retried.
  useEffect(() => {
    if (saveState !== 'saved' || !pendingToast.current) return;
    setToast(pendingToast.current);
    pendingToast.current = null;
  }, [saveState]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.action ? 6000 : 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const schedule = useMemo(() => calculateSchedule(active), [active]);
  const upcoming = useMemo(() => calculateUpcoming(active), [active]);

  if (vehicles === null) {
    if (!loadError) return <LoadingScreen />;
    return (
      <div className="page centered">
        <EmptyState title="Couldn’t load your garage" action={<Button variant="primary" onClick={reload}>Try again</Button>}>Your records are safe. Check your connection and try again.</EmptyState>
      </div>
    );
  }

  const open = (kind, extra) => setDialog({ kind, ...extra });
  const close = () => setDialog(null);
  const done = (message, action) => { pendingToast.current = { message, ...action }; };
  const goCarInfo = (tab = 'overview') => { setCarInfoTab(tab); setSection('carinfo'); };
  const select = (key) => (key === 'carinfo' ? goCarInfo() : setSection(key));
  const editVehicle = () => open('vehicle', { item: active });
  const manageSchedule = () => open('schedule');

  const logItem = (item) => {
    const type = recordTypeForItem(item);
    open('record', { preset: type ? { type } : { type: 'general', notes: item.label } });
  };
  const markDone = (item) => {
    const before = active.maintenanceSchedule;
    garage.saveMaintenanceSchedule(before.map(i => i.id === item.id ? { ...i, lastDate: todayISO(), lastOdo: active.odometer } : i));
    done(`${item.label} marked done at ${fmtKm(active.odometer)} km`, { action: 'Undo', onAction: () => { garage.saveMaintenanceSchedule(before); setToast(null); } });
  };
  const openDueEntry = (e) => {
    if (e.kind === 'service') setSection('logbook');
    else if (e.key === 'road_tax' || e.key === 'insurance') editVehicle();
    else openDocuments(e.key);
  };
  const openDocuments = (key) => goCarInfo(key === 'warranty' ? 'photos' : 'documents');

  const askDelete = (kind, name) => (item) => setToDelete({ kind, id: item.id, name });
  const confirmDelete = () => {
    const [remove, message] = {
      vehicle: [garage.deleteVehicle, 'Vehicle deleted'], record: [garage.deleteRecord, 'Service record deleted'],
      fuel: [garage.deleteFuelLog, 'Fill-up deleted'], expense: [garage.deleteExpense, 'Expense deleted'],
    }[toDelete.kind];
    remove(toDelete.id);
    done(message);
    if (toDelete.kind === 'vehicle') setSection('overview');
    setToDelete(null);
    close();
  };

  // Everything an add/edit form needs, per kind.
  const forms = {
    vehicle: { Form: VehicleForm, add: 'Add vehicle', edit: 'Edit vehicle', size: 'wide', create: garage.addVehicle, update: garage.saveEditedVehicle, saved: ['Vehicle added', 'Vehicle saved'] },
    record: { Form: RecordForm, add: 'Log service', edit: 'Edit service record', size: 'wide', create: garage.addRecord, update: garage.saveEditedRecord, saved: ['Service logged', 'Service record saved'] },
    fuel: { Form: FuelForm, add: 'Log fill-up', edit: 'Edit fill-up', create: garage.addFuelLog, update: garage.saveEditedFuelLog, saved: ['Fill-up logged', 'Fill-up saved'] },
    expense: { Form: ExpenseForm, add: 'Add expense', edit: 'Edit expense', create: garage.addExpense, update: garage.saveEditedExpense, saved: ['Expense added', 'Expense saved'] },
  };
  const form = dialog && forms[dialog.kind];

  const heroFacts = active && { reminder: calculateReminder(active), roadTax: expiryStatus(active.roadTaxExpiry), insurance: expiryStatus(active.insuranceExpiry) };

  const pages = active && {
    overview: () => (
      <OverviewPage
        vehicle={active} upcoming={upcoming} schedule={schedule} {...heroFacts}
        onFuel={() => open('fuel')} onService={() => open('record')} onExpense={() => open('expense')} onDocuments={openDocuments}
        onLogItem={logItem} onMarkDone={markDone} onManageSchedule={manageSchedule} onEditVehicle={editVehicle}
        onEditEntry={(e) => open(KIND[e.kind], { item: e.item })}
        onCarInfo={() => goCarInfo()} onViewAll={() => setSection('logbook')} onHistory={() => setSection('history')} onInsights={() => setSection('insights')}
      />
    ),
    logbook: () => (
      <MaintenancePage
        vehicle={active} schedule={schedule} upcoming={upcoming} costSummary={calculateCostSummary(active)}
        onAdd={() => open('record')} onLogItem={logItem} onMarkDone={markDone} onManageSchedule={manageSchedule}
        onEdit={(item) => open('record', { item })} onDelete={askDelete('record')}
      />
    ),
    fuel: () => <FuelPage vehicle={active} onAdd={() => open('fuel')} onEdit={(item) => open('fuel', { item })} onDelete={askDelete('fuel')} />,
    expenses: () => <ExpensesPage vehicle={active} onAdd={() => open('expense')} onEdit={(item) => open('expense', { item })} onDelete={askDelete('expense')} />,
    history: () => <HistoryPage vehicle={active} onAdd={() => open('record')} onEditEntry={(e) => open(KIND[e.kind], { item: e.item })} onDeleteEntry={(e) => askDelete(KIND[e.kind], e.title)(e.item)} />,
    insights: () => <InsightsPage vehicle={active} summary={calculateOwnershipCostSummary(active)} />,
    carinfo: () => (
      <CarInfoPage
        key={carInfoTab} vehicle={active} {...heroFacts} onService={() => open('record')} initialTab={carInfoTab} onEditVehicle={editVehicle}
        onSaveSection={(key, data) => { garage.saveCarInfoSection(key, data); done('Car details saved'); }}
        onDeleteVehicle={() => askDelete('vehicle', active.plate)(active)}
      />
    ),
    more: () => <MorePage vehicle={active} dueCount={upcoming.filter(needsAttention).length} onSelect={select} onCarInfo={goCarInfo} onReminders={manageSchedule} />,
  };

  return (
    <div className="app">
      <AppHeader
        section={section} onSelect={select} vehicles={vehicles} active={active} onVehicle={setActiveId} onAddVehicle={() => open('vehicle')}
        upcoming={upcoming} onOpenEntry={openDueEntry} onManageSchedule={manageSchedule} saveState={saveState} onRetrySave={retrySave} userEmail={userEmail}
      />
      {/* Keyed by vehicle so filters and open tabs start fresh on a switch. */}
      <main className="page" key={`${activeId}-${section}`}>
        {loadError && saveState === 'idle' && <div className="page-notice"><Notice tone="warn" action={<Button size="small" onClick={reload}>Try again</Button>}>Couldn’t reach the server. This is the copy saved on this device.</Notice></div>}
        {section === 'settings' ? <SettingsPage userEmail={userEmail} saveState={saveState} onRetrySave={retrySave} />
          : active ? pages[section]()
          : <div className="centered"><EmptyState art={<CarArt />} title="Add your first car" action={<Button variant="primary" onClick={() => open('vehicle')}>Add vehicle</Button>}>You’ll need its plate number, make, model and current odometer. Then log services, fuel and expenses against it.</EmptyState></div>}
      </main>
      {active ? <PhoneNav section={section} onSelect={select} /> : null}

      {form && (
        <Dialog key={dialog.item?.id || 'new'} title={dialog.item ? form.edit : form.add} subtitle={dialog.kind === 'vehicle' ? dialog.item?.plate : `${active.plate}, ${active.model || 'Vehicle'}`} size={form.size} onClose={close}>
          <form.Form
            initial={dialog.item} preset={dialog.preset} currentOdo={active?.odometer} onCancel={close}
            onDelete={dialog.item && dialog.kind !== 'vehicle' ? () => askDelete(dialog.kind)(dialog.item) : undefined}
            onSave={(value) => { (dialog.item ? form.update : form.create)(value); done(form.saved[dialog.item ? 1 : 0]); close(); }}
          />
        </Dialog>
      )}
      {dialog?.kind === 'schedule' && active && (
        <Dialog title="Edit service schedule" subtitle="Each item is due at its distance or date, whichever comes first." size="wide" onClose={close}>
          <MaintenanceScheduleForm items={active.maintenanceSchedule} onCancel={close} onSave={(items) => { garage.saveMaintenanceSchedule(items); done('Schedule saved'); close(); }} />
        </Dialog>
      )}
      {toDelete && <ConfirmDelete kind={toDelete.kind} name={toDelete.name} onCancel={() => setToDelete(null)} onConfirm={confirmDelete} />}
      {toast && <Toast {...toast} />}
    </div>
  );
}
