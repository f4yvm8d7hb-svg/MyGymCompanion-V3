import type { FocusGroupId, MuscleGroup } from '../types';

const exerciseImageRoot = '/assets/exercises/real-male';
const sourceRepository = 'https://github.com/yuhonas/free-exercise-db';
const rawSourceRoot = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises';

export type ExerciseMediaFrame = {
  fileName: string;
  path: string;
  originalFileName: string;
  originalPath: string;
  sourceUrl: string;
};

export type ExerciseMediaMetadata = {
  exerciseId: string;
  exerciseName: string;
  focusGroup: FocusGroupId;
  equipmentId: string;
  sourceDirectory: string;
  start: ExerciseMediaFrame;
  finish: ExerciseMediaFrame;
  license: 'Unlicense';
  source: 'free-exercise-db exercise photographs';
  sourceRepository: typeof sourceRepository;
};

type ExerciseMediaSeed = Omit<ExerciseMediaMetadata, 'start' | 'finish' | 'license' | 'source' | 'sourceRepository'> & {
  startFileName: string;
  finishFileName: string;
};

const exerciseMediaSeeds: ExerciseMediaSeed[] = [
  {
    exerciseId: 'leg-press',
    exerciseName: 'Leg Press',
    focusGroup: 'legs',
    equipmentId: '45-degree-sled',
    sourceDirectory: 'Leg_Press',
    startFileName: 'leg-press-start.webp',
    finishFileName: 'leg-press-finish.webp'
  },
  {
    exerciseId: 'leg-extension',
    exerciseName: 'Leg Extension',
    focusGroup: 'legs',
    equipmentId: 'extension-machine',
    sourceDirectory: 'Leg_Extensions',
    startFileName: 'leg-extension-start.webp',
    finishFileName: 'leg-extension-finish.webp'
  },
  {
    exerciseId: 'leg-curl',
    exerciseName: 'Leg Curl',
    focusGroup: 'legs',
    equipmentId: 'hamstring-curl',
    sourceDirectory: 'Seated_Leg_Curl',
    startFileName: 'leg-curl-start.webp',
    finishFileName: 'leg-curl-finish.webp'
  },
  {
    exerciseId: 'calf-raise',
    exerciseName: 'Calf Raise',
    focusGroup: 'legs',
    equipmentId: 'seated-calf-station',
    sourceDirectory: 'Standing_Calf_Raises',
    startFileName: 'calf-raise-start.webp',
    finishFileName: 'calf-raise-finish.webp'
  },
  {
    exerciseId: 'chest-press',
    exerciseName: 'Chest Press',
    focusGroup: 'chest',
    equipmentId: 'plate-loaded-press',
    sourceDirectory: 'Machine_Bench_Press',
    startFileName: 'chest-press-start.webp',
    finishFileName: 'chest-press-finish.webp'
  },
  {
    exerciseId: 'pec-deck',
    exerciseName: 'Pec Deck',
    focusGroup: 'chest',
    equipmentId: 'pec-deck-machine',
    sourceDirectory: 'Butterfly',
    startFileName: 'pec-deck-start.webp',
    finishFileName: 'pec-deck-finish.webp'
  },
  {
    exerciseId: 'lat-pulldown',
    exerciseName: 'Lat Pulldown',
    focusGroup: 'back',
    equipmentId: 'pulldown-tower',
    sourceDirectory: 'Wide-Grip_Lat_Pulldown',
    startFileName: 'lat-pulldown-start.webp',
    finishFileName: 'lat-pulldown-finish.webp'
  },
  {
    exerciseId: 'seated-cable-row',
    exerciseName: 'Seated Cable Row',
    focusGroup: 'back',
    equipmentId: 'cable-row-station',
    sourceDirectory: 'Seated_Cable_Rows',
    startFileName: 'seated-cable-row-start.webp',
    finishFileName: 'seated-cable-row-finish.webp'
  },
  {
    exerciseId: 'shoulder-press',
    exerciseName: 'Shoulder Press',
    focusGroup: 'shoulders',
    equipmentId: 'seated-press',
    sourceDirectory: 'Machine_Shoulder_Military_Press',
    startFileName: 'shoulder-press-start.webp',
    finishFileName: 'shoulder-press-finish.webp'
  },
  {
    exerciseId: 'biceps-curl',
    exerciseName: 'Biceps Curl',
    focusGroup: 'arms',
    equipmentId: 'curl-station',
    sourceDirectory: 'Barbell_Curl',
    startFileName: 'biceps-curl-start.webp',
    finishFileName: 'biceps-curl-finish.webp'
  },
  {
    exerciseId: 'triceps-pushdown',
    exerciseName: 'Triceps Pushdown',
    focusGroup: 'arms',
    equipmentId: 'cable-stack',
    sourceDirectory: 'Triceps_Pushdown',
    startFileName: 'triceps-pushdown-start.webp',
    finishFileName: 'triceps-pushdown-finish.webp'
  },
  {
    exerciseId: 'cable-crunch',
    exerciseName: 'Cable Crunch',
    focusGroup: 'core',
    equipmentId: 'cable-station',
    sourceDirectory: 'Cable_Crunch',
    startFileName: 'cable-crunch-start.webp',
    finishFileName: 'cable-crunch-finish.webp'
  }
];

