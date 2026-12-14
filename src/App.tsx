import { useEffect, useMemo, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { LiveMonitoringView } from './components/LiveMonitoringView';
import { AnalyticsView } from './components/AnalyticsView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import {
  INITIAL_24H_TREND,
  INITIAL_CONFIG,
  INITIAL_EVENTS,
  INITIAL_PHASES,
  REPORT_ROWS,
  UOK_FEEDERS,
  stepPhaseReadings,
} from './data/mockEnergyData';
import { NavPage, PhaseKey, PhaseReading, SystemConfig } from './types/energy';

function formatClock(date: Date): string {
  const day = date.getDate().toString().padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  const hh = date.getHours().toString().padStart(2, '0');
  const mm = date.getMinutes().toString().padStart(2, '0');
  return `${day} ${month} ${year}, ${hh}:${mm}`;
}

export function App() {
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedFeederId, setSelectedFeederId] = useState<string>(UOK_FEEDERS[0].id);
  const [config, setConfig] = useState<SystemConfig>(INITIAL_CONFIG);
  const [phases, setPhases] = useState<Record<PhaseKey, PhaseReading>>(INITIAL_PHASES);
  const [now, setNow] = useState<Date>(() => new Date());

  const selectedFeeder = useMemo(
    () => UOK_FEEDERS.find((f) => f.id === selectedFeederId) ?? UOK_FEEDERS[0],
    [selectedFeederId]
  );

  // Feeder load multiplier so switching feeders produces distinct realistic telemetry
  const feederScale = useMemo(() => {
    switch (selectedFeederId) {
      case 'computing-labs':
        return 1.38;
      case 'library-main':
        return 0.85;
      case 'senate-admin':
        return 1.08;
      default:
        return 1;
    }
  }, [selectedFeederId]);

  // Reset readings proportionally when switching feeders
  const handleSelectFeeder = (id: string) => {
    setSelectedFeederId(id);
    const scale =
      id === 'computing-labs'
        ? 1.38
        : id === 'library-main'
        ? 0.85
        : id === 'senate-admin'
        ? 1.08
        : 1;

    setPhases({
      L1: {
        ...INITIAL_PHASES.L1,
        current: Number((INITIAL_PHASES.L1.current * scale).toFixed(1)),
        activePower: Number((INITIAL_PHASES.L1.activePower * scale).toFixed(2)),
        reactivePower: Number((INITIAL_PHASES.L1.reactivePower * scale).toFixed(2)),
        apparentPower: Number((INITIAL_PHASES.L1.apparentPower * scale).toFixed(2)),
        energyToday: Number((INITIAL_PHASES.L1.energyToday * scale).toFixed(1)),
      },
      L2: {
        ...INITIAL_PHASES.L2,
        current: Number((INITIAL_PHASES.L2.current * scale).toFixed(1)),
        activePower: Number((INITIAL_PHASES.L2.activePower * scale).toFixed(2)),
        reactivePower: Number((INITIAL_PHASES.L2.reactivePower * scale).toFixed(2)),
        apparentPower: Number((INITIAL_PHASES.L2.apparentPower * scale).toFixed(2)),
        energyToday: Number((INITIAL_PHASES.L2.energyToday * scale).toFixed(1)),
      },
      L3: {
        ...INITIAL_PHASES.L3,
        current: Number((INITIAL_PHASES.L3.current * scale).toFixed(1)),
        activePower: Number((INITIAL_PHASES.L3.activePower * scale).toFixed(2)),
        reactivePower: Number((INITIAL_PHASES.L3.reactivePower * scale).toFixed(2)),
        apparentPower: Number((INITIAL_PHASES.L3.apparentPower * scale).toFixed(2)),
        energyToday: Number((INITIAL_PHASES.L3.energyToday * scale).toFixed(1)),
      },
    });
  };

  useEffect(() => {
    const clockTimer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(clockTimer);
  }, []);

  useEffect(() => {
    if (!config.liveSimulation) return;
    const interval = window.setInterval(() => {
      setPhases((prev) => stepPhaseReadings(prev, feederScale));
    }, Math.max(500, config.pollIntervalMs));
    return () => window.clearInterval(interval);
  }, [config.liveSimulation, config.pollIntervalMs, feederScale]);

  const scaledTrend = useMemo(
    () =>
      INITIAL_24H_TREND.map((pt) => ({
        time: pt.time,
        L1: Number((pt.L1 * feederScale).toFixed(1)),
        L2: Number((pt.L2 * feederScale).toFixed(1)),
        L3: Number((pt.L3 * feederScale).toFixed(1)),
      })),
    [feederScale]
  );

  return (
    <div className="relative flex min-h-screen overflow-x-clip text-slate-900">
      {/* Ambient Liquid Glass Refraction Backdrop */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 -left-24 h-[460px] w-[460px] rounded-full bg-sky-300/45 blur-[110px] animate-float-orb" />
        <div
          className="absolute top-[12%] right-[-6%] h-[420px] w-[420px] rounded-full bg-violet-300/40 blur-[110px] animate-float-orb"
          style={{ animationDelay: '-5s' }}
        />
        <div
          className="absolute bottom-[-12%] left-[22%] h-[440px] w-[440px] rounded-full bg-emerald-200/45 blur-[110px] animate-float-orb"
          style={{ animationDelay: '-10s' }}
        />
        <div className="absolute bottom-[8%] right-[16%] h-[320px] w-[320px] rounded-full bg-amber-200/35 blur-[100px]" />
      </div>

      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex flex-1 flex-col min-w-0">
        <Header
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          isOnline={config.liveSimulation}
          formattedTimestamp={formatClock(now)}
          feeders={UOK_FEEDERS}
          selectedFeederId={selectedFeederId}
          onSelectFeeder={handleSelectFeeder}
          onOpenSettings={() => setActivePage('settings')}
        />

        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-7 max-w-[1440px] w-full mx-auto">
          {activePage === 'dashboard' && (
            <DashboardView phases={phases} trendData={scaledTrend} />
          )}

          {activePage === 'live' && (
            <LiveMonitoringView
              phases={phases}
              feeder={selectedFeeder}
              config={config}
              onToggleSimulation={() =>
                setConfig((c) => ({ ...c, liveSimulation: !c.liveSimulation }))
              }
            />
          )}

          {activePage === 'analytics' && (
            <AnalyticsView
              phases={phases}
              feeder={selectedFeeder}
              config={config}
            />
          )}

          {activePage === 'reports' && (
            <ReportsView
              rows={REPORT_ROWS}
              events={INITIAL_EVENTS}
              feeders={UOK_FEEDERS.map((f) => f.name)}
            />
          )}

          {activePage === 'settings' && (
            <SettingsView
              config={config}
              feeders={UOK_FEEDERS}
              selectedFeederId={selectedFeederId}
              onSelectFeeder={handleSelectFeeder}
              onUpdateConfig={setConfig}
              onResetDefaults={() => {
                setConfig(INITIAL_CONFIG);
                setSelectedFeederId(UOK_FEEDERS[0].id);
                setPhases(INITIAL_PHASES);
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
