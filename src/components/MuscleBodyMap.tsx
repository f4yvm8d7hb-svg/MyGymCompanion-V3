import { useEffect, useMemo, useState } from 'react';
import { focusGroupById, workoutSequence } from '../data/workoutPlan';
import type { FocusGroupId, MuscleGroupStatus } from '../types';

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

const regionPaths: Record<BodyView, Partial<Record<FocusGroupId, string[]>>> = {
  front: {
    legs: [
      'M86 275 C77 309 73 344 76 382 C78 407 77 432 72 466 C78 473 91 473 96 465 C101 421 105 379 108 332 C110 306 104 286 96 273 Z',
      'M124 273 C116 286 110 306 112 332 C115 379 119 421 124 465 C129 473 142 473 148 466 C143 432 142 407 144 382 C147 344 143 309 134 275 Z',
      'M75 382 C66 410 63 438 66 469 C72 477 87 477 94 467 C95 438 94 410 90 383 Z',
      'M130 383 C126 410 125 438 126 467 C133 477 148 477 154 469 C157 438 154 410 145 382 Z'
    ],
    chest: [
      'M74 119 C89 108 105 110 109 126 C102 147 82 149 68 134 C68 128 70 123 74 119 Z',
      'M146 119 C131 108 115 110 111 126 C118 147 138 149 152 134 C152 128 150 123 146 119 Z'
    ],
    shoulders: [
      'M58 113 C42 115 31 128 27 147 C38 153 51 149 61 136 C67 127 66 119 58 113 Z',
      'M162 113 C178 115 189 128 193 147 C182 153 169 149 159 136 C153 127 154 119 162 113 Z'
    ],
    arms: [
      'M36 151 C26 179 22 210 17 246 C23 251 34 249 39 241 C41 209 47 182 57 157 C52 150 43 147 36 151 Z',
      'M184 151 C194 179 198 210 203 246 C197 251 186 249 181 241 C179 209 173 182 163 157 C168 150 177 147 184 151 Z',
      'M42 156 C55 162 60 176 58 193 C56 209 50 224 40 240 C34 229 35 207 38 188 C40 174 41 163 42 156 Z',
      'M178 156 C165 162 160 176 162 193 C164 209 170 224 180 240 C186 229 185 207 182 188 C180 174 179 163 178 156 Z'
    ],
    core: [
      'M88 146 C102 153 118 153 132 146 C137 169 136 206 129 241 C120 247 100 247 91 241 C84 206 83 169 88 146 Z',
      'M74 148 C67 171 68 207 85 236 C91 212 91 173 84 150 Z',
      'M146 148 C153 171 152 207 135 236 C129 212 129 173 136 150 Z',
      'M99 158 L121 158 L122 236 L98 236 Z'
    ]
  },
  back: {
    legs: [
      'M82 257 C97 249 123 249 138 257 C137 277 123 289 110 288 C97 289 83 277 82 257 Z',
      'M86 286 C78 323 77 354 82 386 C86 410 86 438 80 466 C86 474 99 474 104 465 C109 420 111 379 109 334 C108 313 101 296 94 286 Z',
      'M126 286 C119 296 112 313 111 334 C109 379 111 420 116 465 C121 474 134 474 140 466 C134 438 134 410 138 386 C143 354 142 323 134 286 Z',
      'M78 384 C70 412 67 439 70 469 C76 477 90 477 97 467 C98 439 96 411 92 386 Z',
      'M128 386 C124 411 122 439 123 467 C130 477 144 477 150 469 C153 439 150 412 142 384 Z'
    ],
    back: [
      'M82 116 C96 123 104 142 107 169 C102 199 90 225 73 246 C65 214 66 172 74 135 Z',
      'M138 116 C124 123 116 142 113 169 C118 199 130 225 147 246 C155 214 154 172 146 135 Z',
      'M91 121 C104 111 116 111 129 121 C124 136 118 152 110 171 C102 152 96 136 91 121 Z',
      'M96 178 C104 185 116 185 124 178 C126 202 124 225 117 246 C113 252 107 252 103 246 C96 225 94 202 96 178 Z'
    ],
    shoulders: [
      'M58 113 C43 117 33 131 29 149 C41 154 55 149 66 136 C70 126 67 118 58 113 Z',
      'M162 113 C177 117 187 131 191 149 C179 154 165 149 154 136 C150 126 153 118 162 113 Z'
    ],
    arms: [
      'M43 151 C57 161 61 178 57 197 C53 217 47 234 38 249 C29 230 31 188 37 158 C39 154 41 152 43 151 Z',
      'M177 151 C163 161 159 178 163 197 C167 217 173 234 182 249 C191 230 189 188 183 158 C181 154 179 152 177 151 Z',
      'M30 178 C23 200 21 224 18 249 C24 254 34 252 39 244 C39 220 42 197 49 174 Z',
      'M190 178 C197 200 199 224 202 249 C196 254 186 252 181 244 C181 220 178 197 171 174 Z'
    ],
    core: [
      'M97 188 C105 193 115 193 123 188 C125 211 122 231 116 248 C112 253 108 253 104 248 C98 231 95 211 97 188 Z',
      'M75 151 C67 180 68 213 82 240 C88 222 89 180 85 153 Z',
      'M145 151 C153 180 152 213 138 240 C132 222 131 180 135 153 Z'
    ]
  }
};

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
  const paths = regionPaths[view];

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

  function selectGroup(groupId: FocusGroupId) {
    if ((states[groupId] ?? 'future') === 'future') return;
    onSelectGroup?.(groupId);
  }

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

      <div className={`atlas-viewport ${view}`} data-testid={`anatomy-atlas-${view}`}>
        <svg
          aria-label={`${view === 'front' ? 'Front' : 'Back'} human body muscle map`}
          className="anatomy-svg"
          role="img"
          viewBox="8 10 204 492"
        >
          <title>{view === 'front' ? 'Front body muscle map' : 'Back body muscle map'}</title>
          <BodyFigure view={view} />
          {(Object.keys(paths) as FocusGroupId[]).map((groupId) => {
            const status = states[groupId] ?? 'future';
            const selected = groupId === activeGroup;
            const disabled = !onSelectGroup || status === 'future';

            return (
              <g
                aria-label={`${focusGroupById[groupId].label} region, ${status}`}
                className={`muscle-region ${status}${selected ? ' selected' : ''}`}
                data-group={groupId}
                data-region-kind="anatomical-path"
                key={`${view}-${groupId}`}
                onClick={() => !disabled && selectGroup(groupId)}
                onKeyDown={(event) => {
                  if (!disabled && (event.key === 'Enter' || event.key === ' ')) {
                    event.preventDefault();
                    selectGroup(groupId);
                  }
                }}
                role="button"
                tabIndex={disabled ? -1 : 0}
              >
                {paths[groupId]?.map((path, index) => (
                  <path d={path} key={`${groupId}-${index}`} />
                ))}
              </g>
            );
          })}
          <BodyDetails view={view} />
        </svg>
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

