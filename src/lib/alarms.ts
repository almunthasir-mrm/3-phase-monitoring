import { AlarmCondition, AlarmEvent, MeterSnapshot, PhaseKey, SystemConfig } from '../types/energy';
import { PHASE_KEYS } from './phases';

export const ALARM_LABELS: Record<AlarmCondition, string> = {
  'voltage-low': 'Under-voltage',
  'voltage-high': 'Over-voltage',
  'current-high': 'Over-current',
  'pf-low': 'Low power factor',
};

export const ALARM_UNITS: Record<AlarmCondition, string> = {
  'voltage-low': 'V',
  'voltage-high': 'V',
  'current-high': 'A',
  'pf-low': '',
};

interface Breach {
  phase: PhaseKey;
  condition: AlarmCondition;
  value: number;
  limit: number;
}

export function findBreaches(snapshot: MeterSnapshot, thresholds: SystemConfig['thresholds']): Breach[] {
  const breaches: Breach[] = [];
  for (const phase of PHASE_KEYS) {
    const reading = snapshot.phases[phase];
    if (reading.voltage < thresholds.voltageMin) {
      breaches.push({ phase, condition: 'voltage-low', value: reading.voltage, limit: thresholds.voltageMin });
    }
    if (reading.voltage > thresholds.voltageMax) {
      breaches.push({ phase, condition: 'voltage-high', value: reading.voltage, limit: thresholds.voltageMax });
    }
    if (reading.current > thresholds.currentMax) {
      breaches.push({ phase, condition: 'current-high', value: reading.current, limit: thresholds.currentMax });
    }
    if (reading.powerFactor !== null && reading.powerFactor < thresholds.pfMin) {
      breaches.push({ phase, condition: 'pf-low', value: reading.powerFactor, limit: thresholds.pfMin });
    }
  }
  return breaches;
}

export function updateAlarmLog(
  log: AlarmEvent[],
  snapshot: MeterSnapshot,
  thresholds: SystemConfig['thresholds']
): AlarmEvent[] {
  const breaches = findBreaches(snapshot, thresholds);
  const isActive = (event: AlarmEvent) => event.endedAt === null;
  const matches = (event: AlarmEvent, breach: Breach) =>
    event.phase === breach.phase && event.condition === breach.condition;

  const closed = log.map((event) =>
    isActive(event) && !breaches.some((b) => matches(event, b))
      ? { ...event, endedAt: snapshot.timestamp }
      : event
  );

  const opened = breaches
    .filter((b) => !closed.some((event) => isActive(event) && matches(event, b)))
    .map((b) => ({
      id: `${b.phase}-${b.condition}-${snapshot.timestamp}`,
      phase: b.phase,
      condition: b.condition,
      value: b.value,
      limit: b.limit,
      startedAt: snapshot.timestamp,
      endedAt: null,
    }));

  return [...opened, ...closed].slice(0, 500);
}
