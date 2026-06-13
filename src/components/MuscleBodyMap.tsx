import { useEffect, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { muscleAtlasSource, musclePlans } from '../data/muscles';
import type { MuscleGroup } from '../types';

type BodyView = 'front' | 'back';

type MuscleBodyMapProps = {
  selectedMuscle: MuscleGroup;
  onSelectMuscle: (muscle: MuscleGroup) => void;
};

type MusclePathProps = {
  id: MuscleGroup;
  label: string;
  selectedMuscle: MuscleGroup;
  onSelectMuscle: (muscle: MuscleGroup) => void;
  d: string;
};

function MusclePath({ id, label, selectedMuscle, onSelectMuscle, d }: MusclePathProps) {
  const isActive = selectedMuscle === id;

  function activate() {
    onSelectMuscle(id);
  }

  function keyActivate(event: KeyboardEvent<SVGPathElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      activate();
    }
  }

  return (
    <path
      className={isActive ? 'muscle-zone active' : 'muscle-zone'}
      d={d}
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={activate}
      onKeyDown={keyActivate}
    />
  );
}

function Metadata() {
  return (
    <metadata>
      {`${muscleAtlasSource.title}; ${muscleAtlasSource.url}; ${muscleAtlasSource.license}; ${muscleAtlasSource.authors}; adapted for interactive fitness-app muscle selection.`}
    </metadata>
  );
}

function FrontAtlas({ selectedMuscle, onSelectMuscle }: MuscleBodyMapProps) {
  return (
    <svg className="body-map anatomy-map" viewBox="0 0 360 760" role="img" aria-label="Front muscle anatomy map">
      <Metadata />
      <defs>
        <linearGradient id="frontBodyBase" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0b1120" />
        </linearGradient>
        <filter id="selectedMuscleGlow" x="-45%" y="-45%" width="190%" height="190%">
          <feGaussianBlur stdDeviation="7" result="blur" />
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
        d="M180 28c24 0 43 20 43 45 0 20-12 37-30 44l-7 38c19 8 40 18 58 36 18 18 33 46 43 83l34 139 21 92-34 13-42-115-10-49 5 96 22 150 8 112h-45l-37-139-20-116h-18l-20 116-37 139H69l8-112 22-150 5-96-10 49-42 115-34-13 21-92 34-139c10-37 25-65 43-83 18-18 39-28 58-36l-7-38c-18-7-30-24-30-44 0-25 19-45 43-45z"
      />
      <ellipse className="anatomy-head" cx="180" cy="74" rx="41" ry="48" />
      <path className="anatomy-neck" d="M154 120h52l12 42h-76z" />

      <MusclePath
        id="shoulders"
        label="Shoulders"
        selectedMuscle={selectedMuscle}
        onSelectMuscle={onSelectMuscle}
        d="M86 169C105 147 136 145 156 166C143 192 116 209 78 212C67 197 69 181 86 169ZM274 169C255 147 224 145 204 166C217 192 244 209 282 212C293 197 291 181 274 169Z"
      />
      <MusclePath
        id="chest"
        label="Chest"
        selectedMuscle={selectedMuscle}
        onSelectMuscle={onSelectMuscle}
        d="M106 199C124 178 154 171 178 184L178 274C145 273 115 260 92 236C93 220 98 208 106 199ZM254 199C236 178 206 171 182 184L182 274C215 273 245 260 268 236C267 220 262 208 254 199Z"
      />
      <MusclePath
        id="biceps"
        label="Biceps"
        selectedMuscle={selectedMuscle}
        onSelectMuscle={onSelectMuscle}
        d="M63 230C86 237 99 262 96 298L79 377C55 354 47 315 53 272C55 254 58 241 63 230ZM297 230C274 237 261 262 264 298L281 377C305 354 313 315 307 272C305 254 302 241 297 230Z"
      />
      <MusclePath
        id="forearms"
        label="Forearms"
        selectedMuscle={selectedMuscle}
        onSelectMuscle={onSelectMuscle}
        d="M48 372C67 372 83 391 93 428L80 515L45 527L22 436C27 405 35 384 48 372ZM312 372C293 372 277 391 267 428L280 515L315 527L338 436C333 405 325 384 312 372Z"
      />
      <MusclePath
        id="abs"
        label="Abs"
        selectedMuscle={selectedMuscle}
        onSelectMuscle={onSelectMuscle}
        d="M143 284H217C230 335 234 389 222 449L203 499H157L138 449C126 389 130 335 143 284ZM151 304H177V351H145C146 335 148 318 151 304ZM183 304H209C212 318 214 335 215 351H183ZM144 363H177V411H141C140 394 141 378 144 363ZM183 363H216C219 378 220 394 219 411H183ZM145 423H177V474H158C153 460 149 443 145 423ZM183 423H215C211 443 207 460 202 474H183Z"
      />
      <MusclePath
        id="obliques"
        label="Obliques"
        selectedMuscle={selectedMuscle}
        onSelectMuscle={onSelectMuscle}
        d="M109 278C128 304 140 352 143 421L126 492L91 404L99 316C101 301 104 289 109 278ZM251 278C232 304 220 352 217 421L234 492L269 404L261 316C259 301 256 289 251 278Z"
      />
      <MusclePath
        id="quadriceps"
        label="Quadriceps"
        selectedMuscle={selectedMuscle}
        onSelectMuscle={onSelectMuscle}
        d="M102 493C137 495 158 515 164 557L147 681H92L76 560C79 527 87 506 102 493ZM258 493C223 495 202 515 196 557L213 681H268L284 560C281 527 273 506 258 493ZM166 503C157 557 154 615 157 681H129L135 560ZM194 503C203 557 206 615 203 681H231L225 560Z"
      />
      <MusclePath
        id="calves"
        label="Calves"
        selectedMuscle={selectedMuscle}
        onSelectMuscle={onSelectMuscle}
        d="M90 676H149L136 735H86ZM211 676H270L274 735H224ZM141 681H166L161 735H132ZM194 681H219L228 735H199Z"
      />
    </svg>
  );
}

