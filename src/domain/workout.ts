import { workoutSequence } from '../data/workoutPlan';
import { getPreviousResult, upsertStrengthRecord } from './records';
import type {
  ActiveWorkout,
  AppMode,
  CompletedWorkout,
  ExerciseSet,
  FocusGroupId,
  MuscleGroupStatus,
  PersonalRecord,
  PlanDay,
  RestTimerState,
  WorkoutExercise,
  WorkoutMuscleGroup,
  WorkoutSummary
} from '../types';

const createId = () => {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `workout-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};

export function createActiveWorkout(
  mode: AppMode,
  restTimerSeconds: number,
  records: PersonalRecord[],
  planDay?: PlanDay,
  exerciseNotes: Record<string, string> = {}
): ActiveWorkout {
  const now = new Date().toISOString();
  const plannedGroups = planDay
    ? workoutSequence.filter((group) => planDay.muscleGroups.includes(group.id))
    : workoutSequence;

  return {
    id: createId(),
    title: planDay?.name ? `${planDay.name} Workout` : 'Full Body Workout',
    workoutType: 'Full Body',
    startedAt: now,
    modeAtStart: mode,
    currentGroupIndex: 0,
    groups: plannedGroups.map((group, groupIndex) => ({
      id: group.id,
      label: group.label,
      summary: group.summary,
      estimatedMinutes: group.estimatedMinutes,
      regions: group.regions,
      status: groupIndex === 0 ? 'current' : 'future',
      startedAt: groupIndex === 0 ? now : undefined,
      exercises: group.exercises
        .filter((exercise) => !planDay || planDay.exercises.some((item) => item.exerciseId === exercise.id))
        .map((exercise) => {
        const planExercise = planDay?.exercises.find((item) => item.exerciseId === exercise.id);
        const previous = getPreviousResult(records, exercise.name);
        const startWeight = previous?.currentWeight ?? exercise.startWeight;

        return {
          id: createId(),
          templateId: exercise.id,
          name: exercise.name,
          machine: exercise.machine,
          muscleGroup: group.id,
          targetMuscles: exercise.targetMuscles,
          instructions: exercise.instructions,
          completed: false,
          note: exerciseNotes[exercise.id] ?? '',
          repMin: planExercise?.repMin ?? Math.max(1, exercise.reps - 2),
          repMax: planExercise?.repMax ?? exercise.reps,
          restSeconds: planExercise?.restSeconds ?? restTimerSeconds,
          minimumIncrementKg: planExercise?.minimumIncrementKg ?? 2.5,
          sets: Array.from({ length: planExercise?.sets ?? exercise.sets }, () => ({
            id: createId(),
            targetReps: planExercise?.repMax ?? exercise.reps,
            reps: planExercise?.repMax ?? exercise.reps,
            weight: startWeight,
            done: false
          }))
        };
      })
    })),
    restTimer: createRestTimer(restTimerSeconds),
    completed: false
  };
}

export function createRestTimer(durationSeconds: number): RestTimerState {
  return {
    remainingSeconds: durationSeconds,
    durationSeconds,
    isRunning: false
  };
}

export function getCurrentGroup(workout: ActiveWorkout) {
  return workout.groups[Math.min(workout.currentGroupIndex, Math.max(0, workout.groups.length - 1))];
}

export function getGroup(workout: ActiveWorkout, groupId: FocusGroupId) {
  return workout.groups.find((group) => group.id === groupId);
}

export function getExercise(workout: ActiveWorkout, exerciseId?: string) {
  return workout.groups.flatMap((group) => group.exercises).find((exercise) => exercise.id === exerciseId);
}

export function getNextIncompleteExercise(group: WorkoutMuscleGroup) {
  return group.exercises.find((exercise) => !exercise.completed && !exercise.skipped) ?? group.exercises[0];
}

export function getWorkoutTotals(workout: ActiveWorkout | CompletedWorkout) {
  const groups = workout.groups;
  const exercises = groups.flatMap((group) => group.exercises);
  const sets = exercises.flatMap((exercise) => exercise.sets);
  const completedSets = sets.filter((set) => set.done);
  const completedExercises = exercises.filter((exercise) => exercise.completed || exercise.sets.every((set) => set.done));
  const completedGroups = groups.filter((group) => group.status === 'completed');
  const totalVolume = completedSets.reduce((sum, set) => sum + (set.weight ?? 0) * set.reps, 0);

  return {
    groups: groups.length,
    completedGroups: completedGroups.length,
    exercises: exercises.length,
    completedExercises: completedExercises.length,
    sets: sets.length,
    completedSets: completedSets.length,
    reps: completedSets.reduce((sum, set) => sum + set.reps, 0),
    totalVolume,
    percent: sets.length > 0 ? Math.round((completedSets.length / sets.length) * 100) : 0
  };
}

export function getElapsedMinutes(startedAt: string, completedAt?: string) {
  const start = new Date(startedAt).getTime();
  const end = completedAt ? new Date(completedAt).getTime() : Date.now();

  if (!Number.isFinite(start) || !Number.isFinite(end)) return 0;
  return Math.max(0, Math.round((end - start) / 60000));
}

export function getWorkoutStreak(history: CompletedWorkout[], today = new Date()) {
  const completedDates = new Set(history.map((workout) => workout.completedAt.slice(0, 10)));
  const cursor = new Date(today);
  cursor.setHours(12, 0, 0, 0);

  if (!completedDates.has(cursor.toISOString().slice(0, 10))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (completedDates.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function getRestTimerRemaining(timer: RestTimerState) {
  if (!timer.isRunning || !timer.lastStartedAt) return timer.remainingSeconds;

  const elapsed = Math.floor((Date.now() - new Date(timer.lastStartedAt).getTime()) / 1000);
  return Math.max(0, timer.remainingSeconds - Math.max(0, elapsed));
}

export function startRestTimer(durationSeconds: number, exerciseId?: string): RestTimerState {
  return {
    durationSeconds,
    remainingSeconds: durationSeconds,
    isRunning: true,
    lastStartedAt: new Date().toISOString(),
    exerciseId
  };
}

export function pauseRestTimer(timer: RestTimerState): RestTimerState {
  return {
    ...timer,
    remainingSeconds: getRestTimerRemaining(timer),
    isRunning: false,
    lastStartedAt: undefined
  };
}

export function resetRestTimer(durationSeconds: number): RestTimerState {
  return createRestTimer(durationSeconds);
}

export function completeSetInWorkout(
  workout: ActiveWorkout,
  exerciseId: string,
  setId: string,
  patch: Pick<ExerciseSet, 'reps'> & Partial<Pick<ExerciseSet, 'weight'>>
) {
  const completedAt = new Date().toISOString();

  return mapWorkoutExercise(workout, exerciseId, (exercise) => {
    const sets = exercise.sets.map((set) =>
      set.id === setId
        ? {
            ...set,
            ...patch,
            done: true,
            completedAt
          }
        : set
    );
    const completed = sets.every((set) => set.done);

    return {
      ...exercise,
      startedAt: exercise.startedAt ?? completedAt,
      completed,
      completedAt: completed ? completedAt : exercise.completedAt,
      sets
    };
  });
}

export function undoLastSetInWorkout(workout: ActiveWorkout, exerciseId: string) {
  const exercise = getExercise(workout, exerciseId);
  const lastCompleted = exercise ? [...exercise.sets].reverse().find((set) => set.done) : undefined;

  if (!lastCompleted) return workout;

  return mapWorkoutExercise(workout, exerciseId, (item) => ({
    ...item,
    completed: false,
    completedAt: undefined,
    sets: item.sets.map((set) =>
      set.id === lastCompleted.id
        ? {
            ...set,
            done: false,
            completedAt: undefined
          }
        : set
    )
  }));
}

export function updateSetDraftInWorkout(
  workout: ActiveWorkout,
  exerciseId: string,
  setId: string,
  patch: Partial<Pick<ExerciseSet, 'reps' | 'weight'>>
) {
  return mapWorkoutExercise(workout, exerciseId, (exercise) => ({
    ...exercise,
    startedAt: exercise.startedAt ?? new Date().toISOString(),
    sets: exercise.sets.map((set) => (set.id === setId ? { ...set, ...patch } : set))
  }));
}

export function completeMuscleGroup(workout: ActiveWorkout, groupId: FocusGroupId): ActiveWorkout {
  const now = new Date().toISOString();
  const completedIndex = workout.groups.findIndex((group) => group.id === groupId);
  const nextIndex = workout.groups.findIndex((group, index) => index > completedIndex && group.status !== 'completed');

  const groups = workout.groups.map((group, index) => {
    if (group.id === groupId) {
      return {
        ...group,
        status: 'completed' as const,
        completedAt: now
      };
    }

    if (index === nextIndex) {
      return {
        ...group,
        status: 'current' as const,
        startedAt: group.startedAt ?? now
      };
    }

    if (group.status === 'completed') return group;

    return {
      ...group,
      status: (index < nextIndex || nextIndex === -1 ? 'available' : 'future') as MuscleGroupStatus
    };
  });

  return {
    ...workout,
    groups,
    currentGroupIndex: nextIndex === -1 ? workout.groups.length : nextIndex,
    currentExerciseId: nextIndex === -1 ? undefined : getNextIncompleteExercise(groups[nextIndex])?.id
  };
}

export function buildWorkoutSummary(workout: ActiveWorkout): WorkoutSummary {
  const completedAt = new Date().toISOString();
  const totals = getWorkoutTotals(workout);

  return {
    durationMinutes: Math.max(1, getElapsedMinutes(workout.startedAt, completedAt)),
    muscleGroupsCompleted: totals.completedGroups,
    exercisesCompleted: totals.completedExercises,
    totalSets: totals.completedSets,
    totalReps: totals.reps,
    totalVolume: Math.round(totals.totalVolume),
    personalRecords: [],
    completedAt
  };
}

export function finishActiveWorkout(workout: ActiveWorkout, records: PersonalRecord[], mode: AppMode) {
  const summary = buildWorkoutSummary(workout);
  const groups = workout.groups.map((group) => ({
    ...group,
    status: group.status === 'completed' ? group.status : ('skipped' as const)
  }));

  const completedWorkout: CompletedWorkout = {
    id: workout.id,
    title: workout.title,
    workoutType: workout.workoutType,
    startedAt: workout.startedAt,
    completedAt: summary.completedAt,
    mode,
    durationMinutes: summary.durationMinutes,
    groups,
    summary
  };

  let nextRecords = records;
  const achieved: string[] = [];

  if (mode === 'professional') {
    groups
      .flatMap((group) => group.exercises)
      .forEach((exercise) => {
        const bestSet = [...exercise.sets]
          .filter((set) => set.done && typeof set.weight === 'number')
          .sort((a, b) => (b.weight ?? 0) * b.reps - (a.weight ?? 0) * a.reps)[0];

        if (!bestSet || typeof bestSet.weight !== 'number') return;

        const previous = nextRecords.find((record) => record.exercise === exercise.name);
        if (!previous || bestSet.weight > previous.bestWeight) achieved.push(exercise.name);
        nextRecords = upsertStrengthRecord(nextRecords, exercise.name, bestSet.weight, bestSet.reps, summary.completedAt.slice(0, 10));
      });
  }

  return {
    completedWorkout: {
      ...completedWorkout,
      summary: {
        ...summary,
        personalRecords: achieved
      }
    },
    records: nextRecords
  };
}

export function migrateCompletedWorkouts(value: unknown): CompletedWorkout[] {
  if (!Array.isArray(value)) return [];

  return value.filter(isCompletedWorkout);
}

export function normalizeActiveWorkout(value: unknown): ActiveWorkout | null {
  if (!value || typeof value !== 'object') return null;
  const candidate = value as ActiveWorkout;
  if (!Array.isArray(candidate.groups) || typeof candidate.startedAt !== 'string') return null;

  return {
    ...candidate,
    workoutType: 'Full Body',
    currentGroupIndex: Number(candidate.currentGroupIndex) || 0,
    restTimer: candidate.restTimer ?? createRestTimer(90),
    completed: Boolean(candidate.completed),
    groups: candidate.groups.map((group, index) => ({
      ...group,
      status: group.status ?? (index === candidate.currentGroupIndex ? 'current' : 'future'),
      exercises: Array.isArray(group.exercises) ? group.exercises : []
    }))
  };
}

function mapWorkoutExercise(
  workout: ActiveWorkout,
  exerciseId: string,
  mapper: (exercise: WorkoutExercise) => WorkoutExercise
): ActiveWorkout {
  return {
    ...workout,
    groups: workout.groups.map((group) => ({
      ...group,
      exercises: group.exercises.map((exercise) => (exercise.id === exerciseId ? mapper(exercise) : exercise))
    }))
  };
}

function isCompletedWorkout(value: unknown): value is CompletedWorkout {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as CompletedWorkout;
  return Boolean(candidate.completedAt && candidate.summary && Array.isArray(candidate.groups));
}
