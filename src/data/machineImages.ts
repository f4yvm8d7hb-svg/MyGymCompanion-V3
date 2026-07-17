import type { FocusGroupId, MuscleGroup } from '../types';

const machineImageRoot = '/assets/machines';

export function getMachineImage(exerciseName: string, machine = '', primaryMuscle?: MuscleGroup | FocusGroupId) {
  const searchable = `${exerciseName} ${machine}`.toLowerCase();

  if (searchable.includes('lat') || searchable.includes('pulldown')) {
    return `${machineImageRoot}/lat-pulldown.jpg`;
  }
  if (searchable.includes('row') || searchable.includes('back extension') || searchable.includes('roman chair')) {
    return `${machineImageRoot}/seated-cable-row.jpg`;
  }
  if (searchable.includes('pec') || searchable.includes('fly') || searchable.includes('abductor')) {
    return `${machineImageRoot}/pec-deck.png`;
  }
  if (searchable.includes('shoulder') || searchable.includes('raise') || searchable.includes('shrug')) {
    return `${machineImageRoot}/shoulder-press.jpg`;
  }
  if (searchable.includes('triceps') || searchable.includes('dip') || searchable.includes('extension')) {
    if (searchable.includes('leg extension')) return `${machineImageRoot}/leg-extension.jpg`;
    return `${machineImageRoot}/triceps-pushdown.jpg`;
  }
  if (searchable.includes('curl')) {
    if (searchable.includes('leg curl') || searchable.includes('hamstring') || searchable.includes('prone')) {
      return `${machineImageRoot}/leg-curl.jpg`;
    }
    return `${machineImageRoot}/biceps-curl.jpg`;
  }
  if (searchable.includes('leg press') || searchable.includes('hack squat') || searchable.includes('calf press')) {
    return `${machineImageRoot}/leg-press.jpg`;
  }
  if (searchable.includes('calf')) {
    return `${machineImageRoot}/calf-raise.jpg`;
  }
  if (searchable.includes('chest') || searchable.includes('press') || searchable.includes('bench')) {
    return `${machineImageRoot}/chest-press.jpg`;
  }
  if (searchable.includes('cable') || searchable.includes('woodchop') || searchable.includes('kickback')) {
    return `${machineImageRoot}/triceps-pushdown.jpg`;
  }
  if (searchable.includes('leg') || searchable.includes('squat') || searchable.includes('thrust')) {
    return `${machineImageRoot}/leg-press.jpg`;
  }

  const muscleFallbacks: Partial<Record<MuscleGroup | FocusGroupId, string>> = {
    chest: 'chest-press.jpg',
    shoulders: 'shoulder-press.jpg',
    biceps: 'biceps-curl.jpg',
    forearms: 'biceps-curl.jpg',
    abs: 'triceps-pushdown.jpg',
    obliques: 'triceps-pushdown.jpg',
    quadriceps: 'leg-press.jpg',
    calves: 'calf-raise.jpg',
    trapezius: 'shoulder-press.jpg',
    rearDeltoids: 'pec-deck.png',
    triceps: 'triceps-pushdown.jpg',
    lats: 'lat-pulldown.jpg',
    lowerBack: 'seated-cable-row.jpg',
    glutes: 'leg-press.jpg',
    hamstrings: 'leg-curl.jpg',
    legs: 'leg-press.jpg',
    back: 'lat-pulldown.jpg',
    arms: 'biceps-curl.jpg',
    core: 'triceps-pushdown.jpg'
  };

  return `${machineImageRoot}/${(primaryMuscle && muscleFallbacks[primaryMuscle]) || 'chest-press.jpg'}`;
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
