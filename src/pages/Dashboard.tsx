import { ArrowRight, CalendarDays, Clock3, Dumbbell, Flame } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import MuscleBodyMap from '../components/MuscleBodyMap';
import ProfileAvatar from '../components/ProfileAvatar';
import { workoutSequence } from '../data/workoutPlan';
import { getElapsedMinutes, getCurrentGroup, getWorkoutTotals } from '../domain/workout';
import type { ActiveWorkout, AppMode, CompletedWorkout, Page, PersonalRecord, Settings } from '../types';

type DashboardProps = {
  activeWorkout: ActiveWorkout | null;
  completedThisWeek: number;
  records: PersonalRecord[];
  settings: Settings;
  setSettings: Dispatch<SetStateAction<Settings>>;
  setPage: (page: Page) => void;
  startWorkout: () => void;
  streak: number;
  workoutHistory: CompletedWorkout[];
};

export default function Dashboard({
  activeWorkout,
  completedThisWeek,
  records,
  settings,
  setSettings,
  setPage,
  startWorkout,
  streak,
  workoutHistory
}: DashboardProps) {
  const totals = activeWorkout ? getWorkoutTotals(activeWorkout) : undefined;
  const currentGroup = activeWorkout ? getCurrentGroup(activeWorkout) : undefined;
  const lastWorkout = workoutHistory[0];
  const elapsed = activeWorkout ? getElapsedMinutes(activeWorkout.startedAt) : 0;
  const estimatedMinutes = workoutSequence.reduce((sum, group) => sum + group.estimatedMinutes, 0);
  const modeLabel = settings.mode === 'professional' ? 'Professional Mode' : 'Simple Mode';
  const nextSuggested = getNextSuggestedWorkout(lastWorkout);

  function updateMode(mode: AppMode) {
    setSettings((current) => ({ ...current, mode }));
  }

  return (
    <div className="stack home-screen">
      <section className="home-hero">
        <div>
          <p className="eyebrow">Gym Companion 2.0</p>
          <h2>{activeWorkout ? 'Continue your guided session.' : `Ready when you are, ${settings.name}.`}</h2>
          <p>
            {activeWorkout
              ? `${currentGroup?.label ?? 'Next'} is highlighted on the body map. Keep moving one muscle group at a time.`
              : 'A calm full-body machine workout with the body map as your guide.'}
          </p>
        </div>
        <button className="profile-orb" aria-label="Open Profile" onClick={() => setPage('settings')} type="button">
          <ProfileAvatar settings={settings} />
          <span>{modeLabel}</span>
        </button>
      </section>

      <section className="home-mode-selector" aria-label="Quick training mode">
        <span>Training Mode</span>
        <div className="compact-segmented" role="radiogroup" aria-label="Training mode">
          <button
            aria-checked={settings.mode === 'simple'}
            className={settings.mode === 'simple' ? 'active' : ''}
            onClick={() => updateMode('simple')}
            role="radio"
            type="button"
          >
            Simple
          </button>
          <button
            aria-checked={settings.mode === 'professional'}
            className={settings.mode === 'professional' ? 'active' : ''}
            onClick={() => updateMode('professional')}
            role="radio"
            type="button"
          >
            Professional
          </button>
        </div>
      </section>

      <section className="primary-workout-card">
        <div className="primary-workout-copy">
          <span className="mode-pill">{modeLabel}</span>
          <h3>{activeWorkout ? 'Workout in progress' : 'Full Body'}</h3>
          <p>
            {activeWorkout
              ? `${totals?.completedGroups ?? 0} of ${totals?.groups ?? workoutSequence.length} muscle groups completed.`
              : `${workoutSequence.length} muscle groups, ${estimatedMinutes} minutes, machine-led and easy to follow.`}
          </p>
        </div>

        <div className="home-map-preview">
          <MuscleBodyMap
            compact
            currentGroupId={currentGroup?.id ?? 'legs'}
            groupStates={getGroupStates(activeWorkout)}
            selectedGroupId={currentGroup?.id ?? 'legs'}
            showLegend={false}
          />
        </div>

        <div className="workout-card-meta">
          <span>
            <Clock3 size={16} aria-hidden="true" />
            {activeWorkout ? `${elapsed} min elapsed` : `${estimatedMinutes} min planned`}
          </span>
          <span>
            <Dumbbell size={16} aria-hidden="true" />
            {activeWorkout ? `${totals?.percent ?? 0}% complete` : `${workoutSequence.length} groups`}
          </span>
        </div>

        {activeWorkout && (
          <div className="home-progress" aria-label={`${totals?.percent ?? 0}% workout complete`}>
            <span style={{ width: `${totals?.percent ?? 0}%` }} />
          </div>
        )}

        <button className="primary-action wide" data-testid="home-start-workout" onClick={startWorkout} type="button">
          {activeWorkout ? 'Continue Workout' : 'Start Workout'}
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </section>

      <section className="weekly-overview">
        <div className="section-heading tight">
          <div>
            <p className="eyebrow">Weekly Overview</p>
            <h3>Your rhythm</h3>
          </div>
          <span>{completedThisWeek}/{settings.weeklyGoal}</span>
        </div>

        <div className="overview-list">
          <article>
            <Dumbbell size={18} aria-hidden="true" />
            <div>
              <strong>{workoutHistory.length}</strong>
              <span>Completed workouts</span>
            </div>
          </article>
          <article>
            <Flame size={18} aria-hidden="true" />
            <div>
              <strong>{streak}</strong>
              <span>Current streak</span>
            </div>
          </article>
          <article>
            <CalendarDays size={18} aria-hidden="true" />
            <div>
              <strong>{lastWorkout ? formatDate(lastWorkout.completedAt) : 'No workout yet'}</strong>
              <span>Last workout</span>
            </div>
          </article>
          <article>
            <Clock3 size={18} aria-hidden="true" />
            <div>
              <strong>{nextSuggested}</strong>
              <span>Next suggested session</span>
            </div>
          </article>
        </div>
      </section>

      {settings.mode === 'professional' && (
        <section className="pro-home-strip">
          <div>
            <p className="eyebrow">Professional Tracking</p>
            <h3>{records.length > 0 ? `${records.length} exercises tracked` : 'Strength tracking is ready'}</h3>
            <p>
              {records.length > 0
                ? 'Progression charts and personal records are available inside Progress.'
                : 'Weight history will appear after your first completed Professional Mode workout.'}
            </p>
          </div>
          <button className="secondary-action" onClick={() => setPage('progress')} type="button">
            View Progress
          </button>
        </section>
      )}
    </div>
  );
}

function getGroupStates(activeWorkout: ActiveWorkout | null) {
  if (!activeWorkout) {
    return workoutSequence.reduce(
      (map, group, index) => ({ ...map, [group.id]: index === 0 ? 'available' : 'future' }),
      {}
    );
  }

  return activeWorkout.groups.reduce((map, group) => ({ ...map, [group.id]: group.status }), {});
}

function getNextSuggestedWorkout(lastWorkout?: CompletedWorkout) {
  if (!lastWorkout) return 'This week';

  const date = new Date(lastWorkout.completedAt);
  date.setDate(date.getDate() + 7);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}
