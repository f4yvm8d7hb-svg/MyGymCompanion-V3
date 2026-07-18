import { BarChart3, Camera, Clock3, Dumbbell, Plus, Trash2, Trophy, Upload } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import MiniLineChart from '../components/MiniLineChart';
import { getBeforeAfterPhotos, getMonthlyPhotoReminder, sortMetrics, toChartPoints } from '../domain/progress';
import { toStrengthChartPoints, toVolumeChartPoints } from '../domain/records';
import { getWorkoutStreak } from '../domain/workout';
import type { BodyMetric, CompletedWorkout, PersonalRecord, ProgressPhoto, Settings } from '../types';

type ProgressProps = {
  metrics: BodyMetric[];
  photos: ProgressPhoto[];
  records: PersonalRecord[];
  setMetrics: Dispatch<SetStateAction<BodyMetric[]>>;
  setPhotos: Dispatch<SetStateAction<ProgressPhoto[]>>;
  settings: Settings;
  workoutHistory: CompletedWorkout[];
};

type PhotoSlot = 'before' | 'current';

export default function Progress({
  metrics,
  photos,
  records,
  setMetrics,
  setPhotos,
  settings,
  workoutHistory
}: ProgressProps) {
  const sortedMetrics = sortMetrics(metrics);
  const latestMetric = sortedMetrics.length > 0 ? sortedMetrics[sortedMetrics.length - 1] : undefined;
  const [weight, setWeight] = useState(latestMetric?.weight ?? 0);
  const [waist, setWaist] = useState(latestMetric?.waist ?? 0);
  const [selectedExercise, setSelectedExercise] = useState(records[0]?.exercise ?? '');
  const selectedRecord = records.find((record) => record.exercise === selectedExercise) ?? records[0];
  const streak = useMemo(() => getWorkoutStreak(workoutHistory), [workoutHistory]);
  const recentWorkout = workoutHistory[0];
  const consistency = useMemo(() => buildConsistency(workoutHistory), [workoutHistory]);
  const comparison = useMemo(() => getBeforeAfterPhotos(photos), [photos]);
  const beforePhoto = comparison.before;
  const currentPhoto = comparison.after?.id === comparison.before?.id ? undefined : comparison.after;
  const reminder = useMemo(() => getMonthlyPhotoReminder(photos), [photos]);
  const weightPoints = useMemo(() => toChartPoints(metrics, 'weight'), [metrics]);
  const waistPoints = useMemo(() => toChartPoints(metrics, 'waist'), [metrics]);

  function addMetric() {
    if (!weight) return;
    setMetrics((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        weight,
        waist: waist || undefined
      }
    ]);
  }

  function upsertComparisonPhoto(slot: PhotoSlot, file?: File) {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const date = new Date().toISOString().slice(0, 10);
      const imageDataUrl = String(reader.result);

      setPhotos((current) => {
        const currentComparison = getBeforeAfterPhotos(current);
        const currentBefore = currentComparison.before;
        const currentAfter =
          currentComparison.after?.id === currentComparison.before?.id ? undefined : currentComparison.after;
        const target = slot === 'before' ? currentBefore : currentAfter;
        const photo: ProgressPhoto = {
          id: target?.id ?? crypto.randomUUID(),
          date,
          month: date.slice(0, 7),
          label: slot === 'before' ? 'Before' : 'Current',
          imageDataUrl
        };

        if (target) {
          return current.map((item) => (item.id === target.id ? photo : item));
        }

        return slot === 'before' ? [photo, ...current] : [...current, photo];
      });
    };
    reader.readAsDataURL(file);
  }

  function removeComparisonPhoto(photo: ProgressPhoto | undefined, label: string) {
    if (!photo) return;

    if (window.confirm(`Remove the ${label.toLowerCase()} progress photo from this device?`)) {
      setPhotos((current) => current.filter((item) => item.id !== photo.id));
    }
  }

  return (
    <div className="stack progress-screen">
      <section className="progress-hero section-block">
        <div>
          <p className="eyebrow">Progress</p>
          <h2>{settings.mode === 'professional' ? 'Training analytics' : 'Workout consistency'}</h2>
          <p>
            {settings.mode === 'professional'
              ? 'Strength charts appear after you complete Professional Mode sets with weight.'
              : 'Simple Mode keeps progress focused on completed sessions, streaks, and workout history.'}
          </p>
        </div>
        <span className="mode-pill">{settings.mode === 'professional' ? 'Professional Mode' : 'Simple Mode'}</span>
      </section>

      <BeforeAfterSection
        beforePhoto={beforePhoto}
        currentPhoto={currentPhoto}
        onRemove={removeComparisonPhoto}
        onUpload={upsertComparisonPhoto}
        reminderMessage={reminder.message}
      />

      <section className="progress-summary-grid">
        <ProgressMetric icon={<Dumbbell size={18} />} label="Completed Workouts" value={String(workoutHistory.length)} />
        <ProgressMetric icon={<Clock3 size={18} />} label="Recent Duration" value={recentWorkout ? `${recentWorkout.durationMinutes} min` : '-'} />
        <ProgressMetric icon={<BarChart3 size={18} />} label="Current Streak" value={String(streak)} />
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Consistency</p>
            <h3>Last four weeks</h3>
          </div>
          <span>{consistency.reduce((sum, week) => sum + week.count, 0)} sessions</span>
        </div>
        <div className="consistency-chart">
          {consistency.map((week) => (
            <article key={week.label}>
              <div>
                <span style={{ height: `${Math.max(10, week.count * 32)}px` }} />
              </div>
              <strong>{week.count}</strong>
              <small>{week.label}</small>
            </article>
          ))}
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Workout History</p>
            <h3>Recent sessions</h3>
          </div>
        </div>
        {workoutHistory.length === 0 ? (
          <EmptyState
            title="No completed workouts yet"
            text="Finish a guided workout and the summary will appear here."
          />
        ) : (
          <div className="history-list">
            {workoutHistory.slice(0, 8).map((workout) => (
              <article className="history-card" key={workout.id}>
                <div>
                  <strong>{workout.title}</strong>
                  <span>{new Date(workout.completedAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <dl>
                  <div>
                    <dt>Groups</dt>
                    <dd>{workout.summary.muscleGroupsCompleted}</dd>
                  </div>
                  <div>
                    <dt>Sets</dt>
                    <dd>{workout.summary.totalSets}</dd>
                  </div>
                  <div>
                    <dt>Reps</dt>
                    <dd>{workout.summary.totalReps}</dd>
                  </div>
                  <div>
                    <dt>Time</dt>
                    <dd>{workout.durationMinutes}m</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        )}
      </section>

      {settings.mode === 'professional' && (
        <>
          <section className="section-block">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Strength Progress</p>
                <h3>Exercise records</h3>
              </div>
              <Trophy size={20} aria-hidden="true" />
            </div>
            {records.length === 0 ? (
              <EmptyState
                title="No strength records yet"
                text="Complete a Professional Mode workout with weights and your records will appear here."
              />
            ) : (
              <>
                <label>
                  Exercise
                  <select value={selectedRecord?.exercise ?? ''} onChange={(event) => setSelectedExercise(event.target.value)}>
                    {records.map((record) => (
                      <option key={record.id} value={record.exercise}>
                        {record.exercise}
                      </option>
                    ))}
                  </select>
                </label>
                {selectedRecord && (
                  <>
                    <section className="record-summary-grid">
                      <RecordStat label="Current" value={`${selectedRecord.currentWeight} ${settings.unit}`} />
                      <RecordStat label="Previous" value={`${selectedRecord.previousWeight || '-'} ${settings.unit}`} />
                      <RecordStat label="Best" value={`${selectedRecord.bestWeight} ${settings.unit}`} />
                      <RecordStat label="Achieved" value={selectedRecord.dateAchieved} />
                    </section>
                    <div className="progress-chart-grid">
                      <MiniLineChart
                        label="Weight"
                        points={toStrengthChartPoints(selectedRecord)}
                        suffix={` ${settings.unit}`}
                      />
                      <MiniLineChart label="Volume" points={toVolumeChartPoints(selectedRecord)} />
                    </div>
                  </>
                )}
              </>
            )}
          </section>

          <section className="section-block">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Body Check-in</p>
                <h3>Optional measurements</h3>
              </div>
            </div>
            <div className="input-row">
              <label>
                Body weight ({settings.unit})
                <input type="number" value={weight} onChange={(event) => setWeight(Number(event.target.value))} />
              </label>
              <label>
                Waist (cm)
                <input type="number" value={waist} onChange={(event) => setWaist(Number(event.target.value))} />
              </label>
            </div>
            <button className="secondary-action wide" onClick={addMetric} type="button">
              <Plus size={18} aria-hidden="true" />
              Save Check-in
            </button>
            {metrics.length > 0 && (
              <div className="progress-chart-grid">
                <MiniLineChart label="Body Weight" points={weightPoints} suffix={` ${settings.unit}`} />
                <MiniLineChart label="Waist" points={waistPoints} suffix=" cm" />
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function ProgressMetric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <article className="progress-metric">
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function RecordStat({ label, value }: { label: string; value: string }) {
  return (
    <section className="record-stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </section>
  );
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty-state">
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  );
}

function BeforeAfterSection({
  beforePhoto,
  currentPhoto,
  onRemove,
  onUpload,
  reminderMessage
}: {
  beforePhoto?: ProgressPhoto;
  currentPhoto?: ProgressPhoto;
  onRemove: (photo: ProgressPhoto | undefined, label: string) => void;
  onUpload: (slot: PhotoSlot, file?: File) => void;
  reminderMessage: string;
}) {
  return (
    <section className="section-block before-after-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Before & After</p>
          <h3>Progress photos</h3>
        </div>
        <Camera size={20} aria-hidden="true" />
      </div>
      <p className="muted-copy">{reminderMessage}</p>
      <div className="compare-grid">
        <ComparisonPhotoCard
          label="Before"
          onRemove={() => onRemove(beforePhoto, 'Before')}
          onUpload={(file) => onUpload('before', file)}
          photo={beforePhoto}
        />
        <ComparisonPhotoCard
          label="Current"
          onRemove={() => onRemove(currentPhoto, 'Current')}
          onUpload={(file) => onUpload('current', file)}
          photo={currentPhoto}
        />
      </div>
    </section>
  );
}

function ComparisonPhotoCard({
  label,
  onRemove,
  onUpload,
  photo
}: {
  label: string;
  onRemove: () => void;
  onUpload: (file?: File) => void;
  photo?: ProgressPhoto;
}) {
  return (
    <figure className="comparison-photo-card">
      <div className="photo-frame">
        {photo ? (
          <img alt={`${label} progress`} src={photo.imageDataUrl} />
        ) : (
          <div className="photo-empty">
            <Camera size={24} aria-hidden="true" />
            <span>No photo yet</span>
          </div>
        )}
      </div>
      <figcaption>
        <span>
          <strong>{label}</strong>
          <small>{photo?.date ?? 'Add a progress photo'}</small>
        </span>
        <div className="photo-actions">
          <label className="photo-action">
            <Upload size={15} aria-hidden="true" />
            {photo ? 'Replace' : 'Add'}
            <input accept="image/*" capture="environment" onChange={(event) => onUpload(event.target.files?.[0])} type="file" />
          </label>
          {photo && (
            <button className="photo-remove" onClick={onRemove} type="button">
              <Trash2 size={15} aria-hidden="true" />
              Remove
            </button>
          )}
        </div>
      </figcaption>
    </figure>
  );
}

function buildConsistency(history: CompletedWorkout[]) {
  const now = new Date();

  return Array.from({ length: 4 }, (_, index) => {
    const weekStart = new Date(now);
    weekStart.setHours(0, 0, 0, 0);
    weekStart.setDate(now.getDate() - ((now.getDay() + 6) % 7) - (3 - index) * 7);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    return {
      label: index === 3 ? 'This week' : `${weekStart.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}`,
      count: history.filter((workout) => {
        const completed = new Date(workout.completedAt);
        return completed >= weekStart && completed < weekEnd;
      }).length
    };
  });
}
