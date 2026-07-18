import type { Slug } from 'react-muscle-highlighter';
import type { FocusGroupId } from '../types';

export type BodyView = 'front' | 'back';

export type MuscleGroupSlugMap = Record<BodyView, Record<FocusGroupId, Slug[]>>;

export const BODY_MODEL_GENDER = 'male' as const;

export const ANATOMY_SOURCE = {
  package: 'react-muscle-highlighter',
  version: '1.2.0',
  license: 'MIT',
  repository: 'https://github.com/soroojshehryar/react-muscle-highlighter'
} as const;

export const muscleGroupSlugMap = {
  front: {
    legs: ['quadriceps', 'adductors', 'tibialis', 'calves'],
    chest: ['chest'],
    back: ['trapezius', 'upper-back', 'lower-back'],
    shoulders: ['deltoids'],
    arms: ['biceps', 'forearm'],
    core: ['abs', 'obliques']
  },
  back: {
    legs: ['hamstring', 'calves', 'gluteal'],
    chest: ['chest'],
    back: ['trapezius', 'upper-back', 'lower-back'],
    shoulders: ['deltoids'],
    arms: ['triceps', 'forearm'],
    core: ['obliques']
  }
} satisfies MuscleGroupSlugMap;

export const focusGroupAccessibleLabels: Record<FocusGroupId, string> = {
  legs: 'Open Legs workout',
  chest: 'Open Chest workout',
  back: 'Open Back workout',
  shoulders: 'Open Shoulders workout',
  arms: 'Open Arms workout',
  core: 'Open Core workout'
};

export function getSlugsForFocusGroup(view: BodyView, groupId: FocusGroupId): Slug[] {
  return muscleGroupSlugMap[view][groupId];
}

export function getFocusGroupForSlug(view: BodyView, slug: Slug): FocusGroupId | undefined {
  return (Object.entries(muscleGroupSlugMap[view]) as Array<[FocusGroupId, Slug[]]>).find(([, slugs]) =>
    slugs.includes(slug)
  )?.[0];
}

export function getVisibleFocusGroups(view: BodyView): FocusGroupId[] {
  return Object.entries(muscleGroupSlugMap[view])
    .filter(([, slugs]) => slugs.length > 0)
    .map(([group]) => group as FocusGroupId);
}

export function getMappedSlugs(view: BodyView): Slug[] {
  return [...new Set(Object.values(muscleGroupSlugMap[view]).flat())];
}
