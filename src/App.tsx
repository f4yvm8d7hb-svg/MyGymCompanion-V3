import { useEffect, useMemo, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Workout from './pages/Workout';
import Progress from './pages/Progress';
import Records from './pages/Records';
import SettingsPage from './pages/Settings';
import { defaultMetrics, defaultPhotos, defaultRecords, defaultSettings, defaultWorkouts } from './data/defaults';
import { normalizeMuscleGroup } from './data/muscles';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { BodyMetric, MuscleGroup, Page, PersonalRecord, ProgressPhoto, Settings, WorkoutSession } from './types';

export default function App() {
  const [page, setPage] = useState<Page>('dashboard');
  const [storedSelectedMuscle, setStoredSelectedMuscle] = useLocalStorage<MuscleGroup | string>('mgc.selectedMuscle', 'chest');
  const [workouts, setWorkouts] = useLocalStorage<WorkoutSession[]>('mgc.workouts', defaultWorkouts);
  const [metrics, setMetrics] = useLocalStorage<BodyMetric[]>('mgc.metrics', defaultMetrics);
  const [photos, setPhotos] = useLocalStorage<ProgressPhoto[]>('mgc.progressPhotos', defaultPhotos);
  const [records, setRecords] = useLocalStorage<PersonalRecord[]>('mgc.strengthRecords', defaultRecords);
  const [settings, setSettings] = useLocalStorage<Settings>('mgc.settings', defaultSettings);

  const selectedMuscle = normalizeMuscleGroup(storedSelectedMuscle);
  const setSelectedMuscle: Dispatch<SetStateAction<MuscleGroup>> = (value) => {
    setStoredSelectedMuscle((current) => {
      const normalized = normalizeMuscleGroup(current);
      return typeof value === 'function' ? value(normalized) : value;
    });
  };

  useEffect(() => {
    if (storedSelectedMuscle !== selectedMuscle) {
      setStoredSelectedMuscle(selectedMuscle);
    }
  }, [selectedMuscle, setStoredSelectedMuscle, storedSelectedMuscle]);

  const completedThisWeek = useMemo(() => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setDate(now.getDate() - ((now.getDay() + 6) % 7));

    return workouts.filter(
      (workout) => workout.completed && new Date(`${workout.startedAt}T12:00:00`) >= startOfWeek
    ).length;
  }, [workouts]);

  return (
    <Layout page={page} setPage={setPage} settings={settings}>
      {page === 'dashboard' && (
        <Dashboard
          completedThisWeek={completedThisWeek}
          metrics={metrics}
          records={records}
          selectedMuscle={selectedMuscle}
          setSelectedMuscle={setSelectedMuscle}
          setPage={setPage}
          settings={settings}
          workouts={workouts}
        />
      )}
      {page === 'workout' && (
        <Workout
          selectedMuscle={selectedMuscle}
          setSelectedMuscle={setSelectedMuscle}
          settings={settings}
          workouts={workouts}
          setWorkouts={setWorkouts}
          setRecords={setRecords}
        />
      )}
      {page === 'progress' && (
        <Progress metrics={metrics} photos={photos} setMetrics={setMetrics} setPhotos={setPhotos} settings={settings} />
      )}
      {page === 'records' && <Records records={records} setRecords={setRecords} settings={settings} />}
      {page === 'settings' && <SettingsPage settings={settings} setSettings={setSettings} />}
    </Layout>
  );
}
