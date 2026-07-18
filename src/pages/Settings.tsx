import {
  ArrowLeft,
  Check,
  ChevronRight,
  Database,
  Download,
  Info,
  Palette,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Upload,
  UserRound
} from 'lucide-react';
import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import {
  appMetadata,
  copyrightText,
  designedAndDevelopedText,
  formattedVersion
} from '../data/appMetadata';
import { defaultMetrics, defaultPhotos, defaultRecords, defaultSettings, defaultWorkoutHistory } from '../data/defaults';
import { familyDefinitions, getThemeDefinition, shadeDefinitions } from '../data/palettes';
import ProfileAvatar from '../components/ProfileAvatar';
import type {
  ActiveWorkout,
  AppMode,
  BodyMetric,
  CompletedWorkout,
  Page,
  PersonalRecord,
  ProgressPhoto,
  Settings
} from '../types';

type SettingsProps = {
  activeWorkout: ActiveWorkout | null;
  metrics: BodyMetric[];
  photos: ProgressPhoto[];
  records: PersonalRecord[];
  setActiveWorkout: Dispatch<SetStateAction<ActiveWorkout | null>>;
  setMetrics: Dispatch<SetStateAction<BodyMetric[]>>;
  setPage: (page: Page) => void;
  setPhotos: Dispatch<SetStateAction<ProgressPhoto[]>>;
  setRecords: Dispatch<SetStateAction<PersonalRecord[]>>;
  setSettings: Dispatch<SetStateAction<Settings>>;
  setWorkoutHistory: Dispatch<SetStateAction<CompletedWorkout[]>>;
  settings: Settings;
  workoutHistory: CompletedWorkout[];
};

type ProfileView = 'profile' | 'about';

