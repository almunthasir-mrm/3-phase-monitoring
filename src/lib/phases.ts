import { PhaseKey } from '../types/energy';

export const PHASE_KEYS: PhaseKey[] = ['L1', 'L2', 'L3'];

export const PHASE_COLORS: Record<PhaseKey, string> = {
  L1: '#C23B2E',
  L2: '#C28A00',
  L3: '#2A62B0',
};

export const PHASE_NAMES: Record<PhaseKey, string> = {
  L1: 'Red',
  L2: 'Yellow',
  L3: 'Blue',
};

export function formatNumber(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function sumPhases(values: (number | null)[]): number | null {
  if (values.some((v) => v === null)) return null;
  return (values as number[]).reduce((acc, v) => acc + v, 0);
}

export function formatTime(timestamp: number, withSeconds = true): string {
  return new Date(timestamp).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: withSeconds ? '2-digit' : undefined,
  });
}

export function formatDateTime(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}, ${formatTime(timestamp)}`;
}