function createFrame(sourceDirectory: string, sourceIndex: 0 | 1, fileName: string): ExerciseMediaFrame {
  const originalFileName = fileName.replace('.webp', '.jpg');

  return {
    fileName,
    path: `${exerciseImageRoot}/${fileName}`,
    originalFileName,
    originalPath: `${exerciseImageRoot}/${originalFileName}`,
    sourceUrl: `${rawSourceRoot}/${sourceDirectory}/${sourceIndex}.jpg`
  };
}

export const exerciseMediaCatalog = exerciseMediaSeeds.reduce(
  (catalog, item) => {
    catalog[item.exerciseId] = {
      exerciseId: item.exerciseId,
      exerciseName: item.exerciseName,
      focusGroup: item.focusGroup,
      equipmentId: item.equipmentId,
      sourceDirectory: item.sourceDirectory,
      start: createFrame(item.sourceDirectory, 0, item.startFileName),
      finish: createFrame(item.sourceDirectory, 1, item.finishFileName),
      license: 'Unlicense',
      source: 'free-exercise-db exercise photographs',
      sourceRepository
    };
    return catalog;
  },
  {} as Record<string, ExerciseMediaMetadata>
);

export function getExerciseMedia(exerciseId: string) {
  return exerciseMediaCatalog[exerciseId];
}

export function getMachineImage(exerciseName: string, machine = '', primaryMuscle?: MuscleGroup | FocusGroupId) {
  const normalized = slugify(exerciseName);
  const exact = exerciseMediaCatalog[normalized];
  if (exact) return exact.start.path;

  const searchable = `${exerciseName} ${machine}`.toLowerCase();
  const matched = Object.values(exerciseMediaCatalog).find(
    (media) => searchable.includes(media.exerciseName.toLowerCase()) || searchable.includes(media.exerciseId)
  );

  if (matched) return matched.start.path;

  const fallbackByMuscle: Partial<Record<MuscleGroup | FocusGroupId, string>> = {
    abs: 'cable-crunch',
    arms: 'biceps-curl',
    back: 'lat-pulldown',
    biceps: 'biceps-curl',
    calves: 'calf-raise',
    chest: 'chest-press',
    core: 'cable-crunch',
    forearms: 'biceps-curl',
    glutes: 'leg-press',
    hamstrings: 'leg-curl',
    lats: 'lat-pulldown',
    legs: 'leg-press',
    lowerBack: 'seated-cable-row',
    obliques: 'cable-crunch',
    quadriceps: 'leg-press',
    rearDeltoids: 'seated-cable-row',
    shoulders: 'shoulder-press',
    trapezius: 'shoulder-press',
    triceps: 'triceps-pushdown'
  };

  const fallbackId = (primaryMuscle && fallbackByMuscle[primaryMuscle]) || 'chest-press';
  return exerciseMediaCatalog[fallbackId].start.path;
}

const secondaryTargets: Array<[string[], string[]]> = [
  [['chest', 'pec', 'incline'], ['Chest', 'Triceps', 'Front Delts']],
  [['lat', 'pulldown', 'row'], ['Lats', 'Biceps', 'Upper Back']],
  [['shoulder', 'lateral', 'front raise'], ['Shoulders', 'Triceps', 'Upper Chest']],
  [['triceps', 'dip', 'overhead extension'], ['Triceps', 'Chest', 'Shoulders']],
  [['curl', 'biceps'], ['Biceps', 'Forearms']],
  [['leg press', 'hack squat'], ['Quadriceps', 'Glutes', 'Hamstrings']],
  [['leg extension'], ['Quadriceps']],
  [['leg curl', 'romanian'], ['Hamstrings', 'Glutes']],
  [['calf'], ['Calves']],
  [['crunch', 'knee raise'], ['Abs', 'Hip Flexors']],
  [['rotation', 'woodchop', 'side bend'], ['Obliques', 'Abs']]
];

export function getExerciseTargets(exerciseName: string, primaryMuscle: MuscleGroup) {
  const normalized = exerciseName.toLowerCase();
  const match = secondaryTargets.find(([keywords]) => keywords.some((keyword) => normalized.includes(keyword)));

  return match?.[1] ?? [primaryMuscle.replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase())];
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
