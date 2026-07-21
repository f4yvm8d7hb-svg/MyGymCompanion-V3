import { Activity, BarChart3, CalendarDays, Camera, ChevronDown, Clock3, Dumbbell, Plus, Scale, Trash2, Trophy, Upload } from 'lucide-react';
import type { Dispatch, ReactNode, SetStateAction } from 'react';
import { useMemo, useState } from 'react';
import MiniLineChart from '../components/MiniLineChart';
import MuscleBodyMap from '../components/MuscleBodyMap';
import { getBeforeAfterPhotos, getMonthlyPhotoReminder, sortMetrics } from '../domain/progress';
import { toStrengthChartPoints } from '../domain/records';
import {
  estimateOneRepMax,
  getActivePlan,
  getWeeklyReport,
  getWeeklySummary
} from '../domain/v3';
import { getWorkoutStreak } from '../domain/workout';
import type {
  BodyMeasurement,
  BodyMetric,
  CompletedWorkout,
  FocusGroupId,
  GymCompanionV3Data,
  PersonalRecord,
  ProgressPhoto,
  Settings
} from '../types';

type ProgressProps = {
  metrics: BodyMetric[];
  photos: ProgressPhoto[];
  records: PersonalRecord[];
  setMetrics: Dispatch<SetStateAction<BodyMetric[]>>;
  setPhotos: Dispatch<SetStateAction<ProgressPhoto[]>>;
  settings: Settings;
  workoutHistory: CompletedWorkout[];
  v3Data: GymCompanionV3Data;
  setV3Data: Dispatch<SetStateAction<GymCompanionV3Data>>;
};

type PhotoSlot = 'before' | 'current';

const emptyMeasurement = (): BodyMeasurement => ({ id: '', date: localDate() });

