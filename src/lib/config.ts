import { SystemConfig } from '../types/energy';

const STORAGE_KEY = 'uok-energy-monitor:config';

export const DEFAULT_CONFIG: SystemConfig = {
  gatewayUrl: import.meta.env.VITE_GATEWAY_URL?.trim() ?? '',
  pollIntervalMs: 2000,
  meterName: '',
  ratedCapacityKva: null,
  tariffLkrPerKwh: 42.5,
  thresholds: {
    voltageMin: 216,
    voltageMax: 244,
    currentMax: 32,
    pfMin: 0.9,
  },
};

export function loadConfig(): SystemConfig {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return DEFAULT_CONFIG;
    const parsed = JSON.parse(stored) as Partial<SystemConfig>;
    return {
      ...DEFAULT_CONFIG,
      ...parsed,
      thresholds: { ...DEFAULT_CONFIG.thresholds, ...parsed.thresholds },
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveConfig(config: SystemConfig): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}
