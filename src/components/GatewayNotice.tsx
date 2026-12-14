import React from 'react';
import { ArrowRight } from 'lucide-react';
import { GatewayState } from '../types/energy';
import { PAYLOAD_EXAMPLE } from '../lib/gateway';

interface GatewayNoticeProps {
  gateway: GatewayState;
  gatewayUrl: string;
  onOpenSettings: () => void;
}

export const PayloadExample: React.FC = () => (
  <pre className="overflow-x-auto rounded-lg bg-ink p-4 font-mono text-[12px] leading-relaxed text-[#e9e7e0]">
    {PAYLOAD_EXAMPLE}
  </pre>
);

export const GatewayNotice: React.FC<GatewayNoticeProps> = ({ gateway, gatewayUrl, onOpenSettings }) => {
  if (gateway.status === 'connecting' || (gateway.status === 'error' && gatewayUrl.trim())) {
    const waiting = gateway.status === 'connecting';
    return (
      <section className="panel px-6 py-8 sm:px-8">
        <p className={`eyebrow ${waiting ? '' : '!text-bad'}`}>
          {waiting ? 'Waiting for data' : 'No readings'}
        </p>
        <h2 className="mt-2 text-[20px] font-semibold tracking-tight">
          {waiting ? 'Connecting to the gateway' : 'The gateway is not sending readings'}
        </h2>
        <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-ink-2">
          {waiting
            ? 'Readings will appear here as soon as the first message arrives from'
            : gateway.error}
          {waiting && <span className="font-mono text-[13px]"> {gatewayUrl}</span>}
        </p>
        {!waiting && (
          <p className="mt-1 font-mono text-[13px] text-muted break-all">{gatewayUrl}</p>
        )}
        <button
          type="button"
          onClick={onOpenSettings}
          className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-line-strong bg-surface px-3.5 py-2 text-[13px] font-medium text-ink hover:bg-paper"
        >
          Check gateway settings <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>
    );
  }

  return (
    <section className="panel grid gap-8 px-6 py-8 sm:px-8 lg:grid-cols-[1fr_minmax(0,440px)]">
      <div>
        <p className="eyebrow">Setup needed</p>
        <h2 className="mt-2 text-[22px] font-semibold tracking-tight">
          Add your gateway URL to see live readings
        </h2>
        <p className="mt-2 max-w-lg text-[14px] leading-relaxed text-ink-2">
          This dashboard has no readings of its own. It shows what your meter gateway sends,
          so nothing appears until a gateway is connected.
        </p>

        <ol className="mt-6 space-y-4 text-[14px] text-ink-2">
          <li className="flex gap-3">
            <span className="font-mono text-[13px] text-faint">1</span>
            <span>
              Open <strong className="font-semibold text-ink">Settings</strong> and paste the gateway
              address into <strong className="font-semibold text-ink">Gateway URL</strong>. Use{' '}
              <code className="font-mono text-[12.5px]">ws://</code> or{' '}
              <code className="font-mono text-[12.5px]">wss://</code> for a WebSocket stream, or{' '}
              <code className="font-mono text-[12.5px]">http://</code> to poll a JSON endpoint.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-[13px] text-faint">2</span>
            <span>
              To set it for every browser, put it in{' '}
              <code className="font-mono text-[12.5px]">.env.local</code> as{' '}
              <code className="font-mono text-[12.5px]">VITE_GATEWAY_URL=…</code> and restart the app.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-[13px] text-faint">3</span>
            <span>The gateway sends one JSON message per reading, in the format shown here.</span>
          </li>
        </ol>

        <button
          type="button"
          onClick={onOpenSettings}
          className="mt-7 inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-ink px-4 py-2.5 text-[13.5px] font-medium text-white hover:bg-ink-2"
        >
          Add gateway URL <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <div>
        <p className="eyebrow mb-2">Expected message</p>
        <PayloadExample />
        <p className="mt-2 text-[12px] leading-relaxed text-muted">
          Units: V, A, kW, kVAR, kVA, kWh, % and Hz. Voltage and current are required for each
          phase. The rest are optional, and missing powers are calculated from what is sent.
        </p>
      </div>
    </section>
  );
};
