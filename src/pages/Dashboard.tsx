import { CalendarDays, Flame, Trophy, Zap } from 'lucide-react';
import type { CSSProperties } from 'react';
import MuscleBodyMap from '../components/MuscleBodyMap';
import StatCard from '../components/StatCard';
import { muscleGroups } from '../data/muscles';
import { getTopRecord } from '../domain/records';
import type { BodyMetric, MuscleGroup, Page, PersonalRecord, Settings, WorkoutSession } from '../types';

type DashboardProps = {
  completedThisWeek: number;
  metrics: BodyMetric[];
  records: PersonalRecord[];
  selectedMuscle: MuscleGroup;
  setSelectedMuscle: (muscle: MuscleGroup) => void;
  setPage: (page: Page) => void;
  settings: Settings;
  workouts: WorkoutSession[];
};

export default function Dashboard({
  completedThisWeek,
  metrics,
  records,
  selectedMuscle,
  setSelectedMuscle,
  setPage,
  settings,
  workouts
}: DashboardProps) {
  const latestWorkout = workouts[0];
  const latestMetric = metrics.length > 0 ? metrics[metrics.length - 1] : undefined;
  const bestRecord = getTopRecord(records);
  const goalProgress = Math.min(100, Math.round((completedThisWeek / settings.weeklyGoal) * 100));
  const selectedPlan = muscleGroups.find((group) => group.id === selectedMuscle) ?? muscleGroups[0];

  function openMuscleWorkout(muscle: MuscleGroup) {
    setSelectedMuscle(muscle);
    setPage('workout');
  }

  return (
    <div className="stack">
      <section className="hero-panel">
        <div>
          <p className="eyebrow">Today</p>
          <h2>Ready for your next session, {settings.name}?</h2>
          <p>Track sets, records, and body progress in one fast mobile app.</p>
        </div>
        <button className="primary-action" onClick={() => setPage('workout')} type="button">
          Start Workout
        </button>
      </section>

      <section className="body-panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Muscle Map</p>
            <h3>Choose today&apos;s focus</h3>
          </div>
          <span className="focus-pill">
            <Zap size={15} />
            {selectedPlan.label}
          </span>
        </div>
        <MuscleBodyMap selectedMuscle={selectedMuscle} onSelectMuscle={openMuscleWorkout} />
        <div className="muscle-grid">
          {muscleGroups.map((group) => (
            <button
              className={selectedMuscle === group.id ? 'muscle-chip active' : 'muscle-chip'}
              key={group.id}
              onClick={() => openMuscleWorkout(group.id)}
              style={{ '--muscle-color': group.accent } as CSSProperties}
              type="button"
            >
              <strong>{group.label}</strong>
              <span>{group.summary}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="goal-panel">
        <div className="goal-ring" style={{ '--progress': `${goalProgress}%` } as CSSProperties}>
          <span>{goalProgress}%</span>
        </div>
        <div>
          <h3>Weekly Goal</h3>
          <p>
            {completedThisWeek} of {settings.weeklyGoal} workouts completed
          </p>
        </div>
      </section>

      <div className="stats-grid">
        <StatCard
          label="Latest"
          value={latestWorkout?.title ?? 'No workout'}
          detail={latestWorkout ? `${latestWorkout.durationMinutes} min` : 'Create your first session'}
          icon={<CalendarDays size={18} />}
        />
        <StatCard
          label="Body Weight"
          value={latestMetric ? `${latestMetric.weight} ${settings.unit}` : '-'}
          detail={latestMetric?.date}
          icon={<Flame size={18} />}
        />
        <StatCard
          label="Top Record"
          value={bestRecord ? `${bestRecord.bestWeight} ${settings.unit}` : '-'}
          detail={bestRecord ? `${bestRecord.exercise} on ${bestRecord.dateAchieved}` : 'Add a PR'}
          icon={<Trophy size={18} />}
        />
      </div>

      <section className="section-block">
        <div className="section-heading">
          <h3>Recent Training</h3>
          <button onClick={() => setPage('records')} type="button">
            View PRs
          </button>
        </div>
        <div className="activity-list">
          {workouts.slice(0, 3).map((workout) => (
            <article className="activity-row" key={workout.id}>
              <div>
                <strong>{workout.title}</strong>
                <span>{workout.startedAt}</span>
              </div>
              <span>{workout.durationMinutes}m</span>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
