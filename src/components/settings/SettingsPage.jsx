import React from 'react';
import { signOutUser } from '../../auth';
import { setTheme, useTheme } from '../../theme';
import { VERSION } from '../../constants/navigation';
import { Button } from '../ui/Button';
import { PageHeader } from '../ui/Display';
import { Segments } from '../ui/Fields';
import { SyncState } from '../layout/AppHeader';

const THEMES = [['light', 'Light'], ['dark', 'Dark'], ['system', 'Match device']];
const THEME_NOTES = { light: 'Always light on this device.', dark: 'Always dark on this device.' };

const HELP = [
  ['When is something shown as due soon?', 'A service item turns to due soon with 15% of its distance left, or 14 days before its date. Road tax and insurance do so 30 days before they expire.'],
  ['Why is a schedule item “not tracked”?', 'It has no last-done date and odometer yet. Open Maintenance, choose Edit schedule and fill both in, or use Mark done the next time it’s replaced.'],
  ['Which services update the schedule by themselves?', 'Logging an engine oil change resets Engine oil, and logging a brake service resets Brake fluid. For the other items use Mark done.'],
  ['Why is there no km/L for some fill-ups?', 'Economy needs two full tanks to compare. A partial fill counts towards the next full one.'],
  ['Does it work without signal?', 'Yes. What you log is kept on this device and sent when you’re back online.'],
];

export function SettingsPage({ userEmail, saveState, onRetrySave }) {
  const { choice, systemDark } = useTheme();
  return (
    <div className="settings">
      <PageHeader title="Settings and help" />
      <section className="panel"><h2>Account</h2>
        <div className="setting"><div><b>{userEmail || 'Signed in'}</b><small>Your garage is available on every device you sign in to.</small></div><Button onClick={() => signOutUser()}>Sign out</Button></div>
        <div className="setting"><div><b>Sync</b><small>Changes are saved as you make them.</small></div><SyncState saveState={saveState} onRetry={onRetrySave} /></div>
      </section>
      <section className="panel"><h2>Appearance</h2>
        <div className="setting"><div><b>Theme</b><small>{THEME_NOTES[choice] || `Follows your device, which is ${systemDark ? 'dark' : 'light'} right now.`}</small></div><Segments label="Theme" value={choice} onChange={setTheme} options={THEMES} /></div>
      </section>
      <section className="panel"><h2>Reminders</h2>
        <div className="setting"><div><b>Shown inside the app</b><small>Overdue services and expiring documents appear under the bell and on Overview. Garage Log doesn’t send push notifications or email.</small></div></div>
      </section>
      <section className="panel"><h2>Help</h2>{HELP.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
      <section className="panel"><h2>About</h2><div className="setting"><div><b>Garage Log {VERSION}</b><small>© 2026 Garage Log</small></div></div></section>
    </div>
  );
}
