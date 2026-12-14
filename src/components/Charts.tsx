import React, { useEffect, useState } from 'react';
import { MeterSnapshot, PhaseKey } from '../types/energy';
import { PHASE_COLORS, PHASE_KEYS, formatNumber, formatTime } from '../lib/phases';

const GAP_MS = 10000;

function niceTicks(maxValue: number, count = 5): number[] {
  const raw = Math.max(maxValue, 0.001) / count;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let v = 0; v <= maxValue + step * 0.999; v += step) ticks.push(Number(v.toFixed(6)));
  return ticks.length > 1 ? ticks : [0, step];
}

function useElementWidth<T extends HTMLElement>(fallback: number) {
  const [element, setElement] = useState<T | null>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);
  return [setElement, width] as const;
}

interface PowerTrendChartProps {
  history: MeterSnapshot[];
}

export const PowerTrendChart: React.FC<PowerTrendChartProps> = ({ history }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [visible, setVisible] = useState<Record<PhaseKey, boolean>>({ L1: true, L2: true, L3: true });
  const [containerRef, measuredWidth] = useElementWidth<HTMLDivElement>(720);

  if (history.length < 2) {
    return (
      <div className="flex h-[220px] items-center justify-center text-[13px] text-muted">
        Collecting readings. The trend appears after the second reading.
      </div>
    );
  }

  const useActive = history.every((s) => PHASE_KEYS.every((k) => s.phases[k].activePower !== null));
  const valueOf = (snap: MeterSnapshot, key: PhaseKey) =>
    useActive ? snap.phases[key].activePower ?? 0 : snap.phases[key].apparentPower;
  const unit = useActive ? 'kW' : 'kVA';

  const width = Math.max(280, measuredWidth);
  const height = width < 480 ? 200 : 240;
  const pad = { top: 12, right: 12, bottom: 28, left: 44 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const start = history[0].timestamp;
  const end = history[history.length - 1].timestamp;
  const span = Math.max(1, end - start);
  const peak = Math.max(...history.flatMap((s) => PHASE_KEYS.map((k) => valueOf(s, k))));
  const ticks = niceTicks(peak * 1.1);
  const yMax = ticks[ticks.length - 1];

  const scaleX = (t: number) => pad.left + ((t - start) / span) * plotW;
  const scaleY = (v: number) => pad.top + plotH - (v / yMax) * plotH;

  const path = (key: PhaseKey) =>
    history
      .map((s, i) => {
        const gap = i > 0 && s.timestamp - history[i - 1].timestamp > GAP_MS;
        return `${i === 0 || gap ? 'M' : 'L'}${scaleX(s.timestamp).toFixed(1)} ${scaleY(valueOf(s, key)).toFixed(1)}`;
      })
      .join(' ');

  const xLabels = (width < 480 ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1]).map((f) => start + f * span);
  const hovered = hoveredIdx !== null ? history[hoveredIdx] : null;

  const handleMove = (event: React.MouseEvent<SVGRectElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const t = start + ((event.clientX - rect.left) / rect.width) * span;
    let nearest = 0;
    history.forEach((s, i) => {
      if (Math.abs(s.timestamp - t) < Math.abs(history[nearest].timestamp - t)) nearest = i;
    });
    setHoveredIdx(nearest);
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        {PHASE_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setVisible((v) => ({ ...v, [key]: !v[key] }))}
            aria-pressed={visible[key]}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2 py-1 text-[12px] font-medium transition-colors ${
              visible[key] ? 'border-line-strong text-ink' : 'border-line text-faint line-through'
            }`}
          >
            <span className="h-[3px] w-3 rounded-full" style={{ backgroundColor: PHASE_COLORS[key] }} />
            {key}
          </button>
        ))}
        <span className="ml-auto text-[12px] text-muted">{useActive ? 'Active power, kW' : 'Apparent power, kVA'}</span>
      </div>

      <div className="relative" ref={containerRef}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="block select-none" onMouseLeave={() => setHoveredIdx(null)}>
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={scaleY(tick)}
                y2={scaleY(tick)}
                stroke={tick === 0 ? '#cfccc3' : '#ecebe6'}
              />
              <text x={pad.left - 8} y={scaleY(tick) + 3.5} textAnchor="end" className="fill-[#9a9892] font-mono text-[10.5px]">
                {formatNumber(tick, tick < 10 && tick % 1 !== 0 ? 1 : 0)}
              </text>
            </g>
          ))}

          {xLabels.map((t, i) => (
            <text
              key={t}
              x={scaleX(t)}
              y={height - 8}
              textAnchor={i === 0 ? 'start' : i === xLabels.length - 1 ? 'end' : 'middle'}
              className="fill-[#9a9892] font-mono text-[10.5px]"
            >
              {formatTime(t)}
            </text>
          ))}

          {hovered && (
            <line
              x1={scaleX(hovered.timestamp)}
              x2={scaleX(hovered.timestamp)}
              y1={pad.top}
              y2={pad.top + plotH}
              stroke="#9a9892"
              strokeDasharray="3 3"
            />
          )}

          {PHASE_KEYS.filter((key) => visible[key]).map((key) => (
            <path key={key} d={path(key)} fill="none" stroke={PHASE_COLORS[key]} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          ))}

          {hovered &&
            PHASE_KEYS.filter((key) => visible[key]).map((key) => (
              <circle
                key={key}
                cx={scaleX(hovered.timestamp)}
                cy={scaleY(valueOf(hovered, key))}
                r={4}
                fill={PHASE_COLORS[key]}
                stroke="#ffffff"
                strokeWidth={2}
              />
            ))}

          <rect
            x={pad.left}
            y={pad.top}
            width={plotW}
            height={plotH}
            fill="transparent"
            className="cursor-crosshair"
            onMouseMove={handleMove}
          />
        </svg>

        {hovered && hoveredIdx !== null && (
          <div
            className="pointer-events-none absolute top-1 z-10 min-w-[140px] rounded-md border border-line bg-surface px-3 py-2 text-[12px] shadow-[0_4px_16px_rgba(23,24,28,0.08)]"
            style={
              scaleX(hovered.timestamp) / width > 0.6
                ? { right: `${100 - (scaleX(hovered.timestamp) / width) * 100 + 2}%` }
                : { left: `${(scaleX(hovered.timestamp) / width) * 100 + 2}%` }
            }
          >
            <div className="mb-1 font-mono text-muted">{formatTime(hovered.timestamp)}</div>
            {PHASE_KEYS.map((key) => (
              <div key={key} className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5 text-ink-2">
                  <span className="h-2 w-2 rounded-[2px]" style={{ backgroundColor: PHASE_COLORS[key] }} />
                  {key}
                </span>
                <span className="font-mono font-medium text-ink">{formatNumber(valueOf(hovered, key), 2)} {unit}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface RangeBarProps {
  value: number;
  min: number;
  max: number;
  low?: number;
  high?: number;
  color: string;
}

export const RangeBar: React.FC<RangeBarProps> = ({ value, min, max, low, high, color }) => {
  const toPct = (v: number) => `${Math.max(0, Math.min(100, ((v - min) / (max - min)) * 100))}%`;
  const okStart = low ?? min;
  const okEnd = high ?? max;
  return (
    <div className="relative h-2 w-full rounded-full bg-sunken">
      <div
        className="absolute inset-y-0 rounded-full bg-[#dfe9e2]"
        style={{ left: toPct(okStart), width: `calc(${toPct(okEnd)} - ${toPct(okStart)})` }}
      />
      <div
        className="absolute top-1/2 h-3.5 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-surface"
        style={{ left: toPct(value), backgroundColor: color }}
      />
    </div>
  );
};
