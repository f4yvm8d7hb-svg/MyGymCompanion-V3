type MiniLineChartProps = {
  label: string;
  points: { label: string; value: number }[];
  suffix?: string;
};

function buildPath(points: { label: string; value: number }[]) {
  if (points.length === 0) return '';

  const values = points.map((point) => point.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  return points
    .map((point, index) => {
      const x = points.length === 1 ? 50 : (index / (points.length - 1)) * 100;
      const y = 92 - ((point.value - min) / range) * 76;
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(' ');
}

export default function MiniLineChart({ label, points, suffix = '' }: MiniLineChartProps) {
  const path = buildPath(points);
  const latest = points.length > 0 ? points[points.length - 1] : undefined;

  return (
    <div className="line-chart-card">
      <div className="section-heading">
        <h3>{label}</h3>
        <span>{latest ? `${latest.value}${suffix}` : '-'}</span>
      </div>
      <svg className="line-chart" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path className="line-chart-grid" d="M0 20H100M0 50H100M0 80H100" />
        {path && <path className="line-chart-path" d={path} />}
      </svg>
      <div className="chart-labels">
        {points.slice(-4).map((point) => (
          <span key={`${label}-${point.label}-${point.value}`}>{point.label}</span>
        ))}
      </div>
    </div>
  );
}
