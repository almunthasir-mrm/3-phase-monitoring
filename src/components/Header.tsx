import React from 'react';
import { Menu } from 'lucide-react';
import { GatewayStatus } from '../types/energy';

interface HeaderProps {
  title: string;
  subtitle: string;
  status: GatewayStatus;
  formattedTimestamp: string;
  onOpenMobileMenu: () => void;
}

const STATUS_STYLES: Record<GatewayStatus, { label: string; dot: string; text: string; beat: boolean }> = {
  unconfigured: { label: 'No gateway', dot: 'bg-faint', text: 'text-muted', beat: false },
  connecting: { label: 'Connecting', dot: 'bg-warn', text: 'text-warn', beat: true },
  live: { label: 'Live', dot: 'bg-good', text: 'text-good', beat: true },
  stale: { label: 'No recent data', dot: 'bg-warn', text: 'text-warn', beat: false },
  error: { label: 'Gateway error', dot: 'bg-bad', text: 'text-bad', beat: false },
};

export const GatewayStatusBadge: React.FC<{ status: GatewayStatus }> = ({ status }) => {
  const style = STATUS_STYLES[status];
  return (
    <span className={`inline-flex items-center gap-2 text-[13px] font-medium ${style.text}`}>
      <span className={`h-2 w-2 rounded-full ${style.dot} ${style.beat ? 'animate-beat' : ''}`} />
      {style.label}
    </span>
  );
};

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  status,
  formattedTimestamp,
  onOpenMobileMenu,
}) => (
  <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-line bg-paper/95 px-4 py-3.5 backdrop-blur sm:px-7">
    <div className="flex min-w-0 items-center gap-3">
      <button
        type="button"
        onClick={onOpenMobileMenu}
        className="cursor-pointer rounded-md border border-line bg-surface p-1.5 text-ink-2 lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>
      <div className="min-w-0">
        <h1 className="truncate text-[19px] font-semibold tracking-tight text-ink">{title}</h1>
        <p className="truncate text-[12.5px] text-muted">{subtitle}</p>
      </div>
    </div>

    <div className="flex flex-shrink-0 items-center gap-5">
      <GatewayStatusBadge status={status} />
      <span className="hidden h-4 w-px bg-line-strong sm:block" />
      <span className="hidden font-mono text-[12.5px] text-ink-2 sm:block">{formattedTimestamp}</span>
    </div>
  </header>
);
