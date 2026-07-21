import Body from 'react-muscle-highlighter';
import type { ExtendedBodyPart, Slug } from 'react-muscle-highlighter';
import {
  ANATOMY_SOURCE,
  BODY_MODEL_GENDER,
  focusGroupAccessibleLabels,
  getFocusGroupForSlug,
  getMappedSlugs,
  getSlugsForFocusGroup,
  getVisibleFocusGroups
} from '../data/anatomyRegions';
import { focusGroupById } from '../data/workoutPlan';
import type { BodyView } from '../data/anatomyRegions';
import type { FocusGroupId, MuscleGroupStatus } from '../types';

type AnatomyBodyMapProps = {
  currentGroupId?: FocusGroupId;
  selectedGroupId: FocusGroupId;
  groupStates: Record<FocusGroupId, MuscleGroupStatus>;
  view: BodyView;
  onSelectGroup?: (group: FocusGroupId) => void;
  onViewChange?: (view: BodyView) => void;
  variant?: 'preview' | 'workout';
  showLegend?: boolean;
};

const statusLabels: Record<MuscleGroupStatus, string> = {
  available: 'Available',
  completed: 'Completed',
  current: 'Current muscle group',
  fatigued: 'Fatigued',
  future: 'Future',
  ready: 'Ready',
  recovering: 'Recovering',
  scheduled: 'Scheduled',
  unknown: 'Unknown',
  skipped: 'Skipped'
};

const slugNames: Partial<Record<Slug, string>> = {
  abs: 'abdominals',
  adductors: 'adductors',
  biceps: 'biceps',
  calves: 'calves',
  chest: 'chest',
  deltoids: 'shoulders',
  forearm: 'forearms',
  gluteal: 'glutes',
  hamstring: 'hamstrings',
  'lower-back': 'lower back',
  obliques: 'obliques',
  quadriceps: 'quadriceps',
  tibialis: 'lower leg',
  trapezius: 'trapezius',
  triceps: 'triceps',
  'upper-back': 'upper back'
};

export default function AnatomyBodyMap({
  currentGroupId,
  selectedGroupId,
  groupStates,
  onSelectGroup,
  onViewChange,
  showLegend = false,
  variant = 'workout',
  view
}: AnatomyBodyMapProps) {
  const bodyData = getBodyData(view, groupStates, selectedGroupId, currentGroupId);
  const currentSlugs = currentGroupId ? getSlugsForFocusGroup(view, currentGroupId) : [];
  const selectedStatus = groupStates[selectedGroupId] ?? 'future';
  const selectedLabel = focusGroupById[selectedGroupId].label;
  const visibleGroups = getVisibleFocusGroups(view);

  function selectGroup(groupId: FocusGroupId) {
    if ((groupStates[groupId] ?? 'future') === 'future') return;
    onSelectGroup?.(groupId);
  }

  function handleBodyPartPress(bodyPart: ExtendedBodyPart) {
    if (!bodyPart.slug) return;
    const groupId = getFocusGroupForSlug(view, bodyPart.slug);
    if (groupId) selectGroup(groupId);
  }

  return (
    <div
      className={`muscle-atlas ${variant === 'preview' ? 'compact' : 'workout'}`}
      data-anatomy-package={ANATOMY_SOURCE.package}
      data-body-model-gender={BODY_MODEL_GENDER}
    >
      {variant === 'workout' && (
        <div className="map-view-toggle" role="tablist" aria-label="Body view">
          <button
            aria-selected={view === 'front'}
            className={view === 'front' ? 'active' : ''}
            onClick={() => onViewChange?.('front')}
            role="tab"
            type="button"
          >
            Front
          </button>
          <button
            aria-selected={view === 'back'}
            className={view === 'back' ? 'active' : ''}
            onClick={() => onViewChange?.('back')}
            role="tab"
            type="button"
          >
            Back
          </button>
        </div>
      )}

      <div className={`selected-muscle-label ${selectedStatus}`} aria-live="polite">
        <span>{statusLabels[selectedStatus]}</span>
        <strong>{selectedLabel}</strong>
      </div>

      <div
        aria-label={`${view === 'front' ? 'Front' : 'Back'} male body muscle map`}
        className={`atlas-viewport ${view}`}
        data-testid={`anatomy-atlas-${view}`}
      >
        <style>{getCurrentSlugStyles(currentSlugs)}</style>
        <div className="body-highlighter-shell">
          <Body
            border="none"
            data={bodyData}
            defaultFill="var(--muscle-future)"
            defaultStroke="color-mix(in srgb, var(--text-primary) 14%, transparent)"
            defaultStrokeWidth={0.45}
            gender={BODY_MODEL_GENDER}
            onBodyPartPress={handleBodyPartPress}
            scale={variant === 'preview' ? 1.22 : 1.56}
            side={view}
          />
        </div>
        <div className={`anatomy-hit-regions ${view}`} aria-hidden={!onSelectGroup}>
          {visibleGroups.map((groupId) => {
            const status = groupStates[groupId] ?? 'future';
            const disabled = status === 'future' || !onSelectGroup;

            return (
              <button
                aria-label={`${focusGroupAccessibleLabels[groupId]}, ${status}`}
                className={`anatomy-hit-region ${groupId}`}
                data-focus-group={groupId}
                data-testid={`muscle-region-${view}-${groupId}`}
                disabled={disabled}
                key={`${view}-${groupId}`}
                onClick={() => selectGroup(groupId)}
                type="button"
              />
            );
          })}
        </div>
        <div className="sr-only" aria-label="Body map workout actions">
          {visibleGroups.map((groupId) => {
            const status = groupStates[groupId] ?? 'future';

            return (
              <button
                aria-label={`${focusGroupAccessibleLabels[groupId]}, ${status}`}
                disabled={status === 'future' || !onSelectGroup}
                key={groupId}
                onClick={() => selectGroup(groupId)}
                type="button"
              >
                {focusGroupAccessibleLabels[groupId]}
              </button>
            );
          })}
        </div>
      </div>

      {showLegend && (
        <div className="map-legend" aria-label="Body map states">
          <span>
            <i className="legend-dot current" /> Current
          </span>
          <span>
            <i className="legend-dot completed" /> Completed
          </span>
          <span>
            <i className="legend-dot future" /> Future
          </span>
        </div>
      )}
    </div>
  );
}

