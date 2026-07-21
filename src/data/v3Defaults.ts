import { workoutSequence } from './workoutPlan';
import type {
  BodyMetric,
  BodyMeasurement,
  FocusGroupId,
  GymCompanionV3Data,
  PlanDay,
  PlanExercise,
  Settings,
  TrainingPlan
} from '../types';

export const V3_STORAGE_KEY = 'mgc.data.v3';
export const CURRENT_SCHEMA_VERSION = 3 as const;

export function createDefaultV3Data(settings: Settings): GymCompanionV3Data {
  const currentPlan = createCurrentPlan(settings.preferredTrainingDays[0] ?? 6);
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    plans: [currentPlan, ...createStarterPlans()],
    activePlanId: currentPlan.id,
    nutrition: [],
    nutritionTargets: {
      calories: 2300,
      proteinGrams: 170,
      waterMl: 2500
    },
    recoveryOverrides: {},
    measurements: [],
    exercisePreferences: {
      favouriteExerciseIds: [],
      excludedExerciseIds: []
    },
    exerciseNotes: {},
    updatedAt: new Date().toISOString()
  };
}

export function migrateV3Data(value: unknown, settings: Settings, legacyMetrics: BodyMetric[]): GymCompanionV3Data {
  const defaults = createDefaultV3Data(settings);
  if (!value || typeof value !== 'object') {
    return {
      ...defaults,
      measurements: migrateLegacyMetrics(legacyMetrics)
    };
  }

  const candidate = value as Partial<GymCompanionV3Data> & Record<string, unknown>;
  const plans = normalizePlans(candidate.plans);
  const safePlans = plans.length > 0 ? plans : defaults.plans;
  const requestedActivePlanId = typeof candidate.activePlanId === 'string' ? candidate.activePlanId : '';
  const activePlanId = safePlans.some((plan) => plan.id === requestedActivePlanId)
    ? requestedActivePlanId
    : safePlans.find((plan) => plan.active && !plan.archived)?.id ?? safePlans[0].id;
  const storedMeasurements = normalizeMeasurements(candidate.measurements);

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    plans: safePlans.map((plan) => ({ ...plan, active: plan.id === activePlanId })),
    activePlanId,
    nutrition: normalizeNutrition(candidate.nutrition),
    nutritionTargets: {
      calories: positiveNumber(candidate.nutritionTargets?.calories, defaults.nutritionTargets.calories),
      proteinGrams: positiveNumber(candidate.nutritionTargets?.proteinGrams, defaults.nutritionTargets.proteinGrams),
      waterMl: positiveNumber(candidate.nutritionTargets?.waterMl, defaults.nutritionTargets.waterMl)
    },
    recoveryOverrides: normalizeRecoveryOverrides(candidate.recoveryOverrides),
    measurements: storedMeasurements.length > 0 ? storedMeasurements : migrateLegacyMetrics(legacyMetrics),
    exercisePreferences: {
      favouriteExerciseIds: stringArray(candidate.exercisePreferences?.favouriteExerciseIds),
      excludedExerciseIds: stringArray(candidate.exercisePreferences?.excludedExerciseIds)
    },
    exerciseNotes: normalizeStringRecord(candidate.exerciseNotes),
    updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : new Date().toISOString()
  };
}

export function createCurrentPlan(dayOfWeek = 6): TrainingPlan {
  return {
    id: 'my-current-plan',
    name: 'My Current Plan',
    active: true,
    archived: false,
    days: [createPlanDay('current-full-body', dayOfWeek, 'Full Body', workoutSequence.map((group) => group.id))]
  };
}

export function createStarterPlans(): TrainingPlan[] {
  return [
    {
      id: 'starter-full-body-3',
      name: 'Full Body - 3 Days',
      active: false,
      archived: false,
      templateId: 'full-body-3',
      days: [1, 3, 5].map((day) => createPlanDay(`full-body-${day}`, day, 'Full Body', allGroups()))
    },
    {
      id: 'starter-upper-lower-4',
      name: 'Upper / Lower - 4 Days',
      active: false,
      archived: false,
      templateId: 'upper-lower-4',
      days: [
        createPlanDay('upper-1', 1, 'Upper Body', ['chest', 'back', 'shoulders', 'arms']),
        createPlanDay('lower-1', 2, 'Lower Body', ['legs', 'core']),
        createPlanDay('upper-2', 4, 'Upper Body', ['chest', 'back', 'shoulders', 'arms']),
        createPlanDay('lower-2', 6, 'Lower Body', ['legs', 'core'])
      ]
    },
    {
      id: 'starter-push-pull-legs',
      name: 'Push / Pull / Legs',
      active: false,
      archived: false,
      templateId: 'push-pull-legs',
      days: [
        createPlanDay('push', 1, 'Push', ['chest', 'shoulders', 'arms']),
        createPlanDay('pull', 3, 'Pull', ['back', 'arms']),
        createPlanDay('legs', 5, 'Legs', ['legs', 'core'])
      ]
    }
  ];
}

export function createPlanDay(
  id: string,
  dayOfWeek: number,
  name: string,
  muscleGroups: FocusGroupId[]
): PlanDay {
  const exercises = workoutSequence
    .filter((group) => muscleGroups.includes(group.id))
    .flatMap((group) => group.exercises.map((exercise) => createPlanExercise(`${id}-${exercise.id}`, exercise.id)));

  return {
    id,
    dayOfWeek,
    name,
    muscleGroups: [...muscleGroups],
    exercises
  };
}

