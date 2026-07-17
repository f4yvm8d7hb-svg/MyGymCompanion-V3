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
import { createActiveWorkout, getWorkoutStreak, migrateCompletedWorkouts, normalizeActiveWorkout } from './domain/workout';
import { useLocalStorage } from './hooks/useLocalStorage';
import type {
  ActiveWorkout,
  BodyMetric,
  CompletedWorkout,
  Page,
  PersonalRecord,
  ProgressPhoto,
  Settings
} from './types';

export default function App() {
  const [page, setPage] = useState<Page>('dashboard');
  const [activeWorkout, setActiveWorkout] = useLocalStorage<ActiveWorkout | null>(
    'mgc.activeWorkout.v2',
    defaultActiveWorkout
  );
  const [workoutHistory, setWorkoutHistory] = useLocalStorage<CompletedWorkout[]>(
    'mgc.workoutHistory.v2',
    migrateCompletedWorkouts(readStored('mgc.workoutHistory.v2', defaultWorkoutHistory))
  );
  const [metrics, setMetrics] = useLocalStorage<BodyMetric[]>('mgc.metrics', defaultMetrics);
  const [photos, setPhotos] = useLocalStorage<ProgressPhoto[]>('mgc.progressPhotos', defaultPhotos);
  const [records, setRecords] = useLocalStorage<PersonalRecord[]>('mgc.strengthRecords.v2', defaultRecords);
  const [storedSettings, setSettings] = useLocalStorage<Settings>('mgc.settings', defaultSettings);

  const settings = useMemo(() => normalizeSettings(storedSettings), [storedSettings]);
  const safeActiveWorkout = useMemo(() => normalizeActiveWorkout(activeWorkout), [activeWorkout]);

  useEffect(() => {
    const normalized = normalizeSettings(storedSettings);
    if (JSON.stringify(normalized) !== JSON.stringify(storedSettings)) {
      setSettings(normalized);
    }
  }, [setSettings, storedSettings]);

  useEffect(() => {
    if (activeWorkout && !safeActiveWorkout) {
      setActiveWorkout(null);
    }
  }, [activeWorkout, safeActiveWorkout, setActiveWorkout]);

  const completedThisWeek = useMemo(() => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setDate(now.getDate() - ((now.getDay() + 6) % 7));

    return workoutHistory.filter((workout) => new Date(workout.completedAt) >= startOfWeek).length;
  }, [workoutHistory]);

  const streak = useMemo(() => getWorkoutStreak(workoutHistory), [workoutHistory]);

  function startWorkout() {
    if (!safeActiveWorkout) {
      setActiveWorkout(createActiveWorkout(settings.mode, settings.restTimerSeconds, records));
    }
    setPage('workout');
  }

  return (
    <Layout page={page} setPage={setPage} settings={settings}>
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
