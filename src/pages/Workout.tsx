import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Info,
  Pause,
  Play,
  SkipForward,
  TimerReset,
  Trophy,
  Undo2
} from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import type { ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';
import MuscleBodyMap from '../components/MuscleBodyMap';
import { getExerciseMedia } from '../data/machineImages';
import { workoutSequence } from '../data/workoutPlan';
import {
  completeMuscleGroup,
  completeSetInWorkout,
  finishActiveWorkout,
  getCurrentGroup,
  getElapsedMinutes,
  getExercise,
  getGroup,
  getNextIncompleteExercise,
  getRestTimerRemaining,
  getWorkoutTotals,
  pauseRestTimer,
  resetRestTimer,
  startRestTimer,
  undoLastSetInWorkout,
  updateSetDraftInWorkout
} from '../domain/workout';
import { getPreviousResult } from '../domain/records';
import type {
  ActiveWorkout,
  CompletedWorkout,
  FocusGroupId,
  Page,
  PersonalRecord,
  Settings,
  WorkoutExercise,
  WorkoutMuscleGroup
} from '../types';

type WorkoutProps = {
  activeWorkout: ActiveWorkout | null;
  records: PersonalRecord[];
  settings: Settings;
  setActiveWorkout: Dispatch<SetStateAction<ActiveWorkout | null>>;
  setPage: (page: Page) => void;
  setRecords: Dispatch<SetStateAction<PersonalRecord[]>>;
  setWorkoutHistory: Dispatch<SetStateAction<CompletedWorkout[]>>;
  startWorkout: () => void;
};

type WorkoutView = 'map' | 'group' | 'exercise' | 'summary';

function ExercisePhotoPair({
  exerciseId,
  exerciseName,
  large = false,
  machine
}: {
  exerciseId: string;
  exerciseName: string;
  large?: boolean;
  machine: string;
}) {
  const media = getExerciseMedia(exerciseId);

  if (!media) return null;

  return (
    <figure className={large ? 'exercise-photo-pair large' : 'exercise-photo-pair'}>
      <span className="exercise-photo-frame">
        <img
          alt={`Start position for ${exerciseName} on ${machine}`}
          decoding="async"
          loading={large ? 'eager' : 'lazy'}
          src={media.start.path}
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
        <span>Start</span>
      </span>
      <span className="exercise-photo-frame">
        <img
          alt={`Finish position for ${exerciseName} on ${machine}`}
          decoding="async"
          loading={large ? 'eager' : 'lazy'}
          src={media.finish.path}
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
        <span>Finish</span>
      </span>
    </figure>
  );
}

export default function Workout({
  activeWorkout,
  records,
  settings,
  setActiveWorkout,
  setPage,
  setRecords,
  setWorkoutHistory,
  startWorkout
}: WorkoutProps) {
  const currentGroup = activeWorkout ? getCurrentGroup(activeWorkout) : undefined;
  const [view, setView] = useState<WorkoutView>('map');
  const [selectedGroupId, setSelectedGroupId] = useState<FocusGroupId>(currentGroup?.id ?? 'legs');
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | undefined>(activeWorkout?.currentExerciseId);
  const [, setTimerTick] = useState(0);

  useEffect(() => {
    if (!currentGroup) return;
    setSelectedGroupId((current) => (getGroup(activeWorkout!, current) ? current : currentGroup.id));
  }, [activeWorkout, currentGroup]);

  useEffect(() => {
    if (!activeWorkout?.restTimer.isRunning) return;

    const timer = window.setInterval(() => {
      setTimerTick((value) => value + 1);
      if (getRestTimerRemaining(activeWorkout.restTimer) <= 0) {
        updateWorkout((workout) => ({
          ...workout,
          restTimer: {
            ...pauseRestTimer(workout.restTimer),
            remainingSeconds: 0
          }
        }));
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [activeWorkout?.restTimer]);

  const totals = activeWorkout ? getWorkoutTotals(activeWorkout) : undefined;
  const groupStates = useMemo(
    () => activeWorkout?.groups.reduce((map, group) => ({ ...map, [group.id]: group.status }), {}) ?? {},
    [activeWorkout]
  );
  const previewGroupStates = useMemo(
    () =>
      workoutSequence.reduce(
        (map, group, index) => ({
          ...map,
          [group.id]: index === 0 ? 'current' : 'future'
        }),
        {} as Record<FocusGroupId, WorkoutMuscleGroup['status']>
      ),
    []
  );
  const selectedGroup = activeWorkout ? getGroup(activeWorkout, selectedGroupId) : undefined;
  const selectedExercise = activeWorkout ? getExercise(activeWorkout, selectedExerciseId) : undefined;
  const previewGroup = workoutSequence.find((group) => group.id === selectedGroupId) ?? workoutSequence[0];
  const visibleWorkoutGroup = selectedGroup ?? currentGroup;
  const elapsedMinutes = activeWorkout ? getElapsedMinutes(activeWorkout.startedAt) : 0;
  const allGroupsComplete = Boolean(activeWorkout && activeWorkout.groups.every((group) => group.status === 'completed'));

  useEffect(() => {
    if (allGroupsComplete && view !== 'summary') {
      setView('summary');
    }
  }, [allGroupsComplete, view]);

  function updateWorkout(mapper: (workout: ActiveWorkout) => ActiveWorkout) {
    setActiveWorkout((current) => (current ? mapper(current) : current));
  }

  function selectGroup(groupId: FocusGroupId) {
    if (!activeWorkout) {
      if ((previewGroupStates[groupId] ?? 'future') === 'future') return;
      setSelectedGroupId(groupId);
      setView('map');
      return;
    }

    const group = getGroup(activeWorkout, groupId);
    if (!group || group.status === 'future') return;

    setSelectedGroupId(groupId);
    setSelectedExerciseId(getNextIncompleteExercise(group)?.id);
    setView('map');
  }

  function openExercise(exercise: WorkoutExercise) {
    setSelectedExerciseId(exercise.id);
    updateWorkout((workout) => ({ ...workout, currentExerciseId: exercise.id }));
    setView('exercise');
  }

  function completeSet(exercise: WorkoutExercise) {
    const currentSet = exercise.sets.find((set) => !set.done);
    if (!currentSet || !activeWorkout) return;

    updateWorkout((workout) => ({
      ...completeSetInWorkout(workout, exercise.id, currentSet.id, {
        reps: currentSet.reps,
        weight: currentSet.weight
      }),
      restTimer: startRestTimer(settings.restTimerSeconds, exercise.id)
    }));
  }

  function updateCurrentSet(exercise: WorkoutExercise, reps?: number, weight?: number) {
    const currentSet = exercise.sets.find((set) => !set.done);
    if (!currentSet) return;

    updateWorkout((workout) =>
      updateSetDraftInWorkout(workout, exercise.id, currentSet.id, {
        ...(typeof reps === 'number' ? { reps } : {}),
        ...(typeof weight === 'number' ? { weight } : {})
      })
    );
  }

  function undoLastSet(exercise: WorkoutExercise) {
    updateWorkout((workout) => undoLastSetInWorkout(workout, exercise.id));
  }

  function finishGroup(group: WorkoutMuscleGroup) {
    updateWorkout((workout) => completeMuscleGroup(workout, group.id));
    const index = workoutSequence.findIndex((item) => item.id === group.id);
    const next = workoutSequence[index + 1];
    setSelectedGroupId(next?.id ?? group.id);
    setSelectedExerciseId(undefined);
    setView(next ? 'map' : 'summary');
  }

  function finishWorkout() {
    if (!activeWorkout) return;

    const result = finishActiveWorkout(activeWorkout, records, settings.mode);
    setWorkoutHistory((current) => [result.completedWorkout, ...current]);
    setRecords(result.records);
    setActiveWorkout(null);
    setPage('dashboard');
  }

  function pauseTimer() {
    updateWorkout((workout) => ({ ...workout, restTimer: pauseRestTimer(workout.restTimer) }));
  }

  function resumeTimer() {
    updateWorkout((workout) => ({
      ...workout,
      restTimer: {
        ...workout.restTimer,
        isRunning: true,
        lastStartedAt: new Date().toISOString()
      }
    }));
  }

  function resetTimer() {
    updateWorkout((workout) => ({ ...workout, restTimer: resetRestTimer(settings.restTimerSeconds) }));
  }

  if (!activeWorkout) {
    return (
      <div className="stack workout-start-screen">
        <section className="primary-workout-card">
          <div className="primary-workout-copy">
            <span className="mode-pill">{settings.mode === 'professional' ? 'Professional Mode' : 'Simple Mode'}</span>
            <h2>Start your full-body workout</h2>
            <p>
              Follow the highlighted body map from Legs through Core. Every set is saved locally as soon as you complete it.
            </p>
          </div>
          <MuscleBodyMap
            currentGroupId="legs"
            groupStates={previewGroupStates}
            onSelectGroup={selectGroup}
            selectedGroupId={selectedGroupId}
            showLegend={false}
          />
          <button className="primary-action wide" data-testid="home-start-workout" onClick={startWorkout} type="button">
            Start Workout
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </section>

        <PlannedGroupPreview group={previewGroup} onStartWorkout={startWorkout} />

        <section className="sequence-card">
          {workoutSequence.map((group, index) => (
            <article key={group.id}>
              <span>{index + 1}</span>
              <div>
                <strong>{group.label}</strong>
                <small>{group.exercises.length} exercises · {group.estimatedMinutes} min</small>
              </div>
            </article>
          ))}
        </section>
      </div>
    );
  }

  if (view === 'summary') {
    return (
      <WorkoutSummaryView
        activeWorkout={activeWorkout}
        mode={settings.mode}
        onBack={() => setView('map')}
        onFinish={finishWorkout}
      />
    );
  }

  if (view === 'exercise' && selectedExercise && selectedGroup) {
    return (
      <ExerciseExecution
        exercise={selectedExercise}
        group={selectedGroup}
        mode={settings.mode}
        onBack={() => setView('group')}
        onCompleteSet={() => completeSet(selectedExercise)}
        onNext={() => setView('group')}
        onResetTimer={resetTimer}
        onResumeTimer={resumeTimer}
        onPauseTimer={pauseTimer}
        onUndo={() => undoLastSet(selectedExercise)}
        onUpdateSet={updateCurrentSet}
        previousRecord={getPreviousResult(records, selectedExercise.name)}
        restRemaining={getRestTimerRemaining(activeWorkout.restTimer)}
        restTimer={activeWorkout.restTimer}
        unit={settings.unit}
      />
    );
  }

  if (view === 'group' && selectedGroup) {
    return (
      <MuscleGroupDetail
        group={selectedGroup}
        mode={settings.mode}
        onBack={() => setView('map')}
        onCompleteGroup={() => finishGroup(selectedGroup)}
        onOpenExercise={openExercise}
        records={records}
        unit={settings.unit}
      />
    );
  }

  return (
    <div className="stack workout-map-screen">
      <section className="live-workout">
        <div className="live-workout-copy">
          <div>
            <p className="eyebrow">Guided Workout</p>
            <h2>{currentGroup?.label ?? 'Full Body'} is active</h2>
          </div>
          <span>
            {totals?.completedGroups ?? 0} of {totals?.groups ?? workoutSequence.length} muscle groups complete
          </span>
        </div>
        <div className="workout-progress-track" aria-label={`${totals?.percent ?? 0}% workout complete`}>
          <span style={{ width: `${totals?.percent ?? 0}%` }} />
        </div>
        <div className="workout-progress-meta">
          <span>{elapsedMinutes} min elapsed</span>
          <strong>{totals?.percent ?? 0}%</strong>
        </div>
      </section>

      <section className="body-panel guided-body-panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Body Map</p>
            <h3>Tap the highlighted region</h3>
          </div>
          <span className="focus-pill">{visibleWorkoutGroup?.label ?? currentGroup?.label ?? 'Legs'}</span>
        </div>
        <MuscleBodyMap
          currentGroupId={currentGroup?.id ?? 'legs'}
          groupStates={groupStates}
          onSelectGroup={selectGroup}
          selectedGroupId={visibleWorkoutGroup?.id ?? currentGroup?.id ?? 'legs'}
        />
      </section>

      {visibleWorkoutGroup && (
        <MuscleGroupDetail
          group={visibleWorkoutGroup}
          mode={settings.mode}
          onCompleteGroup={() => finishGroup(visibleWorkoutGroup)}
          onOpenExercise={openExercise}
          records={records}
          showBackLink={false}
          unit={settings.unit}
        />
      )}

      <section className="sequence-card">
        {activeWorkout.groups.map((group, index) => (
          <button
            className={`sequence-row ${group.status}`}
            disabled={group.status === 'future'}
            key={group.id}
            onClick={() => selectGroup(group.id)}
            type="button"
          >
            <span>{group.status === 'completed' ? <Check size={16} /> : index + 1}</span>
            <div>
              <strong>{group.label}</strong>
              <small>
                {group.exercises.filter((exercise) => exercise.completed).length} of {group.exercises.length} exercises
              </small>
            </div>
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        ))}
      </section>
    </div>
  );
}

function PlannedGroupPreview({
  group,
  onStartWorkout
}: {
  group: (typeof workoutSequence)[number];
  onStartWorkout: () => void;
}) {
  return (
    <section className="section-block group-hero">
      <div>
        <p className="eyebrow">Exercise Preview</p>
        <h2>{group.label}</h2>
        <p>{group.summary}</p>
      </div>

      <div className="exercise-list">
        {group.exercises.map((exercise) => (
          <article className="exercise-list-card" key={exercise.id}>
            <ExercisePhotoPair exerciseId={exercise.id} exerciseName={exercise.name} machine={exercise.machine} />
            <div>
              <span>{exercise.machine}</span>
              <h3>{exercise.name}</h3>
              <p>{exercise.targetMuscles.join(' / ')}</p>
              <small>
                0 of {exercise.sets} sets · target {exercise.reps} reps
              </small>
            </div>
            <button className="secondary-action" onClick={onStartWorkout} type="button">
              Start Workout
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

function MuscleGroupDetail({
  group,
  mode,
  onBack,
  onCompleteGroup,
  onOpenExercise,
  records,
  showBackLink = true,
  unit
}: {
  group: WorkoutMuscleGroup;
  mode: Settings['mode'];
  onBack?: () => void;
  onCompleteGroup: () => void;
  onOpenExercise: (exercise: WorkoutExercise) => void;
  records: PersonalRecord[];
  showBackLink?: boolean;
  unit: Settings['unit'];
}) {
  const complete = group.exercises.every((exercise) => exercise.completed);

  return (
    <div className="stack group-detail-screen">
      {showBackLink && onBack && (
        <button className="back-link" onClick={onBack} type="button">
          <ArrowLeft size={18} aria-hidden="true" />
          Body Map
        </button>
      )}

      <section className="section-block group-hero">
        <div>
          <p className="eyebrow">Muscle Group</p>
          <h2>{group.label}</h2>
          <p>{group.summary}</p>
        </div>
        <span className={`status-pill ${group.status}`}>{group.status}</span>
      </section>

      <div className="exercise-list">
        {group.exercises.map((exercise) => {
          const completedSets = exercise.sets.filter((set) => set.done).length;
          const previous = getPreviousResult(records, exercise.name);

          return (
            <article className={exercise.completed ? 'exercise-list-card complete' : 'exercise-list-card'} key={exercise.id}>
              <ExercisePhotoPair
                exerciseId={exercise.templateId}
                exerciseName={exercise.name}
                machine={exercise.machine}
              />
              <div>
                <span>{exercise.machine}</span>
                <h3>{exercise.name}</h3>
                <p>{exercise.targetMuscles.join(' / ')}</p>
                <small>
                  {completedSets} of {exercise.sets.length} sets · target {exercise.sets[0]?.targetReps ?? 10} reps
                </small>
                {mode === 'professional' && (
                  <small>
                    Previous:{' '}
                    {previous
                      ? `${previous.currentWeight} ${unit} · ${
                          previous.history.length > 0 ? previous.history[previous.history.length - 1]?.reps ?? '-' : '-'
                        } reps`
                      : 'No previous result'}
                  </small>
                )}
              </div>
              <button className="secondary-action" onClick={() => onOpenExercise(exercise)} type="button">
                {exercise.completed ? 'Review' : completedSets > 0 ? 'Continue' : 'Begin'}
              </button>
            </article>
          );
        })}
      </div>

      {complete && group.status !== 'completed' && (
        <section className="completion-card">
          <CheckCircle2 size={28} aria-hidden="true" />
          <div>
            <h3>{group.label} complete</h3>
            <p>Confirm this muscle group to return to the body map and highlight the next group.</p>
          </div>
          <button className="primary-action wide" onClick={onCompleteGroup} type="button">
            Complete Muscle Group
          </button>
        </section>
      )}
    </div>
  );
}

function ExerciseExecution({
  exercise,
  group,
  mode,
  onBack,
  onCompleteSet,
  onNext,
  onPauseTimer,
  onResetTimer,
  onResumeTimer,
  onUndo,
  onUpdateSet,
  previousRecord,
  restRemaining,
  restTimer,
  unit
}: {
  exercise: WorkoutExercise;
  group: WorkoutMuscleGroup;
  mode: Settings['mode'];
  onBack: () => void;
  onCompleteSet: () => void;
  onNext: () => void;
  onPauseTimer: () => void;
  onResetTimer: () => void;
  onResumeTimer: () => void;
  onUndo: () => void;
  onUpdateSet: (exercise: WorkoutExercise, reps?: number, weight?: number) => void;
  previousRecord?: PersonalRecord;
  restRemaining: number;
  restTimer: ActiveWorkout['restTimer'];
  unit: Settings['unit'];
}) {
  const currentSet = exercise.sets.find((set) => !set.done);
  const completedSets = exercise.sets.filter((set) => set.done).length;
  const complete = exercise.sets.every((set) => set.done);
  const previousPoint = previousRecord?.history.length ? previousRecord.history[previousRecord.history.length - 1] : undefined;

  return (
    <div className="stack exercise-execution-screen">
      <button className="back-link" onClick={onBack} type="button">
        <ArrowLeft size={18} aria-hidden="true" />
        {group.label}
      </button>

      <section className="exercise-execution-card">
        <div className="machine-photo large">
          <ExercisePhotoPair
            exerciseId={exercise.templateId}
            exerciseName={exercise.name}
            large
            machine={exercise.machine}
          />
        </div>

        <div className="exercise-title-row">
          <div>
            <p className="eyebrow">Exercise</p>
            <h2>{exercise.name}</h2>
            <span>{exercise.targetMuscles.join(' / ')}</span>
          </div>
          <strong>
            {completedSets}/{exercise.sets.length}
          </strong>
        </div>

        <details className="instruction-panel">
          <summary>
            <Info size={18} aria-hidden="true" />
            Exercise Instructions
          </summary>
          <dl>
            <div>
              <dt>Setup</dt>
              <dd>{exercise.instructions.setup}</dd>
            </div>
            <div>
              <dt>Movement</dt>
              <dd>{exercise.instructions.movement}</dd>
            </div>
            <div>
              <dt>Breathing</dt>
              <dd>{exercise.instructions.breathing}</dd>
            </div>
            <div>
              <dt>Safety</dt>
              <dd>{exercise.instructions.safety}</dd>
            </div>
            <div>
              <dt>Avoid</dt>
              <dd>{exercise.instructions.avoid}</dd>
            </div>
          </dl>
        </details>

        {mode === 'professional' && (
          <section className="previous-result">
            <Trophy size={18} aria-hidden="true" />
            <div>
              <span>Previous Result</span>
              <strong>
                {previousRecord
                  ? `${previousRecord.currentWeight} ${unit} · ${previousPoint?.reps ?? '-'} reps`
                  : 'No previous result'}
              </strong>
              <small>{previousRecord ? `Best: ${previousRecord.bestWeight} ${unit}` : 'Your first result will be saved here.'}</small>
            </div>
          </section>
        )}

        <section className="set-execution">
          {currentSet ? (
            <>
              <div className="set-counter">
                <span>Current set</span>
                <strong>
                  Set {completedSets + 1} of {exercise.sets.length}
                </strong>
              </div>
              <div className={mode === 'professional' ? 'set-input-grid professional' : 'set-input-grid'}>
                <label>
                  Repetitions Completed
                  <input
                    inputMode="numeric"
                    min={0}
                    onChange={(event) => onUpdateSet(exercise, Number(event.target.value))}
                    type="number"
                    value={currentSet.reps}
                  />
                </label>
                {mode === 'professional' && (
                  <label>
                    Weight ({unit})
                    <input
                      inputMode="decimal"
                      min={0}
                      onChange={(event) => onUpdateSet(exercise, undefined, Number(event.target.value))}
                      step={0.5}
                      type="number"
                      value={currentSet.weight ?? 0}
                    />
                  </label>
                )}
              </div>
              <button className="primary-action wide" onClick={onCompleteSet} type="button">
                Complete Set
                <Check size={18} aria-hidden="true" />
              </button>
            </>
          ) : (
            <div className="exercise-complete-panel">
              <CheckCircle2 size={28} aria-hidden="true" />
              <h3>Exercise complete</h3>
              <p>Return to the muscle group and continue with the next exercise.</p>
              <button className="primary-action wide" onClick={onNext} type="button">
                Next Exercise
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          )}

          <button className="text-action" disabled={completedSets === 0} onClick={onUndo} type="button">
            <Undo2 size={16} aria-hidden="true" />
            Undo Last Set
          </button>
        </section>

        <section className="timer-card">
          <div>
            <p className="eyebrow">Rest Timer</p>
            <strong>{formatTimer(restRemaining)}</strong>
          </div>
          <div className="timer-actions">
            <button onClick={restTimer.isRunning ? onPauseTimer : onResumeTimer} type="button" title="Pause or resume timer">
              {restTimer.isRunning ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button onClick={onResetTimer} type="button" title="Reset timer">
              <TimerReset size={18} />
            </button>
            <button onClick={onPauseTimer} type="button" title="Skip rest timer">
              <SkipForward size={18} />
            </button>
          </div>
        </section>

        <div className="set-history-strip" aria-label="Completed sets">
          {exercise.sets.map((set, index) => (
            <span className={set.done ? 'done' : ''} key={set.id}>
              {index + 1}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}

function WorkoutSummaryView({
  activeWorkout,
  mode,
  onBack,
  onFinish
}: {
  activeWorkout: ActiveWorkout;
  mode: Settings['mode'];
  onBack: () => void;
  onFinish: () => void;
}) {
  const totals = getWorkoutTotals(activeWorkout);
  const duration = getElapsedMinutes(activeWorkout.startedAt);

  return (
    <div className="stack workout-summary-screen">
      <button className="back-link" onClick={onBack} type="button">
        <ArrowLeft size={18} aria-hidden="true" />
        Body Map
      </button>

      <section className="summary-hero">
        <CheckCircle2 size={34} aria-hidden="true" />
        <div>
          <p className="eyebrow">Workout Summary</p>
          <h2>Full Body complete</h2>
          <p>Review the session before saving it to Progress.</p>
        </div>
      </section>

      <section className="summary-grid">
        <SummaryMetric icon={<Clock3 size={18} />} label="Duration" value={`${duration} min`} />
        <SummaryMetric label="Muscle Groups" value={`${totals.completedGroups}/${totals.groups}`} />
        <SummaryMetric label="Exercises" value={`${totals.completedExercises}`} />
        <SummaryMetric label="Sets" value={`${totals.completedSets}`} />
        <SummaryMetric label="Repetitions" value={`${totals.reps}`} />
        {mode === 'professional' && <SummaryMetric label="Volume" value={`${Math.round(totals.totalVolume)}`} />}
      </section>

      <button className="primary-action wide" onClick={onFinish} type="button">
        Finish Workout
        <Check size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

function SummaryMetric({ icon, label, value }: { icon?: ReactNode; label: string; value: string }) {
  return (
    <article className="summary-metric">
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function formatTimer(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
