import React, { useState } from 'react';
import {
  AlertTriangle,
  Download,
  FileText,
  Filter,
  Info,
  Printer,
} from 'lucide-react';
import { DailyReportRow, EnergyEvent } from '../types/energy';

interface ReportsViewProps {
  rows: DailyReportRow[];
  events: EnergyEvent[];
  feeders: string[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  rows,
  events,
  feeders,
}) => {
  const [selectedFeeder, setSelectedFeeder] = useState<string>('ALL');

  const filteredRows =
    selectedFeeder === 'ALL'
      ? rows
      : rows.filter((r) => r.feeder === selectedFeeder);

  const exportCsv = () => {
    const headers = [
      'Date',
      'Feeder',
      'L1 (kWh)',
      'L2 (kWh)',
      'L3 (kWh)',
      'Total (kWh)',
      'Peak Demand (kW)',
      'Avg Power Factor',
      'Est. Cost (LKR)',
    ];
    const csvLines = [
      headers.join(','),
      ...filteredRows.map((r) =>
        [
          r.date,
          `"${r.feeder}"`,
          r.l1Energy,
          r.l2Energy,
          r.l3Energy,
          r.totalEnergy,
          r.peakDemandKw,
          r.avgPowerFactor,
          r.estimatedCostLkr,
        ].join(',')
      ),
    ];

    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `uok-energy-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[19px] font-bold text-slate-900">
            Energy Reports & Event Logs
          </h2>
          <p className="text-xs font-medium text-slate-600">
            Daily feeder-level consumption summaries and power quality audit trail
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="glass-control inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={selectedFeeder}
              onChange={(e) => setSelectedFeeder(e.target.value)}
              className="bg-transparent focus:outline-none cursor-pointer"
              aria-label="Filter reports by feeder"
            >
              <option value="ALL">All Campus Feeders</option>
              {feeders.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="glass-control inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white/90 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print
          </button>

          <button
            type="button"
            onClick={exportCsv}
            className="glass-pill-active inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-white hover:brightness-105 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {/* Report Table */}
      <section className="glass-panel rounded-2xl overflow-hidden">
        <div className="flex items-center gap-2 border-b border-white/65 px-5 py-3.5">
          <FileText className="w-4 h-4 text-[#0b84fe]" />
          <h3 className="text-[15px] font-bold text-slate-900">
            Feeder Energy Ledger
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-[13px]">
            <thead className="bg-white/45 text-slate-700 font-semibold border-b border-white/70">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Feeder</th>
                <th className="px-4 py-3 text-right">L1 (kWh)</th>
                <th className="px-4 py-3 text-right">L2 (kWh)</th>
                <th className="px-4 py-3 text-right">L3 (kWh)</th>
                <th className="px-4 py-3 text-right">Total (kWh)</th>
                <th className="px-4 py-3 text-right">Peak (kW)</th>
                <th className="px-4 py-3 text-right">Avg PF</th>
                <th className="px-4 py-3 text-right">Est. Cost (LKR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/55">
              {filteredRows.map((row, idx) => (
                <tr key={`${row.date}-${row.feeder}-${idx}`} className="hover:bg-white/40 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-700 tabular-nums whitespace-nowrap">
                    {row.date}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{row.feeder}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-blue-700 font-medium">
                    {row.l1Energy.toFixed(1)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-emerald-700 font-medium">
                    {row.l2Energy.toFixed(1)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-orange-700 font-medium">
                    {row.l3Energy.toFixed(1)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums font-bold text-slate-900">
                    {row.totalEnergy.toFixed(1)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                    {row.peakDemandKw.toFixed(1)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700">
                    {row.avgPowerFactor.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums font-semibold text-slate-900">
                    {row.estimatedCostLkr.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Event / Alert History */}
      <section className="glass-panel rounded-2xl p-5">
        <h3 className="text-[15px] font-bold text-slate-900 mb-3">
          Recent Telemetry Events & Alarms
        </h3>
        <div className="space-y-2.5">
          {events.map((evt) => (
            <div
              key={evt.id}
              className="glass-subcard flex flex-wrap items-start justify-between gap-3 rounded-xl px-4 py-3"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 rounded-full p-1.5 backdrop-blur-sm ${
                    evt.type === 'warning'
                      ? 'bg-amber-400/25 text-amber-700 border border-amber-300/60'
                      : 'bg-sky-400/25 text-blue-700 border border-sky-300/60'
                  }`}
                >
                  {evt.type === 'warning' ? (
                    <AlertTriangle className="w-4 h-4" />
                  ) : (
                    <Info className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">{evt.title}</span>
                    <span className="rounded-md bg-white/70 border border-white px-1.5 py-0.5 text-[10.5px] font-semibold text-slate-700">
                      {evt.phase}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">{evt.detail}</p>
                  <p className="text-[11px] font-medium text-slate-500 mt-1">{evt.feeder}</p>
                </div>
              </div>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                {evt.timestamp}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
