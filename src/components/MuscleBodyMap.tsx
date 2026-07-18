import { useEffect, useMemo, useState } from 'react';
import AnatomyBodyMap from './AnatomyBodyMap';
import type { BodyView } from '../data/anatomyRegions';
import { focusGroupById, workoutSequence } from '../data/workoutPlan';
import type { FocusGroupId, MuscleGroupStatus } from '../types';

type GroupState = Record<FocusGroupId, MuscleGroupStatus>;

type MuscleBodyMapProps = {
  currentGroupId?: FocusGroupId;
  selectedGroupId?: FocusGroupId;
  groupStates?: Partial<GroupState>;
  onSelectGroup?: (group: FocusGroupId) => void;
  compact?: boolean;
  showLegend?: boolean;
};

export default function MuscleBodyMap({
  compact = false,
  currentGroupId,
  groupStates,
  onSelectGroup,
  selectedGroupId,
  showLegend = false
}: MuscleBodyMapProps) {
  const activeGroup = selectedGroupId ?? currentGroupId ?? 'legs';
  const activeView = focusGroupById[activeGroup].view;
  const [view, setView] = useState<BodyView>(activeView);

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

  return (
    <AnatomyBodyMap
      currentGroupId={currentGroupId}
      groupStates={states}
      onSelectGroup={onSelectGroup}
      onViewChange={setView}
      selectedGroupId={activeGroup}
      showLegend={showLegend}
      variant={compact ? 'preview' : 'workout'}
      view={view}
    />
  );
}
