import { Bell, Camera, Plus, Ruler, Scale, Upload } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useMemo, useState } from 'react';
import MiniLineChart from '../components/MiniLineChart';
import {
  getBeforeAfterPhotos,
  getMonthlyPhotoReminder,
  sortMetrics,
  toChartPoints
} from '../domain/progress';
import type { BodyMetric, ProgressPhoto, Settings } from '../types';

type ProgressProps = {
  metrics: BodyMetric[];
  photos: ProgressPhoto[];
  setMetrics: Dispatch<SetStateAction<BodyMetric[]>>;
  setPhotos: Dispatch<SetStateAction<ProgressPhoto[]>>;
  settings: Settings;
};

export default function Progress({ metrics, photos, setMetrics, setPhotos, settings }: ProgressProps) {
  const sortedMetrics = sortMetrics(metrics);
  const latest = sortedMetrics.length > 0 ? sortedMetrics[sortedMetrics.length - 1] : undefined;
  const [weight, setWeight] = useState(latest?.weight ?? 80);
  const [waist, setWaist] = useState(latest?.waist ?? 85);
  const [bodyFat, setBodyFat] = useState(latest?.bodyFat ?? 15);
  const [photoLabel, setPhotoLabel] = useState('Monthly Check-in');

  const weightPoints = useMemo(() => toChartPoints(metrics, 'weight'), [metrics]);
  const waistPoints = useMemo(() => toChartPoints(metrics, 'waist'), [metrics]);
  const reminder = useMemo(() => getMonthlyPhotoReminder(photos), [photos]);
  const comparison = useMemo(() => getBeforeAfterPhotos(photos), [photos]);

  function addMetric() {
    setMetrics((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        date: new Date().toISOString().slice(0, 10),
        weight,
        waist,
        bodyFat
      }
    ]);
  }

  function uploadPhoto(file?: File) {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const date = new Date().toISOString().slice(0, 10);
      const photo: ProgressPhoto = {
        id: crypto.randomUUID(),
        date,
        month: date.slice(0, 7),
        label: photoLabel.trim() || 'Monthly Check-in',
        imageDataUrl: String(reader.result)
      };
      setPhotos((current) => [...current, photo]);
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="stack">
      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Body Progress</p>
            <h2>Measurements</h2>
          </div>
          <Scale size={22} />
        </div>
        <div className="input-row">
          <label>
            Weight ({settings.unit})
            <input type="number" value={weight} onChange={(event) => setWeight(Number(event.target.value))} />
          </label>
          <label>
            Waist
            <input type="number" value={waist} onChange={(event) => setWaist(Number(event.target.value))} />
          </label>
        </div>
        <label>
          Body fat %
          <input type="number" value={bodyFat} onChange={(event) => setBodyFat(Number(event.target.value))} />
        </label>
        <button className="primary-action wide" onClick={addMetric} type="button">
          <Plus size={18} />
          Save Check-in
        </button>
      </section>

      <section className={reminder.due ? 'reminder-card due' : 'reminder-card'}>
        <Bell size={20} />
        <div>
          <strong>Monthly Photo Reminder</strong>
          <span>{reminder.message}</span>
        </div>
      </section>

      <section className="progress-chart-grid">
        <MiniLineChart label="Body Weight" points={weightPoints} suffix={` ${settings.unit}`} />
        <MiniLineChart label="Waist" points={waistPoints} suffix=" cm" />
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Photos</p>
            <h3>Monthly Upload</h3>
          </div>
          <Camera size={21} />
        </div>
        <label>
          Photo label
          <input value={photoLabel} onChange={(event) => setPhotoLabel(event.target.value)} />
        </label>
        <label className="upload-card">
          <Upload size={22} />
          <span>Upload monthly photo</span>
          <input accept="image/*" capture="environment" onChange={(event) => uploadPhoto(event.target.files?.[0])} type="file" />
        </label>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <h3>Before / After</h3>
          <span>{photos.length} photos</span>
        </div>
        <div className="compare-grid">
          <figure>
            {comparison.before ? <img alt={comparison.before.label} src={comparison.before.imageDataUrl} /> : <PhotoEmpty />}
            <figcaption>
              <strong>Before</strong>
              <span>{comparison.before?.date ?? 'No photo yet'}</span>
            </figcaption>
          </figure>
          <figure>
            {comparison.after ? <img alt={comparison.after.label} src={comparison.after.imageDataUrl} /> : <PhotoEmpty />}
            <figcaption>
              <strong>After</strong>
              <span>{comparison.after?.date ?? 'No photo yet'}</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <h3>Body History</h3>
          <Ruler size={20} />
        </div>
        <div className="activity-list">
          {sortedMetrics
            .reverse()
            .map((metric) => (
              <article className="activity-row metric-row" key={metric.id}>
                <div>
                  <strong>
                    {metric.weight} {settings.unit}
                  </strong>
                  <span>{metric.date}</span>
                </div>
                <span>{typeof metric.waist === 'number' ? `${metric.waist} cm waist` : 'No waist'}</span>
                <span>{typeof metric.bodyFat === 'number' ? `${metric.bodyFat}% fat` : 'No body fat'}</span>
              </article>
            ))}
        </div>
      </section>
    </div>
  );
}

function PhotoEmpty() {
  return (
    <div className="photo-empty">
      <Camera size={24} />
    </div>
  );
}
