import { useEffect, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { LiveMonitoringView } from './components/LiveMonitoringView';
import { AlarmsView } from './components/AlarmsView';
import { SettingsView } from './components/SettingsView';
import { GatewayNotice } from './components/GatewayNotice';
import { DEFAULT_CONFIG, loadConfig, saveConfig } from './lib/config';
import { useGateway } from './lib/gateway';
import { updateAlarmLog } from './lib/alarms';
import { AlarmEvent, GatewayStatus, NavPage, SystemConfig } from './types/energy';

const PAGE_TITLES: Record<NavPage, string> = {
  dashboard: 'Dashboard',
  live: 'Live Monitoring',
  events: 'Alarms',
  settings: 'Settings',
};

function formatClock(date: Date): string {
  const day = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${day}  ${time}`;
}

export function App() {
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [config, setConfig] = useState<SystemConfig>(loadConfig);
  const [alarms, setAlarms] = useState<AlarmEvent[]>([]);
  const [now, setNow] = useState<Date>(() => new Date());

  const gateway = useGateway(config.gatewayUrl, config.pollIntervalMs);
  const snapshot = gateway.latest;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activePage]);

  useEffect(() => {
    setAlarms([]);
  }, [config.gatewayUrl]);

  useEffect(() => {
    if (!snapshot) return;
    setAlarms((log) => updateAlarmLog(log, snapshot, config.thresholds));
  }, [snapshot, config.thresholds]);

  const staleAfterMs = Math.max(10000, config.pollIntervalMs * 3);
  const status: GatewayStatus =
    gateway.status === 'live' && gateway.lastReceivedAt !== null && now.getTime() - gateway.lastReceivedAt > staleAfterMs
      ? 'stale'
      : gateway.status;

  const handleSave = (next: SystemConfig) => {
    saveConfig(next);
    setConfig(next);
  };

  const handleReset = () => {
    handleSave({
      ...DEFAULT_CONFIG,
      gatewayUrl: config.gatewayUrl,
      pollIntervalMs: config.pollIntervalMs,
      meterName: config.meterName,
      ratedCapacityKva: config.ratedCapacityKva,
      thresholds: { ...DEFAULT_CONFIG.thresholds },
    });
  };

  const openSettings = () => setActivePage('settings');
  const subtitle = config.meterName || (config.gatewayUrl ? config.gatewayUrl : 'No meter connected');
  const activeAlarmCount = alarms.filter((a) => a.endedAt === null).length;

  const notice = <GatewayNotice gateway={gateway} gatewayUrl={config.gatewayUrl} onOpenSettings={openSettings} />;

  return (
    <div className="flex min-h-screen">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        activeAlarmCount={activeAlarmCount}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={PAGE_TITLES[activePage]}
          subtitle={subtitle}
          status={status}
          formattedTimestamp={formatClock(now)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-7">
          {status === 'stale' && activePage !== 'settings' && (
            <div className="mb-5 rounded-md border border-warn/30 bg-warn-soft px-4 py-2.5 text-[13px] text-warn">
              No new reading for over {Math.round(staleAfterMs / 1000)} seconds. The values below may be out of date.
            </div>
          )}
          {gateway.status === 'error' && snapshot && activePage !== 'settings' && (
            <div className="mb-5 rounded-md border border-bad/30 bg-bad-soft px-4 py-2.5 text-[13px] text-bad">
              {gateway.error} Showing the last reading received.
            </div>
          )}

          {activePage === 'dashboard' &&
            (snapshot ? <DashboardView snapshot={snapshot} history={gateway.history} config={config} /> : notice)}

          {activePage === 'live' && (snapshot ? <LiveMonitoringView snapshot={snapshot} config={config} /> : notice)}

          {activePage === 'events' &&
            (snapshot || alarms.length > 0 ? <AlarmsView alarms={alarms} history={gateway.history} /> : notice)}

          {activePage === 'settings' && (
            <SettingsView config={config} gateway={{ ...gateway, status }} onSave={handleSave} onReset={handleReset} />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
