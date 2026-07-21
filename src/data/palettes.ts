import type { ThemeId } from '../types';

export type ThemeTokens = Record<string, string>;

export type ThemeDefinition = {
  id: ThemeId;
  name: string;
  description: string;
  light: boolean;
  preview: string[];
  tokens: ThemeTokens;
};

type ThemeSeed = {
  id: ThemeId;
  name: string;
  description: string;
  bg: string;
  surface: string;
  elevated: string;
  border: string;
  text: string;
  secondary: string;
  accent: string;
  accentStrong: string;
  secondaryAccent?: string;
  success: string;
  warning: string;
  danger: string;
  muscleCurrent: string;
  muscleCompleted: string;
  muscleFuture: string;
  light?: boolean;
};

const seeds: ThemeSeed[] = [
  {
    id: 'graphite-gold',
    name: 'Graphite Gold',
    description: 'Premium black with warm, restrained gold.',
    bg: '#0E0F11',
    surface: '#17191D',
    elevated: '#202329',
    border: '#34373E',
    text: '#F4F1E8',
    secondary: '#AAA69C',
    accent: '#D4A95F',
    accentStrong: '#A97D38',
    success: '#7FAF93',
    warning: '#D19B5A',
    danger: '#C87575',
    muscleCurrent: '#D4A95F',
    muscleCompleted: '#7FAF93',
    muscleFuture: '#55585F'
  },
  {
    id: 'forest-stone',
    name: 'Forest Stone',
    description: 'Dark forest, mineral stone and soft sage.',
    bg: '#0D1210',
    surface: '#151C18',
    elevated: '#1D2822',
    border: '#304038',
    text: '#ECF2EE',
    secondary: '#9EADA4',
    accent: '#8FB39B',
    accentStrong: '#5D806B',
    success: '#A6C7A8',
    warning: '#C5A56A',
    danger: '#C27A72',
    muscleCurrent: '#9FC3A9',
    muscleCompleted: '#6E967C',
    muscleFuture: '#45554C'
  },
  {
    id: 'deep-ocean',
    name: 'Deep Ocean',
    description: 'Deep navy with muted steel blue.',
    bg: '#0B1118',
    surface: '#111B26',
    elevated: '#19283A',
    border: '#2C435B',
    text: '#EDF4FA',
    secondary: '#9EADBA',
    accent: '#79A9D1',
    accentStrong: '#4D759D',
    success: '#7CB39C',
    warning: '#D4AA72',
    danger: '#C97878',
    muscleCurrent: '#79A9D1',
    muscleCompleted: '#7CB39C',
    muscleFuture: '#40566B'
  },
  {
    id: 'plum-copper',
    name: 'Plum Copper',
    description: 'Dark plum with muted rose and copper.',
    bg: '#120E14',
    surface: '#1B151E',
    elevated: '#271C2B',
    border: '#443047',
    text: '#F6EEF5',
    secondary: '#B5A4B3',
    accent: '#B985A7',
    accentStrong: '#8A5E81',
    secondaryAccent: '#B97755',
    success: '#84B19C',
    warning: '#D29A70',
    danger: '#C77680',
    muscleCurrent: '#C092B5',
    muscleCompleted: '#84B19C',
    muscleFuture: '#5A455C'
  },
  {
    id: 'pearl-sage',
    name: 'Pearl Sage',
    description: 'Warm pearl surfaces with calm sage contrast.',
    bg: '#F3F0EA',
    surface: '#FCFBF8',
    elevated: '#FFFFFF',
    border: '#D8D1C6',
    text: '#202521',
    secondary: '#6E776F',
    accent: '#738D7B',
    accentStrong: '#526B59',
    secondaryAccent: '#A8875B',
    success: '#648B70',
    warning: '#B47C48',
    danger: '#A85F62',
    muscleCurrent: '#738D7B',
    muscleCompleted: '#A8875B',
    muscleFuture: '#C8CEC8',
    light: true
  }
];

export const themeDefinitions: ThemeDefinition[] = seeds.map((seed) => ({
  id: seed.id,
  name: seed.name,
  description: seed.description,
  light: Boolean(seed.light),
  preview: [seed.bg, seed.surface, seed.text, seed.accent, seed.muscleCompleted],
  tokens: createTokens(seed)
}));

export const defaultThemeId: ThemeId = 'graphite-gold';

export function normalizeThemeId(value: unknown): ThemeId {
  if (themeDefinitions.some((theme) => theme.id === value)) return value as ThemeId;
  return migrateOldTheme(value);
}

export function migrateOldTheme(value: unknown): ThemeId {
  const normalized = String(value ?? '').toLowerCase();
  if (normalized.includes('olive') || normalized.includes('forest')) return 'forest-stone';
  if (normalized.includes('blue') || normalized.includes('ocean')) return 'deep-ocean';
  if (normalized.includes('lavender') || normalized.includes('cocoa') || normalized.includes('plum')) return 'plum-copper';
  if (normalized.includes('pearl') || normalized.includes('monochrome')) return 'pearl-sage';
  return 'graphite-gold';
}

export function getThemeDefinition(themeId: unknown): ThemeDefinition {
  const id = normalizeThemeId(themeId);
  return themeDefinitions.find((theme) => theme.id === id) ?? themeDefinitions[0];
}

export function getThemeCssVariables(themeId: unknown) {
  return getThemeDefinition(themeId).tokens;
}

function createTokens(seed: ThemeSeed): ThemeTokens {
  const secondaryAccent = seed.secondaryAccent ?? seed.accentStrong;
  const subtleSurface = seed.light ? '#F7F5F0' : `color-mix(in srgb, ${seed.surface} 84%, ${seed.elevated})`;
  const muted = seed.light
    ? `color-mix(in srgb, ${seed.secondary} 78%, ${seed.bg})`
    : `color-mix(in srgb, ${seed.secondary} 78%, ${seed.bg})`;

  return {
    '--bg': seed.bg,
    '--surface': seed.surface,
    '--surface-elevated-raw': seed.elevated,
    '--border': seed.border,
    '--text-primary-raw': seed.text,
    '--text-secondary-raw': seed.secondary,
    '--accent': seed.accent,
    '--accent-strong': seed.accentStrong,
    '--secondary-accent': secondaryAccent,
    '--background-primary': seed.bg,
    '--background-secondary': subtleSurface,
    '--surface-primary': seed.surface,
    '--surface-secondary': subtleSurface,
    '--surface-elevated': seed.elevated,
    '--text-primary': seed.text,
    '--text-secondary': seed.secondary,
    '--text-muted': muted,
    '--accent-primary': seed.accent,
    '--accent-secondary': secondaryAccent,
    '--muscle-current': seed.muscleCurrent,
    '--muscle-completed': seed.muscleCompleted,
    '--muscle-future': seed.muscleFuture,
    '--muscle-ready': seed.success,
    '--muscle-recovering': seed.warning,
    '--muscle-fatigued': seed.danger,
    '--muscle-scheduled': seed.accent,
    '--muscle-unknown': seed.muscleFuture,
    '--success': seed.success,
    '--warning': seed.warning,
    '--danger': seed.danger,
    '--border-subtle': seed.border,
    '--shadow-soft': seed.light ? '0 18px 50px rgba(47, 52, 48, 0.12)' : '0 20px 56px rgba(0, 0, 0, 0.34)'
  };
}
