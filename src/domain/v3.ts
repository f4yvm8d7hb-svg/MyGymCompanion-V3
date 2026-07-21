import { createPlanDay, createPlanExercise } from '../data/v3Defaults';
import { workoutSequence } from '../data/workoutPlan';
import type {
  ActiveWorkout,
  CompletedWorkout,
  EquipmentId,
  ExercisePreferences,
  FocusGroupId,
  GymCompanionV3Data,
  NutritionDay,
  NutritionEntry,
  PlanDay,
  PlanExercise,
  RecoveryOverride,
  RecoveryStatus,
  TrainingPlan,
  WorkoutExercise
} from '../types';

export const RECOVERY_THRESHOLDS = {
  fatiguedHours: 24,
  recoveringHours: 48,
  highSetWindowHours: 48,
  highSetCount: 8
} as const;

export const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

export const equipmentLabels: Record<EquipmentId, string> = {
  machines: 'Machines',
  cables: 'Cables',
  dumbbells: 'Dumbbells',
  barbells: 'Barbells',
  'smith-machine': 'Smith Machine',
  bodyweight: 'Bodyweight'
};

export const exerciseLibrary = workoutSequence.flatMap((group) =>
  group.exercises.map((exercise) => ({
    ...exercise,
    focusGroup: group.id,
    equipment: inferEquipment(exercise.machine),
    primaryMuscles: exercise.targetMuscles.slice(0, 1),
    secondaryMuscles: exercise.targetMuscles.slice(1)
  }))
);

export function getActivePlan(data: GymCompanionV3Data) {
  return data.plans.find((plan) => plan.id === data.activePlanId && !plan.archived) ??
    data.plans.find((plan) => plan.active && !plan.archived) ?? data.plans.find((plan) => !plan.archived);
}

export function getTodayPlanDay(plan: TrainingPlan | undefined, date = new Date()) {
  if (!plan) return undefined;
  return plan.days.find((day) => day.dayOfWeek === date.getDay()) ?? plan.days[0];
}

export function getPlanDaySummary(day: PlanDay | undefined) {
  if (!day) return { exercises: 0, durationMinutes: 0, groups: [] as FocusGroupId[] };
  const durationSeconds = day.exercises.reduce(
    (sum, exercise) => sum + exercise.sets * (45 + exercise.restSeconds),
    0
  );
  return {
    exercises: day.exercises.length,
    durationMinutes: Math.max(1, Math.round(durationSeconds / 60)),
    groups: day.muscleGroups
  };
}

export function addNutritionEntry(data: GymCompanionV3Data, patch: Omit<NutritionEntry, 'id' | 'createdAt'>, date = new Date()) {
  const key = localDateKey(date);
  const entry: NutritionEntry = {
    id: createId('nutrition'),
    createdAt: date.toISOString(),
    calories: finite(patch.calories),
    proteinGrams: finite(patch.proteinGrams),
    waterMl: finite(patch.waterMl),
    bodyWeightKg: Number.isFinite(Number(patch.bodyWeightKg)) ? Number(patch.bodyWeightKg) : undefined
  };
  const existing = data.nutrition.find((day) => day.date === key);
  const nutrition = existing
    ? data.nutrition.map((day) => day.date === key ? { ...day, entries: [...day.entries, entry] } : day)
    : [...data.nutrition, { date: key, entries: [entry] }];
  return touch(data, { nutrition });
}

export function replaceNutritionDay(data: GymCompanionV3Data, date: string, totals: NutritionTotals) {
  const entry: NutritionEntry = {
    id: createId('nutrition-edit'),
    createdAt: new Date().toISOString(),
    calories: finite(totals.calories),
    proteinGrams: finite(totals.proteinGrams),
    waterMl: finite(totals.waterMl),
    bodyWeightKg: Number.isFinite(Number(totals.bodyWeightKg)) ? Number(totals.bodyWeightKg) : undefined
  };
  const next: NutritionDay = { date, entries: [entry] };
  const nutrition = data.nutrition.some((day) => day.date === date)
    ? data.nutrition.map((day) => day.date === date ? next : day)
    : [...data.nutrition, next];
  return touch(data, { nutrition });
}

export type NutritionTotals = {
  calories: number;
  proteinGrams: number;
  waterMl: number;
  bodyWeightKg?: number;
};

