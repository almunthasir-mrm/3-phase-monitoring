import React, { useState } from 'react';
import { HourlyTrendPoint, PhaseKey } from '../types/energy';
import { PHASE_COLORS } from '../data/mockEnergyData';

interface PowerTrendChartProps {
  data: HourlyTrendPoint[];
}

export const PowerTrendChart: React.FC<PowerTrendChartProps> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [visiblePhases, setVisiblePhases] = useState<Record<PhaseKey, boolean>>({
    L1: true,
    L2: true,
    L3: true,
  });

  const width = 560;
  const height = 215;
  const pad = { top: 14, right: 16, bottom: 32, left: 46 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxVal = Math.max(
    14,
    ...data.flatMap((d) => [d.L1, d.L2, d.L3].map((v) => Math.ceil(v / 2) * 2))
  );
  const yTicks = [0, 2, 4, 6, 8, 10, 12, 14];
  const scaleY = (v: number) => pad.top + plotH - (v / maxVal) * plotH;
  const scaleX = (i: number) =>
    pad.left + (i / Math.max(1, data.length - 1)) * plotW;

  const buildPath = (key: PhaseKey) =>
    data
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${scaleX(i).toFixed(1)} ${scaleY(pt[key]).toFixed(1)}`)
      .join(' ');

  const togglePhase = (phase: PhaseKey) => {
    setVisiblePhases((prev) => ({ ...prev, [phase]: !prev[phase] }));
  };

  const activePoint = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className="relative flex flex-col justify-between h-full">
      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible select-none"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          {/* Y-axis label */}
          <text
            x={13}
            y={pad.top + plotH / 2}
            transform={`rotate(-90 13 ${pad.top + plotH / 2})`}
            textAnchor="middle"
            className="fill-slate-600 text-[11px] font-semibold"
          >
            Power (kW)
          </text>

          {/* Horizontal translucent gridlines & Y ticks */}
          {yTicks.map((tick) => {
            const y = scaleY(tick);
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke={tick === 0 ? 'rgba(148, 163, 184, 0.55)' : 'rgba(148, 163, 184, 0.22)'}
                  strokeWidth={tick === 0 ? 1.2 : 1}
                />
                <text
                  x={pad.left - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-slate-500 text-[10.5px] font-medium"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Y axis baseline */}
          <line
            x1={pad.left}
            y1={pad.top}
            x2={pad.left}
            y2={pad.top + plotH}
            stroke="rgba(148, 163, 184, 0.55)"
            strokeWidth={1.2}
          />

          {/* X axis labels every 3 hours */}
          {data.map((pt, i) => {
            if (i % 3 !== 0) return null;
            return (
              <text
                key={pt.time}
                x={scaleX(i)}
                y={height - 10}
                textAnchor="middle"
                className="fill-slate-600 text-[10.5px] font-medium"
              >
                {pt.time}
              </text>
            );
          })}

          {/* Hover vertical guideline */}
          {hoveredIdx !== null && (
            <line
              x1={scaleX(hoveredIdx)}
              y1={pad.top}
              x2={scaleX(hoveredIdx)}
              y2={pad.top + plotH}
              stroke="rgba(100, 116, 139, 0.55)"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
          )}

          {/* Lines & Points */}
          {(['L1', 'L2', 'L3'] as PhaseKey[]).map((key) => {
            if (!visiblePhases[key]) return null;
            const color = PHASE_COLORS[key].main;
            return (
              <g key={key}>
                <path
                  d={buildPath(key)}
                  fill="none"
                  stroke={color}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {data.map((pt, i) => {
                  const isHovered = hoveredIdx === i;
                  return (
                    <circle
                      key={`${key}-${pt.time}`}
                      cx={scaleX(i)}
                      cy={scaleY(pt[key])}
                      r={isHovered ? 4.8 : 2.9}
                      fill={color}
                      stroke="rgba(255,255,255,0.9)"
                      strokeWidth={isHovered ? 2 : 1.1}
                    />
                  );
                })}
              </g>
            );
          })}

          {/* Invisible hover columns */}
          {data.map((pt, i) => {
            const colW = plotW / data.length;
            return (
              <rect
                key={`hit-${pt.time}`}
                x={scaleX(i) - colW / 2}
                y={pad.top}
                width={colW}
                height={plotH}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => setHoveredIdx(i)}
              />
            );
          })}
        </svg>

        {/* Liquid Glass Tooltip */}
        {activePoint && hoveredIdx !== null && (
          <div
            className="glass-panel pointer-events-none absolute top-2 z-20 rounded-xl px-3.5 py-2.5 text-xs"
            style={{
              left: hoveredIdx > data.length * 0.65 ? undefined : `${Math.min(72, (hoveredIdx / data.length) * 100 + 8)}%`,
              right: hoveredIdx > data.length * 0.65 ? '16px' : undefined,
            }}
          >
            <div className="font-bold text-slate-800 mb-1">{activePoint.time} hrs</div>
            {(['L1', 'L2', 'L3'] as PhaseKey[]).map((key) => (
              <div key={key} className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5 text-slate-700 font-medium">
                  <span
                    className="inline-block w-2 h-2 rounded-full"
                    style={{ backgroundColor: PHASE_COLORS[key].main }}
                  />
                  {key}
                </span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {activePoint[key].toFixed(1)} kW
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Glass Pill Legend */}
      <div className="flex items-center justify-center gap-3 pt-1.5">
        {(['L1', 'L2', 'L3'] as PhaseKey[]).map((key) => {
          const active = visiblePhases[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => togglePhase(key)}
              className={`glass-control flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                active ? 'opacity-100 text-slate-800 hover:bg-white/90' : 'opacity-45 text-slate-400 line-through'
              }`}
              title={`Toggle ${key} visibility`}
            >
              <span
                className="inline-flex items-center justify-center w-3.5 h-0.5 relative"
                style={{ backgroundColor: PHASE_COLORS[key].main }}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: PHASE_COLORS[key].main }}
                />
              </span>
              <span>{key}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface EnergyContributionDonutProps {
  l1: number;
  l2: number;
  l3: number;
}

export const EnergyContributionDonut: React.FC<EnergyContributionDonutProps> = ({
  l1,
  l2,
  l3,
}) => {
  const [hovered, setHovered] = useState<PhaseKey | null>(null);
  const total = l1 + l2 + l3;
  const segments: { key: PhaseKey; value: number; pct: number }[] = [
    { key: 'L1', value: l1, pct: total ? (l1 / total) * 100 : 0 },
    { key: 'L2', value: l2, pct: total ? (l2 / total) * 100 : 0 },
    { key: 'L3', value: l3, pct: total ? (l3 / total) * 100 : 0 },
  ];

  const size = 184;
  const cx = size / 2;
  const cy = size / 2;
  const r = 64;
  const strokeWidth = 26;
  const circumference = 2 * Math.PI * r;
  const gapPx = 4;

  let cumulativeOffset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-5 lg:gap-7 h-full py-1">
      <div className="relative flex-shrink-0">
        {/* Subtle glass halo behind donut */}
        <div className="absolute inset-3 rounded-full bg-white/45 backdrop-blur-md border border-white/75 shadow-inner pointer-events-none" />

        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="relative -rotate-90">
          {segments.map((seg) => {
            const segLen = Math.max(0, (seg.pct / 100) * circumference - gapPx);
            const dashArray = `${segLen} ${circumference - segLen}`;
            const dashOffset = -cumulativeOffset;
            cumulativeOffset += (seg.pct / 100) * circumference;

            const isHovered = hovered === seg.key;
            return (
              <circle
                key={seg.key}
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke={PHASE_COLORS[seg.key].main}
                strokeOpacity={0.92}
                strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                className="transition-all duration-200 cursor-pointer"
                onMouseEnter={() => setHovered(seg.key)}
                onMouseLeave={() => setHovered(null)}
              />
            );
          })}
        </svg>

        {/* Center Total Display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
          <span className="text-[22px] font-extrabold text-slate-900 leading-tight tabular-nums">
            {hovered
              ? segments.find((s) => s.key === hovered)?.value.toFixed(1)
              : total.toFixed(1)}
          </span>
          <span className="text-[13px] font-semibold text-slate-700 leading-tight">kWh</span>
          <span className="text-[11px] font-medium text-slate-500 leading-tight">
            ({hovered ? hovered : 'Total'})
          </span>
        </div>
      </div>

      {/* Glass Legend List */}
      <div className="flex flex-col gap-2.5 min-w-[155px]">
        {segments.map((seg) => (
          <div
            key={seg.key}
            onMouseEnter={() => setHovered(seg.key)}
            onMouseLeave={() => setHovered(null)}
            className={`flex items-start gap-2.5 rounded-xl px-3 py-1.5 border transition-all cursor-pointer ${
              hovered === seg.key
                ? 'glass-control border-white'
                : 'border-transparent hover:bg-white/45'
            }`}
          >
            <span
              className="mt-1.5 w-3 h-3 rounded-full flex-shrink-0 shadow-xs"
              style={{ backgroundColor: PHASE_COLORS[seg.key].main }}
            />
            <div className="leading-snug">
              <div className="text-[13.5px] font-bold text-slate-800 tabular-nums">
                {seg.key} : {seg.value.toFixed(1)} kWh
              </div>
              <div className="text-[12px] font-medium text-slate-500 tabular-nums">
                ({seg.pct.toFixed(1)}%)
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface PhaseBarChartProps {
  values: Record<PhaseKey, number>;
  unit: string;
  yLabel: string;
  min: number;
  max: number;
  ticks: number[];
  decimals?: number;
}

export const PhaseBarChart: React.FC<PhaseBarChartProps> = ({
  values,
  unit,
  yLabel,
  min,
  max,
  ticks,
  decimals = 1,
}) => {
  const [hovered, setHovered] = useState<PhaseKey | null>(null);
  const width = 310;
  const height = 165;
  const pad = { top: 22, right: 16, bottom: 26, left: 48 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const scaleY = (v: number) => {
    const clamped = Math.max(min, Math.min(max, v));
    return pad.top + plotH - ((clamped - min) / (max - min)) * plotH;
  };

  const phases: PhaseKey[] = ['L1', 'L2', 'L3'];
  const slotW = plotW / 3;
  const barW = Math.min(48, slotW * 0.62);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto select-none">
      {/* Y-axis label */}
      <text
        x={13}
        y={pad.top + plotH / 2}
        transform={`rotate(-90 13 ${pad.top + plotH / 2})`}
        textAnchor="middle"
        className="fill-slate-600 text-[11px] font-semibold"
      >
        {yLabel}
      </text>

      {/* Horizontal translucent grid lines */}
      {ticks.map((tick) => {
        const y = scaleY(tick);
        return (
          <g key={tick}>
            <line
              x1={pad.left}
              y1={y}
              x2={width - pad.right}
              y2={y}
              stroke={tick === min ? 'rgba(148, 163, 184, 0.55)' : 'rgba(148, 163, 184, 0.22)'}
              strokeWidth={tick === min ? 1.2 : 1}
            />
            <text
              x={pad.left - 7}
              y={y + 3.5}
              textAnchor="end"
              className="fill-slate-500 text-[10.5px] font-medium"
            >
              {tick}
            </text>
          </g>
        );
      })}

      {/* Y-axis vertical line */}
      <line
        x1={pad.left}
        y1={pad.top}
        x2={pad.left}
        y2={pad.top + plotH}
        stroke="rgba(148, 163, 184, 0.55)"
        strokeWidth={1.2}
      />

      {/* Bars */}
      {phases.map((key, idx) => {
        const val = values[key];
        const cx = pad.left + slotW * idx + slotW / 2;
        const barX = cx - barW / 2;
        const barY = scaleY(val);
        const barH = Math.max(2, pad.top + plotH - barY);
        const isHovered = hovered === key;

        return (
          <g
            key={key}
            className="cursor-pointer"
            onMouseEnter={() => setHovered(key)}
            onMouseLeave={() => setHovered(null)}
          >
            <rect
              x={barX}
              y={barY}
              width={barW}
              height={barH}
              rx={5}
              fill={PHASE_COLORS[key].main}
              fillOpacity={hovered && !isHovered ? 0.65 : 0.9}
              stroke="rgba(255,255,255,0.6)"
              strokeWidth={1}
              className="transition-all duration-200"
            />
            <text
              x={cx}
              y={barY - 6}
              textAnchor="middle"
              className="fill-slate-800 text-[12px] font-bold tabular-nums"
            >
              {val.toFixed(decimals)}
              {isHovered ? ` ${unit}` : ''}
            </text>
            <text
              x={cx}
              y={height - 7}
              textAnchor="middle"
              className="fill-slate-700 text-[12px] font-semibold"
            >
              {key}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

interface PowerFactorGaugesProps {
  values: Record<PhaseKey, number>;
}

export const PowerFactorGauges: React.FC<PowerFactorGaugesProps> = ({ values }) => {
  const phases: PhaseKey[] = ['L1', 'L2', 'L3'];
  const r = 34;
  const arcLen = Math.PI * r;

  return (
    <div className="grid grid-cols-3 gap-2 items-center h-full py-2">
      {phases.map((key) => {
        const pf = Math.max(0, Math.min(1, values[key]));
        const filled = pf * arcLen;
        return (
          <div key={key} className="flex flex-col items-center">
            <svg viewBox="0 0 96 68" className="w-full max-w-[104px] h-auto select-none">
              {/* Frosted Glass Track */}
              <path
                d="M 14 50 A 34 34 0 0 1 82 50"
                fill="none"
                stroke="rgba(203, 213, 225, 0.55)"
                strokeWidth="10"
                strokeLinecap="round"
              />
              {/* Active Value Arc */}
              <path
                d="M 14 50 A 34 34 0 0 1 82 50"
                fill="none"
                stroke={PHASE_COLORS[key].main}
                strokeOpacity={0.92}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${filled} ${arcLen}`}
                className="transition-all duration-500"
              />
              {/* Value inside semi-circle */}
              <text
                x="48"
                y="47"
                textAnchor="middle"
                className="fill-slate-900 text-[14.5px] font-extrabold tabular-nums"
              >
                {pf.toFixed(2)}
              </text>
              {/* 0.0 and 1.0 endpoints */}
              <text x="14" y="64" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-semibold">
                0.0
              </text>
              <text x="82" y="64" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-semibold">
                1.0
              </text>
            </svg>
            <span className="mt-1 text-[13px] font-semibold text-slate-700">{key}</span>
          </div>
        );
      })}
    </div>
  );
};

