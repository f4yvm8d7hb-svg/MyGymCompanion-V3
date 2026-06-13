import { Dumbbell, Plus, Trophy } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useEffect, useMemo, useState } from 'react';
import MiniLineChart from '../components/MiniLineChart';
import { ensureRecordsForCatalog, exerciseCatalog, toStrengthChartPoints, upsertStrengthRecord } from '../domain/records';
import type { PersonalRecord, Settings } from '../types';

type RecordsProps = {
  records: PersonalRecord[];
  setRecords: Dispatch<SetStateAction<PersonalRecord[]>>;
  settings: Settings;
};

export default function Records({ records, setRecords, settings }: RecordsProps) {
  const [selectedExercise, setSelectedExercise] = useState(exerciseCatalog[0]?.name ?? '');
  const selectedRecord = useMemo(
    () => records.find((record) => record.exercise === selectedExercise) ?? records[0],
    [records, selectedExercise]
  );
  const [weight, setWeight] = useState(selectedRecord?.currentWeight ?? 0);

  useEffect(() => {
    setRecords((current) => {
      const ensured = ensureRecordsForCatalog(current);
      return ensured.length === current.length ? current : ensured;
    });
  }, [setRecords]);

  useEffect(() => {
    if (selectedRecord) setWeight(selectedRecord.currentWeight);
  }, [selectedRecord]);

  function saveRecord() {
    if (!selectedExercise) return;

    setRecords((current) =>
      upsertStrengthRecord(current, selectedExercise, weight, new Date().toISOString().slice(0, 10))
    );
  }

  const sortedRecords = useMemo(() => [...records].sort((a, b) => a.exercise.localeCompare(b.exercise)), [records]);

  return (
    <div className="stack">
      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Strength Records</p>
            <h2>Exercise PRs</h2>
          </div>
          <Trophy size={22} />
        </div>
        <label>
          Exercise
          <select value={selectedExercise} onChange={(event) => setSelectedExercise(event.target.value)}>
            {exerciseCatalog.map((exercise) => (
              <option key={exercise.id} value={exercise.name}>
                {exercise.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Current weight ({settings.unit})
          <input type="number" value={weight} onChange={(event) => setWeight(Number(event.target.value))} />
        </label>
        <button className="primary-action wide" onClick={saveRecord} type="button">
          <Plus size={18} />
          Save Strength Update
        </button>
      </section>

      {selectedRecord && (
        <>
          <section className="record-summary-grid">
            <RecordStat label="Current" value={`${selectedRecord.currentWeight} ${settings.unit}`} />
            <RecordStat label="Previous" value={`${selectedRecord.previousWeight} ${settings.unit}`} />
            <RecordStat label="Best" value={`${selectedRecord.bestWeight} ${settings.unit}`} />
            <RecordStat label="Achieved" value={selectedRecord.dateAchieved} />
          </section>

          <MiniLineChart
            label={`${selectedRecord.exercise} Progress`}
            points={toStrengthChartPoints(selectedRecord)}
            suffix={` ${settings.unit}`}
          />
        </>
      )}

      <section className="section-block">
        <div className="section-heading">
          <h3>All Exercises</h3>
          <Dumbbell size={20} />
        </div>
        <div className="record-table">
          {sortedRecords.map((record) => (
            <button
              className={record.exercise === selectedExercise ? 'record-line active' : 'record-line'}
              key={record.id}
              onClick={() => setSelectedExercise(record.exercise)}
              type="button"
            >
              <span>
                <strong>{record.exercise}</strong>
                <small>{record.dateAchieved}</small>
              </span>
              <span>{record.currentWeight}</span>
              <span>{record.previousWeight}</span>
              <span>{record.bestWeight}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function RecordStat({ label, value }: { label: string; value: string }) {
  return (
    <section className="record-stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </section>
  );
}