function BodyFigure({ view }: { view: BodyView }) {
  return (
    <g className={`body-figure ${view}`} aria-hidden="true">
      <path
        className="body-silhouette"
        d="M110 18 C132 18 145 36 141 59 C139 72 133 83 125 90 L125 105 C143 108 166 111 183 126 C197 139 200 165 194 193 L181 254 C179 264 166 265 162 256 L150 184 C148 173 144 164 138 158 C139 188 143 223 151 258 C163 295 162 336 151 383 C146 407 147 436 156 472 C150 489 128 489 119 472 C114 424 111 382 110 337 C109 382 106 424 101 472 C92 489 70 489 64 472 C73 436 74 407 69 383 C58 336 57 295 69 258 C77 223 81 188 82 158 C76 164 72 173 70 184 L58 256 C54 265 41 264 39 254 L26 193 C20 165 23 139 37 126 C54 111 77 108 95 105 L95 90 C87 83 81 72 79 59 C75 36 88 18 110 18 Z"
      />
      <path
        className="body-inner"
        d="M88 112 C101 119 119 119 132 112 C143 150 142 210 130 256 C122 266 98 266 90 256 C78 210 77 150 88 112 Z"
      />
      {view === 'front' ? (
        <path className="body-face-plane" d="M91 42 C101 31 119 31 129 42 C130 62 121 76 110 77 C99 76 90 62 91 42 Z" />
      ) : (
        <path className="body-face-plane" d="M90 41 C99 31 121 31 130 41 C130 61 122 76 110 78 C98 76 90 61 90 41 Z" />
      )}
    </g>
  );
}

function BodyDetails({ view }: { view: BodyView }) {
  if (view === 'front') {
    return (
      <g className="body-detail-lines" aria-hidden="true">
        <path d="M110 91 L110 246" />
        <path d="M83 136 C96 145 103 148 110 147 C117 148 124 145 137 136" />
        <path d="M94 170 H126 M96 197 H124 M99 224 H121" />
        <path d="M93 276 C101 305 103 335 101 365" />
        <path d="M127 276 C119 305 117 335 119 365" />
      </g>
    );
  }

  return (
    <g className="body-detail-lines" aria-hidden="true">
      <path d="M110 91 L110 248" />
      <path d="M75 136 C91 151 101 162 110 182 C119 162 129 151 145 136" />
      <path d="M84 258 C99 268 121 268 136 258" />
      <path d="M93 291 C101 322 103 350 101 380" />
      <path d="M127 291 C119 322 117 350 119 380" />
    </g>
  );
}
