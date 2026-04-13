"use client";

export function Sparkline({
  data,
  label,
}: {
  data: Array<{ months: number | undefined }>;
  label: string;
}) {
  const filtered = data.filter(
    (d): d is { months: number } => d.months !== undefined
  );

  if (filtered.length < 2) return null;

  const values = filtered.map((d) => d.months);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const width = 200;
  const height = 40;
  const paddingY = 2;
  const usableHeight = height - paddingY * 2;

  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * width;
    const y = paddingY + usableHeight - ((v - min) / range) * usableHeight;
    return `${x},${y}`;
  });

  const linePath = `M${points.join("L")}`;
  const areaPath = `${linePath}L${width},${height}L0,${height}Z`;

  return (
    <div
      role="img"
      aria-label={`Processing time trend for ${label}`}
      className="h-10 w-full"
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id={`sf-${label.replace(/\W/g, "")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.3} />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <path
          d={areaPath}
          fill={`url(#sf-${label.replace(/\W/g, "")})`}
        />
        <path
          d={linePath}
          fill="none"
          stroke="var(--chart-1)"
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
