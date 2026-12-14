export type PhaseKey = 'L1' | 'L2' | 'L3';

export type NavPage = 'dashboard' | 'live' | 'events' | 'settings';

export interface PhaseReading {
  voltage: number;
  current: number;
  powerFactor: number | null;
  activePower: number | null;
  reactivePower: number | null;
  apparentPower: number;
  energyToday: number | null;
  thdVoltage: number | null;
  thdCurrent: number | null;
}

export interface MeterSnapshot {
  timestamp: number;
  frequency: number | null;
  phases: Record<PhaseKey, PhaseReading>;
}

export type GatewayStatus = 'unconfigured' | 'connecting' | 'live' | 'stale' | 'error';

export interface GatewayState {
  status: GatewayStatus;
  error: string | null;
  latest: MeterSnapshot | null;
  lastReceivedAt: number | null;
  history: MeterSnapshot[];
}

export type AlarmCondition = 'voltage-low' | 'voltage-high' | 'current-high' | 'pf-low';

export interface AlarmEvent {
  id: string;
  phase: PhaseKey;
  condition: AlarmCondition;
  value: number;
  limit: number;
  startedAt: number;
  endedAt: number | null;
}

export interface SystemConfig {
  gatewayUrl: string;
  pollIntervalMs: number;
  meterName: string;
  ratedCapacityKva: number | null;
  tariffLkrPerKwh: number;
  thresholds: {
    voltageMin: number;
    voltageMax: number;
    currentMax: number;
    pfMin: number;
  };
}
