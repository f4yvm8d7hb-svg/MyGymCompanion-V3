import { Archive, ArrowDown, ArrowUp, Copy, Plus, Save, Trash2 } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { createPlanDay } from '../data/v3Defaults';
import { workoutSequence } from '../data/workoutPlan';
import { addExerciseToPlanDay, createPlan, dayNames, duplicatePlan, exerciseLibrary, reorderPlanExercise } from '../domain/v3';
import type { FocusGroupId, GymCompanionV3Data, PlanDay, PlanExercise, TrainingPlan } from '../types';

type Props = {
  data: GymCompanionV3Data;
  setData: Dispatch<SetStateAction<GymCompanionV3Data>>;
};

export default function PlanBuilder({ data, setData }: Props) {
  const visiblePlans = data.plans.filter((plan) => !plan.archived);
  const [selectedPlanId, setSelectedPlanId] = useState(data.activePlanId);
  const [newPlanName, setNewPlanName] = useState('');
  const selectedPlan = visiblePlans.find((plan) => plan.id === selectedPlanId) ?? visiblePlans[0];

  useEffect(() => {
    if (!selectedPlan && visiblePlans[0]) setSelectedPlanId(visiblePlans[0].id);
  }, [selectedPlan, visiblePlans]);

  function updatePlan(mapper: (plan: TrainingPlan) => TrainingPlan) {
    if (!selectedPlan) return;
    setData((current) => touch(current, {
      plans: current.plans.map((plan) => plan.id === selectedPlan.id ? mapper(plan) : plan)
    }));
  }

  function updateDay(dayId: string, mapper: (day: PlanDay) => PlanDay) {
    updatePlan((plan) => ({ ...plan, days: plan.days.map((day) => day.id === dayId ? mapper(day) : day) }));
  }

  function addPlan() {
    const plan = createPlan(newPlanName);
    setData((current) => touch(current, { plans: [...current.plans, plan] }));
    setSelectedPlanId(plan.id);
    setNewPlanName('');
  }

  function activatePlan() {
    if (!selectedPlan) return;
    setData((current) => touch(current, {
      activePlanId: selectedPlan.id,
      plans: current.plans.map((plan) => ({ ...plan, active: plan.id === selectedPlan.id }))
    }));
  }

  function copyPlan() {
    if (!selectedPlan) return;
    const copy = duplicatePlan(selectedPlan);
    setData((current) => touch(current, { plans: [...current.plans, copy] }));
    setSelectedPlanId(copy.id);
  }

  function archivePlan() {
    if (!selectedPlan || selectedPlan.id === data.activePlanId) return;
    setData((current) => touch(current, {
      plans: current.plans.map((plan) => plan.id === selectedPlan.id ? { ...plan, archived: true } : plan)
    }));
  }

  function addDay() {
    if (!selectedPlan) return;
    const index = selectedPlan.days.length + 1;
    const day = createPlanDay(`${selectedPlan.id}-day-${Date.now()}`, index % 7, `Training Day ${index}`, ['legs']);
    updatePlan((plan) => ({ ...plan, days: [...plan.days, day] }));
  }

  return (
    <div className="stack plan-builder" data-testid="plan-builder">
      <section className="section-block plan-intro">
        <div><p className="eyebrow">Workout Plan</p><h2>Build your week</h2><p>Plans save automatically. Activating a plan changes the workout shown on Home.</p></div>
        <span className="mode-pill">{visiblePlans.length} plans</span>
      </section>

      <div className="plan-selector" role="tablist" aria-label="Training plans">
        {visiblePlans.map((plan) => (
          <button className={plan.id === selectedPlan?.id ? 'active' : ''} key={plan.id} onClick={() => setSelectedPlanId(plan.id)} role="tab" type="button">
            <span>{plan.name}</span>{plan.id === data.activePlanId && <small>Active</small>}
          </button>
        ))}
      </div>

      <section className="section-block new-plan-row">
        <label>New plan name<input placeholder="My Training Plan" value={newPlanName} onChange={(event) => setNewPlanName(event.target.value)} /></label>
        <button className="secondary-action" disabled={!newPlanName.trim()} onClick={addPlan} type="button"><Plus size={17} />Create Plan</button>
      </section>

      {selectedPlan && (
        <>
          <section className="section-block plan-settings">
            <label>Plan name<input value={selectedPlan.name} onChange={(event) => updatePlan((plan) => ({ ...plan, name: event.target.value }))} /></label>
            <div className="inline-actions">
              <button className="primary-action" disabled={selectedPlan.id === data.activePlanId} onClick={activatePlan} type="button"><Save size={17} />Activate Plan</button>
              <button className="secondary-action" onClick={copyPlan} type="button"><Copy size={17} />Duplicate</button>
              <button className="text-action danger" disabled={selectedPlan.id === data.activePlanId} onClick={archivePlan} type="button"><Archive size={17} />Archive</button>
            </div>
          </section>

          <div className="plan-days">
            {selectedPlan.days.map((day, dayIndex) => (
              <PlanDayEditor
                day={day}
                key={day.id}
                onRemove={() => updatePlan((plan) => ({ ...plan, days: plan.days.filter((item) => item.id !== day.id) }))}
                onUpdate={(mapper) => updateDay(day.id, mapper)}
                showRemove={selectedPlan.days.length > 1}
              />
            ))}
          </div>

          <button className="secondary-action wide" onClick={addDay} type="button"><Plus size={17} />Add Training Day</button>
        </>
      )}
    </div>
  );
}

