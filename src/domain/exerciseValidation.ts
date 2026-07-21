import { exerciseMediaCatalog } from '../data/machineImages';
import { workoutSequence } from '../data/workoutPlan';
import type { FocusGroupId } from '../types';

const expectedTargetTerms: Record<FocusGroupId, string[]> = {
  arms: ['biceps', 'triceps', 'forearm', 'arm'],
  back: ['lat', 'back', 'row', 'trap'],
  chest: ['chest', 'pec'],
  core: ['abs', 'oblique', 'core'],
  legs: ['quadriceps', 'hamstring', 'glute', 'calf', 'calves', 'leg'],
  shoulders: ['shoulder', 'delt', 'trap']
};

const expectedEquipmentIds: Record<string, string> = {
  'leg-press': '45-degree-sled',
  'leg-extension': 'extension-machine',
  'leg-curl': 'hamstring-curl',
  'calf-raise': 'seated-calf-station',
  'chest-press': 'plate-loaded-press',
  'pec-deck': 'pec-deck-machine',
  'lat-pulldown': 'pulldown-tower',
  'seated-cable-row': 'cable-row-station',
  'shoulder-press': 'seated-press',
  'biceps-curl': 'curl-station',
  'triceps-pushdown': 'cable-stack',
  'cable-crunch': 'cable-station'
};

const expectedSourceDirectories: Record<string, string> = {
  'leg-press': 'Leg_Press',
  'leg-extension': 'Leg_Extensions',
  'leg-curl': 'Seated_Leg_Curl',
  'calf-raise': 'Standing_Calf_Raises',
  'chest-press': 'Machine_Bench_Press',
  'pec-deck': 'Butterfly',
  'lat-pulldown': 'Wide-Grip_Lat_Pulldown',
  'seated-cable-row': 'Seated_Cable_Rows',
  'shoulder-press': 'Machine_Shoulder_Military_Press',
  'biceps-curl': 'Barbell_Curl',
  'triceps-pushdown': 'Triceps_Pushdown',
  'cable-crunch': 'Cable_Crunch'
};

const exercisePhotoRoot = '/assets/exercises/real-male/';
const supportedPhotoExtension = /\.(jpg|jpeg|png|webp)$/i;

export type WorkoutPlanValidation = {
  errors: string[];
  warnings: string[];
};

export function validateWorkoutPlan(): WorkoutPlanValidation {
  const errors: string[] = [];
  const warnings: string[] = [];

  workoutSequence.forEach((group) => {
    group.exercises.forEach((exercise) => {
      const media = exerciseMediaCatalog[exercise.id];
      const targetText = exercise.targetMuscles.join(' ').toLowerCase();
      const expectedTerms = expectedTargetTerms[group.id];

      if (!expectedTerms.some((term) => targetText.includes(term))) {
        errors.push(`${exercise.name} is configured in ${group.label} but targets ${exercise.targetMuscles.join(', ')}.`);
      }

      if (!media) {
        errors.push(`${exercise.name} is missing local male exercise media.`);
        return;
      }

      if (media.focusGroup !== group.id) {
        errors.push(`${exercise.name} media belongs to ${media.focusGroup}, not ${group.id}.`);
      }

      if (media.exerciseId !== exercise.id) {
        errors.push(`${exercise.name} media exercise ID ${media.exerciseId} does not match ${exercise.id}.`);
      }

      if (media.equipmentId !== expectedEquipmentIds[exercise.id]) {
        errors.push(
          `${exercise.name} media equipment ID ${media.equipmentId} does not match ${expectedEquipmentIds[exercise.id]}.`
        );
      }

      if (media.sourceDirectory !== expectedSourceDirectories[exercise.id]) {
        errors.push(
          `${exercise.name} media source directory ${media.sourceDirectory} does not match ${
            expectedSourceDirectories[exercise.id]
          }.`
        );
      }

      if (media.license !== 'Unlicense') {
        errors.push(`${exercise.name} media must retain the free-exercise-db Unlicense attribution.`);
      }

      [media.start, media.finish].forEach((frame) => {
        if (!frame.path.startsWith(exercisePhotoRoot)) {
          errors.push(`${exercise.name} ${frame.fileName} must be stored under ${exercisePhotoRoot}.`);
        }

        if (!supportedPhotoExtension.test(frame.path)) {
          errors.push(`${exercise.name} ${frame.fileName} must be a real photo asset, not an illustration.`);
        }

        if (frame.path.endsWith('.svg')) {
          errors.push(`${exercise.name} ${frame.fileName} must not reference rejected SVG exercise artwork.`);
        }

        if (!frame.sourceUrl.includes(`/exercises/${media.sourceDirectory}/`)) {
          errors.push(`${exercise.name} ${frame.fileName} source URL must use ${media.sourceDirectory}.`);
        }
      });
    });
  });

  return { errors, warnings };
}

export function reportWorkoutPlanValidation() {
  const result = validateWorkoutPlan();

  if (result.errors.length > 0) {
    console.error('Gym Companion workout plan validation failed:', result.errors);
  }

  if (result.warnings.length > 0) {
    console.warn('Gym Companion workout plan validation warnings:', result.warnings);
  }

  return result;
}
