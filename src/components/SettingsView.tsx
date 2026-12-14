import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { GatewayState, SystemConfig } from '../types/energy';
import { gatewayTransport } from '../lib/gateway';
import { GatewayStatusBadge } from './Header';
import { PayloadExample } from './GatewayNotice';

interface SettingsViewProps {
  config: SystemConfig;
  gateway: GatewayState;
  onSave: (next: SystemConfig) => void;
  onReset: () => void;
}

const Field: React.FC<{ label: string; hint?: string; children: React.ReactNode; className?: string }> = ({
  label,
  hint,
  children,
  className = '',
}) => (
  <label className={`block ${className}`}>
    <span className="mb-1.5 block text-[13px] font-medium text-ink">{label}</span>
    {children}
    {hint && <span className="mt-1.5 block text-[12px] leading-relaxed text-muted">{hint}</span>}
  </label>
);

const Section: React.FC<{ title: string; description: string; children: React.ReactNode }> = ({
  title,
  description,
  children,
}) => (
  <section className="grid gap-5 border-t border-line py-7 first:border-t-0 first:pt-0 md:grid-cols-[240px_1fr]">
    <div>
      <h2 className="text-[15px] font-semibold">{title}</h2>
      <p className="mt-1 text-[13px] leading-relaxed text-muted">{description}</p>
    </div>
    <div className="space-y-5">{children}</div>
  </section>
);

const numberOr = (value: string, fallback: number) => (value.trim() === '' || Number.isNaN(Number(value)) ? fallback : Number(value));

export const SettingsView: React.FC<SettingsViewProps> = ({ config, gateway, onSave, onReset }) => {
  const [draft, setDraft] = useState<SystemConfig>(config);
  const [saved, setSaved] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);

  useEffect(() => setDraft(config), [config]);

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 2500);
    return () => window.clearTimeout(timer);
  }, [saved]);

  const setThreshold = (key: keyof SystemConfig['thresholds'], value: string) =>
    setDraft((d) => ({ ...d, thresholds: { ...d.thresholds, [key]: numberOr(value, d.thresholds[key]) } }));

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    const url = draft.gatewayUrl.trim();
    if (url && !gatewayTransport(url)) {
      setUrlError('Start the address with ws://, wss://, http:// or https://');
      return;
    }
    setUrlError(null);
    onSave({ ...draft, gatewayUrl: url, meterName: draft.meterName.trim() });
    setSaved(true);
  };

  const handleReset = () => {
    setUrlError(null);
    onReset();
    setSaved(true);
  };

  const transport = gatewayTransport(draft.gatewayUrl.trim());

  return (
    <form onSubmit={handleSave} className="max-w-4xl">
      <div className="panel px-6 py-7 sm:px-8">
        <Section
          title="Gateway"
          description="Where the dashboard gets its readings. Saved in this browser only."
        >
          <Field
            label="Gateway URL"
            hint="For example ws://192.168.1.50:8080/telemetry for a WebSocket stream, or http://192.168.1.50/api/latest to poll. Leave empty to disconnect."
          >
            <input
              type="text"
              inputMode="url"
              spellCheck={false}
              value={draft.gatewayUrl}
              onChange={(e) => setDraft({ ...draft, gatewayUrl: e.target.value })}
              placeholder="ws://gateway-address:port/path"
              className="field font-mono"
            />
            {urlError && <span className="mt-1.5 block text-[12px] font-medium text-bad">{urlError}</span>}
          </Field>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md bg-paper px-3.5 py-2.5 text-[12.5px]">
            <GatewayStatusBadge status={gateway.status} />
            {gateway.error && <span className="text-ink-2">{gateway.error}</span>}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Meter name" hint="Shown under the page title, e.g. Science Faculty incomer.">
              <input
                type="text"
                value={draft.meterName}
                onChange={(e) => setDraft({ ...draft, meterName: e.target.value })}
                placeholder="Optional"
                className="field"
              />
            </Field>
            <Field
              label="Poll interval (ms)"
              hint={transport === 'websocket' ? 'Not used for WebSocket. The gateway decides how often it sends.' : 'How often to ask an http:// gateway for a new reading.'}
            >
              <input
                type="number"
                min={500}
                step={500}
                value={draft.pollIntervalMs}
                onChange={(e) => setDraft({ ...draft, pollIntervalMs: numberOr(e.target.value, 2000) })}
                className="field font-mono"
              />
            </Field>
          </div>

          <details className="group">
            <summary className="cursor-pointer text-[13px] font-medium text-ink-2 hover:text-ink">
              Message format the gateway must send
            </summary>
            <div className="mt-3">
              <PayloadExample />
            </div>
          </details>
        </Section>

        <Section title="Supply" description="Used for the capacity bar and the cost estimate on the dashboard.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Rated capacity (kVA)" hint="Optional. The transformer or feeder rating.">
              <input
                type="number"
                min={0}
                step="any"
                value={draft.ratedCapacityKva ?? ''}
                onChange={(e) =>
                  setDraft({ ...draft, ratedCapacityKva: e.target.value === '' ? null : numberOr(e.target.value, 0) || null })
                }
                placeholder="Not set"
                className="field font-mono"
              />
            </Field>
            <Field label="Tariff (LKR per kWh)">
              <input
                type="number"
                min={0}
                step="any"
                value={draft.tariffLkrPerKwh}
                onChange={(e) => setDraft({ ...draft, tariffLkrPerKwh: numberOr(e.target.value, draft.tariffLkrPerKwh) })}
                className="field font-mono"
              />
            </Field>
          </div>
        </Section>

        <Section title="Alarm limits" description="A phase reading outside these limits is flagged and logged on the Alarms page.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Minimum voltage (V)">
              <input type="number" step="any" value={draft.thresholds.voltageMin} onChange={(e) => setThreshold('voltageMin', e.target.value)} className="field font-mono" />
            </Field>
            <Field label="Maximum voltage (V)">
              <input type="number" step="any" value={draft.thresholds.voltageMax} onChange={(e) => setThreshold('voltageMax', e.target.value)} className="field font-mono" />
            </Field>
            <Field label="Maximum current (A)">
              <input type="number" step="any" value={draft.thresholds.currentMax} onChange={(e) => setThreshold('currentMax', e.target.value)} className="field font-mono" />
            </Field>
            <Field label="Minimum power factor">
              <input type="number" step="0.01" min={0} max={1} value={draft.thresholds.pfMin} onChange={(e) => setThreshold('pfMin', e.target.value)} className="field font-mono" />
            </Field>
          </div>
        </Section>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
        {saved && (
          <span className="mr-auto inline-flex items-center gap-1.5 text-[13px] font-medium text-good">
            <Check className="h-4 w-4" /> Settings saved
          </span>
        )}
        <button
          type="button"
          onClick={handleReset}
          className="cursor-pointer rounded-md border border-line-strong bg-surface px-4 py-2 text-[13px] font-medium text-ink-2 hover:bg-paper"
        >
          Reset limits and tariff
        </button>
        <button type="submit" className="cursor-pointer rounded-md bg-ink px-4 py-2 text-[13px] font-medium text-white hover:bg-ink-2">
          Save settings
        </button>
      </div>
    </form>
  );
};
