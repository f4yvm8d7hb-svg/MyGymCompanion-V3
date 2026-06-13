import type { KeyboardEvent, ReactNode } from 'react';
import type { MuscleGroup } from '../types';

type MuscleBodyMapProps = {
  selectedMuscle: MuscleGroup;
  onSelectMuscle: (muscle: MuscleGroup) => void;
};

type MuscleZoneProps = {
  id: MuscleGroup;
  label: string;
  selectedMuscle: MuscleGroup;
  onSelectMuscle: (muscle: MuscleGroup) => void;
  children: ReactNode;
};

function MuscleZone({ id, label, selectedMuscle, onSelectMuscle, children }: MuscleZoneProps) {
  const isActive = selectedMuscle === id;

  function activate() {
    onSelectMuscle(id);
  }

  function keyActivate(event: KeyboardEvent<SVGGElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      activate();
    }
  }

  return (
    <g
      className={isActive ? 'muscle-zone active' : 'muscle-zone'}
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={activate}
      onKeyDown={keyActivate}
    >
      {children}
    </g>
  );
}

export default function MuscleBodyMap({ selectedMuscle, onSelectMuscle }: MuscleBodyMapProps) {
  return (
    <svg className="body-map anatomy-map" viewBox="0 0 320 720" role="img" aria-label="Front view male muscle map">
      <defs>
        <linearGradient id="anatomyBase" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <filter id="selectedMuscleGlow" x="-45%" y="-45%" width="190%" height="190%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feColorMatrix
            in="blur"
            type="matrix"
            values="0 0 0 0 0.376 0 0 0 0 0.647 0 0 0 0 0.980 0 0 0 0.95 0"
          />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <path
        className="anatomy-base"
        d="M160 28c25 0 45 20 45 45 0 19-12 36-29 42l-5 30 39 20 36 57 33 132 25 108-31 12-39-100-14-70 3 97 17 126 16 157h-48l-36-150-12-89-12 89-36 150H64l16-157 17-126 3-97-14 70-39 100-31-12 25-108 33-132 36-57 39-20-5-30c-17-6-29-23-29-42 0-25 20-45 45-45z"
      />
      <ellipse className="anatomy-head" cx="160" cy="72" rx="42" ry="48" />
      <path className="anatomy-neck" d="M135 122h50l11 40h-72z" />

      <MuscleZone id="back" label="Back" selectedMuscle={selectedMuscle} onSelectMuscle={onSelectMuscle}>
        <path d="M96 169c20-20 46-30 64-30s44 10 64 30l-28 76-36-19-36 19z" />
        <path d="M77 216c17 17 31 43 42 76l-30 66-24-109z" />
        <path d="M243 216c-17 17-31 43-42 76l30 66 24-109z" />
      </MuscleZone>

      <MuscleZone id="shoulders" label="Shoulders" selectedMuscle={selectedMuscle} onSelectMuscle={onSelectMuscle}>
        <path d="M78 164c22-20 47-17 63 2-10 18-31 32-65 38-10-12-9-26 2-40z" />
        <path d="M242 164c-22-20-47-17-63 2 10 18 31 32 65 38 10-12 9-26-2-40z" />
      </MuscleZone>

      <MuscleZone id="chest" label="Chest" selectedMuscle={selectedMuscle} onSelectMuscle={onSelectMuscle}>
        <path d="M99 193c18-18 43-28 60-17v76c-28 0-52-11-72-30 1-12 5-21 12-29z" />
        <path d="M221 193c-18-18-43-28-60-17v76c28 0 52-11 72-30-1-12-5-21-12-29z" />
      </MuscleZone>

      <MuscleZone id="biceps" label="Biceps" selectedMuscle={selectedMuscle} onSelectMuscle={onSelectMuscle}>
        <path d="M59 218c21 10 30 32 28 68l-16 70c-22-20-30-52-24-94 2-17 6-32 12-44z" />
        <path d="M261 218c-21 10-30 32-28 68l16 70c22-20 30-52 24-94-2-17-6-32-12-44z" />
      </MuscleZone>

      <MuscleZone id="triceps" label="Triceps" selectedMuscle={selectedMuscle} onSelectMuscle={onSelectMuscle}>
        <path d="M91 222c14 20 17 48 9 83l-15 61c-12-31-13-73-4-107 3-14 6-26 10-37z" />
        <path d="M229 222c-14 20-17 48-9 83l15 61c12-31 13-73 4-107-3-14-6-26-10-37z" />
      </MuscleZone>

      <MuscleZone id="forearms" label="Forearms" selectedMuscle={selectedMuscle} onSelectMuscle={onSelectMuscle}>
        <path d="M49 360c17 0 31 16 41 47l-12 84-31 8-20-83z" />
        <path d="M271 360c-17 0-31 16-41 47l12 84 31 8 20-83z" />
      </MuscleZone>

      <MuscleZone id="abs" label="Abs/Core" selectedMuscle={selectedMuscle} onSelectMuscle={onSelectMuscle}>
        <path d="M125 262h70l18 147-20 55h-66l-20-55z" />
        <line x1="160" y1="275" x2="160" y2="446" />
        <line x1="127" y1="311" x2="193" y2="311" />
        <line x1="121" y1="355" x2="199" y2="355" />
        <line x1="124" y1="401" x2="196" y2="401" />
      </MuscleZone>

      <MuscleZone id="obliques" label="Obliques" selectedMuscle={selectedMuscle} onSelectMuscle={onSelectMuscle}>
        <path d="M98 258c15 22 25 62 29 121l-17 70-31-69 8-93z" />
        <path d="M222 258c-15 22-25 62-29 121l17 70 31-69-8-93z" />
      </MuscleZone>

      <MuscleZone id="quadriceps" label="Quadriceps" selectedMuscle={selectedMuscle} onSelectMuscle={onSelectMuscle}>
        <path d="M96 463c30 2 48 18 53 51l-17 118-49 1-12-109z" />
        <path d="M224 463c-30 2-48 18-53 51l17 118 49 1 12-109z" />
        <path d="M151 472c-8 48-10 101-8 158h-24l6-115z" />
        <path d="M169 472c8 48 10 101 8 158h24l-6-115z" />
      </MuscleZone>

      <MuscleZone id="hamstrings" label="Hamstrings" selectedMuscle={selectedMuscle} onSelectMuscle={onSelectMuscle}>
        <path d="M74 466c19 12 31 36 36 72l-10 96H67L55 526z" />
        <path d="M246 466c-19 12-31 36-36 72l10 96h33l12-108z" />
      </MuscleZone>

      <MuscleZone id="calves" label="Calves" selectedMuscle={selectedMuscle} onSelectMuscle={onSelectMuscle}>
        <path d="M75 633h57l-13 64H72z" />
        <path d="M188 633h57l3 64h-47z" />
        <path d="M121 637h24l-4 60h-28z" />
        <path d="M175 637h24l8 60h-28z" />
      </MuscleZone>
    </svg>
  );
}
