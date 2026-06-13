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
    accent: '#3b82f6',
    exercises: [
      { id: 'chest-press', name: 'Machine Chest Press', machine: 'Plate-loaded press', sets: 3, reps: 8, startWeight: 60 },
      { id: 'incline-press', name: 'Incline Press', machine: 'Incline press station', sets: 3, reps: 10, startWeight: 45 },
      { id: 'pec-deck', name: 'Pec Deck Fly', machine: 'Cable fly machine', sets: 3, reps: 12, startWeight: 35 }
    ]
  },
  back: {
    id: 'back',
    label: 'Back',
    summary: 'Lats, rows, and posterior strength',
    accent: '#22c55e',
    exercises: [
      { id: 'lat-pulldown', name: 'Lat Pulldown', machine: 'Pulldown tower', sets: 4, reps: 10, startWeight: 55 },
      { id: 'seated-row', name: 'Seated Cable Row', machine: 'Cable row station', sets: 3, reps: 10, startWeight: 50 },
      { id: 'back-extension', name: 'Back Extension', machine: 'Extension bench', sets: 3, reps: 12, startWeight: 20 }
    ]
  },
  shoulders: {
    id: 'shoulders',
    label: 'Shoulders',
    summary: 'Delts, stability, and overhead drive',
    accent: '#a855f7',
    exercises: [
      { id: 'shoulder-press', name: 'Shoulder Press', machine: 'Seated press', sets: 3, reps: 8, startWeight: 35 },
      { id: 'lateral-raise', name: 'Lateral Raise', machine: 'Cable station', sets: 3, reps: 12, startWeight: 12.5 },
      { id: 'rear-delt', name: 'Rear Delt Fly', machine: 'Reverse pec deck', sets: 3, reps: 12, startWeight: 25 }
    ]
  },
  arms: {
    id: 'arms',
    label: 'Arms',
    summary: 'Biceps, triceps, and grip finishers',
    accent: '#f97316',
    exercises: [
      { id: 'curl', name: 'Preacher Curl', machine: 'Curl station', sets: 3, reps: 10, startWeight: 25 },
      { id: 'triceps-press', name: 'Triceps Pressdown', machine: 'Cable stack', sets: 3, reps: 12, startWeight: 32.5 },
      { id: 'dip-machine', name: 'Assisted Dip', machine: 'Dip machine', sets: 3, reps: 10, startWeight: 45 }
    ]
  },
  legs: {
    id: 'legs',
    label: 'Legs',
    summary: 'Quads, hamstrings, glutes, and calves',
    accent: '#06b6d4',
    exercises: [
      { id: 'leg-press', name: 'Leg Press', machine: '45-degree sled', sets: 4, reps: 10, startWeight: 140 },
      { id: 'leg-curl', name: 'Seated Leg Curl', machine: 'Hamstring curl', sets: 3, reps: 12, startWeight: 45 },
      { id: 'calf-raise', name: 'Calf Raise', machine: 'Standing calf raise', sets: 4, reps: 15, startWeight: 70 }
    ]
  },
  core: {
    id: 'core',
    label: 'Core',
    summary: 'Bracing, rotation, and trunk control',
    accent: '#eab308',
    exercises: [
      { id: 'cable-crunch', name: 'Cable Crunch', machine: 'Cable station', sets: 3, reps: 12, startWeight: 35 },
      { id: 'torso-rotation', name: 'Torso Rotation', machine: 'Rotary torso', sets: 3, reps: 10, startWeight: 30 },
      { id: 'captain-chair', name: 'Knee Raise', machine: 'Captain chair', sets: 3, reps: 12, startWeight: 0 }
    ]
  }
};

export const muscleGroups = Object.values(musclePlans);

export function getMusclePlan(muscle: MuscleGroup) {
  return musclePlans[muscle];
}