export default function Progress({
  metrics,
  photos,
  records,
  setMetrics,
  setPhotos,
  settings,
  workoutHistory,
  v3Data,
  setV3Data
}: ProgressProps) {
  const [selectedExercise, setSelectedExercise] = useState(records[0]?.exercise ?? '');
  const [measurement, setMeasurement] = useState<BodyMeasurement>(emptyMeasurement);
  const [selectedWorkout, setSelectedWorkout] = useState<CompletedWorkout>();
  const selectedRecord = records.find((record) => record.exercise === selectedExercise) ?? records[0];
  const comparison = useMemo(() => getBeforeAfterPhotos(photos), [photos]);
  const reminder = useMemo(() => getMonthlyPhotoReminder(photos), [photos]);
  const plan = getActivePlan(v3Data);
  const weekly = useMemo(() => getWeeklySummary(workoutHistory, plan?.days.length ?? settings.weeklyGoal), [plan?.days.length, settings.weeklyGoal, workoutHistory]);
  const previousWeekly = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() - 7);
    return getWeeklySummary(workoutHistory, plan?.days.length ?? settings.weeklyGoal, date);
  }, [plan?.days.length, settings.weeklyGoal, workoutHistory]);
  const weeklyReport = useMemo(() => getWeeklyReport(workoutHistory, v3Data), [v3Data, workoutHistory]);
  const muscleSets = useMemo(() => getWeeklyMuscleSets(workoutHistory), [workoutHistory]);
  const latestMetric = sortMetrics(metrics).slice(-1)[0];
  const weightMeasurements = [...v3Data.measurements].filter((item) => typeof item.weight === 'number').sort((a, b) => a.date.localeCompare(b.date));
  const previousMeasurement = [...v3Data.measurements].sort((a, b) => b.date.localeCompare(a.date))[0];
  const volumeChange = previousWeekly.volume > 0 ? Math.round(((weekly.volume - previousWeekly.volume) / previousWeekly.volume) * 100) : undefined;

  function addMeasurement() {
    const values = Object.entries(measurement).filter(([key, value]) => !['id', 'date'].includes(key) && Number(value) > 0);
    if (values.length === 0) return;
    const saved = { ...measurement, id: crypto.randomUUID() };
    setV3Data((current) => ({ ...current, measurements: [...current.measurements, saved], updatedAt: new Date().toISOString() }));
    if (saved.weight) setMetrics((current) => [...current, { id: saved.id, date: saved.date, weight: saved.weight!, waist: saved.waist }]);
    setMeasurement(emptyMeasurement());
  }

  function upsertComparisonPhoto(slot: PhotoSlot, file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const date = localDate();
      const imageDataUrl = String(reader.result);
      setPhotos((current) => {
        const currentComparison = getBeforeAfterPhotos(current);
        const currentAfter = currentComparison.after?.id === currentComparison.before?.id ? undefined : currentComparison.after;
        const target = slot === 'before' ? currentComparison.before : currentAfter;
        const photo: ProgressPhoto = { id: target?.id ?? crypto.randomUUID(), date, month: date.slice(0, 7), label: slot === 'before' ? 'Before' : 'Current', imageDataUrl };
        return target ? current.map((item) => item.id === target.id ? photo : item) : slot === 'before' ? [photo, ...current] : [...current, photo];
      });
    };
    reader.readAsDataURL(file);
  }

  function removeComparisonPhoto(photo: ProgressPhoto | undefined, label: string) {
    if (photo && window.confirm(`Remove the ${label.toLowerCase()} progress photo from this device?`)) setPhotos((current) => current.filter((item) => item.id !== photo.id));
  }

  return (
    <div className="stack progress-screen progress-v3">
      <section className="progress-hero section-block">
        <div><p className="eyebrow">Progress 3.0</p><h2>{settings.mode === 'professional' ? 'Training direction' : 'Workout consistency'}</h2><p>Real completed workouts drive every summary. Open details only when you need them.</p></div>
        <span className="mode-pill">{settings.mode === 'professional' ? 'Professional Mode' : 'Simple Mode'}</span>
      </section>

      <section className="progress-summary-grid primary-three">
        <ProgressMetric icon={<Dumbbell size={18} />} label="Workouts" value={String(workoutHistory.length)} detail={`${getWorkoutStreak(workoutHistory)} streak`} />
        <ProgressMetric icon={<Trophy size={18} />} label="Strength" value={settings.mode === 'professional' ? (records.length ? `${records.length} tracked` : 'No data') : `${weekly.repetitions} reps`} detail={settings.mode === 'professional' ? 'Completed weighted sets' : 'This week'} />
        <ProgressMetric icon={<BarChart3 size={18} />} label="Volume" value={settings.mode === 'professional' ? `${Math.round(weekly.volume).toLocaleString()} kg` : `${weekly.workingSets} sets`} detail={volumeChange === undefined ? 'No comparison yet' : `${volumeChange >= 0 ? '+' : ''}${volumeChange}% vs last week`} />
      </section>

      <Disclosure eyebrow="Weekly Summary" title="This week" icon={<Activity size={20} />} open>
        <div className="weekly-summary-grid">
          <Metric label="Completed workouts" value={`${weekly.workouts}/${plan?.days.length ?? 0}`} />
          <Metric label="Workout duration" value={`${weekly.durationMinutes} min`} />
          <Metric label="Working sets" value={String(weekly.workingSets)} />
          <Metric label="Muscle groups" value={String(weekly.muscleGroups.length)} />
        </div>
      </Disclosure>

      <Disclosure eyebrow="Strength Progress" title={settings.mode === 'professional' ? 'One exercise at a time' : 'Completed work'} icon={<Trophy size={20} />}>
        {settings.mode === 'professional' ? (
          records.length === 0 ? <EmptyState title="No strength history yet" text="Complete weighted sets in Professional Mode to create exercise records." /> : (
            <div className="stack compact-gap">
              <label>Exercise<select value={selectedRecord?.exercise ?? ''} onChange={(event) => setSelectedExercise(event.target.value)}>{records.map((record) => <option key={record.id} value={record.exercise}>{record.exercise}</option>)}</select></label>
              {selectedRecord && <><div className="record-summary-grid"><Metric label="Best weight" value={`${selectedRecord.bestWeight} kg`} /><Metric label="Best reps" value={String(selectedRecord.bestReps ?? '-')} /><Metric label="Estimated 1RM" value={`${estimateOneRepMax(selectedRecord.bestWeight, selectedRecord.bestReps ?? 1)} kg`} /><Metric label="Achieved" value={selectedRecord.dateAchieved} /></div><p className="calculation-note">Estimated 1RM uses the Epley formula and is not a measured maximum.</p><MiniLineChart label="Exercise history" points={toStrengthChartPoints(selectedRecord)} suffix=" kg" /></>}
            </div>
          )
        ) : <div className="weekly-summary-grid"><Metric label="Workouts" value={String(weekly.workouts)} /><Metric label="Sets" value={String(weekly.workingSets)} /><Metric label="Repetitions" value={String(weekly.repetitions)} /><Metric label="Consistency" value={`${getWorkoutStreak(workoutHistory)} streak`} /></div>}
      </Disclosure>

      <Disclosure eyebrow="Training Volume" title="Completed working sets" icon={<BarChart3 size={20} />}>
        {workoutHistory.length === 0 ? <EmptyState title="No completed volume yet" text="Volume appears after completed workouts. Unfinished sets are never counted." /> : (
          <><div className="record-summary-grid"><Metric label="Current week" value={settings.mode === 'professional' ? `${Math.round(weekly.volume)} kg` : `${weekly.workingSets} sets`} /><Metric label="Previous week" value={settings.mode === 'professional' ? `${Math.round(previousWeekly.volume)} kg` : `${previousWeekly.workingSets} sets`} /><Metric label="Change" value={volumeChange === undefined ? '-' : `${volumeChange >= 0 ? '+' : ''}${volumeChange}%`} /></div><div className="muscle-volume-list">{Object.entries(muscleSets).map(([group, sets]) => <article key={group}><span>{capitalize(group)}</span><div><i style={{ width: `${Math.min(100, sets * 8)}%` }} /></div><strong>{sets}</strong></article>)}</div></>
        )}
      </Disclosure>

      <Disclosure eyebrow="Muscle Balance" title="Weekly working sets" icon={<Activity size={20} />}>
        <div className="muscle-balance-layout"><MuscleBodyMap compact groupStates={balanceMap(muscleSets)} selectedGroupId="legs" /><div className="balance-list">{Object.entries(muscleSets).map(([group, sets]) => <p key={group}><strong>{capitalize(group)}</strong><span>{sets} sets</span><small>{sets === 0 ? 'Lower training volume this week' : 'Completed working sets'}</small></p>)}</div></div>
      </Disclosure>

      <Disclosure eyebrow="Workout Calendar" title={new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })} icon={<CalendarDays size={20} />}>
        <WorkoutCalendar history={workoutHistory} planDays={plan?.days.map((day) => day.dayOfWeek) ?? []} onSelect={setSelectedWorkout} />
      </Disclosure>

      <Disclosure eyebrow="Body Measurements" title="Metric check-in" icon={<Scale size={20} />}>
        <div className="measurement-form">
          <label>Date<input type="date" value={measurement.date} onChange={(event) => setMeasurement({ ...measurement, date: event.target.value })} /></label>
          <div className="measurement-grid">{measurementFields.map(([key, label, unit]) => <label key={key}>{label} ({unit})<input inputMode="decimal" min="0" step="0.1" type="number" value={measurement[key] ?? ''} onChange={(event) => setMeasurement({ ...measurement, [key]: event.target.value ? Number(event.target.value) : undefined })} /></label>)}</div>
          <button className="secondary-action wide" onClick={addMeasurement} type="button"><Plus size={17} />Save Measurement</button>
        </div>
        {previousMeasurement && <MeasurementSummary latest={previousMeasurement} previous={v3Data.measurements.filter((item) => item.id !== previousMeasurement.id).sort((a, b) => b.date.localeCompare(a.date))[0]} />}
      </Disclosure>

      <Disclosure eyebrow="Body Weight" title="Weight history" icon={<Scale size={20} />}>
        {weightMeasurements.length === 0 && !latestMetric ? <EmptyState title="No body weight entries" text="Add body weight in Daily Nutrition or Body Measurements." /> : <MiniLineChart label="Body weight" points={weightMeasurements.slice(-10).map((item) => ({ label: item.date.slice(5), value: item.weight ?? 0 }))} suffix=" kg" />}
      </Disclosure>

      <BeforeAfterSection beforePhoto={comparison.before} currentPhoto={comparison.after?.id === comparison.before?.id ? undefined : comparison.after} onRemove={removeComparisonPhoto} onUpload={upsertComparisonPhoto} reminderMessage={reminder.message} />

      <Disclosure eyebrow="Weekly Report" title="Stored-data summary" icon={<ChevronDown size={20} />}>
        <div className="weekly-report" data-testid="weekly-report">{weeklyReport.map((sentence) => <p key={sentence}>{sentence}</p>)}</div>
      </Disclosure>

      {selectedWorkout && <WorkoutHistorySheet workout={selectedWorkout} onClose={() => setSelectedWorkout(undefined)} />}
    </div>
  );
}

