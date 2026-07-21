export type Page = 'dashboard' | 'workout' | 'progress' | 'settings';

export type AppMode = 'simple' | 'professional';

export type ThemeId = 'graphite-gold' | 'forest-stone' | 'deep-ocean' | 'plum-copper' | 'pearl-sage';

export type EquipmentId = 'machines' | 'cables' | 'dumbbells' | 'barbells' | 'smith-machine' | 'bodyweight';

export type PrimaryGoal = 'fat-loss' | 'muscle-gain' | 'strength' | 'general-fitness' | 'maintain';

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
  skipped?: boolean;
  note?: string;
  replacedFromTemplateId?: string;
  repMin?: number;
  repMax?: number;
  restSeconds?: number;
  minimumIncrementKg?: number;
  startedAt?: string;
  completedAt?: string;
};

export type MuscleGroupStatus =
  | 'future'
  | 'current'
  | 'available'
  | 'completed'
  | 'skipped'
  | 'ready'
  | 'recovering'
  | 'fatigued'
  | 'scheduled'
  | 'unknown';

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

export type BodyMeasurement = {
  id: string;
  date: string;
  weight?: number;
  waist?: number;
  chest?: number;
  leftArm?: number;
  rightArm?: number;
  hips?: number;
  leftThigh?: number;
  rightThigh?: number;
  leftCalf?: number;
  rightCalf?: number;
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
  themeId: ThemeId;
  primaryGoal: PrimaryGoal;
  preferredTrainingDays: number[];
  preferredWorkoutDuration: number;
  availableEquipment: EquipmentId[];
};

export type RecoveryStatus = 'ready' | 'recovering' | 'fatigued' | 'scheduled' | 'completed' | 'unknown';

export type RecoveryOverride = 'automatic' | 'ready' | 'recovering' | 'fatigued';

export type PlanExercise = {
  id: string;
  exerciseId: string;
  sets: number;
  repMin: number;
  repMax: number;
  restSeconds: number;
  minimumIncrementKg: number;
};

export type PlanDay = {
  id: string;
  dayOfWeek: number;
  name: string;
  muscleGroups: FocusGroupId[];
  exercises: PlanExercise[];
};

export type TrainingPlan = {
  id: string;
  name: string;
  active: boolean;
  archived: boolean;
  templateId?: 'full-body-3' | 'upper-lower-4' | 'push-pull-legs';
  days: PlanDay[];
};

export type NutritionEntry = {
  id: string;
  createdAt: string;
  calories: number;
  proteinGrams: number;
  waterMl: number;
  bodyWeightKg?: number;
};

export type NutritionDay = {
  date: string;
  entries: NutritionEntry[];
};

export type NutritionTargets = {
  calories: number;
  proteinGrams: number;
  waterMl: number;
};

export type ExercisePreferences = {
  favouriteExerciseIds: string[];
  excludedExerciseIds: string[];
};

export type GymCompanionV3Data = {
  schemaVersion: 3;
  plans: TrainingPlan[];
  activePlanId: string;
  nutrition: NutritionDay[];
  nutritionTargets: NutritionTargets;
  recoveryOverrides: Partial<Record<FocusGroupId, RecoveryOverride>>;
  measurements: BodyMeasurement[];
  exercisePreferences: ExercisePreferences;
  exerciseNotes: Record<string, string>;
  updatedAt: string;
};
