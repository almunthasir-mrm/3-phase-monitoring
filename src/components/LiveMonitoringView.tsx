import React from 'react';
import { MeterSnapshot, PhaseKey, SystemConfig } from '../types/energy';
import { PHASE_COLORS, PHASE_KEYS, PHASE_NAMES, formatDateTime, formatNumber } from '../lib/phases';
import { ALARM_LABELS, findBreaches } from '../lib/alarms';
import { RangeBar } from './Charts';
import { PhaseStatus } from './DashboardView';

interface LiveMonitoringViewProps {
  snapshot: MeterSnapshot;
  config: SystemConfig;
}

const Row: React.FC<{ label: string; value: string; unit?: string; hint?: string }> = ({ label, value, unit, hint }) => (
  <div className="flex items-baseline justify-between py-2">
    <span className="text-[13px] text-ink-2">
      {label}
      {hint && <span className="ml-1.5 text-[11.5px] text-faint">{hint}</span>}
    </span>
    <span className="font-mono text-[13.5px] text-ink">
      {value}
      {unit && value !== '—' && <span className="ml-1 font-sans text-[12px] text-muted">{unit}</span>}
    </span>
  </div>
);

export const LiveMonitoringView: React.FC<LiveMonitoringViewProps> = ({ snapshot, config }) => {
  const { phases } = snapshot;
  const { thresholds } = config;
  const breaches = findBreaches(snapshot, thresholds);

  const v = (key: PhaseKey) => phases[key].voltage;
  const i = (key: PhaseKey) => phases[key].current;
  const lineVoltage = (a: PhaseKey, b: PhaseKey) => Math.sqrt(v(a) ** 2 + v(b) ** 2 + v(a) * v(b));
  const neutralCurrent = Math.sqrt(
    Math.max(0, i('L1') ** 2 + i('L2') ** 2 + i('L3') ** 2 - i('L1') * i('L2') - i('L2') * i('L3') - i('L3') * i('L1'))
  );
  const avgCurrent = (i('L1') + i('L2') + i('L3')) / 3;
  const unbalance =
    avgCurrent > 0 ? (Math.max(...PHASE_KEYS.map((k) => Math.abs(i(k) - avgCurrent))) / avgCurrent) * 100 : 0;

  const voltageScale = { min: thresholds.voltageMin - 12, max: thresholds.voltageMax + 12 };
  const currentScale = { min: 0, max: Math.max(thresholds.currentMax * 1.25, ...PHASE_KEYS.map(i)) };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {PHASE_KEYS.map((key) => {
          const p = phases[key];
          const problems = breaches.filter((b) => b.phase === key).map((b) => ALARM_LABELS[b.condition]);
          return (
            <section key={key} className="panel overflow-hidden">
              <div className="h-1" style={{ backgroundColor: PHASE_COLORS[key] }} />
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-[17px] font-semibold">{key}</span>
                    <span className="text-[13px] text-muted">{PHASE_NAMES[key]} phase</span>
                  </div>
                  <PhaseStatus problems={problems} />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-5">
                  <div>
                    <div className="eyebrow">Voltage L-N</div>
                    <div className="mt-1 font-mono text-[30px] font-medium tracking-tight">
                      {formatNumber(p.voltage, 1)}
                      <span className="ml-1 font-sans text-[13px] font-normal text-muted">V</span>
                    </div>
                    <div className="mt-2">
                      <RangeBar
                        value={p.voltage}
                        min={voltageScale.min}
                        max={voltageScale.max}
                        low={thresholds.voltageMin}
                        high={thresholds.voltageMax}
                        color={PHASE_COLORS[key]}
                      />
                      <div className="mt-1 flex justify-between font-mono text-[10.5px] text-faint">
                        <span>{thresholds.voltageMin}</span>
                        <span>{thresholds.voltageMax}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="eyebrow">Current</div>
                    <div className="mt-1 font-mono text-[30px] font-medium tracking-tight">
                      {formatNumber(p.current, 1)}
                      <span className="ml-1 font-sans text-[13px] font-normal text-muted">A</span>
                    </div>
                    <div className="mt-2">
                      <RangeBar
                        value={p.current}
                        min={currentScale.min}
                        max={currentScale.max}
                        high={thresholds.currentMax}
                        color={PHASE_COLORS[key]}
                      />
                      <div className="mt-1 flex justify-between font-mono text-[10.5px] text-faint">
                        <span>0</span>
                        <span>max {thresholds.currentMax}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 divide-y divide-line border-t border-line">
                  <Row label="Active power" value={formatNumber(p.activePower, 2)} unit="kW" />
                  <Row label="Reactive power" value={formatNumber(p.reactivePower, 2)} unit="kVAR" />
                  <Row label="Apparent power" value={formatNumber(p.apparentPower, 2)} unit="kVA" />
                  <Row label="Power factor" value={formatNumber(p.powerFactor, 2)} />
                  <Row label="Voltage THD" value={formatNumber(p.thdVoltage, 1)} unit="%" />
                  <Row label="Current THD" value={formatNumber(p.thdCurrent, 1)} unit="%" />
                  <Row label="Energy today" value={formatNumber(p.energyToday, 1)} unit="kWh" />
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="panel p-5">
          <h2 className="text-[15px] font-semibold">Supply</h2>
          <div className="mt-2 divide-y divide-line">
            <Row label="Frequency" value={formatNumber(snapshot.frequency, 2)} unit="Hz" />
            <Row label="L1–L2" hint="calculated" value={formatNumber(lineVoltage('L1', 'L2'), 1)} unit="V" />
            <Row label="L2–L3" hint="calculated" value={formatNumber(lineVoltage('L2', 'L3'), 1)} unit="V" />
            <Row label="L3–L1" hint="calculated" value={formatNumber(lineVoltage('L3', 'L1'), 1)} unit="V" />
          </div>
          <p className="mt-3 text-[11.5px] leading-relaxed text-faint">
            Line voltages and neutral current are calculated from phase values, assuming 120° between phases.
          </p>
        </section>

        <section className="panel p-5">
          <h2 className="text-[15px] font-semibold">Balance</h2>
          <div className="mt-2 divide-y divide-line">
            <Row label="Neutral current" hint="calculated" value={formatNumber(neutralCurrent, 2)} unit="A" />
            <Row label="Average current" value={formatNumber(avgCurrent, 2)} unit="A" />
            <div className="py-3">
              <div className="flex items-baseline justify-between">
                <span className="text-[13px] text-ink-2">Current unbalance</span>
                <span className={`font-mono text-[13.5px] ${unbalance > 10 ? 'text-bad' : 'text-ink'}`}>
                  {formatNumber(unbalance, 1)}%
                </span>
              </div>
              <div className="mt-2">
                <RangeBar value={unbalance} min={0} max={Math.max(25, unbalance)} high={10} color="#17181c" />
              </div>
              <p className="mt-1.5 text-[11.5px] text-faint">Keep below 10% for a balanced supply.</p>
            </div>
          </div>
          <p className="mt-1 text-[11.5px] text-faint">Last reading {formatDateTime(snapshot.timestamp)}</p>
        </section>
      </div>
    </div>
  );
};