function Disclosure({ children, eyebrow, icon, open = false, title }: { children: ReactNode; eyebrow: string; icon: ReactNode; open?: boolean; title: string }) {
  return <details className="section-block progress-disclosure" open={open}><summary><div><p className="eyebrow">{eyebrow}</p><h3>{title}</h3></div>{icon}</summary><div className="disclosure-content">{children}</div></details>;
}

function ProgressMetric({ detail, icon, label, value }: { detail: string; icon: ReactNode; label: string; value: string }) { return <article className="progress-metric">{icon}<span>{label}</span><strong>{value}</strong><small>{detail}</small></article>; }
function Metric({ label, value }: { label: string; value: string }) { return <article className="record-stat"><span>{label}</span><strong>{value}</strong></article>; }
function EmptyState({ title, text }: { title: string; text: string }) { return <div className="empty-state"><strong>{title}</strong><p>{text}</p></div>; }

function WorkoutCalendar({ history, onSelect, planDays }: { history: CompletedWorkout[]; onSelect: (workout: CompletedWorkout) => void; planDays: number[] }) {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const blanks = (first.getDay() + 6) % 7;
  return <div className="workout-calendar"><div className="calendar-weekdays">{['M','T','W','T','F','S','S'].map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}</div><div className="calendar-grid">{Array.from({ length: blanks }, (_, index) => <span key={`blank-${index}`} />)}{Array.from({ length: days }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth(), index + 1);
    const key = localDate(date);
    const workout = history.find((item) => localDate(new Date(item.completedAt)) === key);
    const planned = planDays.includes(date.getDay());
    const missed = planned && date < new Date(now.getFullYear(), now.getMonth(), now.getDate()) && !workout;
    const state = workout ? 'completed' : missed ? 'missed' : planned ? 'planned' : 'rest';
    return <button aria-label={`${key}: ${state}`} className={state} disabled={!workout} key={key} onClick={() => workout && onSelect(workout)} type="button"><span>{index + 1}</span><i /></button>;
  })}</div><div className="calendar-legend"><span><i className="completed" />Completed</span><span><i className="planned" />Planned</span><span><i className="missed" />Missed</span><span><i className="rest" />Rest</span></div></div>;
}