export function getNutritionTotals(data: GymCompanionV3Data, date = new Date()): NutritionTotals {
  const day = data.nutrition.find((item) => item.date === localDateKey(date));
  if (!day) return { calories: 0, proteinGrams: 0, waterMl: 0 };
  const totals = day.entries.reduce(
    (sum, entry) => ({
      calories: sum.calories + entry.calories,
      proteinGrams: sum.proteinGrams + entry.proteinGrams,
      waterMl: sum.waterMl + entry.waterMl,
      bodyWeightKg: entry.bodyWeightKg ?? sum.bodyWeightKg
    }),
    { calories: 0, proteinGrams: 0, waterMl: 0, bodyWeightKg: undefined } as NutritionTotals
  );
  return totals;
}

export function getSevenDayNutrition(data: GymCompanionV3Data, now = new Date()) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - (6 - index));
    return { date: localDateKey(date), label: date.toLocaleDateString('en-GB', { weekday: 'short' }), ...getNutritionTotals(data, date) };
  });
}

export function getRecoveryMap(
  history: CompletedWorkout[],
  activeWorkout: ActiveWorkout | null,
  scheduledGroups: FocusGroupId[],
  overrides: GymCompanionV3Data['recoveryOverrides'],
  now = new Date()
) {
  return workoutSequence.reduce((map, group) => {
    map[group.id] = calculateRecoveryState(group.id, history, activeWorkout, scheduledGroups, overrides[group.id], now);
    return map;
  }, {} as Record<FocusGroupId, RecoveryStatus>);
}

export function calculateRecoveryState(
  groupId: FocusGroupId,
  history: CompletedWorkout[],
  activeWorkout: ActiveWorkout | null,
  scheduledGroups: FocusGroupId[],
  override: RecoveryOverride | undefined,
  now = new Date()
): RecoveryStatus {
  const activeGroup = activeWorkout?.groups.find((group) => group.id === groupId);
  if (activeGroup?.status === 'completed') return 'completed';
  const completedToday = history.some((workout) =>
    localDateKey(new Date(workout.completedAt)) === localDateKey(now) &&
    workout.groups.some((group) => group.id === groupId)
  );
  if (completedToday) return 'completed';
  if (override && override !== 'automatic') return override;
  if (scheduledGroups.includes(groupId)) return 'scheduled';

  const latest = history
    .flatMap((workout) => {
      const group = workout.groups.find((item) => item.id === groupId && item.status === 'completed');
      return group ? [{ workout, group }] : [];
    })
    .sort((a, b) => b.workout.completedAt.localeCompare(a.workout.completedAt))[0];

  if (!latest) return 'unknown';
  const hours = Math.max(0, (now.getTime() - new Date(latest.workout.completedAt).getTime()) / 36e5);
  const completedSets = latest.group.exercises.flatMap((exercise) => exercise.sets).filter((set) => set.done).length;
  if (hours < RECOVERY_THRESHOLDS.fatiguedHours) return 'fatigued';
  if (hours < RECOVERY_THRESHOLDS.highSetWindowHours && completedSets >= RECOVERY_THRESHOLDS.highSetCount) return 'fatigued';
  if (hours <= RECOVERY_THRESHOLDS.recoveringHours) return 'recovering';
  return 'ready';
}

export function getRecoveryExplanation(
  groupId: FocusGroupId,
  status: RecoveryStatus,
  history: CompletedWorkout[],
  override?: RecoveryOverride
) {
  const label = workoutSequence.find((group) => group.id === groupId)?.label ?? groupId;
  if (override && override !== 'automatic') return `${label} is manually marked ${capitalize(status)}. Switch to Automatic to use workout history.`;
  if (status === 'completed') return `${label} is Completed because it was finished in today's workout.`;
  if (status === 'scheduled') return `${label} is Scheduled for today's active plan.`;
  const last = history.find((workout) => workout.groups.some((group) => group.id === groupId && group.status === 'completed'));
  if (!last) return `${label} is Unknown because no usable training history exists yet.`;
  const days = Math.max(0, Math.round((Date.now() - new Date(last.completedAt).getTime()) / 86400000));
  if (status === 'ready') return `${label} is Ready because it was last trained ${days || 'less than one'} day${days === 1 ? '' : 's'} ago.`;
  if (status === 'recovering') return `${label} is Recovering because it was trained within the last 48 hours.`;
  return `${label} is Fatigued because it was trained recently or had a high number of working sets.`;
}

export type OverloadSuggestion = {
  suggestedWeight: number;
  previousWeight: number;
  reason: string;
  action: 'increase' | 'repeat' | 'maintain-or-reduce';
};

