export type Page = 'dashboard' | 'workout' | 'progress' | 'settings';

export type AppMode = 'simple' | 'professional';

export type ThemeFamily = 'champagne' | 'olive' | 'forest' | 'blue' | 'lavender' | 'cocoa' | 'graphite' | 'pearl';

export type ThemeShade = 'dark' | 'deep' | 'balanced' | 'light';

export type FocusGroupId = 'legs' | 'chest' | 'back' | 'shoulders' | 'arms' | 'core';

export type MuscleGroup =
  | 'chest'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'quadriceps'
  | 'trapezius'
  | 'rearDeltoids'
  | 'lats'
  | 'lowerBack'
  | 'glutes'
  | 'hamstrings'
  | 'calves';

export type ExerciseInstruction = {
  setup: string;
  movement: string;
  breathing: string;
  safety: string;
  avoid: string;
};

export type ExerciseSet = {
  id: string;
  targetReps: number;
  reps: number;
  weight?: number;
  done: boolean;
  completedAt?: string;
};

export type WorkoutExercise = {
  id: string;
  templateId: string;
  name: string;
  machine: string;
  muscleGroup: FocusGroupId;
  targetMuscles: string[];
  instructions: ExerciseInstruction;
  sets: ExerciseSet[];
  completed: boolean;
  startedAt?: string;
  completedAt?: string;
};

export type MuscleGroupStatus = 'future' | 'current' | 'available' | 'completed' | 'skipped';

export type WorkoutMuscleGroup = {
  id: FocusGroupId;
  label: string;
  summary: string;
  estimatedMinutes: number;
  regions: MuscleGroup[];
  status: MuscleGroupStatus;
  exercises: WorkoutExercise[];
  startedAt?: string;
  completedAt?: string;
};

export type RestTimerState = {
  remainingSeconds: number;
  durationSeconds: number;
  isRunning: boolean;
  lastStartedAt?: string;
  exerciseId?: string;
};

export type WorkoutSummary = {
  durationMinutes: number;
  muscleGroupsCompleted: number;
  exercisesCompleted: number;
  totalSets: number;
  totalReps: number;
  totalVolume: number;
  personalRecords: string[];
  completedAt: string;
};

export type ActiveWorkout = {
  id: string;
  title: string;
  workoutType: 'Full Body';
  startedAt: string;
  modeAtStart: AppMode;
  currentGroupIndex: number;
  currentExerciseId?: string;
  groups: WorkoutMuscleGroup[];
  restTimer: RestTimerState;
  completed: boolean;
  summary?: WorkoutSummary;
};

export type CompletedWorkout = {
  id: string;
  title: string;
  workoutType: 'Full Body';
  startedAt: string;
  completedAt: string;
  mode: AppMode;
  durationMinutes: number;
  groups: WorkoutMuscleGroup[];
  summary: WorkoutSummary;
};

export type BodyMetric = {
  id: string;
  date: string;
  weight: number;
  waist?: number;
  bodyFat?: number;
};

export type ProgressPhoto = {
  id: string;
  date: string;
  month: string;
  label: string;
  imageDataUrl: string;
};

export type RecordHistoryPoint = {
  id: string;
  date: string;
  weight: number;
  reps?: number;
  volume?: number;
};

export type PersonalRecord = {
  id: string;
  exercise: string;
  currentWeight: number;
  previousWeight: number;
  bestWeight: number;
  bestReps?: number;
  dateAchieved: string;
  history: RecordHistoryPoint[];
};

export type Settings = {
  name: string;
  avatarImageDataUrl?: string;
  unit: 'kg' | 'lb';
  weeklyGoal: number;
  workoutFrequency: string;
  restTimerSeconds: number;
  notifications: boolean;
  mode: AppMode;
  themeFamily: ThemeFamily;
  themeShade: ThemeShade;
};