function WorkoutHistorySheet({ onClose, workout }: { onClose: () => void; workout: CompletedWorkout }) { return <div className="modal-backdrop"><section className="sheet" role="dialog" aria-modal="true" aria-label="Workout summary"><button className="sheet-close" onClick={onClose} type="button">×</button><p className="eyebrow">{new Date(workout.completedAt).toLocaleDateString('en-GB')}</p><h2>{workout.title}</h2><div className="summary-grid"><Metric label="Duration" value={`${workout.durationMinutes} min`} /><Metric label="Groups" value={String(workout.summary.muscleGroupsCompleted)} /><Metric label="Sets" value={String(workout.summary.totalSets)} /><Metric label="Reps" value={String(workout.summary.totalReps)} /></div></section></div>; }

function MeasurementSummary({ latest, previous }: { latest: BodyMeasurement; previous?: BodyMeasurement }) { return <div className="measurement-history"><strong>Latest: {latest.date}</strong>{measurementFields.map(([key, label, unit]) => latest[key] ? <p key={key}><span>{label}</span><strong>{latest[key]} {unit}</strong><small>{previous?.[key] ? signed(Number(latest[key]) - Number(previous[key]), unit) : 'First entry'}</small></p> : null)}</div>; }

function BeforeAfterSection({ beforePhoto, currentPhoto, onRemove, onUpload, reminderMessage }: { beforePhoto?: ProgressPhoto; currentPhoto?: ProgressPhoto; onRemove: (photo: ProgressPhoto | undefined, label: string) => void; onUpload: (slot: PhotoSlot, file?: File) => void; reminderMessage: string }) {
  return <section className="section-block before-after-section"><div className="section-heading"><div><p className="eyebrow">Before and After</p><h3>Progress photos</h3></div><Camera size={20} /></div><p className="muted-copy">{reminderMessage}</p><div className="compare-grid"><ComparisonPhotoCard label="Before" onRemove={() => onRemove(beforePhoto, 'Before')} onUpload={(file) => onUpload('before', file)} photo={beforePhoto} /><ComparisonPhotoCard label="Current" onRemove={() => onRemove(currentPhoto, 'Current')} onUpload={(file) => onUpload('current', file)} photo={currentPhoto} /></div></section>;
}

