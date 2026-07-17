import type { MuscleGroup } from '../types';

export const muscleAtlasSource = {
  title: 'Muscles front and back.svg',
  url: 'https://commons.wikimedia.org/wiki/File:Muscles_front_and_back.svg',
  license: 'CC BY-SA 4.0',
  authors: 'OpenStax, Tomas Kebert, umimeto.org'
};

export const muscleRegionLabels: Record<MuscleGroup, string> = {
  chest: 'Chest',
  shoulders: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Forearms',
  abs: 'Abs',
  obliques: 'Obliques',
  quadriceps: 'Quadriceps',
  trapezius: 'Trapezius',
  rearDeltoids: 'Rear Deltoids',
  lats: 'Lats',
  lowerBack: 'Lower Back',
  glutes: 'Glutes',
  hamstrings: 'Hamstrings',
  calves: 'Calves'
};

export const muscleRegions = Object.keys(muscleRegionLabels) as MuscleGroup[];

export function normalizeMuscleGroup(value: unknown): MuscleGroup {
  if (typeof value === 'string' && value in muscleRegionLabels) return value as MuscleGroup;

  if (value === 'arms') return 'biceps';
  if (value === 'legs') return 'quadriceps';
  if (value === 'core') return 'abs';
  if (value === 'back') return 'lats';

  return 'chest';
}
