import React from 'react';
import { formatCompactMXN } from '../engine/pensionEngine';

export interface DualCurvePoint {
  xLabel: string;
  primary: number;
  secondary: number;
  tertiary?: number;
  bandLow?: number;
  bandHigh?: number;
}

interface DualLineChartProps {
  data: DualCurvePoint[];
  primaryLabel: string;
  secondaryLabel: string;
  tertiaryLabel?: string;
  primaryColor?: string;
  secondaryColor?: string;
  tertiaryColor?: string;
  height?: number;
}

export const DualLineChart: React.FC<DualLineChartProps> = ({
  data,
  primaryLabel,
  secondaryLabel,
  tertiaryLabel,
  primaryColor = '#0B192C',
  secondaryColor = '#C9963B',
  tertiaryColor = '#94A3B8',
  height = 240,
}) => {
  if (!data || data.length < 2) return null;

  const width = 680;
  const padLeft = 64;
  const padRight = 20;
  const padTop = 18;
  const padBottom = 34;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const allValues = data.flatMap((d) => {
    const vals = [d.primary, d.secondary];
    if (d.tertiary !== undefined) vals.push(d.tertiary);
    if (d.bandLow !== undefined) vals.push(d.bandLow);
    if (d.bandHigh !== undefined) vals.push(d.bandHigh);
    return vals;
  });
  const minVal = Math.min(0, ...allValues);
  const maxVal = Math.max(1, ...allValues) * 1.08;
  const span = Math.max(1, maxVal - minVal);

  const getX = (idx: number) => padLeft + (idx / (data.length - 1)) * innerW;
  const getY = (val: number) => padTop + innerH - ((val - minVal) / span) * innerH;

  const buildPath = (getter: (d: DualCurvePoint) => number) =>
    data
      .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(getter(d)).toFixed(1)}`)
      .join(' ');

  const primaryPath = buildPath((d) => d.primary);
  const secondaryPath = buildPath((d) => d.secondary);
  const tertiaryPath = tertiaryLabel ? buildPath((d) => d.tertiary ?? 0) : null;

  const hasBand = data.every((d) => d.bandLow !== undefined && d.bandHigh !== undefined);
  const bandPath = hasBand
    ? [
        ...data.map(
          (d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(d.bandHigh!).toFixed(1)}`
        ),
        ...[...data]
          .reverse()
          .map(
            (d, revIdx) =>
              `L ${getX(data.length - 1 - revIdx).toFixed(1)} ${getY(d.bandLow!).toFixed(1)}`
          ),
        'Z',
      ].join(' ')
    : null;
  const bandLowPath = hasBand ? buildPath((d) => d.bandLow!) : null;

  const areaPath = `${primaryPath} L ${getX(data.length - 1).toFixed(1)} ${getY(0).toFixed(1)} L ${getX(0).toFixed(1)} ${getY(0).toFixed(1)} Z`;

  // 4 horizontal grid ticks
  const ticks = [0, 0.33, 0.66, 1].map((t) => minVal + t * span);

  // X-axis labels: 5 evenly spaced ticks (0%, 25%, 50%, 75%, 100%) to prevent label overlap
  const lastIdx = data.length - 1;
  const xIndices = new Set<number>(
    [0, 1, 2, 3, 4].map((t) => Math.round((t * lastIdx) / 4))
  );

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 mb-3">
        <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
          <span className="w-3 h-1.5 rounded-full" style={{ backgroundColor: primaryColor }} />
          {primaryLabel}
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
          <span className="w-3 h-1.5 rounded-full" style={{ backgroundColor: secondaryColor }} />
          {secondaryLabel}
        </span>
        {tertiaryLabel && (
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
            <span className="w-3 h-0.5 border-t-2 border-dashed" style={{ borderColor: tertiaryColor }} />
            {tertiaryLabel}
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto max-h-[280px] overflow-visible select-none"
        role="img"
        aria-label="Gráfica de proyección financiera"
      >
        <defs>
          <linearGradient id="asesurAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={primaryColor} stopOpacity="0.14" />
            <stop offset="100%" stopColor={primaryColor} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {ticks.map((val, idx) => {
          const y = getY(val);
          return (
            <g key={idx}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#E2E8F0"
                strokeDasharray={idx === 0 ? undefined : '3 4'}
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[11px] tabular-nums"
              >
                {formatCompactMXN(val)}
              </text>
            </g>
          );
        })}

        {/* Shaded Approximation Range Band (when provided) or Area under primary */}
        {bandPath ? (
          <>
            <path d={bandPath} fill={primaryColor} fillOpacity="0.14" />
            {bandLowPath && (
              <path
                d={bandLowPath}
                fill="none"
                stroke={primaryColor}
                strokeOpacity="0.45"
                strokeWidth="1.75"
                strokeDasharray="4 4"
              />
            )}
          </>
        ) : (
          <path d={areaPath} fill="url(#asesurAreaGrad)" />
        )}

        {/* Tertiary dashed line */}
        {tertiaryPath && (
          <path
            d={tertiaryPath}
            fill="none"
            stroke={tertiaryColor}
            strokeWidth="2"
            strokeDasharray="5 5"
            strokeLinecap="round"
          />
        )}

        {/* Secondary line */}
        <path
          d={secondaryPath}
          fill="none"
          stroke={secondaryColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Primary line */}
        <path
          d={primaryPath}
          fill="none"
          stroke={primaryColor}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* End dots */}
        <circle
          cx={getX(data.length - 1)}
          cy={getY(data[data.length - 1].primary)}
          r="4.5"
          fill={primaryColor}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <circle
          cx={getX(data.length - 1)}
          cy={getY(data[data.length - 1].secondary)}
          r="4"
          fill={secondaryColor}
          stroke="#FFFFFF"
          strokeWidth="2"
        />

        {/* X-axis labels */}
        {Array.from(xIndices)
          .sort((a, b) => a - b)
          .map((idx) => (
            <text
              key={idx}
              x={getX(idx)}
              y={height - 10}
              textAnchor={idx === 0 ? 'start' : idx === data.length - 1 ? 'end' : 'middle'}
              className="fill-slate-500 text-[11px] tabular-nums"
            >
              {data[idx].xLabel}
            </text>
          ))}
      </svg>
    </div>
  );
};