export function createPlanExercise(id: string, exerciseId: string): PlanExercise {
  const template = workoutSequence.flatMap((group) => group.exercises).find((exercise) => exercise.id === exerciseId);
  return {
    id,
    exerciseId,
    sets: template?.sets ?? 3,
    repMin: Math.max(1, (template?.reps ?? 10) - 2),
    repMax: template?.reps ?? 10,
    restSeconds: 90,
    minimumIncrementKg: 2.5
  };
}

function allGroups(): FocusGroupId[] {
  return workoutSequence.map((group) => group.id);
}

function normalizePlans(value: unknown): TrainingPlan[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item, index) => {
    if (!item || typeof item !== 'object') return [];
    const plan = item as Partial<TrainingPlan>;
    const days = normalizePlanDays(plan.days);
    if (days.length === 0) return [];
    return [{
      id: typeof plan.id === 'string' && plan.id ? plan.id : `migrated-plan-${index}`,
      name: typeof plan.name === 'string' && plan.name.trim() ? plan.name.trim() : `Plan ${index + 1}`,
      active: Boolean(plan.active),
      archived: Boolean(plan.archived),
      templateId: plan.templateId,
      days
    }];
  });
}

function normalizePlanDays(value: unknown): PlanDay[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item, index) => {
    if (!item || typeof item !== 'object') return [];
    const day = item as Partial<PlanDay>;
    const muscleGroups = stringArray(day.muscleGroups).filter(isFocusGroup);
    const exercises = normalizePlanExercises(day.exercises);
    return [{
      id: typeof day.id === 'string' && day.id ? day.id : `migrated-day-${index}`,
      dayOfWeek: Math.min(6, Math.max(0, Number(day.dayOfWeek) || 0)),
      name: typeof day.name === 'string' && day.name.trim() ? day.name.trim() : 'Training Day',
      muscleGroups: muscleGroups.length > 0 ? muscleGroups : inferGroups(exercises),
      exercises
    }];
  });
}

function normalizePlanExercises(value: unknown): PlanExercise[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item, index) => {
    if (!item || typeof item !== 'object') return [];
    const exercise = item as Partial<PlanExercise>;
    if (typeof exercise.exerciseId !== 'string' || !exercise.exerciseId) return [];
    return [{
      id: typeof exercise.id === 'string' && exercise.id ? exercise.id : `migrated-exercise-${index}`,
      exerciseId: exercise.exerciseId,
      sets: positiveNumber(exercise.sets, 3),
      repMin: positiveNumber(exercise.repMin, 8),
      repMax: positiveNumber(exercise.repMax, 10),
      restSeconds: positiveNumber(exercise.restSeconds, 90),
      minimumIncrementKg: positiveNumber(exercise.minimumIncrementKg, 2.5)
    }];
  });
}

function normalizeNutrition(value: unknown): GymCompanionV3Data['nutrition'] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const day = item as GymCompanionV3Data['nutrition'][number];
    if (typeof day.date !== 'string' || !Array.isArray(day.entries)) return [];
    return [{
      date: day.date,
      entries: day.entries.flatMap((entry, index) => {
        if (!entry || typeof entry !== 'object') return [];
        return [{
          id: typeof entry.id === 'string' ? entry.id : `${day.date}-${index}`,
          createdAt: typeof entry.createdAt === 'string' ? entry.createdAt : `${day.date}T12:00:00.000Z`,
          calories: finiteNumber(entry.calories),
          proteinGrams: finiteNumber(entry.proteinGrams),
          waterMl: finiteNumber(entry.waterMl),
          bodyWeightKg: Number.isFinite(Number(entry.bodyWeightKg)) ? Number(entry.bodyWeightKg) : undefined
        }];
      })
    }];
  });
}

function normalizeMeasurements(value: unknown): BodyMeasurement[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item, index) => {
    if (!item || typeof item !== 'object') return [];
    const measurement = item as Partial<BodyMeasurement>;
    if (typeof measurement.date !== 'string') return [];
    return [{ ...measurement, id: typeof measurement.id === 'string' ? measurement.id : `measurement-${index}` } as BodyMeasurement];
  });
}

function migrateLegacyMetrics(metrics: BodyMetric[]): BodyMeasurement[] {
  return metrics.map((metric) => ({ id: metric.id, date: metric.date, weight: metric.weight, waist: metric.waist }));
}

function normalizeRecoveryOverrides(value: unknown): GymCompanionV3Data['recoveryOverrides'] {
  if (!value || typeof value !== 'object') return {};
  return Object.fromEntries(
    Object.entries(value).filter(([group, status]) =>
      isFocusGroup(group) && ['automatic', 'ready', 'recovering', 'fatigued'].includes(String(status))
    )
  ) as GymCompanionV3Data['recoveryOverrides'];
}

function normalizeStringRecord(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object') return {};
  return Object.fromEntries(Object.entries(value).filter(([, item]) => typeof item === 'string'));
}

function inferGroups(exercises: PlanExercise[]): FocusGroupId[] {
  const ids = new Set(exercises.map((item) => workoutSequence.find((group) => group.exercises.some((exercise) => exercise.id === item.exerciseId))?.id));
  return [...ids].filter((id): id is FocusGroupId => Boolean(id));
}

function isFocusGroup(value: string): value is FocusGroupId {
  return ['legs', 'chest', 'back', 'shoulders', 'arms', 'core'].includes(value);
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function positiveNumber(value: unknown, fallback: number) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
}

function finiteNumber(value: unknown) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}
