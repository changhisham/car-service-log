import React from 'react';
import { Bell, Check, ChevronDown, Loader2, LogOut, Plus, Settings, TriangleAlert } from 'lucide-react';
import { SECTIONS, PHONE_NAV } from '../../constants/navigation';
import { needsAttention } from '../../domain/upcoming';
import { signOutUser } from '../../auth';
import { Plate, Status } from '../ui/Display';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { Popover } from './Popover';

const vehicleName = (v) => [v.brand, v.model].filter(Boolean).join(' ') || 'Vehicle';

function VehicleSwitcher({ vehicles, active, onVehicle, onAddVehicle }) {
  return (
    <Popover className="switcher" label={active ? `Switch vehicle. Current: ${active.plate}` : 'Choose vehicle'} trigger={
      active
        ? <><Plate>{active.plate}</Plate><span className="switcher-name">{vehicleName(active)}</span><ChevronDown size={16} aria-hidden="true" /></>
        : <>No vehicle<ChevronDown size={16} aria-hidden="true" /></>
    }>
      {(close) => (
        <>
          {vehicles.map(v => (
            <button type="button" className="menu-item" key={v.id} aria-current={v.id === active?.id || undefined} onClick={() => { onVehicle(v.id); close(); }}>
              <Plate>{v.plate}</Plate><span>{vehicleName(v)}</span>{v.id === active?.id && <Check size={16} aria-hidden="true" />}
            </button>
          ))}
          <button type="button" className="menu-item divide" onClick={() => { onAddVehicle(); close(); }}><Plus size={16} aria-hidden="true" /><span>Add vehicle</span></button>
        </>
      )}
    </Popover>
  );
}

function Reminders({ upcoming, onOpenEntry, onManageSchedule, align = 'end' }) {
  const due = upcoming.filter(needsAttention);
  return (
    <Popover className="top-icon" align={align} label={due.length ? `Reminders, ${due.length} need attention` : 'Reminders'} trigger={
      <><Bell size={19} aria-hidden="true" />{due.length > 0 && <span className="count">{due.length}</span>}</>
    }>
      {(close) => (
        <div className="reminders">
          <h2>Reminders</h2>
          {due.length === 0 && <p className="muted">Nothing is due right now.</p>}
          {due.map(e => (
            <button type="button" className="menu-item" key={e.key} onClick={() => { onOpenEntry(e); close(); }}>
              <span><b>{e.label}</b><small>{e.remaining}</small></span><Status tone={e.tone}>{e.status}</Status>
            </button>
          ))}
          <button type="button" className="menu-item divide" onClick={() => { onManageSchedule(); close(); }}>Edit service schedule</button>
        </div>
      )}
    </Popover>
  );
}

export function SyncState({ saveState, onRetry }) {
  if (saveState === 'saving') return <span className="sync"><Loader2 size={14} className="spin" aria-hidden="true" />Saving</span>;
  if (saveState === 'error') return <button type="button" className="sync error" onClick={onRetry}><TriangleAlert size={14} aria-hidden="true" />Not saved. Retry</button>;
  return <span className="sync"><Check size={14} aria-hidden="true" />Synced</span>;
}

const Wordmark = ({ onSelect }) => (
  <button type="button" className="wordmark" onClick={() => onSelect('overview')} aria-label="Garage Log, go to overview"><img src="/icon-192.png" alt="" width="32" height="32" /><span>Garage Log<small>Keep your drive in check</small></span></button>
);

// Wide screens: the garage and every section stay in view.
function Sidebar({ section, onSelect, vehicles, active, onVehicle, onAddVehicle, upcoming, onOpenEntry, onManageSchedule, saveState, onRetrySave, userEmail }) {
  return (
    <header className="sidebar">
      <div className="sidebar-head"><Wordmark onSelect={onSelect} />{active && <Reminders align="start" {...{ upcoming, onOpenEntry, onManageSchedule }} />}</div>
      <div className="garage" role="group" aria-label="Your vehicles">
        {vehicles.map(v => (
          <button type="button" key={v.id} aria-pressed={v.id === active?.id} onClick={() => onVehicle(v.id)}><Plate>{v.plate}</Plate><span>{vehicleName(v)}</span></button>
        ))}
        <button type="button" className="garage-add" onClick={onAddVehicle}><Plus size={16} aria-hidden="true" />Add vehicle</button>
      </div>
      {active && (
        <nav aria-label="Vehicle sections">
          {SECTIONS.map(({ key, label, icon: Icon }) => <button type="button" className="side-link" key={key} aria-current={section === key ? 'page' : undefined} onClick={() => onSelect(key)}><Icon size={19} aria-hidden="true" />{label}</button>)}
        </nav>
      )}
      <div className="sidebar-foot">
        <button type="button" className="side-link" aria-current={section === 'settings' ? 'page' : undefined} onClick={() => onSelect('settings')}><Settings size={19} aria-hidden="true" />Settings and help</button>
        <div className="sidebar-account">
          <span className="avatar" aria-hidden="true">{(userEmail || '?')[0].toUpperCase()}</span>
          <div><span>{userEmail || 'Signed in'}</span><SyncState saveState={saveState} onRetry={onRetrySave} /></div>
          <button type="button" className="top-icon" aria-label="Sign out" title="Sign out" onClick={() => signOutUser()}><LogOut size={17} aria-hidden="true" /></button>
        </div>
      </div>
    </header>
  );
}

export function AppHeader(props) {
  return useMediaQuery('(min-width: 1080px)') ? <Sidebar {...props} /> : <TopBar {...props} />;
}

function TopBar({ section, onSelect, vehicles, active, onVehicle, onAddVehicle, upcoming, onOpenEntry, onManageSchedule, saveState, onRetrySave, userEmail }) {
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Wordmark onSelect={onSelect} />
          <VehicleSwitcher {...{ vehicles, active, onVehicle, onAddVehicle }} />
          <span className="spacer" />
          <SyncState saveState={saveState} onRetry={onRetrySave} />
          {active && <Reminders {...{ upcoming, onOpenEntry, onManageSchedule }} />}
          <Popover className="account" align="end" label="Account" trigger={<>{(userEmail || '?')[0].toUpperCase()}</>}>
            {(close) => (
              <>
                <p className="account-email">{userEmail || 'Signed in'}</p>
                <button type="button" className="menu-item" onClick={() => { onSelect('settings'); close(); }}>Settings and help</button>
                <button type="button" className="menu-item" onClick={() => signOutUser()}>Sign out</button>
              </>
            )}
          </Popover>
        </div>
      </header>
      {active && (
        <nav className="tabs" aria-label="Vehicle sections">
          <div className="tabs-inner">
            {SECTIONS.map(s => <button type="button" key={s.key} aria-current={section === s.key ? 'page' : undefined} onClick={() => onSelect(s.key)}>{s.label}</button>)}
          </div>
        </nav>
      )}
    </>
  );
}

export function PhoneNav({ section, onSelect }) {
  const current = PHONE_NAV.some(s => s.key === section) ? section : 'more';
  return (
    <nav className="phone-nav" aria-label="Main">
      {PHONE_NAV.map(({ key, label, icon: Icon }) => (
        <button type="button" key={key} aria-current={current === key ? 'page' : undefined} onClick={() => onSelect(key)}><Icon size={20} aria-hidden="true" />{label}</button>
      ))}
    </nav>
  );
}
