import type { Dispatch, SetStateAction } from 'react';
import type { Settings } from '../types';

type SettingsProps = {
  settings: Settings;
  setSettings: Dispatch<SetStateAction<Settings>>;
};

export default function SettingsPage({ settings, setSettings }: SettingsProps) {
  return (
    <div className="stack">
      <section className="section-block">
        <h2>Profile</h2>
        <label>
          Name
          <input
            value={settings.name}
            onChange={(event) => setSettings((current) => ({ ...current, name: event.target.value }))}
          />
        </label>
        <label>
          Units
          <select
            value={settings.unit}
            onChange={(event) => setSettings((current) => ({ ...current, unit: event.target.value as Settings['unit'] }))}
          >
            <option value="kg">Kilograms</option>
            <option value="lb">Pounds</option>
          </select>
        </label>
      </section>

      <section className="section-block">
        <h2>Training</h2>
        <label>
          Weekly workout goal
          <input
            type="number"
            min={1}
            max={14}
            value={settings.weeklyGoal}
            onChange={(event) => setSettings((current) => ({ ...current, weeklyGoal: Number(event.target.value) }))}
          />
        </label>
        <label>
          Rest timer seconds
          <input
            type="number"
            min={15}
            step={15}
            value={settings.restTimerSeconds}
            onChange={(event) =>
              setSettings((current) => ({ ...current, restTimerSeconds: Number(event.target.value) }))
            }
          />
        </label>
        <label className="toggle-row">
          <span>
            Notifications
            <small>Workout reminders and rest timer alerts</small>
          </span>
          <input
            type="checkbox"
            checked={settings.notifications}
            onChange={(event) => setSettings((current) => ({ ...current, notifications: event.target.checked }))}
          />
        </label>
      </section>
    </div>
  );
}
