import { ArrowLeft, ChevronRight, Database, Info, Palette, ShieldCheck, UserRound } from 'lucide-react';
import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import {
  appMetadata,
  copyrightText,
  designedAndDevelopedText,
  formattedVersion
} from '../data/appMetadata';
import type { Settings } from '../types';

type SettingsProps = {
  settings: Settings;
  setSettings: Dispatch<SetStateAction<Settings>>;
};

type ProfileView = 'profile' | 'about';

export default function SettingsPage({ settings, setSettings }: SettingsProps) {
  const [profileView, setProfileView] = useState<ProfileView>('profile');

  if (profileView === 'about') {
    return <AboutGymCompanion onBack={() => setProfileView('profile')} />;
  }

  return (
    <div className="stack">
      <section className="profile-hero section-block">
        <div className="profile-avatar" aria-hidden="true">
          {settings.name.slice(0, 1).toUpperCase()}
        </div>
        <div>
          <p className="eyebrow">Profile</p>
          <h2>{settings.name}</h2>
          <span>Weekly goal: {settings.weeklyGoal} workouts</span>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Personal</p>
            <h2>Profile Details</h2>
          </div>
          <UserRound size={20} aria-hidden="true" />
        </div>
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
        <div className="section-heading">
          <div>
            <p className="eyebrow">Training</p>
            <h2>Workout Settings</h2>
          </div>
          <Palette size={20} aria-hidden="true" />
        </div>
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

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Application</p>
            <h2>Information</h2>
          </div>
          <Info size={20} aria-hidden="true" />
        </div>
        <button className="profile-link-row" onClick={() => setProfileView('about')} type="button">
          <span>
            <strong>About Gym Companion</strong>
            <small>Version, credits, privacy, and licences</small>
          </span>
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}

function AboutGymCompanion({ onBack }: { onBack: () => void }) {
  return (
    <div className="stack about-screen" data-testid="about-gym-companion">
      <button className="back-link" onClick={onBack} type="button">
        <ArrowLeft size={18} aria-hidden="true" />
        Profile
      </button>

      <section className="about-hero">
        <img className="about-app-icon" src="/icons/icon.svg" alt="Gym Companion application icon" />
        <div>
          <p className="eyebrow">About Gym Companion</p>
          <h2>{appMetadata.appName}</h2>
          <p>{formattedVersion}</p>
          {appMetadata.buildNumber && <span>Build {appMetadata.buildNumber}</span>}
        </div>
      </section>

      <section className="about-card">
        <p>{appMetadata.applicationDescription}</p>
      </section>

      <section className="about-card about-credit-card" aria-label="Creator and developer">
        <div>
          <span>Created and developed by</span>
          <strong>{appMetadata.developerName}</strong>
          <small>{appMetadata.developerRole}</small>
        </div>
      </section>

      <section className="about-card about-data-card">
        <Database size={20} aria-hidden="true" />
        <div>
          <h3>Local Data Storage</h3>
          <p>
            Workout history, profile preferences, progress records, and app settings are stored locally on this device
            using browser storage. Cloud sync can be added in a future version without changing this local-first model.
          </p>
        </div>
      </section>

      <section className="about-card about-data-card">
        <ShieldCheck size={20} aria-hidden="true" />
        <div>
          <h3>Future Links</h3>
          <div className="about-link-grid" aria-label="Future application links">
            <span>Support</span>
            <span>Feedback</span>
            <span>Privacy Policy</span>
            <span>Open-Source Licences</span>
          </div>
        </div>
      </section>

      <footer className="about-footer">
        <p>{designedAndDevelopedText}</p>
        <p>{copyrightText}</p>
      </footer>
    </div>
  );
}