function getBodyData(
  view: BodyView,
  groupStates: Record<FocusGroupId, MuscleGroupStatus>,
  selectedGroupId: FocusGroupId,
  currentGroupId?: FocusGroupId
): ExtendedBodyPart[] {
  return getMappedSlugs(view).map((slug) => {
    const groupId = getFocusGroupForSlug(view, slug);
    const status = groupId ? groupStates[groupId] ?? 'future' : 'future';
    const selected = groupId === selectedGroupId || groupId === currentGroupId;

    return {
      slug,
      styles: getPartStyles(status, selected)
    };
  });
}

function getPartStyles(status: MuscleGroupStatus, selected: boolean): NonNullable<ExtendedBodyPart['styles']> {
  const strokeWidth = selected ? 1.3 : 0.72;

  if (status === 'current') {
    return {
      fill: 'var(--muscle-current)',
      stroke: 'color-mix(in srgb, var(--accent-primary) 82%, white)',
      strokeWidth: 1.45
    };
  }

  if (status === 'completed') {
    return {
      fill: 'var(--muscle-completed)',
      stroke: 'color-mix(in srgb, var(--muscle-completed) 72%, white)',
      strokeWidth
    };
  }

  if (status === 'available') {
    return {
      fill: 'color-mix(in srgb, var(--accent-secondary) 42%, var(--muscle-future))',
      stroke: 'color-mix(in srgb, var(--accent-secondary) 42%, transparent)',
      strokeWidth
    };
  }

  if (status === 'scheduled') {
    return {
      fill: 'var(--muscle-scheduled)',
      stroke: 'color-mix(in srgb, var(--muscle-scheduled) 74%, var(--text-primary))',
      strokeWidth
    };
  }

  if (status === 'ready') {
    return {
      fill: 'var(--muscle-ready)',
      stroke: 'color-mix(in srgb, var(--muscle-ready) 72%, var(--text-primary))',
      strokeWidth
    };
  }

  if (status === 'recovering') {
    return {
      fill: 'var(--muscle-recovering)',
      stroke: 'color-mix(in srgb, var(--muscle-recovering) 72%, var(--text-primary))',
      strokeWidth
    };
  }

  if (status === 'fatigued') {
    return {
      fill: 'var(--muscle-fatigued)',
      stroke: 'color-mix(in srgb, var(--muscle-fatigued) 72%, var(--text-primary))',
      strokeWidth
    };
  }

  if (status === 'unknown') {
    return {
      fill: 'var(--muscle-unknown)',
      stroke: 'color-mix(in srgb, var(--text-secondary) 34%, transparent)',
      strokeWidth
    };
  }

  if (status === 'skipped') {
    return {
      fill: 'color-mix(in srgb, var(--warning) 58%, var(--muscle-future))',
      stroke: 'color-mix(in srgb, var(--warning) 52%, transparent)',
      strokeWidth
    };
  }

  return {
    fill: 'var(--muscle-future)',
    stroke: 'color-mix(in srgb, var(--text-primary) 12%, transparent)',
    strokeWidth: selected ? 1 : 0.45
  };
}

function getCurrentSlugStyles(currentSlugs: Slug[]) {
  return currentSlugs
    .map(
      (slug) => `
        .body-highlighter-shell path[id="${slug}"] {
          filter: drop-shadow(0 0 12px color-mix(in srgb, var(--accent-primary) 34%, transparent));
          animation: muscle-breathe 2400ms ease-in-out infinite;
        }

        .body-highlighter-shell path[id="${slug}"]:focus-visible {
          outline: 2px solid var(--accent-primary);
          outline-offset: 4px;
        }
      `
    )
    .join('\n');
}

export function getReadableSlugName(slug: Slug) {
  return slugNames[slug] ?? slug;
}
