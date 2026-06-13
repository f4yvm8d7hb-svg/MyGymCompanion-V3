import type { MuscleGroup } from '../types';

export type MuscleView = 'front' | 'back';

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
  view: MuscleView;
  summary: string;
  accent: string;
  exercises: ExerciseTemplate[];
};

export const muscleAtlasSource = {
  title: 'Muscles front and back.svg',
  url: 'https://commons.wikimedia.org/wiki/File:Muscles_front_and_back.svg',
  license: 'CC BY-SA 4.0',
  authors: 'OpenStax, Tomas Kebert, umimeto.org'
};

const blue = '#60a5fa';

export const musclePlans: Record<MuscleGroup, MusclePlan> = {
  chest: {
    id: 'chest',
    label: 'Chest',
    view: 'front',
    summary: 'Press strength and upper-body power',
    accent: blue,
    exercises: [
      { id: 'chest-press', name: 'Machine Chest Press', machine: 'Plate-loaded press', sets: 3, reps: 8, startWeight: 60 },
      { id: 'incline-press', name: 'Incline Press', machine: 'Incline press station', sets: 3, reps: 10, startWeight: 45 },
      { id: 'pec-deck', name: 'Pec Deck Fly', machine: 'Cable fly machine', sets: 3, reps: 12, startWeight: 35 }
    ]
  },
  shoulders: {
    id: 'shoulders',
    label: 'Shoulders',
    view: 'front',
    summary: 'Delts, stability, and overhead drive',
    accent: blue,
    exercises: [
      { id: 'shoulder-press', name: 'Shoulder Press', machine: 'Seated press', sets: 3, reps: 8, startWeight: 35 },
      { id: 'lateral-raise', name: 'Lateral Raise', machine: 'Cable station', sets: 3, reps: 12, startWeight: 12.5 },
      { id: 'front-raise', name: 'Front Raise', machine: 'Cable station', sets: 3, reps: 12, startWeight: 10 }
    ]
  },
  biceps: {
    id: 'biceps',
    label: 'Biceps',
    view: 'front',
    summary: 'Elbow flexion and upper-arm strength',
    accent: blue,
    exercises: [
      { id: 'preacher-curl', name: 'Preacher Curl', machine: 'Curl station', sets: 3, reps: 10, startWeight: 25 },
      { id: 'cable-curl', name: 'Cable Curl', machine: 'Cable stack', sets: 3, reps: 12, startWeight: 22.5 },
      { id: 'hammer-curl', name: 'Hammer Curl', machine: 'Dumbbell rack', sets: 3, reps: 10, startWeight: 18 }
    ]
  },
  forearms: {
    id: 'forearms',
    label: 'Forearms',
    view: 'front',
    summary: 'Grip, wrist control, and carry strength',
    accent: blue,
    exercises: [
      { id: 'wrist-curl', name: 'Wrist Curl', machine: 'Cable station', sets: 3, reps: 15, startWeight: 12.5 },
      { id: 'reverse-curl', name: 'Reverse Curl', machine: 'EZ bar station', sets: 3, reps: 12, startWeight: 20 },
      { id: 'farmers-carry', name: 'Farmers Carry', machine: 'Dumbbell rack', sets: 4, reps: 30, startWeight: 32 }
    ]
  },
  abs: {
    id: 'abs',
    label: 'Abs',
    view: 'front',
    summary: 'Bracing, flexion, and trunk control',
    accent: blue,
    exercises: [
      { id: 'cable-crunch', name: 'Cable Crunch', machine: 'Cable station', sets: 3, reps: 12, startWeight: 35 },
      { id: 'captain-chair', name: 'Knee Raise', machine: 'Captain chair', sets: 3, reps: 12, startWeight: 0 },
      { id: 'ab-crunch-machine', name: 'Ab Crunch Machine', machine: 'Crunch machine', sets: 3, reps: 12, startWeight: 30 }
    ]
  },
  obliques: {
    id: 'obliques',
    label: 'Obliques',
    view: 'front',
    summary: 'Rotation, anti-rotation, and side core',
    accent: blue,
    exercises: [
      { id: 'torso-rotation', name: 'Torso Rotation', machine: 'Rotary torso', sets: 3, reps: 10, startWeight: 30 },
      { id: 'cable-woodchop', name: 'Cable Woodchop', machine: 'Cable station', sets: 3, reps: 12, startWeight: 22.5 },
      { id: 'side-bend', name: 'Loaded Side Bend', machine: 'Dumbbell rack', sets: 3, reps: 12, startWeight: 24 }
    ]
  },
  quadriceps: {
    id: 'quadriceps',
    label: 'Quadriceps',
    view: 'front',
    summary: 'Knee extension and leg drive',
    accent: blue,
    exercises: [
      { id: 'leg-press', name: 'Leg Press', machine: '45-degree sled', sets: 4, reps: 10, startWeight: 140 },
      { id: 'leg-extension', name: 'Leg Extension', machine: 'Extension machine', sets: 3, reps: 12, startWeight: 45 },
      { id: 'hack-squat', name: 'Hack Squat', machine: 'Hack squat sled', sets: 4, reps: 8, startWeight: 90 }
    ]
  },
  calves: {
    id: 'calves',
    label: 'Calves',
    view: 'front',
    summary: 'Ankle drive and lower-leg endurance',
    accent: blue,
    exercises: [
      { id: 'standing-calf-raise', name: 'Standing Calf Raise', machine: 'Standing calf raise', sets: 4, reps: 15, startWeight: 70 },
      { id: 'seated-calf-raise', name: 'Seated Calf Raise', machine: 'Seated calf station', sets: 4, reps: 15, startWeight: 55 },
      { id: 'calf-press', name: 'Calf Press', machine: 'Leg press sled', sets: 4, reps: 15, startWeight: 110 }
    ]
  },
  trapezius: {
    id: 'trapezius',
    label: 'Trapezius',
    view: 'back',
    summary: 'Upper back, neck support, and scapular control',
    accent: blue,
    exercises: [
      { id: 'machine-shrug', name: 'Machine Shrug', machine: 'Shrug station', sets: 4, reps: 10, startWeight: 80 },
      { id: 'face-pull', name: 'Face Pull', machine: 'Cable stack', sets: 3, reps: 12, startWeight: 25 },
      { id: 'high-row', name: 'High Row', machine: 'Plate-loaded row', sets: 3, reps: 10, startWeight: 55 }
    ]
  },
  rearDeltoids: {
    id: 'rearDeltoids',
    label: 'Rear Deltoids',
    view: 'back',
    summary: 'Rear shoulder stability and posture',
    accent: blue,
    exercises: [
      { id: 'rear-delt-fly', name: 'Rear Delt Fly', machine: 'Reverse pec deck', sets: 3, reps: 12, startWeight: 25 },
      { id: 'reverse-cable-fly', name: 'Reverse Cable Fly', machine: 'Cable station', sets: 3, reps: 12, startWeight: 12.5 },
      { id: 'wide-row', name: 'Wide Grip Row', machine: 'Cable row station', sets: 3, reps: 10, startWeight: 45 }
    ]
  },
  triceps: {
    id: 'triceps',
    label: 'Triceps',
    view: 'back',
    summary: 'Pressdowns, dips, and lockout power',
    accent: blue,
    exercises: [
      { id: 'triceps-pressdown', name: 'Triceps Pressdown', machine: 'Cable stack', sets: 3, reps: 12, startWeight: 32.5 },
      { id: 'dip-machine', name: 'Assisted Dip', machine: 'Dip machine', sets: 3, reps: 10, startWeight: 45 },
      { id: 'overhead-extension', name: 'Overhead Extension', machine: 'Cable station', sets: 3, reps: 12, startWeight: 25 }
    ]
  },
  lats: {
    id: 'lats',
    label: 'Lats',
    view: 'back',
    summary: 'Width, pulldowns, and row strength',
    accent: blue,
    exercises: [
      { id: 'lat-pulldown', name: 'Lat Pulldown', machine: 'Pulldown tower', sets: 4, reps: 10, startWeight: 55 },
      { id: 'seated-row', name: 'Seated Cable Row', machine: 'Cable row station', sets: 3, reps: 10, startWeight: 50 },
      { id: 'straight-arm-pulldown', name: 'Straight Arm Pulldown', machine: 'Cable stack', sets: 3, reps: 12, startWeight: 27.5 }
    ]
  },
  lowerBack: {
    id: 'lowerBack',
    label: 'Lower Back',
    view: 'back',
    summary: 'Spinal erectors and posterior trunk strength',
    accent: blue,
    exercises: [
      { id: 'back-extension', name: 'Back Extension', machine: 'Extension bench', sets: 3, reps: 12, startWeight: 20 },
      { id: 'roman-chair', name: 'Roman Chair Extension', machine: 'Roman chair', sets: 3, reps: 12, startWeight: 0 },
      { id: 'rack-pull', name: 'Rack Pull', machine: 'Barbell station', sets: 3, reps: 6, startWeight: 100 }
    ]
  },
  glutes: {
    id: 'glutes',
    label: 'Glutes',
    view: 'back',
    summary: 'Hip extension and posterior chain power',
    accent: blue,
    exercises: [
      { id: 'hip-thrust', name: 'Hip Thrust', machine: 'Hip thrust station', sets: 4, reps: 8, startWeight: 90 },
      { id: 'glute-kickback', name: 'Glute Kickback', machine: 'Cable station', sets: 3, reps: 12, startWeight: 20 },
      { id: 'abductor-machine', name: 'Hip Abduction', machine: 'Abductor machine', sets: 3, reps: 15, startWeight: 45 }
    ]
  },
  hamstrings: {
    id: 'hamstrings',
    label: 'Hamstrings',
    view: 'back',
    summary: 'Posterior chain and knee flexion',
    accent: blue,
    exercises: [
      { id: 'seated-leg-curl', name: 'Seated Leg Curl', machine: 'Hamstring curl', sets: 3, reps: 12, startWeight: 45 },
      { id: 'lying-leg-curl', name: 'Lying Leg Curl', machine: 'Prone curl', sets: 3, reps: 10, startWeight: 40 },
      { id: 'romanian-deadlift', name: 'Romanian Deadlift', machine: 'Barbell station', sets: 3, reps: 8, startWeight: 80 }
    ]
  }
};

export const muscleGroups = Object.values(musclePlans);
export const frontMuscleGroups = muscleGroups.filter((group) => group.view === 'front');
export const backMuscleGroups = muscleGroups.filter((group) => group.view === 'back');

export function getMusclePlan(muscle: MuscleGroup) {
  return musclePlans[muscle];
}

export function normalizeMuscleGroup(value: unknown): MuscleGroup {
  if (typeof value === 'string' && value in musclePlans) return value as MuscleGroup;

  if (value === 'arms') return 'biceps';
  if (value === 'legs') return 'quadriceps';
  if (value === 'core') return 'abs';
  if (value === 'back') return 'lats';

  return 'chest';
}