function BackAtlas({ selectedMuscle, onSelectMuscle }: MuscleBodyMapProps) {
  return (
    <svg className="body-map anatomy-map" viewBox="0 0 360 760" role="img" aria-label="Back muscle anatomy map">
      <Metadata />
      <defs>
        <linearGradient id="backBodyBase" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0b1120" />
        </linearGradient>
        <filter id="selectedMuscleGlow" x="-45%" y="-45%" width="190%" height="190%">
          <feGaussianBlur stdDeviation="7" result="blur" />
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
        d="M180 28c24 0 43 20 43 45 0 20-12 37-30 44l-7 38c19 8 40 18 58 36 18 18 33 46 43 83l34 139 21 92-34 13-42-115-10-49 5 96 22 150 8 112h-45l-37-139-20-116h-18l-20 116-37 139H69l8-112 22-150 5-96-10 49-42 115-34-13 21-92 34-139c10-37 25-65 43-83 18-18 39-28 58-36l-7-38c-18-7-30-24-30-44 0-25 19-45 43-45z"
      />
      <ellipse className="anatomy-head" cx="180" cy="74" rx="41" ry="48" />
      <path className="anatomy-neck" d="M154 120h52l12 42h-76z" />

      <MusclePath
        id="trapezius"
        label="Trapezius"
        selectedMuscle={selectedMuscle}
        onSelectMuscle={onSelectMuscle}
        d="M144 126H216L235 193L181 267H179L125 193Z"
      />
      <MusclePath
        id="rearDeltoids"
        label="Rear Deltoids"
        selectedMuscle={selectedMuscle}
        onSelectMuscle={onSelectMuscle}
        d="M82 174C105 152 137 153 158 176C143 204 113 221 75 221C64 203 66 188 82 174ZM278 174C255 152 223 153 202 176C217 204 247 221 285 221C296 203 294 188 278 174Z"
      />
      <MusclePath
        id="triceps"
        label="Triceps"
        selectedMuscle={selectedMuscle}
        onSelectMuscle={onSelectMuscle}
        d="M70 230C92 244 102 276 97 319L82 394C61 371 52 330 57 284C59 263 64 246 70 230ZM290 230C268 244 258 276 263 319L278 394C299 371 308 330 303 284C301 263 296 246 290 230Z"
      />
      <MusclePath
        id="lats"
        label="Lats"
        selectedMuscle={selectedMuscle}
        onSelectMuscle={onSelectMuscle}
        d="M99 207C125 225 147 254 164 295L137 417L92 363L75 252C82 232 90 217 99 207ZM261 207C235 225 213 254 196 295L223 417L268 363L285 252C278 232 270 217 261 207Z"
      />
      <MusclePath
        id="lowerBack"
        label="Lower Back"
        selectedMuscle={selectedMuscle}
        onSelectMuscle={onSelectMuscle}
        d="M142 306H218L231 424L207 498H153L129 424Z"
      />
      <MusclePath
        id="glutes"
        label="Glutes"
        selectedMuscle={selectedMuscle}
        onSelectMuscle={onSelectMuscle}
        d="M105 457C133 440 165 451 178 480L177 545C146 562 112 552 93 524C87 497 91 475 105 457ZM255 457C227 440 195 451 182 480L183 545C214 562 248 552 267 524C273 497 269 475 255 457Z"
      />
      <MusclePath
        id="hamstrings"
        label="Hamstrings"
        selectedMuscle={selectedMuscle}
        onSelectMuscle={onSelectMuscle}
        d="M91 535C124 540 146 563 153 608L140 684H90L73 597C74 567 80 546 91 535ZM269 535C236 540 214 563 207 608L220 684H270L287 597C286 567 280 546 269 535ZM154 548C167 590 170 637 164 684H139L144 606ZM206 548C193 590 190 637 196 684H221L216 606Z"
      />
      <MusclePath
        id="calves"
        label="Calves"
        selectedMuscle={selectedMuscle}
        onSelectMuscle={onSelectMuscle}
        d="M88 678H149L134 735H82ZM211 678H272L278 735H226ZM139 681H166L160 735H128ZM194 681H221L232 735H200Z"
      />
    </svg>
  );
}

export default function MuscleBodyMap({ selectedMuscle, onSelectMuscle }: MuscleBodyMapProps) {
  const selectedView = musclePlans[selectedMuscle].view;
  const [view, setView] = useState<BodyView>(selectedView);

  useEffect(() => {
    setView(selectedView);
  }, [selectedView]);

  return (
    <div className="muscle-atlas">
      <div className="map-view-toggle" role="tablist" aria-label="Body view">
        <button className={view === 'front' ? 'active' : ''} onClick={() => setView('front')} type="button">
          Front
        </button>
        <button className={view === 'back' ? 'active' : ''} onClick={() => setView('back')} type="button">
          Back
        </button>
      </div>
      {view === 'front' ? (
        <FrontAtlas selectedMuscle={selectedMuscle} onSelectMuscle={onSelectMuscle} />
      ) : (
        <BackAtlas selectedMuscle={selectedMuscle} onSelectMuscle={onSelectMuscle} />
      )}
    </div>
  );
}