export default function SettingsPage({
  activeWorkout,
  metrics,
  photos,
  records,
  setActiveWorkout,
  setMetrics,
  setPage,
  setPhotos,
  setRecords,
  setSettings,
  setWorkoutHistory,
  settings,
  workoutHistory
}: SettingsProps) {
  const [profileView, setProfileView] = useState<ProfileView>('profile');

  if (profileView === 'about') {
    return <AboutGymCompanion onBack={() => setProfileView('profile')} />;
  }

  function updateMode(mode: AppMode) {
    setSettings((current) => ({ ...current, mode }));
  }

  const selectedTheme = getThemeDefinition(settings.themeFamily, settings.themeShade);

  function updateAvatar(file?: File) {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setSettings((current) => ({ ...current, avatarImageDataUrl: String(reader.result) }));
    };
    reader.readAsDataURL(file);
  }

  function removeAvatar() {
    setSettings((current) => ({ ...current, avatarImageDataUrl: undefined }));
  }

  function exportData() {
    const payload = {
      exportedAt: new Date().toISOString(),
      settings,
      activeWorkout,
      workoutHistory,
      records,
      metrics,
      photos
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `gym-companion-export-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function resetCurrentWorkout() {
    if (window.confirm('Reset the current workout? Completed workout history will remain saved.')) {
      setActiveWorkout(null);
    }
  }

  function resetWorkoutHistory() {
    if (window.confirm('Reset completed workout history and strength records? This cannot be undone.')) {
      setWorkoutHistory(defaultWorkoutHistory);
      setRecords(defaultRecords);
    }
  }

  function factoryReset() {
    if (
      window.confirm(
        'Factory reset Gym Companion? This deletes the active workout, completed workout history, progress data, photos, records, and profile settings from this device.'
      )
    ) {
      setActiveWorkout(null);
      setWorkoutHistory(defaultWorkoutHistory);
      setRecords(defaultRecords);
      setMetrics(defaultMetrics);
      setPhotos(defaultPhotos);
      setSettings(defaultSettings);
      setPage('dashboard');
    }
  }

  return (
    <div className="stack profile-screen">
      <section className="profile-hero section-block">
        <ProfileAvatar className="profile-avatar-large" settings={settings} />
        <div>
          <p className="eyebrow">Profile</p>
          <h2>{settings.name}</h2>
          <span>
            {settings.workoutFrequency} - {settings.mode === 'professional' ? 'Professional Mode' : 'Simple Mode'}
          </span>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">User Profile</p>
            <h2>Personal details</h2>
          </div>
          <UserRound size={20} aria-hidden="true" />
        </div>
        <div className="profile-avatar-editor">
          <ProfileAvatar className="profile-avatar-preview" settings={settings} />
          <div>
            <label className="profile-photo-action">
              <Upload size={16} aria-hidden="true" />
              Upload profile image
              <input accept="image/*" onChange={(event) => updateAvatar(event.target.files?.[0])} type="file" />
            </label>
            {settings.avatarImageDataUrl && (
              <button className="text-action danger-text" onClick={removeAvatar} type="button">
                Remove profile image
              </button>
            )}
          </div>
        </div>
        <label>
          Name
          <input
            value={settings.name}
            onChange={(event) => setSettings((current) => ({ ...current, name: event.target.value }))}
          />
        </label>
        <label>
          Workout frequency
          <select
            value={settings.workoutFrequency}
            onChange={(event) => setSettings((current) => ({ ...current, workoutFrequency: event.target.value }))}
          >
            <option>Once per week</option>
            <option>Twice per week</option>
            <option>Three times per week</option>
            <option>Flexible schedule</option>
          </select>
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
            <p className="eyebrow">Mode Settings</p>
            <h2>Training mode</h2>
          </div>
          <SlidersHorizontal size={20} aria-hidden="true" />
        </div>
        <div className="mode-selector" role="radiogroup" aria-label="Application mode">
          <button
            aria-checked={settings.mode === 'simple'}
            className={settings.mode === 'simple' ? 'mode-card active' : 'mode-card'}
            onClick={() => updateMode('simple')}
            role="radio"
            type="button"
          >
            <strong>Simple Mode</strong>
            <span>Guided sessions, sets, reps, rest timer, workout history, and streaks.</span>
          </button>
          <button
            aria-checked={settings.mode === 'professional'}
            className={settings.mode === 'professional' ? 'mode-card active' : 'mode-card'}
            onClick={() => updateMode('professional')}
            role="radio"
            type="button"
          >
            <strong>Professional Mode</strong>
            <span>Everything in Simple Mode plus weights, previous results, records, and charts.</span>
          </button>
        </div>
        <p className="muted-copy">Switching modes never deletes existing workout or strength data.</p>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Appearance & Palette</p>
            <h2>Choose your theme</h2>
          </div>
          <Palette size={20} aria-hidden="true" />
        </div>
        <div className="theme-control-stack">
          <div>
            <div className="setting-subheading">
              <strong>Colour family</strong>
              <span>{selectedTheme.name}</span>
            </div>
            <div className="theme-family-grid" role="radiogroup" aria-label="Theme colour family">
              {familyDefinitions.map((family) => (
                <button
                  aria-checked={settings.themeFamily === family.id}
                  className={settings.themeFamily === family.id ? 'theme-family-card active' : 'theme-family-card'}
                  key={family.id}
                  onClick={() => setSettings((current) => ({ ...current, themeFamily: family.id }))}
                  role="radio"
                  type="button"
                >
                  <span className="palette-preview" aria-hidden="true">
                    {family.preview.map((colour) => (
                      <i key={colour} style={{ background: colour }} />
                    ))}
                  </span>
                  <span>
                    <strong>{family.name}</strong>
                    <small>{family.description}</small>
                  </span>
                  {settings.themeFamily === family.id && <Check className="theme-check" size={18} aria-hidden="true" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="setting-subheading">
              <strong>Shade</strong>
              <span>{selectedTheme.description}</span>
            </div>
            <div className="theme-shade-grid" role="radiogroup" aria-label="Theme shade">
              {shadeDefinitions.map((shade) => {
                const theme = getThemeDefinition(settings.themeFamily, shade.id);

                return (
                  <button
                    aria-checked={settings.themeShade === shade.id}
                    className={settings.themeShade === shade.id ? 'theme-shade-button active' : 'theme-shade-button'}
                    key={shade.id}
                    onClick={() => setSettings((current) => ({ ...current, themeShade: shade.id }))}
                    role="radio"
                    type="button"
                  >
                    <span className="shade-swatch" aria-hidden="true">
                      {theme.preview.map((colour) => (
                        <i key={`${shade.id}-${colour}`} style={{ background: colour }} />
                      ))}
                    </span>
                    <strong>{shade.name}</strong>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <p className="muted-copy">
          Theme family and shade are saved separately. All 32 combinations use the same semantic design system.
        </p>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Training</p>
            <h2>Workout settings</h2>
          </div>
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
            <p className="eyebrow">Data Management</p>
            <h2>Local data</h2>
          </div>
          <Database size={20} aria-hidden="true" />
        </div>
        <button className="profile-link-row" onClick={exportData} type="button">
          <span>
            <strong>Export workout data</strong>
            <small>Download a JSON backup from this device</small>
          </span>
          <Download size={20} aria-hidden="true" />
        </button>
        <button className="profile-link-row" onClick={resetCurrentWorkout} type="button">
          <span>
            <strong>Reset current workout</strong>
            <small>Clear only the active workout in progress</small>
          </span>
          <RotateCcw size={20} aria-hidden="true" />
        </button>
        <button className="profile-link-row danger" onClick={resetWorkoutHistory} type="button">
          <span>
            <strong>Reset workout history</strong>
            <small>Delete completed sessions and strength records</small>
          </span>
          <Trash2 size={20} aria-hidden="true" />
        </button>
        <button className="profile-link-row danger" onClick={factoryReset} type="button">
          <span>
            <strong>Factory reset</strong>
            <small>Delete all local Gym Companion data from this device</small>
          </span>
          <Trash2 size={20} aria-hidden="true" />
        </button>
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
