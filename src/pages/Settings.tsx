import { ArrowLeft, Check, ChevronRight, Database, Download, Info, Palette, RotateCcw, ShieldCheck, Trash2, Upload, UserCircle } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useState } from 'react';
import ProfileAvatar from '../components/ProfileAvatar';
import { appMetadata, copyrightText, designedAndDevelopedText, formattedVersion } from '../data/appMetadata';
import { defaultSettings } from '../data/defaults';
import { themeDefinitions } from '../data/palettes';
import { createDefaultV3Data } from '../data/v3Defaults';
import { dayNames, equipmentLabels } from '../domain/v3';
import type {
  ActiveWorkout,
  AppMode,
  BodyMetric,
  CompletedWorkout,
  EquipmentId,
  GymCompanionV3Data,
  Page,
  PersonalRecord,
  PrimaryGoal,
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
  v3Data: GymCompanionV3Data;
  setV3Data: Dispatch<SetStateAction<GymCompanionV3Data>>;
};

type ProfileView = 'profile' | 'about';

export default function SettingsPage(props: SettingsProps) {
  const { activeWorkout, metrics, photos, records, setActiveWorkout, setMetrics, setPhotos, setRecords, setSettings, setWorkoutHistory, settings, workoutHistory, v3Data, setV3Data } = props;
  const [profileView, setProfileView] = useState<ProfileView>('profile');
  if (profileView === 'about') return <AboutGymCompanion onBack={() => setProfileView('profile')} />;

  function updateAvatar(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setSettings((current) => ({ ...current, avatarImageDataUrl: String(reader.result) }));
    reader.readAsDataURL(file);
  }

  function exportData() {
    const snapshot = {
      schemaVersion: 3,
      exportedAt: new Date().toISOString(),
      settings,
      activeWorkout,
      workoutHistory,
      bodyMetrics: metrics,
      progressPhotos: photos,
      strengthRecords: records,
      plans: v3Data.plans,
      activePlanId: v3Data.activePlanId,
      nutrition: v3Data.nutrition,
      nutritionTargets: v3Data.nutritionTargets,
      recoveryOverrides: v3Data.recoveryOverrides,
      measurements: v3Data.measurements,
      exercisePreferences: v3Data.exercisePreferences,
      exerciseNotes: v3Data.exerciseNotes
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `gym-companion-v3-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function resetCurrentWorkout() {
    if (window.confirm('Reset only the active workout? Completed history, photos, measurements, nutrition, and profile data will remain.')) setActiveWorkout(null);
  }

  function resetWorkoutHistory() {
    if (window.confirm('Reset training history and strength records? Profile data, nutrition, measurements, and progress photos will remain.')) { setWorkoutHistory([]); setRecords([]); }
  }

  function resetNutrition() {
    if (window.confirm('Reset all daily nutrition entries? Nutrition targets and other application data will remain.')) setV3Data((current) => ({ ...current, nutrition: [], updatedAt: new Date().toISOString() }));
  }

  function resetMeasurements() {
    if (window.confirm('Reset body measurements and weight history? Before and After photographs will remain.')) { setMetrics([]); setV3Data((current) => ({ ...current, measurements: [], updatedAt: new Date().toISOString() })); }
  }

  function factoryReset() {
    if (!window.confirm('Factory reset Gym Companion? This deletes workouts, plans, nutrition, measurements, photographs, records, recovery overrides, exercise preferences, and profile settings from this device.')) return;
    setActiveWorkout(null); setWorkoutHistory([]); setRecords([]); setMetrics([]); setPhotos([]); setSettings(defaultSettings); setV3Data(createDefaultV3Data(defaultSettings));
  }

  function toggleDay(day: number) {
    setSettings((current) => ({ ...current, preferredTrainingDays: current.preferredTrainingDays.includes(day) ? current.preferredTrainingDays.filter((item) => item !== day) : [...current.preferredTrainingDays, day].sort() }));
  }

  function toggleEquipment(equipment: EquipmentId) {
    setSettings((current) => ({ ...current, availableEquipment: current.availableEquipment.includes(equipment) ? current.availableEquipment.filter((item) => item !== equipment) : [...current.availableEquipment, equipment] }));
  }

  return (
    <div className="stack profile-screen profile-v3">
      <section className="profile-hero">
        <ProfileAvatar className="profile-avatar-large" settings={settings} />
        <div><p className="eyebrow">Profile</p><h2>{settings.name}</h2><p>{goalLabels[settings.primaryGoal]} · {settings.workoutFrequency}</p></div>
      </section>

      <section className="section-block">
        <div className="section-heading"><div><p className="eyebrow">User Profile</p><h2>Your preferences</h2></div><UserCircle size={20} /></div>
        <div className="profile-edit-grid">
          <ProfileAvatar className="profile-avatar-preview" settings={settings} />
          <div className="avatar-actions"><label className="secondary-action"><Upload size={17} />Choose photo<input accept="image/*" onChange={(event) => updateAvatar(event.target.files?.[0])} type="file" /></label>{settings.avatarImageDataUrl && <button className="text-action danger" onClick={() => setSettings((current) => ({ ...current, avatarImageDataUrl: undefined }))} type="button">Remove photo</button>}</div>
        </div>
        <div className="input-row"><label>Name<input value={settings.name} onChange={(event) => setSettings((current) => ({ ...current, name: event.target.value }))} /></label><label>Primary goal<select value={settings.primaryGoal} onChange={(event) => setSettings((current) => ({ ...current, primaryGoal: event.target.value as PrimaryGoal }))}>{Object.entries(goalLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label></div>
        <label>Preferred workout duration<input max="180" min="20" step="5" type="number" value={settings.preferredWorkoutDuration} onChange={(event) => setSettings((current) => ({ ...current, preferredWorkoutDuration: Number(event.target.value) }))} /></label>
        <fieldset className="choice-fieldset"><legend>Preferred training days</legend><div className="chip-grid seven">{dayNames.map((day, index) => <label className={settings.preferredTrainingDays.includes(index) ? 'choice-chip active' : 'choice-chip'} key={day}><input checked={settings.preferredTrainingDays.includes(index)} onChange={() => toggleDay(index)} type="checkbox" />{day.slice(0, 3)}</label>)}</div></fieldset>
        <fieldset className="choice-fieldset"><legend>Available equipment</legend><div className="chip-grid">{Object.entries(equipmentLabels).map(([id, label]) => <label className={settings.availableEquipment.includes(id as EquipmentId) ? 'choice-chip active' : 'choice-chip'} key={id}><input checked={settings.availableEquipment.includes(id as EquipmentId)} onChange={() => toggleEquipment(id as EquipmentId)} type="checkbox" />{label}</label>)}</div></fieldset>
        <div className="preference-counts"><span><strong>{v3Data.exercisePreferences.favouriteExerciseIds.length}</strong> favourite exercises</span><span><strong>{v3Data.exercisePreferences.excludedExerciseIds.length}</strong> excluded exercises</span></div>
      </section>

      <section className="section-block">
        <div className="section-heading"><div><p className="eyebrow">Training Mode</p><h2>Choose your detail level</h2></div></div>
        <div className="mode-cards" role="radiogroup" aria-label="Application mode">{(['simple', 'professional'] as AppMode[]).map((mode) => <button aria-checked={settings.mode === mode} className={settings.mode === mode ? 'mode-card active' : 'mode-card'} key={mode} onClick={() => setSettings((current) => ({ ...current, mode }))} role="radio" type="button"><span>{mode === 'simple' ? 'Simple Mode' : 'Professional Mode'}</span><strong>{mode === 'simple' ? 'Sets, repetitions, timer and consistency' : 'Adds weight, overload, records and strength analytics'}</strong>{settings.mode === mode && <Check size={18} />}</button>)}</div>
        <p className="muted-copy">Switching mode never deletes Professional data.</p>
      </section>

      <section className="section-block">
        <div className="section-heading"><div><p className="eyebrow">Nutrition Targets</p><h2>Manual daily goals</h2></div></div>
        <div className="nutrition-input-grid"><TargetInput label="Calories (kcal)" value={v3Data.nutritionTargets.calories} onChange={(calories) => setV3Data((current) => ({ ...current, nutritionTargets: { ...current.nutritionTargets, calories } }))} /><TargetInput label="Protein (g)" value={v3Data.nutritionTargets.proteinGrams} onChange={(proteinGrams) => setV3Data((current) => ({ ...current, nutritionTargets: { ...current.nutritionTargets, proteinGrams } }))} /><TargetInput label="Water (ml)" value={v3Data.nutritionTargets.waterMl} onChange={(waterMl) => setV3Data((current) => ({ ...current, nutritionTargets: { ...current.nutritionTargets, waterMl } }))} /></div>
        <p className="muted-copy">These are your manual targets, not a medical calorie prescription.</p>
      </section>

      <section className="section-block theme-section">
        <div className="section-heading"><div><p className="eyebrow">Appearance & Palette</p><h2>Five complete colour sets</h2></div><Palette size={20} /></div>
        <div className="theme-card-grid" role="radiogroup" aria-label="Application theme">{themeDefinitions.map((theme) => <button aria-checked={settings.themeId === theme.id} className={settings.themeId === theme.id ? 'theme-set-card active' : 'theme-set-card'} key={theme.id} onClick={() => setSettings((current) => ({ ...current, themeId: theme.id }))} role="radio" type="button"><span className="theme-set-header"><span><strong>{theme.name}</strong><small>{theme.description}</small></span>{settings.themeId === theme.id && <Check className="theme-check" size={19} />}</span><span className="theme-mini-preview" style={theme.tokens as React.CSSProperties}><i /><b>Text</b><em /></span><span className="theme-swatches">{theme.preview.map((colour) => <i key={colour} style={{ background: colour }} />)}</span></button>)}</div>
      </section>

      <section className="section-block">
        <div className="section-heading"><div><p className="eyebrow">Data Management</p><h2>Local data</h2></div><Database size={20} /></div>
        <DataAction icon={<Download size={20} />} label="Export Gym Companion data" detail="Version 3 JSON backup including plans, nutrition, preferences and progress" onClick={exportData} />
        <DataAction icon={<RotateCcw size={20} />} label="Reset active workout" detail="Clears only the workout currently in progress" onClick={resetCurrentWorkout} />
        <DataAction danger icon={<Trash2 size={20} />} label="Reset training history" detail="Deletes completed workouts and strength records" onClick={resetWorkoutHistory} />
        <DataAction danger icon={<Trash2 size={20} />} label="Reset nutrition" detail="Deletes daily nutrition entries only" onClick={resetNutrition} />
        <DataAction danger icon={<Trash2 size={20} />} label="Reset measurements" detail="Deletes measurements; progress photographs remain" onClick={resetMeasurements} />
        <DataAction danger icon={<Trash2 size={20} />} label="Factory reset" detail="Deletes all local Gym Companion data" onClick={factoryReset} />
      </section>

      <section className="section-block"><div className="section-heading"><div><p className="eyebrow">Application</p><h2>Information</h2></div><Info size={20} /></div><button className="profile-link-row" onClick={() => setProfileView('about')} type="button"><span><strong>About Gym Companion</strong><small>Version, credits, privacy, and licences</small></span><ChevronRight size={20} /></button></section>
    </div>
  );
}

function TargetInput({ label, onChange, value }: { label: string; onChange: (value: number) => void; value: number }) { return <label>{label}<input min="1" onChange={(event) => onChange(Math.max(1, Number(event.target.value)))} type="number" value={value} /></label>; }
function DataAction({ danger, detail, icon, label, onClick }: { danger?: boolean; detail: string; icon: React.ReactNode; label: string; onClick: () => void }) { return <button className={danger ? 'profile-link-row danger' : 'profile-link-row'} onClick={onClick} type="button"><span><strong>{label}</strong><small>{detail}</small></span>{icon}</button>; }

function AboutGymCompanion({ onBack }: { onBack: () => void }) {
  return <div className="stack about-screen" data-testid="about-gym-companion"><button className="back-link" onClick={onBack} type="button"><ArrowLeft size={18} />Profile</button><section className="about-hero"><img className="about-app-icon" src="/icons/icon.svg" alt="Gym Companion application icon" /><div><p className="eyebrow">About Gym Companion</p><h2>{appMetadata.appName}</h2><p>{formattedVersion}</p>{appMetadata.buildNumber && <span>Build {appMetadata.buildNumber}</span>}</div></section><section className="about-card"><p>{appMetadata.applicationDescription}</p></section><section className="about-card about-credit-card" aria-label="Creator and developer"><div><span>Created and developed by</span><strong>{appMetadata.developerName}</strong><small>{appMetadata.developerRole}</small></div></section><section className="about-card about-data-card"><Database size={20} /><div><h3>Local Data Storage</h3><p>Workouts, plans, nutrition, measurements, photographs, recovery preferences, and appearance settings are stored locally on this device. No account is required.</p></div></section><section className="about-card about-data-card"><ShieldCheck size={20} /><div><h3>Future Links</h3><div className="about-link-grid"><span>Support</span><span>Feedback</span><span>Privacy Policy</span><span>Open-Source Licences</span></div></div></section><footer className="about-footer"><p>{designedAndDevelopedText}</p><p>{copyrightText}</p></footer></div>;
}

const goalLabels: Record<PrimaryGoal, string> = { 'fat-loss': 'Fat Loss', 'muscle-gain': 'Muscle Gain', strength: 'Strength', 'general-fitness': 'General Fitness', maintain: 'Maintain' };
