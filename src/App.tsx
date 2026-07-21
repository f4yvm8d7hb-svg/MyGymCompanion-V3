import { useEffect, useMemo, useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Workout from './pages/Workout';
import Progress from './pages/Progress';
import SettingsPage from './pages/Settings';
import {
  defaultActiveWorkout,
  defaultMetrics,
  defaultPhotos,
  defaultRecords,
  defaultSettings,
  defaultWorkoutHistory,
  normalizeSettings
} from './data/defaults';
import { migrateProgressPhotos } from './domain/progress';
import { reportWorkoutPlanValidation } from './domain/exerciseValidation';
import { getActivePlan, getTodayPlanDay } from './domain/v3';
import { createActiveWorkout, getWorkoutStreak, migrateCompletedWorkouts, normalizeActiveWorkout } from './domain/workout';
import { useLocalStorage } from './hooks/useLocalStorage';
import { migrateV3Data, V3_STORAGE_KEY } from './data/v3Defaults';
import { activateWaitingServiceWorker } from './pwa';
import type { ServiceWorkerUpdateDetail } from './pwa';
import type {
  ActiveWorkout,
  BodyMetric,
  CompletedWorkout,
  Page,
  PersonalRecord,
  ProgressPhoto,
  Settings,
  GymCompanionV3Data
} from './types';

export default function App() {
  const [page, setPage] = useState<Page>('dashboard');
  const [updateRegistration, setUpdateRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [activeWorkout, setActiveWorkout] = useLocalStorage<ActiveWorkout | null>(
    'mgc.activeWorkout.v2',
    defaultActiveWorkout
  );
  const [workoutHistory, setWorkoutHistory] = useLocalStorage<CompletedWorkout[]>(
    'mgc.workoutHistory.v2',
    migrateCompletedWorkouts(readStored('mgc.workoutHistory.v2', defaultWorkoutHistory))
  );
  const [metrics, setMetrics] = useLocalStorage<BodyMetric[]>('mgc.metrics', defaultMetrics);
  const [photos, setPhotos] = useLocalStorage<ProgressPhoto[]>(
    'mgc.progressPhotos',
    migrateProgressPhotos(readStoredFromKeys(['mgc.progressPhotos', 'mgc.progressPhotos.v2', 'mgc.photos'], defaultPhotos))
  );
  const [records, setRecords] = useLocalStorage<PersonalRecord[]>('mgc.strengthRecords.v2', defaultRecords);
  const [storedSettings, setSettings] = useLocalStorage<Settings>('mgc.settings', defaultSettings);
  const [v3Data, setV3Data] = useLocalStorage<GymCompanionV3Data>(
    V3_STORAGE_KEY,
    migrateV3Data(
      readStored(V3_STORAGE_KEY, undefined),
      normalizeSettings(readStored('mgc.settings', defaultSettings)),
      readStored('mgc.metrics', defaultMetrics)
    )
  );

  const settings = useMemo(() => normalizeSettings(storedSettings), [storedSettings]);
  const safeActiveWorkout = useMemo(() => normalizeActiveWorkout(activeWorkout), [activeWorkout]);

  useEffect(() => {
    reportWorkoutPlanValidation();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [page]);

  useEffect(() => {
    const normalized = normalizeSettings(storedSettings);
    if (JSON.stringify(normalized) !== JSON.stringify(storedSettings)) {
      setSettings(normalized);
    }
  }, [setSettings, storedSettings]);

  useEffect(() => {
    const migrated = migrateV3Data(v3Data, settings, metrics);
    if (JSON.stringify(migrated) !== JSON.stringify(v3Data)) setV3Data(migrated);
  }, [metrics, setV3Data, settings, v3Data]);

  useEffect(() => {
    const migratedPhotos = migrateProgressPhotos(photos);
    if (JSON.stringify(migratedPhotos) !== JSON.stringify(photos)) {
      setPhotos(migratedPhotos);
    }
  }, [photos, setPhotos]);

  useEffect(() => {
    if (activeWorkout && !safeActiveWorkout) {
      setActiveWorkout(null);
    }
  }, [activeWorkout, safeActiveWorkout, setActiveWorkout]);

  useEffect(() => {
    function handleUpdate(event: CustomEvent<ServiceWorkerUpdateDetail>) {
      setUpdateRegistration(event.detail.registration);
    }

    window.addEventListener('gym-companion:update-available', handleUpdate);
    return () => window.removeEventListener('gym-companion:update-available', handleUpdate);
  }, []);

  const completedThisWeek = useMemo(() => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setDate(now.getDate() - ((now.getDay() + 6) % 7));

    return workoutHistory.filter((workout) => new Date(workout.completedAt) >= startOfWeek).length;
  }, [workoutHistory]);

  const streak = useMemo(() => getWorkoutStreak(workoutHistory), [workoutHistory]);

  function startWorkout() {
    const planDay = getTodayPlanDay(getActivePlan(v3Data));
    setActiveWorkout((current) =>
      normalizeActiveWorkout(current) ?? createActiveWorkout(settings.mode, settings.restTimerSeconds, records, planDay, v3Data.exerciseNotes)
    );
    setPage('workout');
  }

  return (
    <Layout page={page} setPage={setPage} settings={settings}>
      {updateRegistration && (
        <aside className="update-toast" aria-live="polite">
          <span>A new version is available</span>
          <button onClick={() => activateWaitingServiceWorker(updateRegistration)} type="button">
            Update now
          </button>
        </aside>
      )}
      {page === 'dashboard' && (
        <Dashboard
          activeWorkout={safeActiveWorkout}
          completedThisWeek={completedThisWeek}
          records={records}
          settings={settings}
          setSettings={setSettings}
          setPage={setPage}
          startWorkout={startWorkout}
          streak={streak}
          workoutHistory={workoutHistory}
          v3Data={v3Data}
          setV3Data={setV3Data}
        />
      )}
      {page === 'workout' && (
        <Workout
          activeWorkout={safeActiveWorkout}
          records={records}
          settings={settings}
          setActiveWorkout={setActiveWorkout}
          setPage={setPage}
          setRecords={setRecords}
          setWorkoutHistory={setWorkoutHistory}
          startWorkout={startWorkout}
          workoutHistory={workoutHistory}
          v3Data={v3Data}
          setV3Data={setV3Data}
        />
      )}
      {page === 'progress' && (
        <Progress
          metrics={metrics}
          photos={photos}
          records={records}
          setMetrics={setMetrics}
          setPhotos={setPhotos}
          settings={settings}
          workoutHistory={workoutHistory}
          v3Data={v3Data}
          setV3Data={setV3Data}
        />
      )}
      {page === 'settings' && (
        <SettingsPage
          activeWorkout={safeActiveWorkout}
          metrics={metrics}
          photos={photos}
          records={records}
          setActiveWorkout={setActiveWorkout}
          setMetrics={setMetrics}
          setPage={setPage}
          setPhotos={setPhotos}
          setRecords={setRecords}
          setSettings={setSettings}
          setWorkoutHistory={setWorkoutHistory}
          settings={settings}
          workoutHistory={workoutHistory}
          v3Data={v3Data}
          setV3Data={setV3Data}
        />
      )}
    </Layout>
  );
}

function readStored<T>(key: string, fallback: T): T {
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
}

function readStoredFromKeys<T>(keys: string[], fallback: T): T {
  for (const key of keys) {
    const value = readStored<T | undefined>(key, undefined);
    if (value !== undefined) return value;
  }

  return fallback;
}
