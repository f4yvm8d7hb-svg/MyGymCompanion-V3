import { ArrowRight, CalendarDays, ChevronDown, Clock3, Droplets, Dumbbell, Flame, Plus, Scale, Utensils } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useMemo, useState } from 'react';
import MuscleBodyMap from '../components/MuscleBodyMap';
import ProfileAvatar from '../components/ProfileAvatar';
import {
  addNutritionEntry,
  getActivePlan,
  getNutritionTotals,
  getPlanDaySummary,
  getRecoveryExplanation,
  getRecoveryMap,
  getSevenDayNutrition,
  getTodayPlanDay,
  getWeeklySummary,
  replaceNutritionDay
} from '../domain/v3';
import { getCurrentGroup, getElapsedMinutes, getWorkoutTotals } from '../domain/workout';
import type {
  ActiveWorkout,
  AppMode,
  CompletedWorkout,
  FocusGroupId,
  GymCompanionV3Data,
  Page,
  PersonalRecord,
  RecoveryOverride,
  Settings
} from '../types';

type DashboardProps = {
  activeWorkout: ActiveWorkout | null;
  completedThisWeek: number;
  records: PersonalRecord[];
  settings: Settings;
  setSettings: Dispatch<SetStateAction<Settings>>;
  setPage: (page: Page) => void;
  startWorkout: () => void;
  streak: number;
  workoutHistory: CompletedWorkout[];
  v3Data: GymCompanionV3Data;
  setV3Data: Dispatch<SetStateAction<GymCompanionV3Data>>;
};

type NutritionDraft = { calories: number; proteinGrams: number; waterMl: number; bodyWeightKg: number };

const emptyDraft: NutritionDraft = { calories: 0, proteinGrams: 0, waterMl: 0, bodyWeightKg: 0 };

