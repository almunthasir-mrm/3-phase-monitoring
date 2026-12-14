# 3-Phase Energy Monitor

A web dashboard for a three-phase supply at the University of Kelaniya. It shows voltage, current, power, power factor, energy and THD for each phase, and it logs readings that go outside set limits.

The dashboard has no data of its own. It shows readings from a **meter gateway**, the device or service that reads the energy meter and sends the values out. Until a gateway URL is set, every page shows a setup screen.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

## Connect a gateway

You can set the gateway URL in either of two places:

1. **In the app:** open **Settings**, paste the address into **Gateway URL** and save. It is saved in that browser only.
2. **For every browser:** copy `.env.example` to `.env.local`, set `VITE_GATEWAY_URL`, then restart or rebuild:

   ```bash
   VITE_GATEWAY_URL=ws://192.168.1.50:8080/telemetry
   ```

   If a browser already has a URL saved in Settings, that saved URL is used instead.

The address decides how the app connects:

| URL starts with     | How it connects                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------- |
| `ws://`, `wss://`   | Opens a WebSocket. Each message is one reading. If the connection drops, it retries every 5 s. |
| `http://`, `https://` | Sends a `GET` for the latest reading at each poll interval (2 s by default, set in Settings). |

A page served over `https://` can only connect to `wss://` or `https://` gateways. An HTTP gateway on another host must send `Access-Control-Allow-Origin` (CORS) headers.

## Message format

Each WebSocket message, or each HTTP response, is one JSON object:

```json
{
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
    "L2": { "voltage": 229.8, "current": 16.7 },
    "L3": { "voltage": 232.1, "current": 20.1 }
  }
}
```

| Field                         | Unit          | Required                                       |
| ----------------------------- | ------------- | ---------------------------------------------- |
| `voltage` (line to neutral)   | V             | yes                                            |
| `current`                     | A             | yes                                            |
| `powerFactor`                 | 0–1           | no                                             |
| `activePower`                 | kW            | no; calculated from apparent power × PF        |
| `reactivePower`               | kVAR          | no; calculated from active and apparent power  |
| `apparentPower`               | kVA           | no; calculated as V × A / 1000                 |
| `energyToday`                 | kWh           | no                                             |
| `thdVoltage`, `thdCurrent`    | %             | no                                             |
| `frequency`                   | Hz            | no                                             |
| `timestamp`                   | ISO 8601 or Unix time | no; the time of arrival is used           |

A missing optional value shows as "—". A message without `phases.L1`, `L2` and `L3`, each with voltage and current, is rejected, and the app shows an error.

## What is stored

- Settings (gateway URL, limits, tariff, rated capacity) are kept in the browser's local storage.
- The power trend, the alarm log and the CSV export cover only the time since the page was opened. Up to 900 readings are kept. History across days needs the gateway, or a database behind it, to store it.
