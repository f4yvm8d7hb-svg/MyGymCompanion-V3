import type { BodyMetric, ProgressPhoto } from '../types';

export function sortMetrics(metrics: BodyMetric[]) {
  return [...metrics].sort((a, b) => a.date.localeCompare(b.date));
}

export function toChartPoints(metrics: BodyMetric[], key: 'weight' | 'waist') {
  return sortMetrics(metrics)
    .filter((metric) => typeof metric[key] === 'number')
    .slice(-8)
    .map((metric) => ({
      label: metric.date.slice(5),
      value: Number(metric[key])
    }));
}

export function getCurrentMonth(date = new Date()) {
  return date.toISOString().slice(0, 7);
}

export function getLatestPhoto(photos: ProgressPhoto[]) {
  return [...photos].sort((a, b) => b.date.localeCompare(a.date))[0];
}

export function getBeforeAfterPhotos(photos: ProgressPhoto[]) {
  const sorted = [...photos].sort((a, b) => a.date.localeCompare(b.date));
  return {
    before: sorted[0],
    after: sorted.length > 0 ? sorted[sorted.length - 1] : undefined
  };
}

export function migrateProgressPhotos(value: unknown): ProgressPhoto[] {
  if (!Array.isArray(value)) return [];

  return value
    .map((item, index) => {
      if (!item || typeof item !== 'object') return undefined;

      const record = item as Partial<ProgressPhoto> & {
        dataUrl?: unknown;
        image?: unknown;
        src?: unknown;
      };
      const imageDataUrl = firstString(record.imageDataUrl, record.dataUrl, record.image, record.src);

      if (!imageDataUrl?.startsWith('data:image/')) return undefined;

      const date = typeof record.date === 'string' && record.date ? record.date : new Date().toISOString().slice(0, 10);
      const month =
        typeof record.month === 'string' && record.month ? record.month : date.slice(0, 7);

      return {
        id: typeof record.id === 'string' && record.id ? record.id : `migrated-photo-${index}-${date}`,
        date,
        month,
        label: typeof record.label === 'string' && record.label ? record.label : 'Progress Photo',
        imageDataUrl
      } satisfies ProgressPhoto;
    })
    .filter((photo): photo is ProgressPhoto => Boolean(photo));
}

export function getMonthlyPhotoReminder(photos: ProgressPhoto[], date = new Date()) {
  const currentMonth = getCurrentMonth(date);
  const hasCurrentMonthPhoto = photos.some((photo) => photo.month === currentMonth);
  const latestPhoto = getLatestPhoto(photos);

  return {
    due: !hasCurrentMonthPhoto,
    currentMonth,
    message: hasCurrentMonthPhoto
      ? `Monthly photo saved for ${currentMonth}`
      : latestPhoto
        ? `Next monthly photo due for ${currentMonth}`
        : `Add your first monthly photo for ${currentMonth}`
  };
}

function firstString(...values: unknown[]) {
  return values.find((value): value is string => typeof value === 'string' && value.length > 0);
}