export function getOverloadSuggestion(
  history: CompletedWorkout[],
  exerciseId: string,
  repMax: number,
  minimumIncrementKg: number
): OverloadSuggestion | undefined {
  const sessions = getExerciseSessions(history, exerciseId).slice(0, 2);
  const latest = sessions[0];
  if (!latest) return undefined;
  const completed = latest.sets.filter((set) => set.done && typeof set.weight === 'number');
  if (completed.length === 0) return undefined;
  const previousWeight = completed[0].weight ?? 0;
  const reachedTarget = completed.every((set) => set.reps >= repMax);
  if (reachedTarget) {
    return {
      previousWeight,
      suggestedWeight: roundToIncrement(previousWeight + minimumIncrementKg, minimumIncrementKg),
      reason: `You completed all ${completed.length} working sets at ${repMax} repetitions last time.`,
      action: 'increase'
    };
  }
  const missedTwice = sessions.length === 2 && sessions.every((session) => session.sets.filter((set) => set.done).some((set) => set.reps < repMax));
  return {
    previousWeight,
    suggestedWeight: previousWeight,
    reason: missedTwice
      ? 'The upper repetition target was missed in two consecutive sessions. Maintain the load or reduce it manually.'
      : 'Repeat the previous load until every working set reaches the upper repetition target.',
    action: missedTwice ? 'maintain-or-reduce' : 'repeat'
  };
}

export function getPreviousPerformance(history: CompletedWorkout[], exerciseId: string) {
  const latest = getExerciseSessions(history, exerciseId)[0];
  if (!latest) return undefined;
  const sets = latest.sets.filter((set) => set.done);
  return {
    weight: sets.find((set) => typeof set.weight === 'number')?.weight,
    reps: sets.map((set) => set.reps),
    sets: sets.length,
    completedAt: latest.completedAt
  };
}

export function replaceExerciseToday(workout: ActiveWorkout, exerciseId: string, replacementId: string) {
  const replacement = exerciseLibrary.find((exercise) => exercise.id === replacementId);
  if (!replacement) return workout;
  return {
    ...workout,
    groups: workout.groups.map((group) => ({
      ...group,
      exercises: group.exercises.map((exercise) => exercise.id === exerciseId
        ? {
            ...exercise,
            templateId: replacement.id,
            replacedFromTemplateId: exercise.templateId,
            name: replacement.name,
            machine: replacement.machine,
            targetMuscles: replacement.targetMuscles,
            instructions: replacement.instructions,
            muscleGroup: replacement.focusGroup
          }
        : exercise)
    }))
  };
}

export function skipExerciseToday(workout: ActiveWorkout, exerciseId: string) {
  return {
    ...workout,
    groups: workout.groups.map((group) => ({
      ...group,
      exercises: group.exercises.map((exercise) => exercise.id === exerciseId ? { ...exercise, skipped: true } : exercise)
    }))
  };
}

export function replaceExerciseInPlan(data: GymCompanionV3Data, planId: string, planExerciseId: string, replacementId: string) {
  return touch(data, {
    plans: data.plans.map((plan) => plan.id === planId ? {
      ...plan,
      days: plan.days.map((day) => ({
        ...day,
        exercises: day.exercises.map((exercise) => exercise.id === planExerciseId ? { ...exercise, exerciseId: replacementId } : exercise)
      }))
    } : plan)
  });
}

export function getCompatibleExercises(
  exerciseId: string,
  settingsEquipment: EquipmentId[],
  preferences: ExercisePreferences
) {
  const current = exerciseLibrary.find((exercise) => exercise.id === exerciseId);
  if (!current) return [];
  return exerciseLibrary.filter((exercise) =>
    exercise.id !== exerciseId &&
    exercise.focusGroup === current.focusGroup &&
    settingsEquipment.includes(exercise.equipment) &&
    !preferences.excludedExerciseIds.includes(exercise.id)
  );
}

export function createPlan(name: string, dayOfWeek = new Date().getDay()): TrainingPlan {
  const id = createId('plan');
  return {
    id,
    name: name.trim() || 'New Plan',
    active: false,
    archived: false,
    days: [createPlanDay(`${id}-day-1`, dayOfWeek, 'Training Day', ['legs'])]
  };
}

export function duplicatePlan(plan: TrainingPlan): TrainingPlan {
  const id = createId('plan-copy');
  return {
    ...plan,
    id,
    name: `${plan.name} Copy`,
    active: false,
    archived: false,
    days: plan.days.map((day, dayIndex) => ({
      ...day,
      id: `${id}-day-${dayIndex + 1}`,
      exercises: day.exercises.map((exercise, exerciseIndex) => ({ ...exercise, id: `${id}-exercise-${exerciseIndex + 1}` }))
    }))
  };
}

export function reorderPlanExercise(exercises: PlanExercise[], index: number, direction: -1 | 1) {
  const target = index + direction;
  if (target < 0 || target >= exercises.length) return exercises;
  const next = [...exercises];
  const [item] = next.splice(index, 1);
  next.splice(target, 0, item);
  return next;
}

