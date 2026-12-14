import React from 'react';
import { Download } from 'lucide-react';
import { AlarmEvent, MeterSnapshot } from '../types/energy';
import { PHASE_COLORS, PHASE_KEYS, formatDateTime, formatNumber, formatTime } from '../lib/phases';
import { ALARM_LABELS, ALARM_UNITS } from '../lib/alarms';

interface AlarmsViewProps {
  alarms: AlarmEvent[];
  history: MeterSnapshot[];
}

function formatDuration(ms: number): string {
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ${seconds % 60}s`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function exportReadings(history: MeterSnapshot[]) {
  const fields = ['voltage', 'current', 'powerFactor', 'activePower', 'reactivePower', 'apparentPower', 'energyToday', 'thdVoltage', 'thdCurrent'] as const;
  const header = ['timestamp', 'frequency', ...PHASE_KEYS.flatMap((k) => fields.map((f) => `${k}_${f}`))];
  const lines = history.map((snap) =>
    [
      new Date(snap.timestamp).toISOString(),
      snap.frequency ?? '',
      ...PHASE_KEYS.flatMap((k) => fields.map((f) => snap.phases[k][f] ?? '')),
    ].join(',')
  );
  const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `energy-readings-${new Date().toISOString().slice(0, 19).replace(/:/g, '')}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export const AlarmsView: React.FC<AlarmsViewProps> = ({ alarms, history }) => {
  const now = Date.now();
  const activeCount = alarms.filter((a) => a.endedAt === null).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="max-w-xl text-[13px] leading-relaxed text-muted">
          Every time a reading crosses a limit set in Settings, it is logged here until it returns to normal.
          The log and readings cover the time since this page was opened.
        </p>
        <button
          type="button"
          onClick={() => exportReadings(history)}
          disabled={history.length === 0}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-line-strong bg-surface px-3.5 py-2 text-[13px] font-medium text-ink hover:bg-paper disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" /> Export {history.length} {history.length === 1 ? 'reading' : 'readings'} (CSV)
        </button>
      </div>

      <section className="panel overflow-hidden">
        <div className="flex items-baseline justify-between px-5 pt-5 pb-3">
          <h2 className="text-[15px] font-semibold">Alarm log</h2>
          <span className="text-[12px] text-muted">
            {activeCount} active · {alarms.length} total
          </span>
        </div>

        {alarms.length === 0 ? (
          <div className="border-t border-line px-5 py-12 text-center text-[13px] text-muted">
            No readings have crossed a limit since this page was opened.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-[13px]">
              <thead>
                <tr className="whitespace-nowrap border-y border-line bg-paper text-left text-[11.5px] uppercase tracking-wide text-muted">
                  <th className="px-5 py-2.5 font-medium">State</th>
                  <th className="px-3 py-2.5 font-medium">Phase</th>
                  <th className="px-3 py-2.5 font-medium">Condition</th>
                  <th className="px-3 py-2.5 text-right font-medium">Reading</th>
                  <th className="px-3 py-2.5 text-right font-medium">Limit</th>
                  <th className="px-3 py-2.5 font-medium">Started</th>
                  <th className="px-5 py-2.5 text-right font-medium">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {alarms.map((alarm) => {
                  const active = alarm.endedAt === null;
                  const unit = ALARM_UNITS[alarm.condition];
                  const digits = alarm.condition === 'pf-low' ? 2 : 1;
                  return (
                    <tr key={alarm.id}>
                      <td className="px-5 py-3">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[11.5px] font-medium ${
                            active ? 'bg-bad-soft text-bad' : 'bg-sunken text-muted'
                          }`}
                        >
                          {active ? 'Active' : 'Cleared'}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <span className="inline-flex items-center gap-2 font-mono">
                          <span className="h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: PHASE_COLORS[alarm.phase] }} />
                          {alarm.phase}
                        </span>
                      </td>
                      <td className="px-3 py-3 font-medium">{ALARM_LABELS[alarm.condition]}</td>
                      <td className="px-3 py-3 text-right font-mono">
                        {formatNumber(alarm.value, digits)} {unit}
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-muted">
                        {formatNumber(alarm.limit, digits)} {unit}
                      </td>
                      <td className="px-3 py-3 font-mono text-ink-2" title={formatDateTime(alarm.startedAt)}>
                        {formatTime(alarm.startedAt)}
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-ink-2">
                        {formatDuration((alarm.endedAt ?? now) - alarm.startedAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
