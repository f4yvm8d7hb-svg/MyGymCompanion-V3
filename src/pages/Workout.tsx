import { ArrowRight, Check, ChevronUp, Pause, Play, Plus, RotateCcw, Target } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import MuscleBodyMap from '../components/MuscleBodyMap';
import { getExerciseTargets, getMachineImage } from '../data/machineImages';
import { getMusclePlan, muscleGroups } from '../data/muscles';
import { upsertStrengthRecord } from '../domain/records';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { Exercise, ExerciseSet, MuscleGroup, PersonalRecord, Settings, WorkoutSession } from '../types';

type WorkoutProps = {
  selectedMuscle: MuscleGroup;
  setSelectedMuscle: Dispatch<SetStateAction<MuscleGroup>>;
  settings: Settings;
  workouts: WorkoutSession[];
  setWorkouts: Dispatch<SetStateAction<WorkoutSession[]>>;
  setRecords: Dispatch<SetStateAction<PersonalRecord[]>>;
};

const createId = () => crypto.randomUUID();

function buildExercise(template: ReturnType<typeof getMusclePlan>['exercises'][number]): Exercise {
  return {
    id: createId(),
    name: template.name,
    machine: template.machine,
    sets: Array.from({ length: template.sets }, () => ({
      id: createId(),
      weight: template.startWeight,
      reps: template.reps,
      done: false
    }))
  };
}

function buildSession(muscle: MuscleGroup): WorkoutSession {
  const plan = getMusclePlan(muscle);

  return {
    id: createId(),
    title: `${plan.label} Focus`,
    muscleGroup: muscle,
    startedAt: new Date().toISOString().slice(0, 10),
    durationMinutes: 0,
    completed: false,
    guidedStarted: false,
    currentExerciseIndex: 0,
    exercises: plan.exercises.map(buildExercise)
  };
}

