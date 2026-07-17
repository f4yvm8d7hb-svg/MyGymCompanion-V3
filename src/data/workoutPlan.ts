import type { ExerciseInstruction, FocusGroupId, MuscleGroup } from '../types';

export type ExerciseTemplate = {
  id: string;
  name: string;
  machine: string;
  sets: number;
  reps: number;
  startWeight: number;
  targetMuscles: string[];
  instructions: ExerciseInstruction;
};

export type FocusGroupPlan = {
  id: FocusGroupId;
  label: string;
  summary: string;
  estimatedMinutes: number;
  regions: MuscleGroup[];
  view: 'front' | 'back';
  exercises: ExerciseTemplate[];
};

const instructions = {
  press: {
    setup: 'Sit tall with your back supported and handles level with the mid-chest.',
    movement: 'Press smoothly until the arms are almost straight, then return under control.',
    breathing: 'Exhale as you press. Inhale during the controlled return.',
    safety: 'Keep shoulders down and avoid locking the elbows hard.',
    avoid: 'Do not bounce the handles or lift your back away from the pad.'
  },
  fly: {
    setup: 'Adjust the seat so handles line up with the chest and keep elbows softly bent.',
    movement: 'Bring the handles together in front of the chest, then open slowly.',
    breathing: 'Exhale as the arms close. Inhale as the chest opens.',
    safety: 'Use a range that feels strong through the chest without shoulder strain.',
    avoid: 'Do not let the weight stack drop between repetitions.'
  },
  pulldown: {
    setup: 'Sit with thighs secured, chest tall, and hands slightly wider than shoulders.',
    movement: 'Pull the bar toward the upper chest, then let it rise with control.',
    breathing: 'Exhale as you pull down. Inhale as the bar returns upward.',
    safety: 'Keep the ribs stacked and avoid pulling behind the neck.',
    avoid: 'Do not lean far back or turn the movement into a swing.'
  },
  row: {
    setup: 'Sit tall with feet planted and hold the handles with relaxed shoulders.',
    movement: 'Pull elbows back close to the body, squeeze briefly, then return slowly.',
    breathing: 'Exhale on the pull. Inhale as the arms extend.',
    safety: 'Keep the torso steady and the spine neutral.',
    avoid: 'Do not round the lower back or jerk the handle.'
  },
  shoulderPress: {
    setup: 'Set the seat so handles begin around shoulder height.',
    movement: 'Press upward smoothly, then lower until elbows are just below shoulders.',
    breathing: 'Exhale as you press. Inhale as you lower.',
    safety: 'Keep wrists stacked over elbows and ribs down.',
    avoid: 'Do not shrug aggressively or arch the lower back.'
  },
  curl: {
    setup: 'Set the pad so upper arms are supported and elbows line up with the pivot.',
    movement: 'Curl the handle up, pause briefly, then lower with control.',
    breathing: 'Exhale as you curl. Inhale on the way down.',
    safety: 'Keep shoulders relaxed and wrists neutral.',
    avoid: 'Do not lift the elbows or swing your torso.'
  },
  pushdown: {
    setup: 'Stand tall at the cable with elbows close to your sides.',
    movement: 'Press the handle down until arms are straight, then return to elbow height.',
    breathing: 'Exhale while pressing down. Inhale during the return.',
    safety: 'Keep upper arms still and shoulders relaxed.',
    avoid: 'Do not lean your body weight into the cable.'
  },
  legPress: {
    setup: 'Place feet hip-width on the platform and set the seat so knees bend comfortably.',
    movement: 'Press the platform away, then lower until knees are bent with control.',
    breathing: 'Exhale as you press. Inhale as you lower.',
    safety: 'Keep knees tracking in line with toes and lower back against the pad.',
    avoid: 'Do not lock the knees or let them collapse inward.'
  },
  legExtension: {
    setup: 'Align knees with the machine pivot and place the pad above the ankles.',
    movement: 'Extend the knees until legs are almost straight, then lower slowly.',
    breathing: 'Exhale as you lift. Inhale as you lower.',
    safety: 'Move smoothly and keep hips anchored to the seat.',
    avoid: 'Do not kick the weight up or slam the stack down.'
  },
  legCurl: {
    setup: 'Align knees with the pivot and position the pad just above the heels.',
    movement: 'Curl heels toward the body, pause, then return under control.',
    breathing: 'Exhale on the curl. Inhale as the legs extend.',
    safety: 'Keep hips down and use a controlled range.',
    avoid: 'Do not arch the back to move more weight.'
  },
  calfRaise: {
    setup: 'Place the balls of the feet on the platform with heels free to move.',
    movement: 'Rise onto the toes, pause, then lower until calves stretch gently.',
    breathing: 'Exhale as you rise. Inhale as you lower.',
    safety: 'Keep ankles controlled and avoid rolling outward.',
    avoid: 'Do not bounce through the bottom of the repetition.'
  },
  core: {
    setup: 'Brace the torso and set the cable or pad so the movement feels stable.',
    movement: 'Move through the trunk deliberately while keeping hips controlled.',
    breathing: 'Exhale through the effort and keep breathing between repetitions.',
    safety: 'Keep the movement smooth and stop if the lower back pinches.',
    avoid: 'Do not rush or use momentum through the spine.'
  }
} satisfies Record<string, ExerciseInstruction>;

