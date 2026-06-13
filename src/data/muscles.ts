import type { MuscleGroup } from '../types';

export type ExerciseTemplate = {
  id: string;
  name: string;
  machine: string;
  sets: number;
  reps: number;
  startWeight: number;
};

export type MusclePlan = {
  id: MuscleGroup;
  label: string;
  summary: string;
  accent: string;
  exercises: ExerciseTemplate[];
};

export const musclePlans: Record<MuscleGroup, MusclePlan> = {
  chest: {
    id: 'chest',
    label: 'Chest',
    summary: 'Press strength and upper-body power',
    accent: '#60a5fa',
    exercises: [
      { id: 'chest-press', name: 'Machine Chest Press', machine: 'Plate-loaded press', sets: 3, reps: 8, startWeight: 60 },
      { id: 'incline-press', name: 'Incline Press', machine: 'Incline press station', sets: 3, reps: 10, startWeight: 45 },
      { id: 'pec-deck', name: 'Pec Deck Fly', machine: 'Cable fly machine', sets: 3, reps: 12, startWeight: 35 }
    ]
  },
  shoulders: {
    id: 'shoulders',
    label: 'Shoulders',
    summary: 'Delts, stability, and overhead drive',
    accent: '#60a5fa',
    exercises: [
      { id: 'shoulder-press', name: 'Shoulder Press', machine: 'Seated press', sets: 3, reps: 8, startWeight: 35 },
      { id: 'lateral-raise', name: 'Lateral Raise', machine: 'Cable station', sets: 3, reps: 12, startWeight: 12.5 },
      { id: 'rear-delt', name: 'Rear Delt Fly', machine: 'Reverse pec deck', sets: 3, reps: 12, startWeight: 25 }
    ]
  },
  biceps: {
    id: 'biceps',
    label: 'Biceps',
    summary: 'Elbow flexion and upper-arm strength',
    accent: '#60a5fa',
    exercises: [
      { id: 'preacher-curl', name: 'Preacher Curl', machine: 'Curl station', sets: 3, reps: 10, startWeight: 25 },
      { id: 'cable-curl', name: 'Cable Curl', machine: 'Cable stack', sets: 3, reps: 12, startWeight: 22.5 },
      { id: 'hammer-curl', name: 'Hammer Curl', machine: 'Dumbbell rack', sets: 3, reps: 10, startWeight: 18 }
    ]
  },
  triceps: {
    id: 'triceps',
    label: 'Triceps',
    summary: 'Pressdowns, dips, and lockout power',
    accent: '#60a5fa',
    exercises: [
      { id: 'triceps-pressdown', name: 'Triceps Pressdown', machine: 'Cable stack', sets: 3, reps: 12, startWeight: 32.5 },
      { id: 'dip-machine', name: 'Assisted Dip', machine: 'Dip machine', sets: 3, reps: 10, startWeight: 45 },
      { id: 'overhead-extension', name: 'Overhead Extension', machine: 'Cable station', sets: 3, reps: 12, startWeight: 25 }
    ]
  },
  forearms: {
    id: 'forearms',
    label: 'Forearms',
    summary: 'Grip, wrist control, and carry strength',
    accent: '#60a5fa',
    exercises: [
      { id: 'wrist-curl', name: 'Wrist Curl', machine: 'Cable station', sets: 3, reps: 15, startWeight: 12.5 },
      { id: 'reverse-curl', name: 'Reverse Curl', machine: 'EZ bar station', sets: 3, reps: 12, startWeight: 20 },
      { id: 'farmers-carry', name: 'Farmers Carry', machine: 'Dumbbell rack', sets: 4, reps: 30, startWeight: 32 }
    ]
  },
  abs: {
    id: 'abs',
    label: 'Abs/Core',
    summary: 'Bracing, flexion, and trunk control',
    accent: '#60a5fa',
    exercises: [
      { id: 'cable-crunch', name: 'Cable Crunch', machine: 'Cable station', sets: 3, reps: 12, startWeight: 35 },
      { id: 'captain-chair', name: 'Knee Raise', machine: 'Captain chair', sets: 3, reps: 12, startWeight: 0 },
      { id: 'ab-crunch-machine', name: 'Ab Crunch Machine', machine: 'Crunch machine', sets: 3, reps: 12, startWeight: 30 }
    ]
  },
  obliques: {
    id: 'obliques',
    label: 'Obliques',
    summary: 'Rotation, anti-rotation, and side core',
    accent: '#60a5fa',
    exercises: [
      { id: 'torso-rotation', name: 'Torso Rotation', machine: 'Rotary torso', sets: 3, reps: 10, startWeight: 30 },
      { id: 'cable-woodchop', name: 'Cable Woodchop', machine: 'Cable station', sets: 3, reps: 12, startWeight: 22.5 },
      { id: 'side-bend', name: 'Loaded Side Bend', machine: 'Dumbbell rack', sets: 3, reps: 12, startWeight: 24 }
    ]
  },
  quadriceps: {
    id: 'quadriceps',
    label: 'Quadriceps',
    summary: 'Knee extension and leg drive',
    accent: '#60a5fa',
    exercises: [
      { id: 'leg-press', name: 'Leg Press', machine: '45-degree sled', sets: 4, reps: 10, startWeight: 140 },
      { id: 'leg-extension', name: 'Leg Extension', machine: 'Extension machine', sets: 3, reps: 12, startWeight: 45 },
      { id: 'hack-squat', name: 'Hack Squat', machine: 'Hack squat sled', sets: 4, reps: 8, startWeight: 90 }
    ]
  },
  hamstrings: {
    id: 'hamstrings',
    label: 'Hamstrings',
    summary: 'Posterior chain and knee flexion',
    accent: '#60a5fa',
    exercises: [
      { id: 'seated-leg-curl', name: 'Seated Leg Curl', machine: 'Hamstring curl', sets: 3, reps: 12, startWeight: 45 },
      { id: 'lying-leg-curl', name: 'Lying Leg Curl', machine: 'Prone curl', sets: 3, reps: 10, startWeight: 40 },
      { id: 'romanian-deadlift', name: 'Romanian Deadlift', machine: 'Barbell station', sets: 3, reps: 8, startWeight: 80 }
    ]
  },
  calves: {
    id: 'calves',
    label: 'Calves',
    summary: 'Ankle drive and lower-leg endurance',
    accent: '#60a5fa',
    exercises: [
      { id: 'standing-calf-raise', name: 'Standing Calf Raise', machine: 'Standing calf raise', sets: 4, reps: 15, startWeight: 70 },
      { id: 'seated-calf-raise', name: 'Seated Calf Raise', machine: 'Seated calf station', sets: 4, reps: 15, startWeight: 55 },
      { id: 'calf-press', name: 'Calf Press', machine: 'Leg press sled', sets: 4, reps: 15, startWeight: 110 }
    ]
  },
  back: {
    id: 'back',
    label: 'Back',
    summary: 'Lats, traps, rows, and posterior strength',
    accent: '#60a5fa',
    exercises: [
      { id: 'lat-pulldown', name: 'Lat Pulldown', machine: 'Pulldown tower', sets: 4, reps: 10, startWeight: 55 },
      { id: 'seated-row', name: 'Seated Cable Row', machine: 'Cable row station', sets: 3, reps: 10, startWeight: 50 },
      { id: 'back-extension', name: 'Back Extension', machine: 'Extension bench', sets: 3, reps: 12, startWeight: 20 }
    ]
  }
};

export const muscleGroups = Object.values(musclePlans);

export function getMusclePlan(muscle: MuscleGroup) {
  return musclePlans[muscle];
}

export function normalizeMuscleGroup(value: unknown): MuscleGroup {
  if (typeof value === 'string' && value in musclePlans) return value as MuscleGroup;

  if (value === 'arms') return 'biceps';
  if (value === 'legs') return 'quadriceps';
  if (value === 'core') return 'abs';

  return 'chest';
}
