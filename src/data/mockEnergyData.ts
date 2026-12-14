import {
  DailyReportRow,
  EnergyEvent,
  FeederLocation,
  HourlyTrendPoint,
  PhaseKey,
  PhaseReading,
  SystemConfig,
} from '../types/energy';

export const PHASE_COLORS: Record<PhaseKey, { main: string; soft: string; border: string; text: string }> = {
  L1: {
    main: '#0b84fe',
    soft: '#e6f1fe',
    border: '#bfdbfe',
    text: '#0369a1',
  },
  L2: {
    main: '#16a34a',
    soft: '#e7f7ed',
    border: '#bbf7d0',
    text: '#15803d',
  },
  L3: {
    main: '#f97316',
    soft: '#fff1e6',
    border: '#fed7aa',
    text: '#c2410c',
  },
};

export const UOK_FEEDERS: FeederLocation[] = [
  {
    id: 'science-main',
    name: 'Feeder A1 — Science Main',
    building: 'Faculty of Science Complex',
    meterModel: 'Eastron SDM630-Modbus V2',
    ratedCapacityKva: 45,
  },
  {
    id: 'computing-labs',
    name: 'Feeder B2 — Computing & Tech',
    building: 'Faculty of Computing & Technology',
    meterModel: 'Schneider PM5340',
    ratedCapacityKva: 60,
  },
  {
    id: 'library-main',
    name: 'Feeder C1 — Main Library',
    building: 'Main University Library',
    meterModel: 'Eastron SDM630-Modbus V2',
    ratedCapacityKva: 35,
  },
  {
    id: 'senate-admin',
    name: 'Feeder D1 — Senate & Admin',
    building: 'Senate Building & Administration',
    meterModel: 'ABB M4M 20',
    ratedCapacityKva: 40,
  },
];

export const INITIAL_CONFIG: SystemConfig = {
  endpointUrl: 'ws://192.168.10.42:8080/api/v1/telemetry',
  protocol: 'MQTT over WS',
  pollIntervalMs: 2000,
  liveSimulation: true,
  tariffLkrPerKwh: 42.5,
  thresholds: {
    voltageMin: 215,
    voltageMax: 245,
    currentMax: 32,
    pfMin: 0.9,
  },
};

export const INITIAL_PHASES: Record<PhaseKey, PhaseReading> = {
  L1: {
    phase: 'L1',
    voltage: 231.4,
    current: 18.2,
    powerFactor: 0.97,
    activePower: 4.19,
    reactivePower: 1.05,
    apparentPower: 4.32,
    energyToday: 32.6,
    thdVoltage: 1.8,
    thdCurrent: 4.2,
    frequency: 50.01,
  },
  L2: {
    phase: 'L2',
    voltage: 229.8,
    current: 16.7,
    powerFactor: 0.97,
    activePower: 3.84,
    reactivePower: 0.96,
    apparentPower: 3.96,
    energyToday: 26.9,
    thdVoltage: 1.9,
    thdCurrent: 3.9,
    frequency: 50.01,
  },
  L3: {
    phase: 'L3',
    voltage: 232.1,
    current: 20.1,
    powerFactor: 0.96,
    activePower: 4.81,
    reactivePower: 1.25,
    apparentPower: 4.97,
    energyToday: 26.9,
    thdVoltage: 2.1,
    thdCurrent: 4.6,
    frequency: 50.01,
  },
};

