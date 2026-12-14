import { useEffect, useState } from 'react';
import { GatewayState, MeterSnapshot, PhaseKey, PhaseReading } from '../types/energy';
import { PHASE_KEYS } from './phases';

const HISTORY_LIMIT = 900;
const RECONNECT_DELAY_MS = 5000;

export const PAYLOAD_EXAMPLE = `{
  "timestamp": "2026-12-14T16:30:00+05:30",
  "frequency": 50.01,
  "phases": {
    "L1": {
      "voltage": 231.4,
      "current": 18.2,
      "powerFactor": 0.97,
      "activePower": 4.19,
      "reactivePower": 1.05,
      "apparentPower": 4.32,
      "energyToday": 32.6,
      "thdVoltage": 1.8,
      "thdCurrent": 4.2
    },
    "L2": { same fields },
    "L3": { same fields }
  }
}`;

function readNumber(source: Record<string, unknown>, key: string): number | null {
  const value = source[key];
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return null;
}

function readTimestamp(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value < 1e12 ? value * 1000 : value;
  }
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return Date.now();
}

function parsePhase(raw: unknown): PhaseReading | null {
  if (!raw || typeof raw !== 'object') return null;
  const source = raw as Record<string, unknown>;
  const voltage = readNumber(source, 'voltage');
  const current = readNumber(source, 'current');
  if (voltage === null || current === null) return null;

  const apparentPower = readNumber(source, 'apparentPower') ?? (voltage * current) / 1000;
  let powerFactor = readNumber(source, 'powerFactor');
  let activePower = readNumber(source, 'activePower');
  if (activePower === null && powerFactor !== null) activePower = apparentPower * powerFactor;
  if (powerFactor === null && activePower !== null && apparentPower > 0) {
    powerFactor = activePower / apparentPower;
  }
  const reactivePower =
    readNumber(source, 'reactivePower') ??
    (activePower !== null
      ? Math.sqrt(Math.max(0, apparentPower ** 2 - activePower ** 2))
      : null);

  return {
    voltage,
    current,
    powerFactor,
    activePower,
    reactivePower,
    apparentPower,
    energyToday: readNumber(source, 'energyToday'),
    thdVoltage: readNumber(source, 'thdVoltage'),
    thdCurrent: readNumber(source, 'thdCurrent'),
  };
}

export function parseSnapshot(raw: unknown): MeterSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const source = raw as Record<string, unknown>;
  const rawPhases = source.phases as Record<string, unknown> | undefined;
  if (!rawPhases || typeof rawPhases !== 'object') return null;

  const phases = {} as Record<PhaseKey, PhaseReading>;
  for (const key of PHASE_KEYS) {
    const reading = parsePhase(rawPhases[key]);
    if (!reading) return null;
    phases[key] = reading;
  }

  return {
    timestamp: readTimestamp(source.timestamp),
    frequency: readNumber(source, 'frequency'),
    phases,
  };
}

export function gatewayTransport(url: string): 'websocket' | 'http' | null {
  if (/^wss?:\/\//i.test(url)) return 'websocket';
  if (/^https?:\/\//i.test(url)) return 'http';
  return null;
}

const UNCONFIGURED: GatewayState = {
  status: 'unconfigured',
  error: null,
  latest: null,
  lastReceivedAt: null,
  history: [],
};

export function useGateway(url: string, pollIntervalMs: number): GatewayState {
  const [state, setState] = useState<GatewayState>(UNCONFIGURED);

  useEffect(() => {
    const target = url.trim();
    if (!target) {
      setState(UNCONFIGURED);
      return;
    }

    const transport = gatewayTransport(target);
    if (!transport) {
      setState({
        ...UNCONFIGURED,
        status: 'error',
        error: 'The gateway URL must start with ws://, wss://, http:// or https://',
      });
      return;
    }

    setState({ ...UNCONFIGURED, status: 'connecting' });
    let disposed = false;

    const fail = (message: string) => {
      if (disposed) return;
      setState((prev) => ({ ...prev, status: 'error', error: message }));
    };

    const accept = (payload: unknown) => {
      if (disposed) return;
      const snapshot = parseSnapshot(payload);
      if (!snapshot) {
        fail('The gateway replied, but not in the expected format. See the data format in Settings.');
        return;
      }
      setState((prev) => ({
        status: 'live',
        error: null,
        latest: snapshot,
        lastReceivedAt: Date.now(),
        history: [...prev.history, snapshot].slice(-HISTORY_LIMIT),
      }));
    };

    if (transport === 'http') {
      const poll = async () => {
        try {
          const response = await fetch(target, { cache: 'no-store' });
          if (!response.ok) {
            fail(`The gateway answered with HTTP ${response.status}.`);
            return;
          }
          accept(await response.json());
        } catch {
          fail('Could not reach the gateway. Check the URL, the network and that the gateway allows this site (CORS).');
        }
      };
      poll();
      const timer = window.setInterval(poll, Math.max(500, pollIntervalMs));
      return () => {
        disposed = true;
        window.clearInterval(timer);
      };
    }

    let socket: WebSocket | null = null;
    let reconnectTimer: number | undefined;

    const connect = () => {
      if (disposed) return;
      try {
        socket = new WebSocket(target);
      } catch {
        fail('The gateway URL is not a valid WebSocket address.');
        return;
      }
      socket.onmessage = (event) => {
        try {
          accept(JSON.parse(String(event.data)));
        } catch {
          fail('The gateway sent a message that is not JSON.');
        }
      };
      socket.onerror = () => {
        fail('Could not reach the gateway. Retrying every few seconds.');
      };
      socket.onclose = () => {
        if (disposed) return;
        reconnectTimer = window.setTimeout(connect, RECONNECT_DELAY_MS);
      };
    };

    connect();
    return () => {
      disposed = true;
      window.clearTimeout(reconnectTimer);
      socket?.close();
    };
  }, [url, pollIntervalMs]);

  return state;
}
