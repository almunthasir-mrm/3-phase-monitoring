import React, { useState } from 'react';
import { Check, RotateCcw, Save, Server, Sliders } from 'lucide-react';
import { FeederLocation, SystemConfig } from '../types/energy';

interface SettingsViewProps {
  config: SystemConfig;
  feeders: FeederLocation[];
  selectedFeederId: string;
  onSelectFeeder: (id: string) => void;
  onUpdateConfig: (next: SystemConfig) => void;
  onResetDefaults: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  config,
  feeders,
  selectedFeederId,
  onSelectFeeder,
  onUpdateConfig,
  onResetDefaults,
}) => {
  const [draft, setDraft] = useState<SystemConfig>(config);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig(draft);
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2500);
  };

  const handleReset = () => {
    onResetDefaults();
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2500);
  };

  return (
    <form onSubmit={handleSave} className="space-y-5 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[19px] font-bold text-slate-900">
            System & Meter Settings
          </h2>
          <p className="text-xs font-medium text-slate-600">
            Configure University of Kelaniya gateway endpoint, active feeder, and safety thresholds
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {savedBanner && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 border border-emerald-300/70 px-3 py-1.5 text-xs font-semibold text-emerald-800 backdrop-blur-md">
              <Check className="w-3.5 h-3.5" /> Settings Applied
            </span>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="glass-control inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white/90 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Baseline
          </button>
          <button
            type="submit"
            className="glass-pill-active inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-white hover:brightness-105 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save Changes
          </button>
        </div>
      </div>

      {/* Telemetry Gateway */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-white/65 pb-3">
          <Server className="w-4 h-4 text-[#0b84fe]" />
          <h3 className="text-[15px] font-bold text-slate-900">
            Telemetry Source & Campus Feeder
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Active Campus Feeder
            </label>
            <select
              value={selectedFeederId}
              onChange={(e) => onSelectFeeder(e.target.value)}
              className="glass-control w-full rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:border-blue-400 focus:outline-none"
            >
              {feeders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.ratedCapacityKva} kVA)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Communication Protocol
            </label>
            <select
              value={draft.protocol}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  protocol: e.target.value as SystemConfig['protocol'],
                })
              }
              className="glass-control w-full rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:border-blue-400 focus:outline-none"
            >
              <option value="MQTT over WS">MQTT over WS</option>
              <option value="REST Polling">REST Polling</option>
              <option value="Modbus TCP Bridge">Modbus TCP Bridge</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Gateway Endpoint URL
            </label>
            <input
              type="text"
              value={draft.endpointUrl}
              onChange={(e) => setDraft({ ...draft, endpointUrl: e.target.value })}
              className="glass-control w-full rounded-xl px-3 py-2 text-sm font-mono text-slate-800 focus:border-blue-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Refresh Interval (ms)
            </label>
            <input
              type="number"
              min={500}
              max={60000}
              step={500}
              value={draft.pollIntervalMs}
              onChange={(e) =>
                setDraft({ ...draft, pollIntervalMs: Number(e.target.value) || 2000 })
              }
              className="glass-control w-full rounded-xl px-3 py-2 text-sm font-medium text-slate-800 focus:border-blue-400 focus:outline-none"
            />
          </div>

          <div className="glass-subcard flex items-center justify-between rounded-xl px-3.5 py-2.5 mt-auto">
            <div>
              <div className="text-xs font-bold text-slate-800">Live Telemetry Simulation</div>
              <div className="text-[11px] text-slate-500">
                Stream realistic phase updates in browser
              </div>
            </div>
            <input
              type="checkbox"
              checked={draft.liveSimulation}
              onChange={(e) => setDraft({ ...draft, liveSimulation: e.target.checked })}
              className="h-4 w-4 accent-[#0b84fe] cursor-pointer"
            />
          </div>
        </div>
      </section>

      {/* Alarm Thresholds & Tariff */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-white/65 pb-3">
          <Sliders className="w-4 h-4 text-[#0b84fe]" />
          <h3 className="text-[15px] font-bold text-slate-900">
            Alarm Thresholds & Billing Tariff
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Min Voltage (V)
            </label>
            <input
              type="number"
              value={draft.thresholds.voltageMin}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  thresholds: { ...draft.thresholds, voltageMin: Number(e.target.value) },
                })
              }
              className="glass-control w-full rounded-xl px-3 py-2 text-sm font-medium text-slate-800"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Max Voltage (V)
            </label>
            <input
              type="number"
              value={draft.thresholds.voltageMax}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  thresholds: { ...draft.thresholds, voltageMax: Number(e.target.value) },
                })
              }
              className="glass-control w-full rounded-xl px-3 py-2 text-sm font-medium text-slate-800"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Max Phase Current (A)
            </label>
            <input
              type="number"
              value={draft.thresholds.currentMax}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  thresholds: { ...draft.thresholds, currentMax: Number(e.target.value) },
                })
              }
              className="glass-control w-full rounded-xl px-3 py-2 text-sm font-medium text-slate-800"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Min Power Factor
            </label>
            <input
              type="number"
              step="0.01"
              min="0.5"
              max="1"
              value={draft.thresholds.pfMin}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  thresholds: { ...draft.thresholds, pfMin: Number(e.target.value) },
                })
              }
              className="glass-control w-full rounded-xl px-3 py-2 text-sm font-medium text-slate-800"
            />
          </div>
        </div>

        <div className="max-w-xs">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Tariff Rate (LKR / kWh)
          </label>
          <input
            type="number"
            step="0.5"
            value={draft.tariffLkrPerKwh}
            onChange={(e) =>
              setDraft({ ...draft, tariffLkrPerKwh: Number(e.target.value) })
            }
            className="glass-control w-full rounded-xl px-3 py-2 text-sm font-medium text-slate-800"
          />
        </div>
      </section>
    </form>
  );
};
