import React from 'react';
import {
  Activity,
  BarChart3,
  FileText,
  Home,
  Settings,
  X,
} from 'lucide-react';
import { NavPage } from '../types/energy';
import { CampusBuildingIllustration, UokCrestLogo } from './BrandAssets';

interface SidebarProps {
  activePage: NavPage;
  onSelectPage: (page: NavPage) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavPage; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'live', label: 'Live Monitoring', icon: Activity },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'reports', label: 'Energy Reports', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onSelectPage,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleSelect = (id: NavPage) => {
    onSelectPage(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`glass-sidebar fixed inset-y-0 left-0 z-40 flex w-[234px] flex-col justify-between text-white transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Subtle vertical glass sheen */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-sky-400/5" />

        {/* Top University Branding + Nav */}
        <div className="relative z-10">
          <div className="flex items-center justify-between px-4 pt-5 pb-5 border-b border-white/15">
            <div className="flex items-center gap-3">
              <div className="rounded-full p-0.5 bg-white/15 ring-1 ring-white/25 shadow-inner">
                <UokCrestLogo className="w-10 h-10 flex-shrink-0 drop-shadow-sm" />
              </div>
              <div className="leading-tight">
                <div className="text-[14.5px] font-bold tracking-tight text-white">
                  University of
                </div>
                <div className="text-[14.5px] font-bold tracking-tight text-sky-100">
                  Kelaniya
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1 text-slate-300 hover:bg-white/15 lg:hidden"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="mt-4 px-3 space-y-1.5" aria-label="Main Navigation">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activePage === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelect(id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] font-medium transition-all duration-150 cursor-pointer ${
                    active
                      ? 'glass-pill-active text-white font-semibold'
                      : 'text-slate-200/90 border border-transparent hover:bg-white/10 hover:border-white/15 hover:text-white'
                  }`}
                >
                  <Icon
                    className={`w-[18px] h-[18px] flex-shrink-0 ${
                      active ? 'text-white drop-shadow-xs' : 'text-sky-200/80'
                    }`}
                  />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Campus Architectural Line Art */}
        <div className="relative z-10 px-3 pb-4 pt-6 select-none">
          <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-2 backdrop-blur-xs">
            <CampusBuildingIllustration className="w-full opacity-95" />
          </div>
        </div>
      </aside>
    </>
  );
};