export const INITIAL_24H_TREND: HourlyTrendPoint[] = [
  { time: '00:00', L1: 3.8, L2: 3.2, L3: 4.6 },
  { time: '01:00', L1: 3.9, L2: 3.3, L3: 4.8 },
  { time: '02:00', L1: 4.0, L2: 3.3, L3: 5.0 },
  { time: '03:00', L1: 4.1, L2: 3.4, L3: 5.1 },
  { time: '04:00', L1: 4.1, L2: 3.4, L3: 5.0 },
  { time: '05:00', L1: 4.2, L2: 3.5, L3: 5.2 },
  { time: '06:00', L1: 4.9, L2: 4.1, L3: 6.1 },
  { time: '07:00', L1: 6.2, L2: 5.1, L3: 7.5 },
  { time: '08:00', L1: 6.6, L2: 5.5, L3: 8.0 },
  { time: '09:00', L1: 6.8, L2: 5.6, L3: 8.1 },
  { time: '10:00', L1: 7.9, L2: 6.7, L3: 9.4 },
  { time: '11:00', L1: 8.3, L2: 7.0, L3: 9.7 },
  { time: '12:00', L1: 8.9, L2: 7.6, L3: 10.4 },
  { time: '13:00', L1: 8.8, L2: 7.5, L3: 10.1 },
  { time: '14:00', L1: 9.8, L2: 8.4, L3: 11.2 },
  { time: '15:00', L1: 9.6, L2: 8.2, L3: 10.8 },
  { time: '16:00', L1: 8.9, L2: 7.6, L3: 10.0 },
  { time: '17:00', L1: 8.1, L2: 6.9, L3: 9.1 },
  { time: '18:00', L1: 7.4, L2: 6.3, L3: 8.4 },
  { time: '19:00', L1: 6.9, L2: 5.8, L3: 7.8 },
  { time: '20:00', L1: 6.7, L2: 5.6, L3: 7.7 },
  { time: '21:00', L1: 6.6, L2: 5.6, L3: 7.6 },
  { time: '22:00', L1: 6.5, L2: 5.5, L3: 7.5 },
  { time: '23:00', L1: 6.4, L2: 5.4, L3: 7.3 },
];

export const WEEKLY_LOAD_COMPARISON = [
  { day: 'Mon', activeKwh: 194.2, reactiveKvarh: 48.1, peakKw: 18.4 },
  { day: 'Tue', activeKwh: 210.5, reactiveKvarh: 51.3, peakKw: 19.6 },
  { day: 'Wed', activeKwh: 205.8, reactiveKvarh: 49.0, peakKw: 19.1 },
  { day: 'Thu', activeKwh: 218.4, reactiveKvarh: 54.2, peakKw: 20.4 },
  { day: 'Fri', activeKwh: 198.7, reactiveKvarh: 47.6, peakKw: 18.9 },
  { day: 'Sat', activeKwh: 112.4, reactiveKvarh: 28.9, peakKw: 11.2 },
  { day: 'Sun', activeKwh: 86.4, reactiveKvarh: 21.8, peakKw: 12.8 },
];

export const INITIAL_EVENTS: EnergyEvent[] = [
  {
    id: 'evt-1',
    timestamp: '22 Nov 2026, 09:18:42',
    feeder: 'Feeder A1 — Science Main',
    phase: '3-Phase',
    type: 'info',
    title: 'Telemetry Sync Verified',
    detail: 'Modbus TCP gateway polling nominal at 50.01 Hz across L1, L2, L3.',
  },
  {
    id: 'evt-2',
    timestamp: '22 Nov 2026, 08:44:15',
    feeder: 'Feeder B2 — Computing & Tech',
    phase: 'L3',
    type: 'warning',
    title: 'Phase Current Asymmetry (9.8%)',
    detail: 'L3 HVAC compressor startup increased current draw to 24.6 A.',
  },
  {
    id: 'evt-3',
    timestamp: '21 Nov 2026, 14:12:03',
    feeder: 'Feeder A1 — Science Main',
    phase: '3-Phase',
    type: 'info',
    title: 'Daily Peak Demand Recorded',
    detail: 'Combined active power reached 29.4 kW during afternoon lab session.',
  },
  {
    id: 'evt-4',
    timestamp: '21 Nov 2026, 11:05:51',
    feeder: 'Feeder C1 — Main Library',
    phase: 'L2',
    type: 'warning',
    title: 'Brief Voltage Sag Detected',
    detail: 'L2 dipped to 217.2 V for 480 ms; automatic recovery within limits.',
  },
];

