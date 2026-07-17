import { defaultPalette, normalizePalette } from './palettes';
import type {
  ActiveWorkout,
  AppMode,
  BodyMetric,
  CompletedWorkout,
  PaletteId,
  PersonalRecord,
  ProgressPhoto,
  Settings
} from '../types';

export const defaultSettings: Settings = {
  name: 'Athlete',
  unit: 'kg',
  weeklyGoal: 1,
  workoutFrequency: 'Once per week',
  restTimerSeconds: 90,
  notifications: true,
  mode: 'simple',
  palette: defaultPalette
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
  return {
    ...defaultSettings,
    ...(value ?? {}),
    unit: value?.unit === 'lb' ? 'lb' : 'kg',
    weeklyGoal: Math.max(1, Number(value?.weeklyGoal ?? defaultSettings.weeklyGoal) || defaultSettings.weeklyGoal),
    restTimerSeconds: Math.max(
      15,
      Number(value?.restTimerSeconds ?? defaultSettings.restTimerSeconds) || defaultSettings.restTimerSeconds
    ),
    mode: normalizeMode(value?.mode),
    palette: normalizePalette(value?.palette) as PaletteId
  };
}
