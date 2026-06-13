import { createStrengthRecord, ensureRecordsForCatalog } from '../domain/records';
import type { BodyMetric, PersonalRecord, ProgressPhoto, Settings, WorkoutSession } from '../types';

const today = new Date().toISOString().slice(0, 10);

export const defaultSettings: Settings = {
  name: 'Athlete',
  unit: 'kg',
  weeklyGoal: 4,
  restTimerSeconds: 90,
  notifications: true
};

export const defaultWorkouts: WorkoutSession[] = [
  {
    id: 'session-1',
    title: 'Push Strength',
    muscleGroup: 'chest',
    startedAt: today,
    durationMinutes: 52,
    completed: true,
    exercises: [
      {
        id: 'exercise-1',
        name: 'Bench Press',
        sets: [
          { id: 'set-1', weight: 80, reps: 8, done: true },
          { id: 'set-2', weight: 82.5, reps: 6, done: true },
          { id: 'set-3', weight: 85, reps: 5, done: true }
        ]
      },
      {
        id: 'exercise-2',
        name: 'Incline Dumbbell Press',
        sets: [
          { id: 'set-4', weight: 30, reps: 10, done: true },
          { id: 'set-5', weight: 30, reps: 9, done: true },
          { id: 'set-6', weight: 30, reps: 8, done: true }
        ]
      }
    ]
  }
];

export const defaultMetrics: BodyMetric[] = [
  { id: 'metric-1', date: '2026-06-01', weight: 82.3, waist: 86, bodyFat: 16.4 },
  { id: 'metric-2', date: '2026-06-06', weight: 81.8, waist: 85.5, bodyFat: 16.1 },
  { id: 'metric-3', date: today, weight: 81.4, waist: 85, bodyFat: 15.8 }
];

export const defaultPhotos: ProgressPhoto[] = [];

export const defaultRecords: PersonalRecord[] = ensureRecordsForCatalog([
  createStrengthRecord('Machine Chest Press', 72.5, today),
  createStrengthRecord('Leg Press', 160, '2026-06-08'),
  createStrengthRecord('Lat Pulldown', 62.5, '2026-05-27')
]);