function ComparisonPhotoCard({ label, onRemove, onUpload, photo }: { label: string; onRemove: () => void; onUpload: (file?: File) => void; photo?: ProgressPhoto }) { return <figure className="comparison-photo-card"><div className="photo-frame">{photo ? <img alt={`${label} progress`} src={photo.imageDataUrl} /> : <div className="photo-empty"><Camera size={24} /><span>No photo yet</span></div>}</div><figcaption><span><strong>{label}</strong><small>{photo?.date ?? 'Add a progress photo'}</small></span><div className="photo-actions"><label className="photo-action"><Upload size={15} />{photo ? 'Replace' : 'Add'}<input accept="image/*" capture="environment" onChange={(event) => onUpload(event.target.files?.[0])} type="file" /></label>{photo && <button className="photo-remove" onClick={onRemove} type="button"><Trash2 size={15} />Remove</button>}</div></figcaption></figure>; }

const measurementFields = [
  ['weight', 'Body weight', 'kg'], ['waist', 'Waist', 'cm'], ['chest', 'Chest', 'cm'], ['leftArm', 'Left arm', 'cm'], ['rightArm', 'Right arm', 'cm'], ['hips', 'Hips', 'cm'], ['leftThigh', 'Left thigh', 'cm'], ['rightThigh', 'Right thigh', 'cm'], ['leftCalf', 'Left calf', 'cm'], ['rightCalf', 'Right calf', 'cm']
] as const;

function getWeeklyMuscleSets(history: CompletedWorkout[]) {
  const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return ['legs', 'chest', 'back', 'shoulders', 'arms', 'core'].reduce((map, id) => {
    map[id as FocusGroupId] = history.filter((workout) => new Date(workout.completedAt) >= start).flatMap((workout) => workout.groups.filter((group) => group.id === id)).flatMap((group) => group.exercises).flatMap((exercise) => exercise.sets).filter((set) => set.done).length;
    return map;
  }, {} as Record<FocusGroupId, number>);
}
function balanceMap(sets: Record<FocusGroupId, number>) { return Object.fromEntries(Object.entries(sets).map(([group, value]) => [group, value > 0 ? 'completed' : 'unknown'])) as Record<FocusGroupId, 'completed' | 'unknown'>; }
function signed(value: number, unit: string) { return `${value > 0 ? '+' : ''}${Math.round(value * 10) / 10} ${unit}`; }
function capitalize(value: string) { return value.charAt(0).toUpperCase() + value.slice(1); }
function localDate(date = new Date()) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
