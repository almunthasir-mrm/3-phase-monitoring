import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Pause,
  Play,
  Radio,
  Waves,
} from 'lucide-react';
import { FeederLocation, PhaseKey, PhaseReading, SystemConfig } from '../types/energy';
import { PHASE_COLORS } from '../data/mockEnergyData';
import { LiveWaveformScope } from './Charts';

interface LiveMonitoringViewProps {
  phases: Record<PhaseKey, PhaseReading>;
  feeder: FeederLocation;
  config: SystemConfig;
  onToggleSimulation: () => void;
}

export const LiveMonitoringView: React.FC<LiveMonitoringViewProps> = ({
  phases,
  feeder,
  config,
  onToggleSimulation,
}) => {
  const [waveMode, setWaveMode] = useState<'voltage' | 'current'>('voltage');
  const [tickPhase, setTickPhase] = useState(0);

  useEffect(() => {
    if (!config.liveSimulation) return;
    const id = window.setInterval(() => {
      setTickPhase((p) => (p + 0.28) % (Math.PI * 2));
    }, 60);
    return () => window.clearInterval(id);
  }, [config.liveSimulation]);

  const voltages: Record<PhaseKey, number> = {
    L1: phases.L1.voltage,
    L2: phases.L2.voltage,
    L3: phases.L3.voltage,
  };
  const currents: Record<PhaseKey, number> = {
    L1: phases.L1.current,
    L2: phases.L2.current,
    L3: phases.L3.current,
  };

  const avgCurrent = (currents.L1 + currents.L2 + currents.L3) / 3;
  const maxDev = Math.max(
    Math.abs(currents.L1 - avgCurrent),
    Math.abs(currents.L2 - avgCurrent),
    Math.abs(currents.L3 - avgCurrent)
  );
  const unbalancePct = avgCurrent > 0 ? (maxDev / avgCurrent) * 100 : 0;

  const neutralCurrent = Math.sqrt(
    currents.L1 ** 2 +
      currents.L2 ** 2 +
      currents.L3 ** 2 -
      currents.L1 * currents.L2 -
      currents.L2 * currents.L3 -
      currents.L3 * currents.L1
  );

  const vL1L2 = Math.sqrt(
    voltages.L1 ** 2 + voltages.L2 ** 2 + voltages.L1 * voltages.L2
  );
  const vL2L3 = Math.sqrt(
    voltages.L2 ** 2 + voltages.L3 ** 2 + voltages.L2 * voltages.L3
  );
  const vL3L1 = Math.sqrt(
    voltages.L3 ** 2 + voltages.L1 ** 2 + voltages.L3 * voltages.L1
  );

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[19px] font-bold text-slate-900">
            Live Phase Telemetry
          </h2>
          <p className="text-xs font-medium text-slate-600">
            {feeder.name} • {feeder.building} • Meter: {feeder.meterModel}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="glass-control inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700">
            <Radio className={`w-3.5 h-3.5 ${config.liveSimulation ? 'text-emerald-600' : 'text-slate-400'}`} />
            <span>Grid Freq: {phases.L1.frequency.toFixed(2)} Hz</span>
          </div>

          <button
            type="button"
            onClick={onToggleSimulation}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-white transition-all cursor-pointer border border-white/30 ${
              config.liveSimulation
                ? 'bg-gradient-to-r from-slate-800/90 to-slate-700/90 shadow-md hover:brightness-110'
                : 'glass-pill-active hover:brightness-105'
            }`}
          >
            {config.liveSimulation ? (
              <>
                <Pause className="w-3.5 h-3.5" /> Pause Stream
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" /> Resume Stream
              </>
            )}
          </button>
        </div>
      </div>

      {/* Per-phase Detailed Glass Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {(['L1', 'L2', 'L3'] as PhaseKey[]).map((key) => {
          const p = phases[key];
          const color = PHASE_COLORS[key];
          const voltageOutOfRange =
            p.voltage < config.thresholds.voltageMin ||
            p.voltage > config.thresholds.voltageMax;
          const currentOver = p.current > config.thresholds.currentMax;
          const pfLow = p.powerFactor < config.thresholds.pfMin;
          const hasWarn = voltageOutOfRange || currentOver || pfLow;

          return (
            <div key={key} className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between pb-3 border-b border-white/60">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-xs font-extrabold text-white shadow-sm ring-1 ring-white/60"
                    style={{ backgroundColor: color.main }}
                  >
                    {key}
                  </span>
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      Phase {key} ({key === 'L1' ? '0°' : key === 'L2' ? '-120°' : '-240°'})
                    </div>
                    <div className="text-[11.5px] font-medium text-slate-500">
                      Energy Today: {p.energyToday.toFixed(2)} kWh
                    </div>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm ${
                    hasWarn
                      ? 'bg-amber-400/20 text-amber-800 border border-amber-300/70'
                      : 'bg-emerald-400/20 text-emerald-800 border border-emerald-300/70'
                  }`}
                >
                  {hasWarn ? (
                    <>
                      <AlertTriangle className="w-3 h-3" /> Check
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3 h-3" /> Normal
                    </>
                  )}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="glass-subcard rounded-xl p-2.5">
                  <div className="text-[11px] font-medium text-slate-500">Voltage (L-N)</div>
                  <div className="text-lg font-extrabold text-slate-900 tabular-nums">
                    {p.voltage.toFixed(1)} <span className="text-xs font-semibold text-slate-500">V</span>
                  </div>
                </div>
                <div className="glass-subcard rounded-xl p-2.5">
                  <div className="text-[11px] font-medium text-slate-500">Current</div>
                  <div className="text-lg font-extrabold text-slate-900 tabular-nums">
                    {p.current.toFixed(1)} <span className="text-xs font-semibold text-slate-500">A</span>
                  </div>
                </div>
                <div className="glass-subcard rounded-xl p-2.5">
                  <div className="text-[11px] font-medium text-slate-500">Active Power</div>
                  <div className="text-base font-bold text-slate-900 tabular-nums">
                    {p.activePower.toFixed(2)} <span className="text-xs font-semibold text-slate-500">kW</span>
                  </div>
                </div>
                <div className="glass-subcard rounded-xl p-2.5">
                  <div className="text-[11px] font-medium text-slate-500">Reactive Power</div>
                  <div className="text-base font-bold text-slate-900 tabular-nums">
                    {p.reactivePower.toFixed(2)} <span className="text-xs font-semibold text-slate-500">kVAR</span>
                  </div>
                </div>
                <div className="glass-subcard rounded-xl p-2.5">
                  <div className="text-[11px] font-medium text-slate-500">Apparent Power</div>
                  <div className="text-base font-bold text-slate-900 tabular-nums">
                    {p.apparentPower.toFixed(2)} <span className="text-xs font-semibold text-slate-500">kVA</span>
                  </div>
                </div>
                <div className="glass-subcard rounded-xl p-2.5">
                  <div className="text-[11px] font-medium text-slate-500">Power Factor</div>
                  <div className="text-base font-bold text-slate-900 tabular-nums">
                    {p.powerFactor.toFixed(2)} <span className="text-xs font-semibold text-slate-500">cosφ</span>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-[11.5px] text-slate-600 pt-2.5 border-t border-white/60 tabular-nums">
                <span>THD-V: {p.thdVoltage.toFixed(1)}%</span>
                <span>THD-I: {p.thdCurrent.toFixed(1)}%</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Waveform Oscilloscope & Line-to-Line Metrics */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="glass-panel lg:col-span-8 rounded-2xl p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Waves className="w-5 h-5 text-[#0b84fe]" />
              <h3 className="text-[15.5px] font-bold text-slate-900">
                Real-Time 3-Phase Sinusoidal Waveform
              </h3>
            </div>
            <div className="glass-control inline-flex rounded-full p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setWaveMode('voltage')}
                className={`rounded-full px-3.5 py-1 cursor-pointer transition-all ${
                  waveMode === 'voltage'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Voltage (V)
              </button>
              <button
                type="button"
                onClick={() => setWaveMode('current')}
                className={`rounded-full px-3.5 py-1 cursor-pointer transition-all ${
                  waveMode === 'current'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Current (A)
              </button>
            </div>
          </div>

          <LiveWaveformScope
            voltages={voltages}
            currents={currents}
            tickPhase={tickPhase}
            mode={waveMode}
          />
        </section>

        <section className="glass-panel lg:col-span-4 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5 text-slate-800" />
              <h3 className="text-[15.5px] font-bold text-slate-900">
                Line-to-Line & Phase Balance
              </h3>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="glass-subcard flex items-center justify-between rounded-xl px-3.5 py-2.5">
                <span className="font-medium text-slate-600">V_L1-L2</span>
                <span className="font-bold text-slate-900 tabular-nums">{vL1L2.toFixed(1)} V</span>
              </div>
              <div className="glass-subcard flex items-center justify-between rounded-xl px-3.5 py-2.5">
                <span className="font-medium text-slate-600">V_L2-L3</span>
                <span className="font-bold text-slate-900 tabular-nums">{vL2L3.toFixed(1)} V</span>
              </div>
              <div className="glass-subcard flex items-center justify-between rounded-xl px-3.5 py-2.5">
                <span className="font-medium text-slate-600">V_L3-L1</span>
                <span className="font-bold text-slate-900 tabular-nums">{vL3L1.toFixed(1)} V</span>
              </div>
              <div className="glass-subcard flex items-center justify-between rounded-xl px-3.5 py-2.5">
                <span className="font-medium text-slate-600">Neutral Current (In)</span>
                <span className="font-bold text-slate-900 tabular-nums">{neutralCurrent.toFixed(2)} A</span>
              </div>
            </div>
          </div>

          <div className="glass-subcard mt-4 rounded-xl p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
              <span className="text-slate-600">Current Unbalance</span>
              <span
                className={
                  unbalancePct > 15 ? 'text-amber-600' : 'text-emerald-600'
                }
              >
                {unbalancePct.toFixed(1)}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/70">
              <div
                className={`h-full rounded-full transition-all ${
                  unbalancePct > 15 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, unbalancePct * 3)}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">
              IEEE target &lt; 10% for balanced 3-phase feeders.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
