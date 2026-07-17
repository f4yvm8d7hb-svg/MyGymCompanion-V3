import type { BodyMetric, CompletedWorkout, PersonalRecord, ProgressPhoto, Settings } from '../types';

export type AppDataSnapshot = {
  schemaVersion: 1;
  settings: Settings;
  workouts: CompletedWorkout[];
  bodyMetrics: BodyMetric[];
  progressPhotos: ProgressPhoto[];
  strengthRecords: PersonalRecord[];
  updatedAt: string;
};

export type SyncResult = {
  ok: boolean;
  conflictCount: number;
  syncedAt?: string;
};

export interface AppStoragePort {
  load(): Promise<AppDataSnapshot>;
  save(snapshot: AppDataSnapshot): Promise<void>;
}

export interface CloudSyncPort {
  push(snapshot: AppDataSnapshot): Promise<SyncResult>;
  pull(since?: string): Promise<AppDataSnapshot | null>;
}

export interface NativeShellPort {
  platform: 'web' | 'ios' | 'android';
  scheduleMonthlyPhotoReminder(month: string): Promise<void>;
  requestPhotoLibraryAccess(): Promise<boolean>;
}

export type CoachingContext = {
  recentWorkouts: CompletedWorkout[];
  strengthRecords: PersonalRecord[];
  bodyMetrics: BodyMetric[];
};

export interface AiCoachingPort {
  generateWorkoutAdvice(context: CoachingContext): Promise<string[]>;
  summarizeProgress(context: CoachingContext): Promise<string>;
}
