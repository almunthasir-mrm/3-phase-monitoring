import React from 'react';
import { Calendar, ChevronDown, Menu, User, Zap } from 'lucide-react';
import { FeederLocation } from '../types/energy';

interface HeaderProps {
  onOpenMobileMenu: () => void;
  isOnline: boolean;
  formattedTimestamp: string;
  feeders: FeederLocation[];
  selectedFeederId: string;
  onSelectFeeder: (id: string) => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMobileMenu,
  isOnline,
  formattedTimestamp,
  feeders,
  selectedFeederId,
  onSelectFeeder,
  onOpenSettings,
}) => {
  return (
    <header className="glass-header sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
      {/* Left Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="glass-control rounded-xl p-2 text-slate-700 hover:bg-white/80 lg:hidden cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400/25 to-blue-500/20 border border-white/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_12px_rgba(11,132,254,0.18)] text-[#0b84fe]">
          <Zap className="w-5 h-5 fill-[#0b84fe]" />
        </div>

        <div className="min-w-0">
          <h1 className="truncate text-[18px] sm:text-[20px] font-bold tracking-tight text-slate-900 leading-tight">
            3-Phase Energy Monitoring System
          </h1>
          <p className="truncate text-[12.5px] font-medium text-slate-600/90">
            Real-Time Power, Reactive Power and Energy Monitoring
          </p>
        </div>
      </div>

      {/* Right Status & Metadata */}
      <div className="flex items-center gap-3 sm:gap-3.5 ml-auto">
        {/* Compact Glass Feeder Selector */}
        <div className="relative hidden xl:block">
          <select
            value={selectedFeederId}
            onChange={(e) => onSelectFeeder(e.target.value)}
            aria-label="Select Campus Feeder"
            className="glass-control appearance-none rounded-xl pl-3.5 pr-8 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white/85 focus:border-blue-400 focus:outline-none cursor-pointer"
          >
            {feeders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
        </div>

        {/* Liquid Glass Status Pill */}
        <div
          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_4px_12px_rgba(15,23,42,0.05)] ${
            isOnline
              ? 'border-emerald-300/70 bg-emerald-400/20 text-emerald-800'
              : 'border-amber-300/70 bg-amber-400/20 text-amber-800'
          }`}
        >
          <span
            className={`h-2.5 w-2.5 rounded-full shadow-xs ${
              isOnline ? 'bg-emerald-500 animate-pulse-soft' : 'bg-amber-500'
            }`}
          />
          <span>{isOnline ? 'System Online' : 'Simulation Paused'}</span>
        </div>

        <span className="hidden sm:block h-5 w-px bg-slate-300/60" />

        {/* Date & Time Glass Capsule */}
        <div className="glass-control hidden md:flex items-center gap-2 rounded-xl px-3 py-1.5 text-[12.5px] font-medium text-slate-700 tabular-nums">
          <Calendar className="w-3.5 h-3.5 text-slate-500" />
          <span>{formattedTimestamp}</span>
        </div>

        {/* Operator Profile Glass Button */}
        <button
          type="button"
          onClick={onOpenSettings}
          title="System Settings & Operator Profile"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#0f2954] to-[#0a1b36] text-white border border-white/40 shadow-[0_4px_12px_rgba(10,27,54,0.25),inset_0_1px_1px_rgba(255,255,255,0.35)] hover:brightness-110 transition-all cursor-pointer"
          aria-label="Operator settings"
        >
          <User className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
