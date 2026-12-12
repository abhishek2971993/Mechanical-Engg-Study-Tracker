import React, { useState } from 'react';

interface ProgressRingProps {
  value: number; // 0 to 100
  size?: number;
  strokeWidth?: number;
  colorClass?: string;
  label?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  value,
  size = 56,
  strokeWidth = 5,
  colorClass = 'text-blue-600 dark:text-blue-500',
  label,
}) => {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200 dark:text-slate-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          className={`${colorClass} transition-all duration-300`}
        />
      </svg>
      <span className="absolute text-xs font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
        {label ?? `${Math.round(clamped)}%`}
      </span>
    </div>
  );
};

export interface BarChartPoint {
  label: string;
  subLabel?: string;
  value: number;
  tooltipDetail?: string;
}

interface BarChartProps {
  data: BarChartPoint[];
  height?: number;
  emptyText?: string;
  showBenchmarks?: boolean;
}

export const InteractiveBarChart: React.FC<BarChartProps> = ({
  data,
  height = 200,
  emptyText = 'No MCQ practice recorded for this period yet.',
  showBenchmarks = true,
}) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const maxData = Math.max(...data.map((d) => d.value), showBenchmarks ? 220 : 10);
  const hasAny = data.some((d) => d.value > 0);

  if (!hasAny) {
    return (
      <div className="flex items-center justify-center py-10 text-sm text-slate-500 dark:text-slate-400">
        {emptyText}
      </div>
    );
  }

  const goodPct = Math.min(100, (100 / maxData) * 100);
  const excellentPct = Math.min(100, (200 / maxData) * 100);

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 min-h-[24px]">
        <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {activeIndex !== null && data[activeIndex] ? (
            <span className="text-slate-900 dark:text-slate-100 font-medium">
              {data[activeIndex].subLabel || data[activeIndex].label}:{' '}
              <span className="font-mono">{data[activeIndex].value} MCQs</span>
              {data[activeIndex].tooltipDetail ? ` · ${data[activeIndex].tooltipDetail}` : ''}
            </span>
          ) : (
            <span>Tap or hover bars to inspect daily MCQ totals</span>
          )}
        </div>
        {showBenchmarks && (
          <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums">
            <span className="text-blue-600 dark:text-blue-400">100: Good</span>
            <span className="text-emerald-600 dark:text-emerald-400">200+: Excellent</span>
          </div>
        )}
      </div>

      <div
        className="relative flex items-end gap-1.5 sm:gap-2 pt-4 pb-1 border-b border-slate-200 dark:border-slate-800"
        style={{ height }}
      >
        {showBenchmarks && (
          <>
            <div
              className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-blue-500/60 dark:border-blue-400/50 z-10"
              style={{ bottom: `calc(${goodPct}% * 0.85 + 4px)` }}
            />
            <div
              className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-emerald-500/70 dark:border-emerald-400/60 z-10"
              style={{ bottom: `calc(${excellentPct}% * 0.85 + 4px)` }}
            />
          </>
        )}

        {data.map((item, idx) => {
          const barHeightPct = maxData > 0 ? (item.value / maxData) * 85 : 0;
          const isActive = activeIndex === idx;

          const barColor =
            item.value === 0
              ? 'bg-slate-100 dark:bg-slate-800/70 min-h-[4px]'
              : item.value >= 200
                ? isActive
                  ? 'bg-emerald-500 dark:bg-emerald-400'
                  : 'bg-emerald-600 dark:bg-emerald-500'
                : item.value >= 100
                  ? isActive
                    ? 'bg-blue-500 dark:bg-blue-400'
                    : 'bg-blue-600 dark:bg-blue-500'
                  : isActive
                    ? 'bg-amber-500 dark:bg-amber-400'
                    : 'bg-amber-500/85 dark:bg-amber-500/80';

          return (
            <button
              key={`${item.label}-${idx}`}
              type="button"
              onMouseEnter={() => setActiveIndex(idx)}
              onMouseLeave={() => setActiveIndex(null)}
              onFocus={() => setActiveIndex(idx)}
              onClick={() => setActiveIndex(isActive ? null : idx)}
              aria-label={`${item.label}: ${item.value} MCQs`}
              className="group flex-1 h-full flex flex-col justify-end items-center focus:outline-none cursor-pointer"
            >
              <div className="w-full max-w-[34px] h-full flex items-end justify-center">
                <div
                  className={`relative w-full rounded-t-md transition-all duration-200 ${barColor}`}
                  style={{ height: item.value === 0 ? '4px' : `${Math.max(6, barHeightPct)}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 mt-2">
        {data.map((item, idx) => (
          <div
            key={`lbl-${item.label}-${idx}`}
            className="flex-1 text-center text-[10px] sm:text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 truncate"
          >
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
};
