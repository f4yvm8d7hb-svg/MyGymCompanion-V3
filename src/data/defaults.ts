import { defaultThemeFamily, defaultThemeShade, migrateLegacyPalette, normalizeThemeFamily, normalizeThemeShade } from './palettes';
import type {
  ActiveWorkout,
  AppMode,
  BodyMetric,
  CompletedWorkout,
  PersonalRecord,
  ProgressPhoto,
  Settings
} from '../types';

export const defaultSettings: Settings = {
  name: 'Sergii',
  unit: 'kg',
  weeklyGoal: 1,
  workoutFrequency: 'Once per week',
  restTimerSeconds: 90,
  notifications: true,
  mode: 'simple',
  themeFamily: defaultThemeFamily,
  themeShade: defaultThemeShade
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
  const legacyTheme = migrateLegacyPalette((value as Partial<Settings> & { palette?: unknown } | null | undefined)?.palette);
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
    themeFamily: normalizeThemeFamily(value?.themeFamily ?? legacyTheme?.family),
    themeShade: normalizeThemeShade(value?.themeShade ?? legacyTheme?.shade)
  };
}