export default function Dashboard({
  activeWorkout,
  records,
  settings,
  setSettings,
  setPage,
  startWorkout,
  streak,
  workoutHistory,
  v3Data,
  setV3Data
}: DashboardProps) {
  const [selectedRecoveryGroup, setSelectedRecoveryGroup] = useState<FocusGroupId>('legs');
  const [nutritionMode, setNutritionMode] = useState<'closed' | 'quick' | 'edit' | 'history'>('closed');
  const [nutritionDraft, setNutritionDraft] = useState<NutritionDraft>(emptyDraft);
  const totals = activeWorkout ? getWorkoutTotals(activeWorkout) : undefined;
  const currentGroup = activeWorkout ? getCurrentGroup(activeWorkout) : undefined;
  const elapsed = activeWorkout ? getElapsedMinutes(activeWorkout.startedAt) : 0;
  const activePlan = getActivePlan(v3Data);
  const todayPlan = getTodayPlanDay(activePlan);
  const planSummary = getPlanDaySummary(todayPlan);
  const todayNutrition = getNutritionTotals(v3Data);
  const sevenDayNutrition = getSevenDayNutrition(v3Data);
  const recoveryStates = useMemo(
    () => getRecoveryMap(workoutHistory, activeWorkout, todayPlan?.muscleGroups ?? [], v3Data.recoveryOverrides),
    [activeWorkout, todayPlan?.muscleGroups, v3Data.recoveryOverrides, workoutHistory]
  );
  const weekly = useMemo(
    () => getWeeklySummary(workoutHistory, activePlan?.days.length ?? settings.weeklyGoal),
    [activePlan?.days.length, settings.weeklyGoal, workoutHistory]
  );
  const selectedStatus = recoveryStates[selectedRecoveryGroup];
  const selectedOverride = v3Data.recoveryOverrides[selectedRecoveryGroup] ?? 'automatic';
  const lastWorkout = workoutHistory[0];
  const modeLabel = settings.mode === 'professional' ? 'Professional Mode' : 'Simple Mode';

  function updateMode(mode: AppMode) {
    setSettings((current) => ({ ...current, mode }));
  }

  function saveNutrition() {
    setV3Data((current) => nutritionMode === 'edit'
      ? replaceNutritionDay(current, localDate(), nutritionDraft)
      : addNutritionEntry(current, nutritionDraft));
    setNutritionDraft(emptyDraft);
    setNutritionMode('closed');
  }

  function beginEditNutrition() {
    setNutritionDraft({
      calories: todayNutrition.calories,
      proteinGrams: todayNutrition.proteinGrams,
      waterMl: todayNutrition.waterMl,
      bodyWeightKg: todayNutrition.bodyWeightKg ?? 0
    });
    setNutritionMode('edit');
  }

  function updateRecoveryOverride(override: RecoveryOverride) {
    setV3Data((current) => ({
      ...current,
      recoveryOverrides: {
        ...current.recoveryOverrides,
        [selectedRecoveryGroup]: override
      },
      updatedAt: new Date().toISOString()
    }));
  }

  return (
    <div className="stack today-screen">
      <section className="today-header">
        <div>
          <p className="eyebrow">Gym Companion 3.0</p>
          <h2>Today</h2>
          <p>{activeWorkout ? `Continue with ${currentGroup?.label ?? 'your workout'}.` : `A clear plan for your next session, ${settings.name}.`}</p>
        </div>
        <button className="profile-orb" aria-label="Open Profile" onClick={() => setPage('settings')} type="button">
          <ProfileAvatar settings={settings} />
          <span>{modeLabel}</span>
        </button>
      </section>

      <section className="home-mode-selector" aria-label="Quick training mode">
        <span>Training Mode</span>
        <div className="compact-segmented" role="radiogroup" aria-label="Training mode">
          {(['simple', 'professional'] as AppMode[]).map((mode) => (
            <button
              aria-checked={settings.mode === mode}
              className={settings.mode === mode ? 'active' : ''}
              key={mode}
              onClick={() => updateMode(mode)}
              role="radio"
              type="button"
            >
              {mode === 'simple' ? 'Simple' : 'Professional'}
            </button>
          ))}
        </div>
      </section>

      <section className="today-workout-card">
        <div className="today-workout-title">
          <div>
            <p className="eyebrow">Today's Workout</p>
            <h3>{activeWorkout?.title ?? todayPlan?.name ?? 'Full Body'}</h3>
          </div>
          <span className="mode-pill">{activePlan?.name ?? 'My Current Plan'}</span>
        </div>
        <p className="today-muscles">{(todayPlan?.muscleGroups ?? []).map(capitalize).join(' · ') || 'Choose muscle groups in your plan'}</p>
        <div className="today-readiness">
          <strong>{readinessSummary(recoveryStates)}</strong>
          <span>This estimate uses recent completed sets and your manual overrides.</span>
        </div>
        <div className="workout-card-meta">
          <span><Clock3 size={16} />{activeWorkout ? `${elapsed} min elapsed` : `${planSummary.durationMinutes} min`}</span>
          <span><Dumbbell size={16} />{activeWorkout ? `${totals?.percent ?? 0}% complete` : `${planSummary.exercises} exercises`}</span>
        </div>
        {activeWorkout && <div className="home-progress"><span style={{ width: `${totals?.percent ?? 0}%` }} /></div>}
        <button className="primary-action wide" data-testid="home-start-workout" onClick={startWorkout} type="button">
          {activeWorkout ? 'Continue Workout' : 'Start Workout'}
          <ArrowRight size={18} />
        </button>
      </section>

      <section className="section-block recovery-card" data-testid="recovery-body-map">
        <div className="section-heading tight">
          <div><p className="eyebrow">Recovery Body Map</p><h3>Training readiness</h3></div>
          <span className={`recovery-state ${selectedStatus}`}>{capitalize(selectedStatus)}</span>
        </div>
        <MuscleBodyMap
          compact
          currentGroupId={selectedRecoveryGroup}
          groupStates={recoveryStates}
          onSelectGroup={setSelectedRecoveryGroup}
          selectedGroupId={selectedRecoveryGroup}
        />
        <div className="recovery-explanation">
          <p>{getRecoveryExplanation(selectedRecoveryGroup, selectedStatus, workoutHistory, selectedOverride)}</p>
          <label>
            Recovery override
            <select value={selectedOverride} onChange={(event) => updateRecoveryOverride(event.target.value as RecoveryOverride)}>
              <option value="automatic">Automatic</option>
              <option value="ready">Ready</option>
              <option value="recovering">Recovering</option>
              <option value="fatigued">Fatigued</option>
            </select>
          </label>
          <small>Workout-planning estimate only. It is not a medical or injury assessment.</small>
        </div>
      </section>

      <section className="section-block nutrition-card" data-testid="daily-nutrition-card">
        <div className="section-heading tight">
          <div><p className="eyebrow">Daily Nutrition</p><h3>Today's essentials</h3></div>
          <Utensils size={20} />
        </div>
        <div className="nutrition-summary-grid">
          <NutritionMetric label="Calories" value={`${todayNutrition.calories.toLocaleString()} / ${v3Data.nutritionTargets.calories.toLocaleString()} kcal`} icon={<Utensils size={16} />} />
          <NutritionMetric label="Protein" value={`${todayNutrition.proteinGrams} / ${v3Data.nutritionTargets.proteinGrams} g`} icon={<Dumbbell size={16} />} />
          <NutritionMetric label="Water" value={`${(todayNutrition.waterMl / 1000).toFixed(1)} / ${(v3Data.nutritionTargets.waterMl / 1000).toFixed(1)} L`} icon={<Droplets size={16} />} />
          <NutritionMetric label="Body weight" value={todayNutrition.bodyWeightKg ? `${todayNutrition.bodyWeightKg} kg` : 'Not entered'} icon={<Scale size={16} />} />
        </div>
        <div className="inline-actions">
          <button className="secondary-action" onClick={() => { setNutritionDraft(emptyDraft); setNutritionMode('quick'); }} type="button"><Plus size={17} />Quick Add</button>
          <button className="text-action" onClick={beginEditNutrition} type="button">Edit Today</button>
          <button className="text-action" onClick={() => setNutritionMode(nutritionMode === 'history' ? 'closed' : 'history')} type="button">View details <ChevronDown size={15} /></button>
        </div>
        {(nutritionMode === 'quick' || nutritionMode === 'edit') && (
          <NutritionForm draft={nutritionDraft} mode={nutritionMode} onCancel={() => setNutritionMode('closed')} onChange={setNutritionDraft} onSave={saveNutrition} />
        )}
        {nutritionMode === 'history' && (
          <div className="nutrition-history" aria-label="Seven day nutrition history">
            {sevenDayNutrition.map((day) => (
              <article key={day.date}>
                <strong>{day.label}</strong><span>{day.calories} kcal</span><span>{day.proteinGrams} g</span><span>{day.waterMl} ml</span>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="section-block weekly-compact">
        <div className="section-heading tight"><div><p className="eyebrow">This Week</p><h3>Your training rhythm</h3></div><span>{weekly.workouts}/{activePlan?.days.length ?? settings.weeklyGoal}</span></div>
        <div className="weekly-two-row">
          <span><Dumbbell size={17} /><strong>{weekly.workouts}</strong> workouts</span>
          <span><Clock3 size={17} /><strong>{weekly.durationMinutes}</strong> minutes</span>
          <span><Flame size={17} /><strong>{streak}</strong> streak</span>
          <span><CalendarDays size={17} /><strong>{weekly.plannedRemaining}</strong> planned left</span>
          <span><strong>{weekly.workingSets}</strong> working sets</span>
          <span><strong>{weekly.muscleGroups.length}</strong> groups trained</span>
        </div>
      </section>

      <section className="recent-achievement">
        <div>
          <p className="eyebrow">Latest Update</p>
          <h3>{records.length > 0 ? `${records[0].exercise}: ${records[0].bestWeight} kg best` : lastWorkout ? 'Last workout saved' : 'Your first session is ready'}</h3>
          <p>{lastWorkout ? `${formatDate(lastWorkout.completedAt)} · ${lastWorkout.summary.totalSets} sets · ${lastWorkout.durationMinutes} min` : 'Start when you are ready. Every completed set is saved locally.'}</p>
        </div>
        <button className="text-action" onClick={() => setPage('progress')} type="button">View Progress <ArrowRight size={16} /></button>
      </section>
    </div>
  );
}

function NutritionMetric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <article>{icon}<span>{label}</span><strong>{value}</strong></article>;
}

function NutritionForm({ draft, mode, onCancel, onChange, onSave }: {
  draft: NutritionDraft;
  mode: 'quick' | 'edit';
  onCancel: () => void;
  onChange: (draft: NutritionDraft) => void;
  onSave: () => void;
}) {
  return (
    <div className="nutrition-form" data-testid="nutrition-entry-form">
      <p>{mode === 'quick' ? 'Add positive values or negative corrections.' : 'Set today\'s totals.'}</p>
      <div className="nutrition-input-grid">
        <NumberField label="Calories (kcal)" value={draft.calories} onChange={(value) => onChange({ ...draft, calories: value })} />
        <NumberField label="Protein (g)" value={draft.proteinGrams} onChange={(value) => onChange({ ...draft, proteinGrams: value })} />
        <NumberField label="Water (ml)" value={draft.waterMl} onChange={(value) => onChange({ ...draft, waterMl: value })} />
        <NumberField label="Body weight (kg)" min={0} step={0.1} value={draft.bodyWeightKg} onChange={(value) => onChange({ ...draft, bodyWeightKg: value })} />
      </div>
      <div className="inline-actions"><button className="primary-action" onClick={onSave} type="button">Save Entry</button><button className="text-action" onClick={onCancel} type="button">Cancel</button></div>
    </div>
  );
}

function NumberField({ label, min, onChange, step = 1, value }: { label: string; min?: number; onChange: (value: number) => void; step?: number; value: number }) {
  return <label>{label}<input inputMode="decimal" min={min} onChange={(event) => onChange(Number(event.target.value))} step={step} type="number" value={value} /></label>;
}

function readinessSummary(states: Record<FocusGroupId, string>) {
  const values = Object.values(states);
  const scheduled = values.filter((status) => status === 'scheduled').length;
  const fatigued = values.filter((status) => status === 'fatigued').length;
  const recovering = values.filter((status) => status === 'recovering').length;
  if (fatigued) return `${fatigued} group${fatigued === 1 ? '' : 's'} marked Fatigued`;
  if (recovering) return `${recovering} group${recovering === 1 ? '' : 's'} still Recovering`;
  if (scheduled) return `${scheduled} muscle groups Scheduled`;
  return 'Readiness will improve with workout history';
}

function capitalize(value: string) { return value.charAt(0).toUpperCase() + value.slice(1); }
function localDate() { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`; }
function formatDate(value: string) { return new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }); }
