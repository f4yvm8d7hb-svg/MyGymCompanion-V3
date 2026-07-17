import { workoutSequence } from '../data/workoutPlan';
import type { PersonalRecord, RecordHistoryPoint, WorkoutExercise } from '../types';

const today = () => new Date().toISOString().slice(0, 10);

export const exerciseCatalog = workoutSequence.flatMap((group) =>
  group.exercises.map((exercise) => ({
    id: exercise.id,
    name: exercise.name,
    muscleGroup: group.id,
    machine: exercise.machine,
    startWeight: exercise.startWeight
  }))
);

export function createStrengthRecord(exercise: string, weight: number, reps = 0, date = today()): PersonalRecord {
  const history: RecordHistoryPoint[] = [
    { id: crypto.randomUUID(), date, weight, reps, volume: reps > 0 ? weight * reps : weight }
  ];

  return {
    id: crypto.randomUUID(),
    exercise,
    currentWeight: weight,
    previousWeight: 0,
    bestWeight: weight,
    bestReps: reps,
    dateAchieved: date,
    history
  };
}

export function ensureRecordsForCatalog(records: PersonalRecord[]) {
  return [...records].sort((a, b) => a.exercise.localeCompare(b.exercise));
}

export function upsertStrengthRecord(
  records: PersonalRecord[],
  exercise: string,
  weight: number,
  reps = 0,
  date = today()
) {
  const existing = records.find((record) => record.exercise === exercise);
  const historyPoint: RecordHistoryPoint = {
    id: crypto.randomUUID(),
    date,
    weight,
    reps,
    volume: weight * Math.max(1, reps)
  };

  if (!existing) {
    return [createStrengthRecord(exercise, weight, reps, date), ...records].sort((a, b) =>
      a.exercise.localeCompare(b.exercise)
    );
  }

  return records
    .map((record) => {
      if (record.exercise !== exercise) return record;

      const isNewBest = weight > record.bestWeight || (weight === record.bestWeight && reps > (record.bestReps ?? 0));

      return {
        ...record,
        previousWeight: record.currentWeight,
        currentWeight: weight,
        bestWeight: isNewBest ? weight : record.bestWeight,
        bestReps: isNewBest ? reps : record.bestReps,
        dateAchieved: isNewBest ? date : record.dateAchieved,
        history: [...record.history, historyPoint].slice(-24)
      };
    })
    .sort((a, b) => a.exercise.localeCompare(b.exercise));
}

export function toStrengthChartPoints(record: PersonalRecord) {
  return record.history.slice(-8).map((point) => ({
    label: point.date.slice(5),
    value: point.weight
  }));
}

export function toVolumeChartPoints(record: PersonalRecord) {
  return record.history.slice(-8).map((point) => ({
    label: point.date.slice(5),
    value: point.volume ?? point.weight * Math.max(1, point.reps ?? 1)
  }));
}

export function getTopRecord(records: PersonalRecord[]) {
  return [...records].sort((a, b) => b.bestWeight - a.bestWeight)[0];
}

export function getPreviousResult(records: PersonalRecord[], exerciseName: string) {
  return records.find((record) => record.exercise === exerciseName);
}

export function getBestSetForExercise(exercise: WorkoutExercise) {
  const completedSets = exercise.sets.filter((set) => set.done);
  return completedSets.sort((a, b) => (b.weight ?? 0) * b.reps - (a.weight ?? 0) * a.reps)[0];
}
