import React from 'react';
import { Activity, BellRing, LayoutGrid, Settings, X } from 'lucide-react';
import { NavPage } from '../types/energy';
import { PHASE_COLORS, PHASE_KEYS, PHASE_NAMES } from '../lib/phases';
import { UokCrestLogo } from './BrandAssets';

interface SidebarProps {
  activePage: NavPage;
  onSelectPage: (page: NavPage) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  activeAlarmCount: number;
}

const NAV_ITEMS: { id: NavPage; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'live', label: 'Live Monitoring', icon: Activity },
  { id: 'events', label: 'Alarms', icon: BellRing },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onSelectPage,
  mobileOpen,
  onCloseMobile,
  activeAlarmCount,
}) => {
  const handleSelect = (id: NavPage) => {
    onSelectPage(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-ink/30 lg:hidden" onClick={onCloseMobile} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[232px] flex-col border-r border-line bg-surface transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-6">
          <div className="flex items-center gap-2.5">
            <UokCrestLogo className="h-10 w-10 flex-shrink-0" />
            <div className="leading-tight">
              <div className="text-[14px] font-semibold tracking-tight text-ink">Energy Monitor</div>
              <div className="text-[12px] text-muted">University of Kelaniya</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1 text-muted hover:bg-sunken lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-0.5 px-3" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activePage === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-[13.5px] transition-colors ${
                  active
                    ? 'bg-sunken font-semibold text-ink'
                    : 'font-medium text-ink-2 hover:bg-paper hover:text-ink'
                }`}
              >
                <Icon className={`h-4 w-4 flex-shrink-0 ${active ? 'text-ink' : 'text-faint'}`} />
                <span className="flex-1 text-left">{label}</span>
                {id === 'events' && activeAlarmCount > 0 && (
                  <span className="rounded-full bg-bad px-1.5 font-mono text-[11px] font-semibold leading-[18px] text-white">
                    {activeAlarmCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto space-y-1.5 border-t border-line px-5 py-4">
          {PHASE_KEYS.map((key) => (
            <div key={key} className="flex items-center gap-2 text-[12px] text-muted">
              <span className="h-2 w-2 rounded-[2px]" style={{ backgroundColor: PHASE_COLORS[key] }} />
              <span className="font-mono text-ink-2">{key}</span>
              <span>{PHASE_NAMES[key]} phase</span>
            </div>
          ))}
        </div>
      </aside>
    </>
  );
};
