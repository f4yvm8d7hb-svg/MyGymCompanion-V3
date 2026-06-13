import { muscleGroups } from '../data/muscles';
import type { PersonalRecord, RecordHistoryPoint } from '../types';

const today = () => new Date().toISOString().slice(0, 10);

export const exerciseCatalog = muscleGroups.flatMap((group) =>
  group.exercises.map((exercise) => ({
    id: exercise.id,
    name: exercise.name,
    muscleGroup: group.id,
    machine: exercise.machine,
    startWeight: exercise.startWeight
  }))
);

export function createStrengthRecord(exercise: string, weight: number, date = today()): PersonalRecord {
  const history: RecordHistoryPoint[] = [{ id: crypto.randomUUID(), date, weight }];

  return {
    id: crypto.randomUUID(),
    exercise,
    currentWeight: weight,
    previousWeight: weight,
    bestWeight: weight,
    dateAchieved: date,
    history
  };
}

export function ensureRecordsForCatalog(records: PersonalRecord[]) {
  const byExercise = new Map(records.map((record) => [record.exercise, record]));
  const missing = exerciseCatalog
    .filter((exercise) => !byExercise.has(exercise.name))
    .map((exercise) => createStrengthRecord(exercise.name, exercise.startWeight));

  return [...records, ...missing].sort((a, b) => a.exercise.localeCompare(b.exercise));
}

export function upsertStrengthRecord(records: PersonalRecord[], exercise: string, weight: number, date = today()) {
  const existing = records.find((record) => record.exercise === exercise);
  const historyPoint: RecordHistoryPoint = { id: crypto.randomUUID(), date, weight };

  if (!existing) {
    return [createStrengthRecord(exercise, weight, date), ...records].sort((a, b) => a.exercise.localeCompare(b.exercise));
  }

  return records
    .map((record) => {
      if (record.exercise !== exercise) return record;

      const bestWeight = Math.max(record.bestWeight, weight);

      return {
        ...record,
        previousWeight: record.currentWeight,
        currentWeight: weight,
        bestWeight,
        dateAchieved: bestWeight > record.bestWeight ? date : record.dateAchieved,
        history: [...record.history, historyPoint].slice(-16)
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

export function getTopRecord(records: PersonalRecord[]) {
  return [...records].sort((a, b) => b.bestWeight - a.bestWeight)[0];
}