export function addExerciseToPlanDay(day: PlanDay, exerciseId: string) {
  if (day.exercises.some((exercise) => exercise.exerciseId === exerciseId)) return day;
  const exercise = exerciseLibrary.find((item) => item.id === exerciseId);
  return {
    ...day,
    muscleGroups: exercise && !day.muscleGroups.includes(exercise.focusGroup)
      ? [...day.muscleGroups, exercise.focusGroup]
      : day.muscleGroups,
    exercises: [...day.exercises, createPlanExercise(createId('plan-exercise'), exerciseId)]
  };
}

export function estimateOneRepMax(weight: number, repetitions: number) {
  return weight > 0 && repetitions > 0 ? Math.round(weight * (1 + repetitions / 30) * 10) / 10 : 0;
}

export function completedSetVolume(exercise: WorkoutExercise) {
  return exercise.sets.filter((set) => set.done).reduce((sum, set) => sum + (set.weight ?? 0) * set.reps, 0);
}

export function getWeeklySummary(history: CompletedWorkout[], plannedCount: number, now = new Date()) {
  const start = startOfWeek(now);
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  const workouts = history.filter((workout) => {
    const completedAt = new Date(workout.completedAt);
    return completedAt >= start && completedAt < end;
  });
  const sets = workouts.flatMap((workout) => workout.groups).flatMap((group) => group.exercises).flatMap((exercise) => exercise.sets).filter((set) => set.done);
  const groups = new Set(workouts.flatMap((workout) => workout.groups.filter((group) => group.status === 'completed').map((group) => group.id)));
  return {
    workouts: workouts.length,
    durationMinutes: workouts.reduce((sum, workout) => sum + workout.durationMinutes, 0),
    workingSets: sets.length,
    repetitions: sets.reduce((sum, set) => sum + set.reps, 0),
    volume: sets.reduce((sum, set) => sum + (set.weight ?? 0) * set.reps, 0),
    muscleGroups: [...groups],
    plannedRemaining: Math.max(0, plannedCount - workouts.length)
  };
}

export function getWeeklyReport(history: CompletedWorkout[], data: GymCompanionV3Data, now = new Date()) {
  const plan = getActivePlan(data);
  const current = getWeeklySummary(history, plan?.days.length ?? 0, now);
  const previousDate = new Date(now);
  previousDate.setDate(previousDate.getDate() - 7);
  const previous = getWeeklySummary(history, plan?.days.length ?? 0, previousDate);
  const volumeChange = previous.volume > 0 ? Math.round(((current.volume - previous.volume) / previous.volume) * 100) : undefined;
  const missing = workoutSequence.filter((group) => !current.muscleGroups.includes(group.id)).map((group) => group.label);
  const measurements = [...data.measurements].filter((item) => typeof item.weight === 'number').sort((a, b) => a.date.localeCompare(b.date));
  const recentWeights = measurements.slice(-2);
  const sentences = [`This week you completed ${current.workouts} of ${plan?.days.length ?? 0} planned workouts.`];
  if (volumeChange !== undefined) sentences.push(`Your completed-set training volume ${volumeChange >= 0 ? 'increased' : 'decreased'} by ${Math.abs(volumeChange)}%.`);
  if (current.muscleGroups.length > 0) sentences.push(`${current.muscleGroups.map(capitalize).join(', ')} received completed working sets.`);
  if (missing.length > 0) sentences.push(`${missing.join(', ')} ${missing.length === 1 ? 'has' : 'have'} not been trained this week.`);
  if (recentWeights.length === 2) sentences.push(`Your body weight changed from ${recentWeights[0].weight} kg to ${recentWeights[1].weight} kg.`);
  return sentences;
}

export function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getExerciseSessions(history: CompletedWorkout[], exerciseId: string) {
  return history
    .flatMap((workout) => workout.groups.flatMap((group) => group.exercises
      .filter((exercise) => exercise.templateId === exerciseId)
      .map((exercise) => ({ ...exercise, completedAt: workout.completedAt }))))
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
}

function touch(data: GymCompanionV3Data, patch: Partial<GymCompanionV3Data>): GymCompanionV3Data {
  return { ...data, ...patch, schemaVersion: 3, updatedAt: new Date().toISOString() };
}

function inferEquipment(machine: string): EquipmentId {
  return machine.toLowerCase().includes('cable') || machine.toLowerCase().includes('pulldown') ? 'cables' : 'machines';
}

function roundToIncrement(value: number, increment: number) {
  return Math.round(value / increment) * increment;
}

function finite(value: unknown) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function startOfWeek(date: Date) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return start;
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function createId(prefix: string) {
  return globalThis.crypto?.randomUUID?.() ?? `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
