import React, { useState } from 'react';
import { BarChart3, DollarSign, Flame, ShieldCheck, TrendingUp } from 'lucide-react';
import {
  FeederLocation,
  PhaseKey,
  PhaseReading,
  SystemConfig,
} from '../types/energy';
import { WEEKLY_LOAD_COMPARISON } from '../data/mockEnergyData';

interface AnalyticsViewProps {
  phases: Record<PhaseKey, PhaseReading>;
  feeder: FeederLocation;
  config: SystemConfig;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  phases,
  feeder,
  config,
}) => {
  const [range, setRange] = useState<'week' | 'month'>('week');

  const totalTodayKwh =
    phases.L1.energyToday + phases.L2.energyToday + phases.L3.energyToday;
  const totalApparent =
    phases.L1.apparentPower + phases.L2.apparentPower + phases.L3.apparentPower;
  const loadUtilization = (totalApparent / feeder.ratedCapacityKva) * 100;

  const data =
    range === 'week'
      ? WEEKLY_LOAD_COMPARISON
      : WEEKLY_LOAD_COMPARISON.map((d, idx) => ({
          ...d,
          day: `Wk ${idx + 1}`,
          activeKwh: Number((d.activeKwh * 4.4).toFixed(1)),
          reactiveKvarh: Number((d.reactiveKvarh * 4.3).toFixed(1)),
          peakKw: Number((d.peakKw * 1.15).toFixed(1)),
        })).slice(0, 4);

  const maxKwh = Math.max(...data.map((d) => d.activeKwh));
  const totalPeriodKwh = data.reduce((acc, d) => acc + d.activeKwh, 0);
  const estCost = totalPeriodKwh * config.tariffLkrPerKwh;
  const peakDemand = Math.max(...data.map((d) => d.peakKw));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[19px] font-bold text-slate-900">
            Load & Power Quality Analytics
          </h2>
          <p className="text-xs font-medium text-slate-600">
            Energy demand profile, transformer capacity utilization, and CEB tariff estimation
          </p>
        </div>

        <div className="glass-control inline-flex rounded-full p-0.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setRange('week')}
            className={`rounded-full px-3.5 py-1.5 cursor-pointer transition-all ${
              range === 'week'
                ? 'glass-pill-active text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Last 7 Days
          </button>
          <button
            type="button"
            onClick={() => setRange('month')}
            className={`rounded-full px-3.5 py-1.5 cursor-pointer transition-all ${
              range === 'month'
                ? 'glass-pill-active text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Monthly Weeks
          </button>
        </div>
      </div>

      {/* Analytics Summary Glass Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{range === 'week' ? '7-Day Energy' : 'Monthly Energy'}</span>
            <TrendingUp className="w-4 h-4 text-[#0b84fe]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
            {totalPeriodKwh.toFixed(1)} kWh
          </div>
          <div className="mt-1 text-xs font-medium text-emerald-700">
            Today: {totalTodayKwh.toFixed(1)} kWh accrued
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Peak Active Demand</span>
            <Flame className="w-4 h-4 text-orange-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
            {peakDemand.toFixed(1)} kW
          </div>
          <div className="mt-1 text-xs font-medium text-slate-500">
            Feeder Capacity: {feeder.ratedCapacityKva} kVA
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Estimated Tariff Cost</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
            LKR {Math.round(estCost).toLocaleString()}
          </div>
          <div className="mt-1 text-xs font-medium text-slate-500">
            Rate: LKR {config.tariffLkrPerKwh.toFixed(2)} / kWh
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Feeder Utilization</span>
            <ShieldCheck className="w-4 h-4 text-violet-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 tabular-nums">
            {loadUtilization.toFixed(1)}%
          </div>
          <div className="mt-1 text-xs font-medium text-slate-500">
            {totalApparent.toFixed(2)} / {feeder.ratedCapacityKva} kVA live load
          </div>
        </div>
      </div>

      {/* Bar Comparison + Harmonic / Efficiency Breakdown */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="glass-panel lg:col-span-7 rounded-2xl p-5">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#0b84fe]" />
            <h3 className="text-[15.5px] font-bold text-slate-900">
              Active vs Reactive Energy Comparison
            </h3>
          </div>

          <div className="space-y-3.5">
            {data.map((row) => {
              const activeW = (row.activeKwh / maxKwh) * 100;
              const reactiveW = (row.reactiveKvarh / maxKwh) * 100;
              return (
                <div key={row.day} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-700 w-14">{row.day}</span>
                    <span className="text-slate-600 tabular-nums">
                      {row.activeKwh.toFixed(1)} kWh • {row.reactiveKvarh.toFixed(1)} kVARh • Peak {row.peakKw.toFixed(1)} kW
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="h-2.5 w-full rounded-full bg-white/60 border border-white/70 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0b84fe] transition-all duration-300"
                        style={{ width: `${activeW}%` }}
                      />
                    </div>
                    <div className="h-2 w-full rounded-full bg-white/60 border border-white/70 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-violet-500 transition-all duration-300"
                        style={{ width: `${reactiveW}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center gap-5 text-xs font-semibold text-slate-700">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0b84fe]" /> Active Energy (kWh)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-violet-500" /> Reactive Energy (kVARh)
            </span>
          </div>
        </section>

        <section className="glass-panel lg:col-span-5 rounded-2xl p-5 space-y-4">
          <h3 className="text-[15.5px] font-bold text-slate-900">
            Harmonic Distortion (THD) & PF Health
          </h3>
          <div className="space-y-3">
            {(['L1', 'L2', 'L3'] as PhaseKey[]).map((key) => {
              const p = phases[key];
              return (
                <div key={key} className="glass-subcard rounded-xl p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-slate-800">Phase {key}</span>
                    <span className="text-xs font-semibold text-emerald-800 bg-emerald-400/20 border border-emerald-300/70 px-2.5 py-0.5 rounded-full">
                      PF {p.powerFactor.toFixed(2)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="flex justify-between text-slate-600 mb-1">
                        <span>Voltage THD</span>
                        <span className="font-bold tabular-nums">{p.thdVoltage.toFixed(1)}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200/70">
                        <div
                          className="h-full rounded-full bg-blue-500"
                          style={{ width: `${Math.min(100, p.thdVoltage * 10)}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-slate-600 mb-1">
                        <span>Current THD</span>
                        <span className="font-bold tabular-nums">{p.thdCurrent.toFixed(1)}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200/70">
                        <div
                          className="h-full rounded-full bg-amber-500"
                          style={{ width: `${Math.min(100, p.thdCurrent * 8)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-[11.5px] text-slate-600">
            IEEE 519 recommends Voltage THD below 5.0% and Power Factor ≥ 0.90 to avoid utility reactive power surcharges.
          </p>
        </section>
      </div>
    </div>
  );
};
