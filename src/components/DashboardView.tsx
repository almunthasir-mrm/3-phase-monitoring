import React from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import { MeterSnapshot, PhaseKey, SystemConfig } from '../types/energy';
import { PHASE_COLORS, PHASE_KEYS, PHASE_NAMES, formatNumber, sumPhases } from '../lib/phases';
import { ALARM_LABELS, findBreaches } from '../lib/alarms';
import { PowerTrendChart } from './Charts';

interface DashboardViewProps {
  snapshot: MeterSnapshot;
  history: MeterSnapshot[];
  config: SystemConfig;
}

export const PhaseStatus: React.FC<{ problems: string[] }> = ({ problems }) =>
  problems.length === 0 ? (
    <span className="inline-flex items-center gap-1 text-[12px] font-medium text-good">
      <Check className="h-3.5 w-3.5" /> Normal
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-[12px] font-medium text-bad" title={problems.join(', ')}>
      <AlertTriangle className="h-3.5 w-3.5" /> {problems[0]}
      {problems.length > 1 && ` +${problems.length - 1}`}
    </span>
  );

export const DashboardView: React.FC<DashboardViewProps> = ({ snapshot, history, config }) => {
  const phases = snapshot.phases;
  const pick = (fn: (key: PhaseKey) => number | null) => PHASE_KEYS.map(fn);

  const totalActive = sumPhases(pick((k) => phases[k].activePower));
  const totalReactive = sumPhases(pick((k) => phases[k].reactivePower));
  const totalApparent = sumPhases(pick((k) => phases[k].apparentPower)) ?? 0;
  const totalEnergy = sumPhases(pick((k) => phases[k].energyToday));
  const overallPf = totalActive !== null && totalApparent > 0 ? totalActive / totalApparent : null;
  const costToday = totalEnergy !== null ? totalEnergy * config.tariffLkrPerKwh : null;

  const breaches = findBreaches(snapshot, config.thresholds);
  const problemsFor = (key: PhaseKey) =>
    breaches.filter((b) => b.phase === key).map((b) => ALARM_LABELS[b.condition]);

  const stats = [
    { label: 'Active power', value: formatNumber(totalActive, 2), unit: 'kW' },
    { label: 'Reactive power', value: formatNumber(totalReactive, 2), unit: 'kVAR' },
    { label: 'Apparent power', value: formatNumber(totalApparent, 2), unit: 'kVA' },
    {
      label: 'Power factor',
      value: formatNumber(overallPf, 2),
      unit: '',
      alert: overallPf !== null && overallPf < config.thresholds.pfMin,
    },
    {
      label: 'Energy today',
      value: formatNumber(totalEnergy, 1),
      unit: 'kWh',
      note: costToday !== null ? `≈ LKR ${formatNumber(costToday, 0)}` : 'Not sent by gateway',
    },
    { label: 'Frequency', value: formatNumber(snapshot.frequency, 2), unit: 'Hz' },
  ];

  const utilisation = config.ratedCapacityKva ? (totalApparent / config.ratedCapacityKva) * 100 : null;
  const shareOf = (key: PhaseKey) => (totalActive !== null ? phases[key].activePower ?? 0 : phases[key].apparentPower);
  const shareTotal = PHASE_KEYS.reduce((acc, k) => acc + shareOf(k), 0);
  const activeShare = (key: PhaseKey) => (shareTotal > 0 ? (shareOf(key) / shareTotal) * 100 : 0);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[10px] border border-line bg-line sm:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-surface px-5 py-4">
            <div className="eyebrow">{stat.label}</div>
            <div className={`mt-2 font-mono text-[26px] font-medium tracking-tight ${stat.alert ? 'text-bad' : 'text-ink'}`}>
              {stat.value}
              {stat.unit && <span className="ml-1 font-sans text-[13px] font-normal text-muted">{stat.unit}</span>}
            </div>
            {stat.note && <div className="mt-0.5 text-[12px] text-muted">{stat.note}</div>}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <section className="panel p-5 xl:col-span-8">
          <div className="mb-1 flex items-baseline justify-between">
            <h2 className="text-[15px] font-semibold">Power trend</h2>
            <span className="text-[12px] text-muted">Since this page opened · {history.length} {history.length === 1 ? 'reading' : 'readings'}</span>
          </div>
          <PowerTrendChart history={history} />
        </section>

        <section className="panel flex flex-col p-5 xl:col-span-4">
          <h2 className="text-[15px] font-semibold">Load balance</h2>
          <p className="text-[12px] text-muted">
            Share of {totalActive !== null ? 'active' : 'apparent'} power per phase
          </p>
          <div className="mt-5 space-y-4">
            {PHASE_KEYS.map((key) => (
              <div key={key}>
                <div className="mb-1.5 flex items-baseline justify-between text-[13px]">
                  <span className="text-ink-2">
                    <span className="font-mono text-ink">{key}</span> {PHASE_NAMES[key]}
                  </span>
                  <span className="font-mono text-ink">{formatNumber(activeShare(key), 1)}%</span>
                </div>
                <div className="h-2 rounded-full bg-sunken">
                  <div
                    className="h-full rounded-full transition-[width] duration-500"
                    style={{ width: `${activeShare(key)}%`, backgroundColor: PHASE_COLORS[key] }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-auto border-t border-line pt-4">
            <div className="flex items-baseline justify-between">
              <span className="eyebrow">Capacity used</span>
              <span className="font-mono text-[15px] text-ink">
                {utilisation !== null ? `${formatNumber(utilisation, 1)}%` : '—'}
              </span>
            </div>
            {utilisation !== null ? (
              <>
                <div className="mt-2 h-2 rounded-full bg-sunken">
                  <div
                    className={`h-full rounded-full ${utilisation > 90 ? 'bg-bad' : utilisation > 75 ? 'bg-warn' : 'bg-ink'}`}
                    style={{ width: `${Math.min(100, utilisation)}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[12px] text-muted">
                  {formatNumber(totalApparent, 2)} of {config.ratedCapacityKva} kVA rated
                </p>
              </>
            ) : (
              <p className="mt-1 text-[12px] text-muted">Set the rated capacity in Settings to see this.</p>
            )}
          </div>
        </section>
      </div>

      <section className="panel overflow-hidden">
        <div className="px-5 pt-5 pb-3">
          <h2 className="text-[15px] font-semibold">Phase readings</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-[13px]">
            <thead>
              <tr className="whitespace-nowrap border-y border-line bg-paper text-left text-[11.5px] font-medium uppercase tracking-wide text-muted">
                <th className="px-5 py-2.5 font-medium">Phase</th>
                <th className="px-3 py-2.5 text-right font-medium">Voltage V</th>
                <th className="px-3 py-2.5 text-right font-medium">Current A</th>
                <th className="px-3 py-2.5 text-right font-medium">Active kW</th>
                <th className="px-3 py-2.5 text-right font-medium">Reactive kVAR</th>
                <th className="px-3 py-2.5 text-right font-medium">Apparent kVA</th>
                <th className="px-3 py-2.5 text-right font-medium">PF</th>
                <th className="px-3 py-2.5 text-right font-medium">Today kWh</th>
                <th className="px-5 py-2.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line font-mono">
              {PHASE_KEYS.map((key) => {
                const p = phases[key];
                return (
                  <tr key={key}>
                    <td className="px-5 py-3 font-sans">
                      <span className="inline-flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: PHASE_COLORS[key] }} />
                        <span className="font-mono font-medium">{key}</span>
                        <span className="text-muted">{PHASE_NAMES[key]}</span>
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right">{formatNumber(p.voltage, 1)}</td>
                    <td className="px-3 py-3 text-right">{formatNumber(p.current, 2)}</td>
                    <td className="px-3 py-3 text-right">{formatNumber(p.activePower, 2)}</td>
                    <td className="px-3 py-3 text-right">{formatNumber(p.reactivePower, 2)}</td>
                    <td className="px-3 py-3 text-right">{formatNumber(p.apparentPower, 2)}</td>
                    <td className="px-3 py-3 text-right">{formatNumber(p.powerFactor, 2)}</td>
                    <td className="px-3 py-3 text-right">{formatNumber(p.energyToday, 1)}</td>
                    <td className="px-5 py-3 font-sans">
                      <PhaseStatus problems={problemsFor(key)} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