interface LiveWaveformScopeProps {
  voltages: Record<PhaseKey, number>;
  currents: Record<PhaseKey, number>;
  tickPhase: number;
  mode: 'voltage' | 'current';
}

export const LiveWaveformScope: React.FC<LiveWaveformScopeProps> = ({
  voltages,
  currents,
  tickPhase,
  mode,
}) => {
  const width = 680;
  const height = 210;
  const pad = { top: 18, right: 18, bottom: 26, left: 48 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const midY = pad.top + plotH / 2;

  const peakAmplitude = mode === 'voltage' ? 350 : 35;

  const buildWave = (phaseOffsetRad: number, rms: number) => {
    const peak = rms * Math.SQRT2;
    const pts: string[] = [];
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = pad.left + t * plotW;
      const angle = t * 4 * Math.PI + tickPhase + phaseOffsetRad;
      const val = peak * Math.sin(angle);
      const y = midY - (val / peakAmplitude) * (plotH * 0.45);
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const offsets: Record<PhaseKey, number> = {
    L1: 0,
    L2: (-2 * Math.PI) / 3,
    L3: (-4 * Math.PI) / 3,
  };

  const vals = mode === 'voltage' ? voltages : currents;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto select-none">
      {/* Grid */}
      {[-1, -0.5, 0, 0.5, 1].map((f) => {
        const y = midY - f * (plotH * 0.45);
        return (
          <g key={f}>
            <line
              x1={pad.left}
              y1={y}
              x2={width - pad.right}
              y2={y}
              stroke={f === 0 ? 'rgba(148, 163, 184, 0.65)' : 'rgba(148, 163, 184, 0.25)'}
              strokeDasharray={f === 0 ? undefined : '4 4'}
              strokeWidth={1}
            />
            <text
              x={pad.left - 8}
              y={y + 3.5}
              textAnchor="end"
              className="fill-slate-500 text-[10px] font-medium tabular-nums"
            >
              {Math.round(f * peakAmplitude)}
              {mode === 'voltage' ? 'V' : 'A'}
            </text>
          </g>
        );
      })}

      {/* Phase Waves */}
      {(['L1', 'L2', 'L3'] as PhaseKey[]).map((key) => (
        <path
          key={key}
          d={buildWave(offsets[key], vals[key])}
          fill="none"
          stroke={PHASE_COLORS[key].main}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
      ))}

      {/* X axis label */}
      <text
        x={pad.left + plotW / 2}
        y={height - 5}
        textAnchor="middle"
        className="fill-slate-500 text-[10.5px] font-medium"
      >
        50 Hz 3-Phase Balanced Sinusoidal Window (40 ms / 2 Cycles)
      </text>
    </svg>
  );
};
