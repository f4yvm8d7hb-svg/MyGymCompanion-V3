import { CalendarDays, Flame, Trophy, Zap } from 'lucide-react';
import type { CSSProperties, KeyboardEvent } from 'react';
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

function HumanBodyMap({
  selectedMuscle,
  onSelectMuscle
}: {
  selectedMuscle: MuscleGroup;
  onSelectMuscle: (muscle: MuscleGroup) => void;
}) {
  const activate = (muscle: MuscleGroup) => {
    onSelectMuscle(muscle);
  };

  const keyActivate = (event: KeyboardEvent<SVGGElement>, muscle: MuscleGroup) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      activate(muscle);
    }
  };

  return (
    <svg className="body-map" viewBox="0 0 280 520" role="img" aria-label="Tap a muscle group to start a workout">
      <defs>
        <linearGradient id="bodyGlow" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#111827" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <path
        className="body-silhouette"
        d="M140 65c26 0 47 21 47 47 0 20-13 38-31 44l6 31 37 17 25 86 28 124h-49l-27-91-12 58 11 105h-44l-14-98-14 98H59l11-105-12-58-27 91H-18L10 290l25-86 37-17 6-31c-18-6-31-24-31-44 0-26 21-47 47-47h46z"
      />
      <circle className="body-head" cx="140" cy="78" r="42" />
      <g
        className={selectedMuscle === 'shoulders' ? 'muscle-zone active' : 'muscle-zone'}
        role="button"
        tabIndex={0}
        aria-label="Shoulders"
        onClick={() => activate('shoulders')}
        onKeyDown={(event) => keyActivate(event, 'shoulders')}
      >
        <ellipse cx="80" cy="190" rx="37" ry="28" />
        <ellipse cx="200" cy="190" rx="37" ry="28" />
      </g>
      <g
        className={selectedMuscle === 'chest' ? 'muscle-zone active' : 'muscle-zone'}
        role="button"
        tabIndex={0}
        aria-label="Chest"
        onClick={() => activate('chest')}
        onKeyDown={(event) => keyActivate(event, 'chest')}
      >
        <path d="M94 206c18-18 74-18 92 0l-16 66H110z" />
      </g>
      <g
        className={selectedMuscle === 'back' ? 'muscle-zone active' : 'muscle-zone'}
        role="button"
        tabIndex={0}
        aria-label="Back"
        onClick={() => activate('back')}
        onKeyDown={(event) => keyActivate(event, 'back')}
      >
        <path d="M68 218c16 8 33 19 47 36l-29 79-33-77z" />
        <path d="M212 218c-16 8-33 19-47 36l29 79 33-77z" />
      </g>
      <g
        className={selectedMuscle === 'arms' ? 'muscle-zone active' : 'muscle-zone'}
        role="button"
        tabIndex={0}
        aria-label="Arms"
        onClick={() => activate('arms')}
        onKeyDown={(event) => keyActivate(event, 'arms')}
      >
        <path d="M40 224c20 18 24 48 16 83L36 397H1l18-100z" />
        <path d="M240 224c-20 18-24 48-16 83l20 90h35l-18-100z" />
      </g>
      <g
        className={selectedMuscle === 'core' ? 'muscle-zone active' : 'muscle-zone'}
        role="button"
        tabIndex={0}
        aria-label="Core"
        onClick={() => activate('core')}
        onKeyDown={(event) => keyActivate(event, 'core')}
      >
        <rect x="113" y="281" width="54" height="84" rx="20" />
        <line x1="140" y1="291" x2="140" y2="352" />
        <line x1="119" y1="315" x2="161" y2="315" />
        <line x1="119" y1="340" x2="161" y2="340" />
      </g>
      <g
        className={selectedMuscle === 'legs' ? 'muscle-zone active' : 'muscle-zone'}
        role="button"
        tabIndex={0}
        aria-label="Legs"
        onClick={() => activate('legs')}
        onKeyDown={(event) => keyActivate(event, 'legs')}
      >
        <path d="M90 371h42l-9 123H76z" />
        <path d="M148 371h42l14 123h-47z" />
      </g>
    </svg>
  );
}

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
        <HumanBodyMap selectedMuscle={selectedMuscle} onSelectMuscle={openMuscleWorkout} />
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