export default function Workout({
  selectedMuscle,
  setSelectedMuscle,
  settings,
  workouts,
  setWorkouts,
  setRecords
}: WorkoutProps) {
  const plan = getMusclePlan(selectedMuscle);
  const exerciseRef = useRef<HTMLElement>(null);
  const [pendingNextIndex, setPendingNextIndex] = useState<number | null>(null);
  const [restTimers, setRestTimers] = useLocalStorage<Record<MuscleGroup, number>>('mgc.restTimers', {
    chest: settings.restTimerSeconds,
    shoulders: settings.restTimerSeconds,
    biceps: settings.restTimerSeconds,
    forearms: settings.restTimerSeconds,
    abs: settings.restTimerSeconds,
    obliques: settings.restTimerSeconds,
    quadriceps: settings.restTimerSeconds,
    trapezius: settings.restTimerSeconds,
    rearDeltoids: settings.restTimerSeconds,
    triceps: settings.restTimerSeconds,
    lats: settings.restTimerSeconds,
    lowerBack: settings.restTimerSeconds,
    glutes: settings.restTimerSeconds,
    hamstrings: settings.restTimerSeconds,
    calves: settings.restTimerSeconds
  });
  const [timerRunning, setTimerRunning] = useState(false);
  const restRemaining = restTimers[selectedMuscle] ?? settings.restTimerSeconds;

  const activeWorkout = useMemo(
    () => workouts.find((workout) => !workout.completed && workout.muscleGroup === selectedMuscle),
    [selectedMuscle, workouts]
  );

  useEffect(() => {
    if (activeWorkout) return;

    setWorkouts((current) => {
      const existing = current.find((workout) => !workout.completed && workout.muscleGroup === selectedMuscle);
      return existing ? current : [buildSession(selectedMuscle), ...current];
    });
  }, [activeWorkout, selectedMuscle, setWorkouts]);

  useEffect(() => {
    if (!timerRunning || restRemaining <= 0) return;

    const timer = window.setInterval(() => {
      setRestTimers((current) => ({
        ...current,
        [selectedMuscle]: Math.max(0, (current[selectedMuscle] ?? settings.restTimerSeconds) - 1)
      }));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [restRemaining, selectedMuscle, setRestTimers, settings.restTimerSeconds, timerRunning]);

  const currentExerciseIndex = Math.min(
    activeWorkout?.currentExerciseIndex ?? 0,
    Math.max(0, (activeWorkout?.exercises.length ?? 1) - 1)
  );
  const activeExercise = activeWorkout?.exercises[currentExerciseIndex];
  const nextExercise = activeWorkout?.exercises[currentExerciseIndex + 1];
  const activeExerciseComplete = Boolean(
    activeExercise && activeExercise.sets.length > 0 && activeExercise.sets.every((set) => set.done)
  );

  useEffect(() => {
    if (
      !activeWorkout?.guidedStarted ||
      !activeExerciseComplete ||
      !nextExercise ||
      pendingNextIndex !== null
    ) {
      return;
    }

    setPendingNextIndex(currentExerciseIndex + 1);
  }, [
    activeExerciseComplete,
    activeWorkout?.guidedStarted,
    currentExerciseIndex,
    nextExercise,
    pendingNextIndex
  ]);

  useEffect(() => {
    if (!activeExerciseComplete && pendingNextIndex !== null) {
      setPendingNextIndex(null);
    }
  }, [activeExerciseComplete, pendingNextIndex]);

  useEffect(() => {
    if (pendingNextIndex === null || !activeWorkout) return;

    const timer = window.setTimeout(() => {
      setWorkouts((current) =>
        current.map((workout) =>
          workout.id === activeWorkout.id
            ? { ...workout, currentExerciseIndex: pendingNextIndex }
            : workout
        )
      );
      setPendingNextIndex(null);
    }, 900);

    return () => window.clearTimeout(timer);
  }, [activeWorkout, pendingNextIndex, setWorkouts]);

  useEffect(() => {
    if (!activeWorkout?.guidedStarted) return;

    exerciseRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [activeWorkout?.guidedStarted, currentExerciseIndex]);

  function updateActiveWorkout(patch: Partial<WorkoutSession>) {
    if (!activeWorkout) return;
    setWorkouts((current) =>
      current.map((workout) => (workout.id === activeWorkout.id ? { ...workout, ...patch } : workout))
    );
  }

  function updateSet(exerciseId: string, setId: string, patch: Partial<ExerciseSet>) {
    if (!activeWorkout) return;

    setWorkouts((current) =>
      current.map((workout) =>
        workout.id === activeWorkout.id
          ? {
              ...workout,
              exercises: workout.exercises.map((exercise) =>
                exercise.id === exerciseId
                  ? {
                      ...exercise,
                      sets: exercise.sets.map((set) => (set.id === setId ? { ...set, ...patch } : set))
                    }
                  : exercise
              )
            }
          : workout
      )
    );
  }

  function adjustWeight(exerciseId: string, set: ExerciseSet, amount: number) {
    updateSet(exerciseId, set.id, { weight: Math.max(0, Number((set.weight + amount).toFixed(1))) });
  }

  function addSet(exercise: Exercise) {
    if (!activeWorkout) return;

    const lastSet = exercise.sets.length > 0 ? exercise.sets[exercise.sets.length - 1] : undefined;
    setWorkouts((current) =>
      current.map((workout) =>
        workout.id === activeWorkout.id
          ? {
              ...workout,
              exercises: workout.exercises.map((item) =>
                item.id === exercise.id
                  ? {
                      ...item,
                      sets: [
                        ...item.sets,
                        {
                          id: createId(),
                          weight: lastSet?.weight ?? 0,
                          reps: lastSet?.reps ?? 8,
                          done: false
                        }
                      ]
                    }
                  : item
              )
            }
          : workout
      )
    );
    resetTimer(true);
  }

  function resetTimer(start = false) {
    setRestTimers((current) => ({ ...current, [selectedMuscle]: settings.restTimerSeconds }));
    setTimerRunning(start);
  }

  function finishWorkout() {
    if (!activeWorkout) return;

    const completed = activeWorkout.exercises.flatMap((item) =>
      item.sets
        .filter((set) => set.done)
        .map((set) => ({ exercise: item.name, weight: set.weight, reps: set.reps }))
    );

    if (completed.length > 0) {
      const today = new Date().toISOString().slice(0, 10);
      const strongestByExercise = Array.from(
        completed.reduce((byExercise, record) => {
          const existing = byExercise.get(record.exercise);
          if (!existing || record.weight > existing.weight) byExercise.set(record.exercise, record);
          return byExercise;
        }, new Map<string, { exercise: string; weight: number; reps: number }>())
      ).map(([, record]) => record);

      setRecords((current) =>
        strongestByExercise.reduce(
          (nextRecords, record) => upsertStrengthRecord(nextRecords, record.exercise, record.weight, today),
          current
        )
      );
    }

    updateActiveWorkout({
      durationMinutes: Math.max(35, activeWorkout.exercises.length * 12),
      completed: true
    });
    setTimerRunning(false);
  }

  if (!activeWorkout) {
    return (
      <section className="workout-loading">
        <span className="pulse-dot" />
        Preparing your workout
      </section>
    );
  }

  const completedSets = activeWorkout.exercises.flatMap((exercise) => exercise.sets).filter((set) => set.done).length;
  const totalSets = activeWorkout.exercises.flatMap((exercise) => exercise.sets).length;
  const completedExercises = activeWorkout.exercises.filter(
    (exercise) => exercise.sets.length > 0 && exercise.sets.every((set) => set.done)
  ).length;
  const workoutProgress = totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : 0;

  if (!activeWorkout.guidedStarted) {
    return (
      <div className="stack">
        <section className="workout-launch">
          <div className="launch-copy">
            <div>
              <p className="eyebrow">Guided Workout</p>
              <h2>{plan.label} Focus</h2>
              <p>{plan.summary}</p>
            </div>
            <span>{activeWorkout.exercises.length} exercises</span>
          </div>

          <MuscleBodyMap compact selectedMuscle={selectedMuscle} />

          <div className="launch-exercise-list">
            {activeWorkout.exercises.map((exercise, index) => (
              <div key={exercise.id}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <strong>{exercise.name}</strong>
                <small>{exercise.sets.length} sets</small>
              </div>
            ))}
          </div>

          <button
            className="primary-action wide"
            data-testid="start-guided-workout"
            onClick={() => updateActiveWorkout({ guidedStarted: true, currentExerciseIndex: 0 })}
            type="button"
          >
            <Play size={19} />
            Start Workout
          </button>
        </section>

        <section className="muscle-tabs" aria-label="Muscle group">
          {muscleGroups.map((group) => (
            <button
              className={selectedMuscle === group.id ? 'tab-pill active' : 'tab-pill'}
              key={group.id}
              onClick={() => setSelectedMuscle(group.id)}
              type="button"
            >
              {group.label}
            </button>
          ))}
        </section>
      </div>
    );
  }

  if (!activeExercise) return null;

  const targets = getExerciseTargets(activeExercise.name, selectedMuscle);
  const activeImage = getMachineImage(activeExercise.name, activeExercise.machine, selectedMuscle);

  return (
    <div className="stack guided-workout">
      <section className="live-workout">
        <div className="live-workout-copy">
          <div>
            <p className="eyebrow">Guided Workout</p>
            <h2>{plan.label} Focus</h2>
          </div>
          <span>
            Exercise {currentExerciseIndex + 1} of {activeWorkout.exercises.length}
          </span>
        </div>
        <div className="workout-progress-track" aria-label={`${workoutProgress}% workout complete`}>
          <span style={{ width: `${workoutProgress}%` }} />
        </div>
        <div className="workout-progress-meta">
          <span>{completedExercises} exercises complete</span>
          <strong>{workoutProgress}%</strong>
        </div>
      </section>

      <section className="target-muscle-strip">
        <MuscleBodyMap compact selectedMuscle={selectedMuscle} />
        <div>
          <p className="eyebrow">Target Area</p>
          <h3>{plan.label}</h3>
          <span>{targets.join(' / ')}</span>
        </div>
      </section>

      <section className="timer-card">
        <div>
          <p className="eyebrow">Rest Timer</p>
          <strong>
            {Math.floor(restRemaining / 60)}:{String(restRemaining % 60).padStart(2, '0')}
          </strong>
        </div>
        <div className="timer-actions">
          <button onClick={() => setTimerRunning((current) => !current)} type="button" title="Start or pause timer">
            {timerRunning ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button onClick={() => resetTimer(false)} type="button" title="Reset timer">
            <RotateCcw size={18} />
          </button>
        </div>
      </section>

      <section className="exercise-card guided-exercise-card" data-testid="current-exercise" ref={exerciseRef}>
        <div className="machine-photo">
          <img alt={`${activeExercise.name} machine`} src={activeImage} />
          <div className="machine-photo-overlay">
            <span>{activeExercise.machine}</span>
            <strong>{activeExercise.name}</strong>
          </div>
        </div>

        <div className="exercise-heading">
          <div>
            <p className="eyebrow">
              Exercise {currentExerciseIndex + 1} of {activeWorkout.exercises.length}
            </p>
            <h3>{activeExercise.name}</h3>
          </div>
          <button className="mini-action" onClick={() => addSet(activeExercise)} type="button">
            <Plus size={16} />
            Set
          </button>
        </div>

        <div className="target-tags" aria-label="Target muscles">
          <Target size={16} />
          {targets.map((target) => (
            <span key={target}>{target}</span>
          ))}
        </div>

        <div className="set-list">
          {activeExercise.sets.map((set, index) => (
            <article className={set.done ? 'set-row complete' : 'set-row'} key={set.id}>
              <label className="check-label" title="Mark set complete">
                <input
                  checked={set.done}
                  onChange={(event) => {
                    updateSet(activeExercise.id, set.id, { done: event.target.checked });
                    if (event.target.checked) resetTimer(true);
                  }}
                  type="checkbox"
                />
                <span>{index + 1}</span>
              </label>
              <label>
                Reps
                <input
                  inputMode="numeric"
                  min={0}
                  onChange={(event) => updateSet(activeExercise.id, set.id, { reps: Number(event.target.value) })}
                  type="number"
                  value={set.reps}
                />
              </label>
              <label>
                Weight ({settings.unit})
                <input
                  inputMode="decimal"
                  min={0}
                  onChange={(event) => updateSet(activeExercise.id, set.id, { weight: Number(event.target.value) })}
                  step={0.5}
                  type="number"
                  value={set.weight}
                />
              </label>
              <div className="weight-buttons" aria-label="Add weight">
                <button onClick={() => adjustWeight(activeExercise.id, set, 2.5)} type="button">
                  <ChevronUp size={14} />
                  +2.5kg
                </button>
                <button onClick={() => adjustWeight(activeExercise.id, set, 5)} type="button">
                  <ChevronUp size={14} />
                  +5kg
                </button>
              </div>
            </article>
          ))}
        </div>

        {activeExerciseComplete && !nextExercise && (
          <button className="primary-action wide" onClick={finishWorkout} type="button">
            <Check size={19} />
            Finish Workout
          </button>
        )}
      </section>

      {nextExercise && (
        <section className={pendingNextIndex !== null ? 'next-exercise-card advancing' : 'next-exercise-card'}>
          <img
            alt={`${nextExercise.name} machine`}
            src={getMachineImage(nextExercise.name, nextExercise.machine, selectedMuscle)}
          />
          <div>
            <p className="eyebrow">{pendingNextIndex !== null ? 'Moving Next' : 'Next Exercise'}</p>
            <h3>{nextExercise.name}</h3>
            <span>{nextExercise.sets.length} sets</span>
          </div>
          <ArrowRight size={22} />
        </section>
      )}
    </div>
  );
}
