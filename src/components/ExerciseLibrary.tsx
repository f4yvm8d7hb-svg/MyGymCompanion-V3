import { Ban, ChevronRight, Heart, Plus, Search, X } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { getExerciseMedia } from '../data/machineImages';
import { getActivePlan, getPreviousPerformance, exerciseLibrary, equipmentLabels, addExerciseToPlanDay } from '../domain/v3';
import type { CompletedWorkout, EquipmentId, FocusGroupId, GymCompanionV3Data } from '../types';

type Props = {
  data: GymCompanionV3Data;
  history: CompletedWorkout[];
  setData: Dispatch<SetStateAction<GymCompanionV3Data>>;
};

export default function ExerciseLibrary({ data, history, setData }: Props) {
  const [search, setSearch] = useState('');
  const [muscle, setMuscle] = useState<'all' | FocusGroupId>('all');
  const [equipment, setEquipment] = useState<'all' | EquipmentId>('all');
  const [selectedId, setSelectedId] = useState<string>();
  const [favouritesOnly, setFavouritesOnly] = useState(false);
  const selected = exerciseLibrary.find((exercise) => exercise.id === selectedId);
  const filtered = useMemo(() => exerciseLibrary.filter((exercise) => {
    const query = search.trim().toLowerCase();
    return (!query || `${exercise.name} ${exercise.machine} ${exercise.targetMuscles.join(' ')}`.toLowerCase().includes(query)) &&
      (muscle === 'all' || exercise.focusGroup === muscle) &&
      (equipment === 'all' || exercise.equipment === equipment) &&
      (!favouritesOnly || data.exercisePreferences.favouriteExerciseIds.includes(exercise.id));
  }), [data.exercisePreferences.favouriteExerciseIds, equipment, favouritesOnly, muscle, search]);

  function togglePreference(kind: 'favouriteExerciseIds' | 'excludedExerciseIds', exerciseId: string) {
    setData((current) => {
      const values = current.exercisePreferences[kind];
      const next = values.includes(exerciseId) ? values.filter((id) => id !== exerciseId) : [...values, exerciseId];
      return {
        ...current,
        exercisePreferences: { ...current.exercisePreferences, [kind]: next },
        updatedAt: new Date().toISOString()
      };
    });
  }

  function addToPlan(exerciseId: string) {
    setData((current) => {
      const active = getActivePlan(current);
      if (!active?.days[0]) return current;
      return {
        ...current,
        plans: current.plans.map((plan) => plan.id === active.id ? {
          ...plan,
          days: plan.days.map((day, index) => index === 0 ? addExerciseToPlanDay(day, exerciseId) : day)
        } : plan),
        updatedAt: new Date().toISOString()
      };
    });
  }

  return (
    <div className="stack exercise-library" data-testid="exercise-library">
      <section className="section-block library-header">
        <div><p className="eyebrow">Exercise Library</p><h2>Movement reference</h2><p>Search your current male exercise photo library and keep preferences local.</p></div>
        <span className="mode-pill">{exerciseLibrary.length} exercises</span>
      </section>
      <section className="library-filters">
        <label className="search-field"><Search size={18} /><input aria-label="Search exercises" placeholder="Search exercises" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <div className="filter-row">
          <select aria-label="Filter by muscle group" value={muscle} onChange={(event) => setMuscle(event.target.value as 'all' | FocusGroupId)}>
            <option value="all">All muscles</option>{['legs', 'chest', 'back', 'shoulders', 'arms', 'core'].map((id) => <option key={id} value={id}>{capitalize(id)}</option>)}
          </select>
          <select aria-label="Filter by equipment" value={equipment} onChange={(event) => setEquipment(event.target.value as 'all' | EquipmentId)}>
            <option value="all">All equipment</option>{Object.entries(equipmentLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
          <button aria-pressed={favouritesOnly} className={favouritesOnly ? 'filter-toggle active' : 'filter-toggle'} onClick={() => setFavouritesOnly((value) => !value)} type="button"><Heart size={16} />Favourites</button>
        </div>
      </section>
      <div className="library-list">
        {filtered.map((exercise) => {
          const media = getExerciseMedia(exercise.id);
          const favourite = data.exercisePreferences.favouriteExerciseIds.includes(exercise.id);
          const excluded = data.exercisePreferences.excludedExerciseIds.includes(exercise.id);
          const previous = getPreviousPerformance(history, exercise.id);
          return (
            <article className={excluded ? 'library-card excluded' : 'library-card'} key={exercise.id}>
              {media && <img alt={`${exercise.name} start position demonstrated by a male athlete`} loading="lazy" src={media.start.path} />}
              <div className="library-card-copy"><span>{capitalize(exercise.focusGroup)} · {equipmentLabels[exercise.equipment]}</span><h3>{exercise.name}</h3><p>{exercise.targetMuscles.join(' / ')}</p><small>{previous ? `${previous.sets} sets · ${previous.weight ?? '-'} kg · ${previous.reps.join(', ')} reps` : 'No previous result'}</small></div>
              <div className="library-card-actions">
                <button aria-label={`${favourite ? 'Remove' : 'Add'} ${exercise.name} ${favourite ? 'from' : 'to'} favourites`} className={favourite ? 'icon-button active' : 'icon-button'} onClick={() => togglePreference('favouriteExerciseIds', exercise.id)} type="button"><Heart size={18} /></button>
                <button aria-label={`View ${exercise.name} details`} className="icon-button" onClick={() => setSelectedId(exercise.id)} type="button"><ChevronRight size={18} /></button>
              </div>
            </article>
          );
        })}
      </div>
      {filtered.length === 0 && <div className="empty-state"><strong>No matching exercises</strong><p>Adjust the search or filters.</p></div>}
      {selected && (
        <ExerciseDetail
          data={data}
          exercise={selected}
          history={history}
          onAdd={() => addToPlan(selected.id)}
          onClose={() => setSelectedId(undefined)}
          onToggleAvoid={() => togglePreference('excludedExerciseIds', selected.id)}
          onToggleFavourite={() => togglePreference('favouriteExerciseIds', selected.id)}
        />
      )}
    </div>
  );
}

function ExerciseDetail({ data, exercise, history, onAdd, onClose, onToggleAvoid, onToggleFavourite }: {
  data: GymCompanionV3Data;
  exercise: (typeof exerciseLibrary)[number];
  history: CompletedWorkout[];
  onAdd: () => void;
  onClose: () => void;
  onToggleAvoid: () => void;
  onToggleFavourite: () => void;
}) {
  const media = getExerciseMedia(exercise.id);
  const previous = getPreviousPerformance(history, exercise.id);
  const favourite = data.exercisePreferences.favouriteExerciseIds.includes(exercise.id);
  const excluded = data.exercisePreferences.excludedExerciseIds.includes(exercise.id);
  return createPortal(
    <div className="modal-backdrop" role="presentation">
      <section aria-label={`${exercise.name} details`} aria-modal="true" className="sheet exercise-detail-sheet" role="dialog">
        <button className="sheet-close" aria-label="Close exercise details" onClick={onClose} type="button"><X size={19} /></button>
        <div><p className="eyebrow">{capitalize(exercise.focusGroup)}</p><h2>{exercise.name}</h2><p>{exercise.machine}</p></div>
        {media && <figure className="exercise-photo-pair large"><span className="exercise-photo-frame"><img alt={`${exercise.name} start position`} src={media.start.path} /><span>Start</span></span><span className="exercise-photo-frame"><img alt={`${exercise.name} finish position`} src={media.finish.path} /><span>Finish</span></span></figure>}
        <div className="detail-muscles"><span><strong>Primary</strong>{exercise.primaryMuscles.join(', ')}</span><span><strong>Secondary</strong>{exercise.secondaryMuscles.join(', ') || 'None listed'}</span></div>
        <details className="instruction-panel" open><summary>Instructions</summary><dl>{Object.entries(exercise.instructions).map(([label, text]) => <div key={label}><dt>{capitalize(label)}</dt><dd>{text}</dd></div>)}</dl></details>
        <div className="previous-result"><div><span>Previous Performance</span><strong>{previous ? `${previous.sets} sets · ${previous.weight ?? '-'} kg` : 'No previous result'}</strong><small>{previous ? `${previous.reps.join(', ')} repetitions` : 'Complete this exercise to create history.'}</small></div></div>
        <div className="sheet-actions"><button className="primary-action" onClick={onAdd} type="button"><Plus size={17} />Add to plan</button><button className="secondary-action" onClick={onToggleFavourite} type="button"><Heart size={17} />{favourite ? 'Unfavourite' : 'Favourite'}</button><button className={excluded ? 'secondary-action active' : 'text-action danger'} onClick={onToggleAvoid} type="button"><Ban size={17} />{excluded ? 'Allow exercise' : 'Avoid this exercise'}</button></div>
      </section>
    </div>,
    document.querySelector('.app-root') ?? document.body
  );
}

function capitalize(value: string) { return value.charAt(0).toUpperCase() + value.slice(1).replace('-', ' '); }
