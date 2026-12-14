import React from 'react';
import {
  Activity,
  BarChart2,
  BatteryCharging,
  Gauge,
  Layers,
  Zap,
} from 'lucide-react';
import { HourlyTrendPoint, PhaseKey, PhaseReading } from '../types/energy';
import {
  EnergyContributionDonut,
  PhaseBarChart,
  PowerFactorGauges,
  PowerTrendChart,
} from './Charts';

interface DashboardViewProps {
  phases: Record<PhaseKey, PhaseReading>;
  trendData: HourlyTrendPoint[];
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  phases,
  trendData,
}) => {
  const totalActivePower =
    phases.L1.activePower + phases.L2.activePower + phases.L3.activePower;
  const totalReactivePower =
    phases.L1.reactivePower + phases.L2.reactivePower + phases.L3.reactivePower;
  const totalApparentPower =
    phases.L1.apparentPower + phases.L2.apparentPower + phases.L3.apparentPower;
  const totalEnergy =
    phases.L1.energyToday + phases.L2.energyToday + phases.L3.energyToday;
  const overallPf =
    totalApparentPower > 0 ? totalActivePower / totalApparentPower : 0;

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

  const powerFactors: Record<PhaseKey, number> = {
    L1: phases.L1.powerFactor,
    L2: phases.L2.powerFactor,
    L3: phases.L3.powerFactor,
  };

  const kpiCards = [
    {
      label: 'Total Active Power',
      value: `${totalActivePower.toFixed(2)} kW`,
      tint: 'bg-gradient-to-br from-sky-200/55 via-white/55 to-blue-100/45',
      iconBg: 'bg-sky-400/25 ring-1 ring-white/80 shadow-inner',
      iconColor: 'text-[#0b84fe]',
      icon: <Zap className="w-5 h-5 fill-current" />,
    },
    {
      label: 'Total Reactive Power',
      value: `${totalReactivePower.toFixed(2)} kVAR`,
      tint: 'bg-gradient-to-br from-violet-200/55 via-white/55 to-purple-100/45',
      iconBg: 'bg-violet-400/25 ring-1 ring-white/80 shadow-inner',
      iconColor: 'text-[#7c3aed]',
      icon: <Activity className="w-5 h-5" />,
    },
    {
      label: 'Total Apparent Power',
      value: `${totalApparentPower.toFixed(2)} kVA`,
      tint: 'bg-gradient-to-br from-cyan-200/50 via-white/55 to-sky-100/45',
      iconBg: 'bg-cyan-400/25 ring-1 ring-white/80 shadow-inner',
      iconColor: 'text-[#0284c7]',
      icon: <Layers className="w-5 h-5" />,
    },
    {
      label: 'Total Energy',
      value: `${totalEnergy.toFixed(1)} kWh`,
      tint: 'bg-gradient-to-br from-emerald-200/55 via-white/55 to-teal-100/45',
      iconBg: 'bg-emerald-400/25 ring-1 ring-white/80 shadow-inner',
      iconColor: 'text-[#16a34a]',
      icon: <BatteryCharging className="w-5 h-5" />,
    },
    {
      label: 'Power Factor',
      value: overallPf.toFixed(2),
      tint: 'bg-gradient-to-br from-amber-200/55 via-white/55 to-yellow-100/45',
      iconBg: 'bg-amber-400/25 ring-1 ring-white/80 shadow-inner',
      iconColor: 'text-[#d97706]',
      icon: <Gauge className="w-5 h-5" />,
    },
  ];

  const maxCurrent = Math.max(currents.L1, currents.L2, currents.L3);
  const currentAxisMax = maxCurrent > 24 ? Math.ceil((maxCurrent + 4) / 5) * 5 : 25;
  const currentStep = currentAxisMax / 5;
  const currentTicks = [0, 1, 2, 3, 4, 5].map((n) => n * currentStep);

  return (
    <div className="space-y-4">
      {/* Section Heading */}
      <div className="flex items-center justify-between">
        <h2 className="text-[19px] font-bold tracking-tight text-slate-900">
          System Overview
        </h2>
      </div>

      {/* Row 1: 5 Liquid Glass KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className={`glass-kpi ${card.tint} flex flex-col items-center justify-center rounded-2xl px-4 py-4 text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg`}
          >
            <div
              className={`relative z-10 mb-2 flex h-10 w-10 items-center justify-center rounded-full ${card.iconBg} ${card.iconColor}`}
            >
              {card.icon}
            </div>
            <div className="relative z-10 text-[12.5px] font-semibold text-slate-700 leading-snug">
              {card.label}
            </div>
            <div className="relative z-10 mt-1 text-[23px] font-extrabold tracking-tight text-slate-900 tabular-nums">
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* Row 2: Power Trend (24h) & Energy Contribution (Today) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="glass-panel lg:col-span-7 rounded-2xl p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <BarChart2 className="w-[18px] h-[18px] text-slate-800" />
            <h3 className="text-[15.5px] font-bold text-slate-900">
              Power Trend (Last 24 Hours)
            </h3>
          </div>
          <PowerTrendChart data={trendData} />
        </section>

        <section className="glass-panel lg:col-span-5 rounded-2xl p-4 sm:p-5 flex flex-col">
          <div className="mb-3 flex items-center gap-2">
            <Layers className="w-[18px] h-[18px] text-slate-800" />
            <h3 className="text-[15.5px] font-bold text-slate-900">
              Energy Contribution (Today)
            </h3>
          </div>
          <div className="flex-1 flex items-center justify-center">
            <EnergyContributionDonut
              l1={phases.L1.energyToday}
              l2={phases.L2.energyToday}
              l3={phases.L3.energyToday}
            />
          </div>
        </section>
      </div>

      {/* Row 3: Phase Voltage, Phase Current, Phase Power Factor */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <section className="glass-panel rounded-2xl p-4 sm:p-5">
          <div className="mb-2 flex items-center gap-2">
            <Zap className="w-[17px] h-[17px] text-[#0b84fe] fill-[#0b84fe]" />
            <h3 className="text-[15px] font-bold text-slate-900">
              Phase Voltage (Real-time)
            </h3>
          </div>
          <PhaseBarChart
            values={voltages}
            unit="V"
            yLabel="Voltage (V)"
            min={200}
            max={250}
            ticks={[200, 210, 220, 230, 240, 250]}
            decimals={1}
          />
        </section>

        <section className="glass-panel rounded-2xl p-4 sm:p-5">
          <div className="mb-2 flex items-center gap-2">
            <Activity className="w-[17px] h-[17px] text-[#7c3aed]" />
            <h3 className="text-[15px] font-bold text-slate-900">
              Phase Current (Real-time)
            </h3>
          </div>
          <PhaseBarChart
            values={currents}
            unit="A"
            yLabel="Current (A)"
            min={0}
            max={currentAxisMax}
            ticks={currentTicks}
            decimals={1}
          />
        </section>

        <section className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col">
          <div className="mb-2 flex items-center gap-2">
            <Gauge className="w-[17px] h-[17px] text-slate-800" />
            <h3 className="text-[15px] font-bold text-slate-900">
              Phase Power Factor
            </h3>
          </div>
          <div className="flex-1 flex items-center">
            <div className="w-full">
              <PowerFactorGauges values={powerFactors} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
