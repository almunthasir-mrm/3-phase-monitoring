export type PhaseKey = 'L1' | 'L2' | 'L3';

export type NavPage =
  | 'dashboard'
  | 'live'
  | 'analytics'
  | 'reports'
  | 'settings';

export interface PhaseReading {
  phase: PhaseKey;
  voltage: number; // V (Line-to-Neutral)
  current: number; // A
  powerFactor: number; // 0..1
  activePower: number; // kW
  reactivePower: number; // kVAR
  apparentPower: number; // kVA
  energyToday: number; // kWh
  thdVoltage: number; // %
  thdCurrent: number; // %
  frequency: number; // Hz
}

export interface HourlyTrendPoint {
  time: string;
  L1: number;
  L2: number;
  L3: number;
}

export interface FeederLocation {
  id: string;
  name: string;
  building: string;
  meterModel: string;
  ratedCapacityKva: number;
}

export interface EnergyEvent {
  id: string;
  timestamp: string;
  feeder: string;
  phase: PhaseKey | '3-Phase';
  type: 'info' | 'warning' | 'critical';
  title: string;
  detail: string;
}

export interface DailyReportRow {
  date: string;
  feeder: string;
  l1Energy: number;
  l2Energy: number;
  l3Energy: number;
  totalEnergy: number;
  peakDemandKw: number;
  avgPowerFactor: number;
  estimatedCostLkr: number;
}

export interface SystemConfig {
  endpointUrl: string;
  protocol: 'MQTT over WS' | 'REST Polling' | 'Modbus TCP Bridge';
  pollIntervalMs: number;
  liveSimulation: boolean;
  tariffLkrPerKwh: number;
  thresholds: {
    voltageMin: number;
    voltageMax: number;
    currentMax: number;
    pfMin: number;
  };
}