function PlanDayEditor({ day, onRemove, onUpdate, showRemove }: {
  day: PlanDay;
  onRemove: () => void;
  onUpdate: (mapper: (day: PlanDay) => PlanDay) => void;
  showRemove: boolean;
}) {
  const [exerciseToAdd, setExerciseToAdd] = useState(exerciseLibrary[0]?.id ?? '');
  const groupedNames = useMemo(() => day.muscleGroups.map((id) => workoutSequence.find((group) => group.id === id)?.label).filter(Boolean).join(' · '), [day.muscleGroups]);

  function toggleGroup(groupId: FocusGroupId) {
    onUpdate((current) => ({
      ...current,
      muscleGroups: current.muscleGroups.includes(groupId)
        ? current.muscleGroups.filter((id) => id !== groupId)
        : [...current.muscleGroups, groupId]
    }));
  }

  return (
    <section className="section-block plan-day-card">
      <div className="section-heading tight">
        <div><p className="eyebrow">{dayNames[day.dayOfWeek]}</p><h3>{day.name}</h3><small>{groupedNames || 'Select muscle groups'}</small></div>
        {showRemove && <button className="icon-button danger" aria-label={`Remove ${day.name}`} onClick={onRemove} type="button"><Trash2 size={18} /></button>}
      </div>
      <div className="input-row">
        <label>Day<select value={day.dayOfWeek} onChange={(event) => onUpdate((current) => ({ ...current, dayOfWeek: Number(event.target.value) }))}>{dayNames.map((name, index) => <option key={name} value={index}>{name}</option>)}</select></label>
        <label>Session name<input value={day.name} onChange={(event) => onUpdate((current) => ({ ...current, name: event.target.value }))} /></label>
      </div>
      <fieldset className="choice-fieldset"><legend>Muscle groups</legend><div className="chip-grid">{workoutSequence.map((group) => <label className={day.muscleGroups.includes(group.id) ? 'choice-chip active' : 'choice-chip'} key={group.id}><input checked={day.muscleGroups.includes(group.id)} onChange={() => toggleGroup(group.id)} type="checkbox" />{group.label}</label>)}</div></fieldset>

      <div className="plan-exercise-list">
        {day.exercises.map((exercise, index) => (
          <PlanExerciseEditor
            exercise={exercise}
            index={index}
            key={exercise.id}
            onMove={(direction) => onUpdate((current) => ({ ...current, exercises: reorderPlanExercise(current.exercises, index, direction) }))}
            onRemove={() => onUpdate((current) => ({ ...current, exercises: current.exercises.filter((item) => item.id !== exercise.id) }))}
            onUpdate={(patch) => onUpdate((current) => ({ ...current, exercises: current.exercises.map((item) => item.id === exercise.id ? { ...item, ...patch } : item) }))}
            total={day.exercises.length}
          />
        ))}
      </div>
      <div className="add-exercise-row">
        <select aria-label="Exercise to add" value={exerciseToAdd} onChange={(event) => setExerciseToAdd(event.target.value)}>{exerciseLibrary.map((exercise) => <option key={exercise.id} value={exercise.id}>{exercise.name}</option>)}</select>
        <button className="secondary-action" onClick={() => onUpdate((current) => addExerciseToPlanDay(current, exerciseToAdd))} type="button"><Plus size={17} />Add Exercise</button>
      </div>
    </section>
  );
}

function PlanExerciseEditor({ exercise, index, onMove, onRemove, onUpdate, total }: {
  exercise: PlanExercise;
  index: number;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
  onUpdate: (patch: Partial<PlanExercise>) => void;
  total: number;
}) {
  const template = exerciseLibrary.find((item) => item.id === exercise.exerciseId);
  return (
    <article className="plan-exercise-row">
      <div className="plan-exercise-title"><strong>{template?.name ?? exercise.exerciseId}</strong><span>{template?.focusGroup ?? 'Exercise'}</span></div>
      <div className="plan-order-actions">
        <button aria-label={`Move ${template?.name ?? 'exercise'} up`} disabled={index === 0} onClick={() => onMove(-1)} type="button"><ArrowUp size={16} /></button>
        <button aria-label={`Move ${template?.name ?? 'exercise'} down`} disabled={index === total - 1} onClick={() => onMove(1)} type="button"><ArrowDown size={16} /></button>
        <button aria-label={`Remove ${template?.name ?? 'exercise'}`} className="danger" onClick={onRemove} type="button"><Trash2 size={16} /></button>
      </div>
      <div className="plan-config-grid">
        <SmallNumber label="Sets" value={exercise.sets} onChange={(sets) => onUpdate({ sets })} />
        <SmallNumber label="Rep min" value={exercise.repMin} onChange={(repMin) => onUpdate({ repMin })} />
        <SmallNumber label="Rep max" value={exercise.repMax} onChange={(repMax) => onUpdate({ repMax })} />
        <SmallNumber label="Rest sec" value={exercise.restSeconds} onChange={(restSeconds) => onUpdate({ restSeconds })} />
        <SmallNumber label="Increment kg" step={0.5} value={exercise.minimumIncrementKg} onChange={(minimumIncrementKg) => onUpdate({ minimumIncrementKg })} />
      </div>
    </article>
  );
}

function SmallNumber({ label, onChange, step = 1, value }: { label: string; onChange: (value: number) => void; step?: number; value: number }) {
  return <label>{label}<input min={step} onChange={(event) => onChange(Math.max(step, Number(event.target.value)))} step={step} type="number" value={value} /></label>;
}

function touch(data: GymCompanionV3Data, patch: Partial<GymCompanionV3Data>): GymCompanionV3Data {
  return { ...data, ...patch, schemaVersion: 3, updatedAt: new Date().toISOString() };
}
