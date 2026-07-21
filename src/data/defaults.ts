import { defaultThemeId, normalizeThemeId } from './palettes';
import type {
  ActiveWorkout,
  AppMode,
  BodyMetric,
  CompletedWorkout,
  PersonalRecord,
  ProgressPhoto,
  Settings
} from '../types';

const allowedEquipment = ['machines', 'cables', 'dumbbells', 'barbells', 'smith-machine', 'bodyweight'] as const;

export const defaultSettings: Settings = {
  name: 'Sergii',
  unit: 'kg',
  weeklyGoal: 1,
  workoutFrequency: 'Once per week',
  restTimerSeconds: 90,
  notifications: true,
  mode: 'simple',
  themeId: defaultThemeId,
  primaryGoal: 'general-fitness',
  preferredTrainingDays: [6],
  preferredWorkoutDuration: 60,
  availableEquipment: ['machines', 'cables']
};

export const defaultActiveWorkout: ActiveWorkout | null = null;

export const defaultWorkoutHistory: CompletedWorkout[] = [];

export const defaultMetrics: BodyMetric[] = [];

export const defaultPhotos: ProgressPhoto[] = [];

export const defaultRecords: PersonalRecord[] = [];

export function normalizeMode(value: unknown): AppMode {
  return value === 'professional' ? 'professional' : 'simple';
}

export function normalizeSettings(value: Partial<Settings> | null | undefined): Settings {
  const legacy = value as
    | (Partial<Settings> & { palette?: unknown; themeFamily?: unknown; themeShade?: unknown })
    | null
    | undefined;
  const storedName = typeof value?.name === 'string' ? value.name.trim() : '';
  const name = !storedName || storedName === 'Athlete' ? defaultSettings.name : storedName;
  const avatarImageDataUrl =
    typeof value?.avatarImageDataUrl === 'string' && value.avatarImageDataUrl.startsWith('data:image/')
      ? value.avatarImageDataUrl
      : undefined;

  return {
    ...defaultSettings,
    ...(value ?? {}),
    name,
    avatarImageDataUrl,
    unit: value?.unit === 'lb' ? 'lb' : 'kg',
    weeklyGoal: Math.max(1, Number(value?.weeklyGoal ?? defaultSettings.weeklyGoal) || defaultSettings.weeklyGoal),
    restTimerSeconds: Math.max(
      15,
      Number(value?.restTimerSeconds ?? defaultSettings.restTimerSeconds) || defaultSettings.restTimerSeconds
    ),
    mode: normalizeMode(value?.mode),
    themeId: normalizeThemeId(value?.themeId ?? legacy?.palette ?? legacy?.themeFamily),
    primaryGoal:
      value?.primaryGoal === 'fat-loss' ||
      value?.primaryGoal === 'muscle-gain' ||
      value?.primaryGoal === 'strength' ||
      value?.primaryGoal === 'maintain'
        ? value.primaryGoal
        : 'general-fitness',
    preferredTrainingDays: Array.isArray(value?.preferredTrainingDays)
      ? value.preferredTrainingDays.filter((day) => Number.isInteger(day) && day >= 0 && day <= 6)
      : defaultSettings.preferredTrainingDays,
    preferredWorkoutDuration: Math.max(20, Number(value?.preferredWorkoutDuration) || defaultSettings.preferredWorkoutDuration),
    availableEquipment: Array.isArray(value?.availableEquipment)
      ? value.availableEquipment.filter((item) => allowedEquipment.includes(item))
      : defaultSettings.availableEquipment
  };
}
