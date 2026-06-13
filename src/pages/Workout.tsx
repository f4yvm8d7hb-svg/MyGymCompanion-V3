import { Check, ChevronUp, Dumbbell, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useEffect, useMemo, useState } from 'react';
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
  const sets: ExerciseSet[] = Array.from({ length: template.sets }, (_, index) => ({
    id: createId(),
    weight: template.startWeight,
    reps: template.reps,
    done: index === 0
  }));

  return {
    id: createId(),
    name: template.name,
    machine: template.machine,
    sets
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
        strongestByExercise
          .reduce((nextRecords, record) => upsertStrengthRecord(nextRecords, record.exercise, record.weight, today), current)
      );
    }

    setWorkouts((current) =>
      current.map((workout) =>
        workout.id === activeWorkout.id
          ? {
              ...workout,
              durationMinutes: Math.max(35, workout.exercises.length * 12),
              completed: true
            }
          : workout
      )
    );
    setTimerRunning(false);
  }

  const displayedExercises = activeWorkout?.exercises ?? plan.exercises.map(buildExercise);
  const completedSets = displayedExercises.flatMap((exercise) => exercise.sets).filter((set) => set.done).length;
  const totalSets = displayedExercises.flatMap((exercise) => exercise.sets).length;

  return (
    <div className="stack">
      <section className="live-workout">
        <div>
          <p className="eyebrow">Live Workout</p>
          <h2>{plan.label} Focus</h2>
          <span>
            {completedSets} of {totalSets} sets complete
          </span>
        </div>
        <button className="icon-action" onClick={finishWorkout} type="button" title="Finish workout">
          <Check size={22} />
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

      {displayedExercises.map((exercise) => (
        <section className="exercise-card" key={exercise.id}>
          <div className="machine-placeholder">
            <Dumbbell size={28} />
            <div>
              <strong>{exercise.machine}</strong>
              <span>Machine image placeholder</span>
            </div>
          </div>
          <div className="exercise-heading">
            <div>
              <p className="eyebrow">Exercise</p>
              <h3>{exercise.name}</h3>
            </div>
            <button className="mini-action" onClick={() => addSet(exercise)} type="button">
              <Plus size={16} />
              Set
            </button>
          </div>

          <div className="set-list">
            {exercise.sets.map((set, index) => (
              <article className={set.done ? 'set-row complete' : 'set-row'} key={set.id}>
                <label className="check-label" title="Mark set complete">
                  <input
                    checked={set.done}
                    onChange={(event) => {
                      updateSet(exercise.id, set.id, { done: event.target.checked });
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
                    onChange={(event) => updateSet(exercise.id, set.id, { reps: Number(event.target.value) })}
                    type="number"
                    value={set.reps}
                  />
                </label>
                <label>
                  Weight ({settings.unit})
                  <input
                    inputMode="decimal"
                    min={0}
                    onChange={(event) => updateSet(exercise.id, set.id, { weight: Number(event.target.value) })}
                    step={0.5}
                    type="number"
                    value={set.weight}
                  />
                </label>
                <div className="weight-buttons" aria-label="Add weight">
                  <button onClick={() => adjustWeight(exercise.id, set, 2.5)} type="button">
                    <ChevronUp size={14} />
                    +2.5kg
                  </button>
                  <button onClick={() => adjustWeight(exercise.id, set, 5)} type="button">
                    <ChevronUp size={14} />
                    +5kg
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
