export type Page = 'dashboard' | 'workout' | 'progress' | 'records' | 'settings';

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

export type ExerciseSet = {
  id: string;
  weight: number;
  reps: number;
  done: boolean;
};

export type Exercise = {
  id: string;
  name: string;
  machine?: string;
  sets: ExerciseSet[];
};

export type WorkoutSession = {
  id: string;
  title: string;
  muscleGroup?: MuscleGroup;
  startedAt: string;
  durationMinutes: number;
  exercises: Exercise[];
  completed: boolean;
  guidedStarted?: boolean;
  currentExerciseIndex?: number;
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
};

export type PersonalRecord = {
  id: string;
  exercise: string;
  currentWeight: number;
  previousWeight: number;
  bestWeight: number;
  dateAchieved: string;
  history: RecordHistoryPoint[];
};

export type Settings = {
  name: string;
  unit: 'kg' | 'lb';
  weeklyGoal: number;
  restTimerSeconds: number;
  notifications: boolean;
};