export const workoutSequence: FocusGroupPlan[] = [
  {
    id: 'legs',
    label: 'Legs',
    summary: 'Lower-body drive, knee strength, hamstrings, and calves.',
    estimatedMinutes: 16,
    regions: ['quadriceps', 'hamstrings', 'glutes', 'calves'],
    view: 'front',
    exercises: [
      {
        id: 'leg-press',
        name: 'Leg Press',
        machine: '45-degree sled',
        sets: 3,
        reps: 10,
        startWeight: 140,
        targetMuscles: ['Quadriceps', 'Glutes', 'Hamstrings'],
        instructions: instructions.legPress
      },
      {
        id: 'leg-extension',
        name: 'Leg Extension',
        machine: 'Extension machine',
        sets: 3,
        reps: 12,
        startWeight: 45,
        targetMuscles: ['Quadriceps'],
        instructions: instructions.legExtension
      },
      {
        id: 'leg-curl',
        name: 'Leg Curl',
        machine: 'Hamstring curl',
        sets: 3,
        reps: 12,
        startWeight: 42.5,
        targetMuscles: ['Hamstrings'],
        instructions: instructions.legCurl
      },
      {
        id: 'calf-raise',
        name: 'Calf Raise',
        machine: 'Seated calf station',
        sets: 3,
        reps: 15,
        startWeight: 55,
        targetMuscles: ['Calves'],
        instructions: instructions.calfRaise
      }
    ]
  },
  {
    id: 'chest',
    label: 'Chest',
    summary: 'Controlled pressing and chest isolation.',
    estimatedMinutes: 10,
    regions: ['chest'],
    view: 'front',
    exercises: [
      {
        id: 'chest-press',
        name: 'Chest Press',
        machine: 'Plate-loaded press',
        sets: 3,
        reps: 10,
        startWeight: 60,
        targetMuscles: ['Chest', 'Triceps', 'Front delts'],
        instructions: instructions.press
      },
      {
        id: 'pec-deck',
        name: 'Pec Deck',
        machine: 'Pec deck machine',
        sets: 3,
        reps: 12,
        startWeight: 35,
        targetMuscles: ['Chest'],
        instructions: instructions.fly
      }
    ]
  },
  {
    id: 'back',
    label: 'Back',
    summary: 'Pulling strength for lats, upper back, and posture.',
    estimatedMinutes: 11,
    regions: ['lats', 'trapezius', 'rearDeltoids', 'lowerBack'],
    view: 'back',
    exercises: [
      {
        id: 'lat-pulldown',
        name: 'Lat Pulldown',
        machine: 'Pulldown tower',
        sets: 3,
        reps: 10,
        startWeight: 55,
        targetMuscles: ['Lats', 'Biceps', 'Upper back'],
        instructions: instructions.pulldown
      },
      {
        id: 'seated-cable-row',
        name: 'Seated Cable Row',
        machine: 'Cable row station',
        sets: 3,
        reps: 10,
        startWeight: 50,
        targetMuscles: ['Lats', 'Mid back', 'Biceps'],
        instructions: instructions.row
      }
    ]
  },
  {
    id: 'shoulders',
    label: 'Shoulders',
    summary: 'Stable overhead pressing and shoulder control.',
    estimatedMinutes: 8,
    regions: ['shoulders', 'rearDeltoids', 'trapezius'],
    view: 'front',
    exercises: [
      {
        id: 'shoulder-press',
        name: 'Shoulder Press',
        machine: 'Seated press',
        sets: 3,
        reps: 10,
        startWeight: 35,
        targetMuscles: ['Shoulders', 'Triceps'],
        instructions: instructions.shoulderPress
      }
    ]
  },
  {
    id: 'arms',
    label: 'Arms',
    summary: 'Direct arm work for biceps, triceps, and grip.',
    estimatedMinutes: 10,
    regions: ['biceps', 'triceps', 'forearms'],
    view: 'front',
    exercises: [
      {
        id: 'biceps-curl',
        name: 'Biceps Curl',
        machine: 'Curl station',
        sets: 3,
        reps: 12,
        startWeight: 25,
        targetMuscles: ['Biceps', 'Forearms'],
        instructions: instructions.curl
      },
      {
        id: 'triceps-pushdown',
        name: 'Triceps Pushdown',
        machine: 'Cable stack',
        sets: 3,
        reps: 12,
        startWeight: 32.5,
        targetMuscles: ['Triceps'],
        instructions: instructions.pushdown
      }
    ]
  },
  {
    id: 'core',
    label: 'Core',
    summary: 'Bracing, controlled trunk flexion, and rotation.',
    estimatedMinutes: 7,
    regions: ['abs', 'obliques', 'lowerBack'],
    view: 'front',
    exercises: [
      {
        id: 'cable-crunch',
        name: 'Cable Crunch',
        machine: 'Cable station',
        sets: 3,
        reps: 12,
        startWeight: 35,
        targetMuscles: ['Abs', 'Obliques'],
        instructions: instructions.core
      }
    ]
  }
];

export const focusGroups = workoutSequence;

export const focusGroupById = Object.fromEntries(workoutSequence.map((group) => [group.id, group])) as Record<
  FocusGroupId,
  FocusGroupPlan
>;

export const muscleToFocusGroup = workoutSequence.reduce((map, group) => {
  group.regions.forEach((region) => {
    map[region] = group.id;
  });
  return map;
}, {} as Partial<Record<MuscleGroup, FocusGroupId>>);

export function getFocusGroup(id: FocusGroupId) {
  return focusGroupById[id];
}

export function getFocusGroupForMuscle(muscle: MuscleGroup): FocusGroupId {
  return muscleToFocusGroup[muscle] ?? 'chest';
}

export function getExerciseTemplate(exerciseId: string) {
  return workoutSequence.flatMap((group) => group.exercises).find((exercise) => exercise.id === exerciseId);
}