export const REPORT_ROWS: DailyReportRow[] = [
  {
    date: '2026-11-22',
    feeder: 'Feeder A1 — Science Main',
    l1Energy: 32.6,
    l2Energy: 26.9,
    l3Energy: 26.9,
    totalEnergy: 86.4,
    peakDemandKw: 14.9,
    avgPowerFactor: 0.97,
    estimatedCostLkr: 3672,
  },
  {
    date: '2026-11-22',
    feeder: 'Feeder B2 — Computing & Tech',
    l1Energy: 44.1,
    l2Energy: 41.8,
    l3Energy: 47.2,
    totalEnergy: 133.1,
    peakDemandKw: 22.4,
    avgPowerFactor: 0.96,
    estimatedCostLkr: 5657,
  },
  {
    date: '2026-11-22',
    feeder: 'Feeder C1 — Main Library',
    l1Energy: 24.8,
    l2Energy: 23.4,
    l3Energy: 25.1,
    totalEnergy: 73.3,
    peakDemandKw: 11.8,
    avgPowerFactor: 0.98,
    estimatedCostLkr: 3115,
  },
  {
    date: '2026-11-21',
    feeder: 'Feeder A1 — Science Main',
    l1Energy: 74.2,
    l2Energy: 64.9,
    l3Energy: 71.4,
    totalEnergy: 210.5,
    peakDemandKw: 29.4,
    avgPowerFactor: 0.96,
    estimatedCostLkr: 8946,
  },
  {
    date: '2026-11-21',
    feeder: 'Feeder B2 — Computing & Tech',
    l1Energy: 88.5,
    l2Energy: 84.2,
    l3Energy: 92.6,
    totalEnergy: 265.3,
    peakDemandKw: 34.1,
    avgPowerFactor: 0.95,
    estimatedCostLkr: 11275,
  },
  {
    date: '2026-11-21',
    feeder: 'Feeder D1 — Senate & Admin',
    l1Energy: 51.3,
    l2Energy: 48.7,
    l3Energy: 52.8,
    totalEnergy: 152.8,
    peakDemandKw: 19.8,
    avgPowerFactor: 0.97,
    estimatedCostLkr: 6494,
  },
];

/**
 * Generates a realistic small physics-consistent step from current phase readings.
 */
export function stepPhaseReadings(
  prev: Record<PhaseKey, PhaseReading>,
  feederScale = 1
): Record<PhaseKey, PhaseReading> {
  const next = { ...prev };
  (['L1', 'L2', 'L3'] as PhaseKey[]).forEach((key) => {
    const cur = prev[key];
    const baseV = key === 'L1' ? 231.4 : key === 'L2' ? 229.8 : 232.1;
    const baseI = (key === 'L1' ? 18.2 : key === 'L2' ? 16.7 : 20.1) * feederScale;
    const basePf = key === 'L3' ? 0.96 : 0.97;

    const voltage = Number(
      clamp(cur.voltage + (Math.random() - 0.5) * 0.8 + (baseV - cur.voltage) * 0.25, 224, 238).toFixed(1)
    );
    const current = Number(
      clamp(cur.current + (Math.random() - 0.5) * 0.45 + (baseI - cur.current) * 0.2, 6, 42).toFixed(1)
    );
    const powerFactor = Number(
      clamp(cur.powerFactor + (Math.random() - 0.5) * 0.008 + (basePf - cur.powerFactor) * 0.3, 0.92, 0.99).toFixed(2)
    );

    const apparentPower = Number(((voltage * current) / 1000).toFixed(2));
    const activePower = Number((apparentPower * powerFactor).toFixed(2));
    const reactivePower = Number(
      Math.sqrt(Math.max(0, apparentPower * apparentPower - activePower * activePower)).toFixed(2)
    );

    next[key] = {
      ...cur,
      voltage,
      current,
      powerFactor,
      activePower,
      reactivePower,
      apparentPower,
      energyToday: Number((cur.energyToday + activePower * (2 / 3600)).toFixed(2)),
      frequency: Number((50 + (Math.random() - 0.5) * 0.04).toFixed(2)),
    };
  });
  return next;
}

function clamp(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, val));
}
