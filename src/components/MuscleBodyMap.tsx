import { Check, Circle, Focus, Lock } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { focusGroupById, getFocusGroupForMuscle, workoutSequence } from '../data/workoutPlan';
import type { FocusGroupId, MuscleGroup, MuscleGroupStatus } from '../types';

type BodyView = 'front' | 'back';

type GroupState = Record<FocusGroupId, MuscleGroupStatus>;

type MuscleBodyMapProps = {
  currentGroupId?: FocusGroupId;
  selectedGroupId?: FocusGroupId;
  groupStates?: Partial<GroupState>;
  onSelectGroup?: (group: FocusGroupId) => void;
  compact?: boolean;
  showLegend?: boolean;
};

type Hotspot = {
  muscle: MuscleGroup;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotate?: number;
};

const frontHotspots: Hotspot[] = [
  { muscle: 'shoulders', label: 'Shoulders', x: 20, y: 20, width: 60, height: 10 },
  { muscle: 'chest', label: 'Chest', x: 34, y: 23, width: 32, height: 12 },
  { muscle: 'biceps', label: 'Left biceps', x: 18, y: 29, width: 13, height: 14, rotate: 10 },
  { muscle: 'biceps', label: 'Right biceps', x: 69, y: 29, width: 13, height: 14, rotate: -10 },
  { muscle: 'forearms', label: 'Left forearm', x: 11, y: 40, width: 13, height: 19, rotate: 9 },
  { muscle: 'forearms', label: 'Right forearm', x: 76, y: 40, width: 13, height: 19, rotate: -9 },
  { muscle: 'abs', label: 'Abs', x: 42, y: 32, width: 16, height: 23 },
  { muscle: 'obliques', label: 'Left obliques', x: 31, y: 34, width: 12, height: 22, rotate: -4 },
  { muscle: 'obliques', label: 'Right obliques', x: 57, y: 34, width: 12, height: 22, rotate: 4 },
  { muscle: 'quadriceps', label: 'Left quadriceps', x: 30, y: 56, width: 17, height: 23, rotate: 2 },
  { muscle: 'quadriceps', label: 'Right quadriceps', x: 53, y: 56, width: 17, height: 23, rotate: -2 },
  { muscle: 'calves', label: 'Left calf', x: 29, y: 78, width: 15, height: 18, rotate: 3 },
  { muscle: 'calves', label: 'Right calf', x: 56, y: 78, width: 15, height: 18, rotate: -3 }
];

const backHotspots: Hotspot[] = [
  { muscle: 'trapezius', label: 'Trapezius', x: 41, y: 16, width: 18, height: 16 },
  { muscle: 'rearDeltoids', label: 'Rear deltoids', x: 28, y: 22, width: 44, height: 9 },
  { muscle: 'triceps', label: 'Left triceps', x: 25, y: 31, width: 11, height: 14, rotate: 8 },
  { muscle: 'triceps', label: 'Right triceps', x: 64, y: 31, width: 11, height: 14, rotate: -8 },
  { muscle: 'forearms', label: 'Left forearm', x: 18, y: 42, width: 11, height: 17, rotate: 8 },
  { muscle: 'forearms', label: 'Right forearm', x: 71, y: 42, width: 11, height: 17, rotate: -8 },
  { muscle: 'lats', label: 'Left lat', x: 34, y: 29, width: 14, height: 22, rotate: -4 },
  { muscle: 'lats', label: 'Right lat', x: 52, y: 29, width: 14, height: 22, rotate: 4 },
  { muscle: 'lowerBack', label: 'Lower back', x: 41, y: 42, width: 18, height: 14 },
  { muscle: 'glutes', label: 'Glutes', x: 35, y: 53, width: 30, height: 13 },
  { muscle: 'hamstrings', label: 'Left hamstring', x: 34, y: 64, width: 14, height: 18, rotate: 2 },
  { muscle: 'hamstrings', label: 'Right hamstring', x: 52, y: 64, width: 14, height: 18, rotate: -2 },
  { muscle: 'calves', label: 'Left calf', x: 35, y: 80, width: 12, height: 17, rotate: 3 },
  { muscle: 'calves', label: 'Right calf', x: 53, y: 80, width: 12, height: 17, rotate: -3 }
];

const statusIcon = {
  current: Focus,
  completed: Check,
  available: Circle,
  future: Lock,
  skipped: Circle
} satisfies Record<MuscleGroupStatus, typeof Check>;

export default function MuscleBodyMap({
  currentGroupId,
  selectedGroupId,
  groupStates,
  onSelectGroup,
  compact = false,
  showLegend = true
}: MuscleBodyMapProps) {
  const activeGroup = selectedGroupId ?? currentGroupId ?? 'legs';
  const activeView = focusGroupById[activeGroup].view;
  const [view, setView] = useState<BodyView>(activeView);
  const hotspots = view === 'front' ? frontHotspots : backHotspots;

  const states = useMemo(() => {
    return workoutSequence.reduce((map, group, index) => {
      map[group.id] =
        groupStates?.[group.id] ??
        (group.id === currentGroupId ? 'current' : index === 0 && !currentGroupId ? 'available' : 'future');
      return map;
    }, {} as GroupState);
  }, [currentGroupId, groupStates]);

  useEffect(() => {
    setView(activeView);
  }, [activeView]);

  const selectedLabel = focusGroupById[activeGroup].label;
  const selectedStatus = states[activeGroup] ?? 'future';

  return (
    <div className={compact ? 'muscle-atlas compact' : 'muscle-atlas'}>
      {!compact && (
        <div className="map-view-toggle" role="tablist" aria-label="Body view">
          <button
            aria-selected={view === 'front'}
            className={view === 'front' ? 'active' : ''}
            onClick={() => setView('front')}
            role="tab"
            type="button"
          >
            Front
          </button>
          <button
            aria-selected={view === 'back'}
            className={view === 'back' ? 'active' : ''}
            onClick={() => setView('back')}
            role="tab"
            type="button"
          >
            Back
          </button>
        </div>
      )}

      <div className={`atlas-viewport ${view}`} data-testid="anatomy-atlas">
        <img
          alt={`${view === 'front' ? 'Front' : 'Back'} human muscular anatomy`}
          className="atlas-source"
          src="/assets/muscles-front-back.svg"
        />
        <div className="atlas-tint" aria-hidden="true" />
        <div className="muscle-hotspots">
          {hotspots.map((hotspot, index) => {
            const group = getFocusGroupForMuscle(hotspot.muscle);
            const status = states[group] ?? 'future';
            const selected = group === activeGroup;
            const Icon = statusIcon[status];
            const isDisabled = !onSelectGroup || status === 'future';

            return (
              <button
                aria-label={`${focusGroupById[group].label} region, ${status}`}
                className={`muscle-hotspot ${status}${selected ? ' selected' : ''}`}
                disabled={isDisabled}
                key={`${hotspot.muscle}-${index}`}
                onClick={() => onSelectGroup?.(group)}
                style={{
                  left: `${hotspot.x}%`,
                  top: `${hotspot.y}%`,
                  width: `${hotspot.width}%`,
                  height: `${hotspot.height}%`,
                  transform: `rotate(${hotspot.rotate ?? 0}deg)`
                }}
                type="button"
              >
                {selected && <Icon size={compact ? 12 : 16} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
        <div className={`selected-muscle-label ${selectedStatus}`} aria-live="polite">
          <span>{selectedStatus === 'current' ? 'Current muscle group' : selectedStatus}</span>
          <strong>{selectedLabel}</strong>
        </div>
      </div>

      {!compact && showLegend && (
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
