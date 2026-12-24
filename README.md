<h1 align="center"><img src="docs/images/banner.svg" width="100%" alt="GramSatya"></h1>

<p align="center"><b>গ্রামসত্য checks what a village council reports against what cheap solar sensors measure.</b></p>

<p align="center">
  <a href="https://gamsatya.vercel.app"><b>Live demo</b></a> ·
  <a href="docs/PROBLEM_STATEMENT.md">Problem statement</a> ·
  <a href="#run-it-locally">Run it</a>
</p>

<p align="center">
  <a href="https://github.com/devspideyy/gamsatya/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/devspideyy/gamsatya/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-black">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6">
  <img alt="ESP32" src="https://img.shields.io/badge/firmware-ESP32-e7352c">
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-green"></a>
</p>

![A village scorecard where the panchayat declared 100% but sensors measured far less](docs/images/scorecard.png)

## The problem

Gram Panchayats in India are ranked on numbers they mostly report themselves. A village can declare "all handpumps working" while half of them have failed, and officers have no cheap way to check. Funds then go to the best reporters, not the neediest villages.

## What GramSatya does

- **Compares declared with measured.** A village that claims more than 15 points above its sensors is flagged, and its data trust drops.
- **Makes edits visible.** Every reading is signed by the device and hash-chained, so changing an old number breaks the chain.
- **Sends money where the need is proven.** Budget is split by verified need, and part of it is held while a village's data trust is low.
- **Warns people in their own language.** When the river passes 4.5 m, a Bengali flood alert goes to the sirens automatically.

Prototype built for the BharatSeva state hackathon. **All villages, sensors and figures in the demo are simulated.**

## Try it in 2 minutes

Open the [live demo](https://gamsatya.vercel.app). The demo login is already filled in.

| Do this | What happens |
|---|---|
| Sign in as **Panchayat secretary** | Radhaganj declared 100%, but the sensors disagree, so it is flagged |
| **Submit this month's declaration** with honest figures | The flag clears and trust goes up |
| Open **Ledger** and click **Simulate tampering** | The chain breaks at the exact record that was edited |
| Open **Alerts** and click **Simulate storm surge** | The river gauge crosses the danger line and sends the alert by itself |
| Sign in as **District officer** and open **Funds** | The budget is split by verified need |

| Tampering is caught | Funds follow verified need |
|---|---|
| ![Ledger showing a broken chain](docs/images/ledger.png) | ![Fund allocation page](docs/images/funds.png) |

## How it works

```mermaid
flowchart LR
  S[ESP32 sensor node] -- "signed reading<br/>HMAC-SHA256" --> I["/api/ingest"]
  I --> L["Hash-chained ledger<br/>SHA-256"]
  L --> SC[Village scorecard]
  D[Monthly declaration] --> SC
  C["Citizen report<br/>photo, voice, GPS"] --> X{Cross-check<br/>with sensors} --> SC
  SC --> P[Panchayat: what to fix]
  SC --> B[Block: flags and audits]
  SC --> F[District: funds]
  SC --> Q[Public QR page]
  R[River gauge] -- crosses 4.5 m --> A[Flood alert]
```

**The score** is water 30%, streetlights 20%, sanitation 20%, water assets 15% and responsiveness 15%. Evidence decides how much each figure counts: sensor 100%, citizen 75%, declared only 45%.

| Part | Built with |
|---|---|
| App | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Maps | Leaflet and OpenStreetMap |
| Offline | Installable PWA; reports are saved on the phone and map tiles are cached |
| Languages | English, Bengali and Hindi, with voice reports |
| Hardware | ESP32 firmware for tank level, handpump flow and streetlights |
| AI (optional) | Built-in rules by default, or Ollama, Gemini or any OpenAI-compatible API |

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # ledger, device signature and scoring tests
```

No keys are needed. Copy `.env.example` to `.env.local` to set a device secret or an AI provider.

**Send readings without hardware** while the app is running:

```bash
node scripts/device-sim.mjs --url http://localhost:3000 --sensor radhaganj-handpump-1
node scripts/device-sim.mjs --bad-signature     # shows a rejected reading
```

**With a real ESP32:** open `firmware/esp32_node/esp32_node.ino` in the Arduino IDE, set the Wi-Fi details, `SERVER_URL`, `DEVICE_SECRET` and `SENSOR_ID`, then upload.

## Project layout

```
app/          pages and API routes (ingest, device-test, insights)
components/   scorecard, maps, incident board, voice input
lib/          scoring, simulation, ledger, device signatures, AI providers
firmware/     ESP32 sensor node
scripts/      device simulator
tests/        ledger, ingest and scoring tests
docs/         problem statement and screenshots
```

## Current limits

- App state is kept in the browser and device readings in server memory. A pilot would need a database such as Postgres.
- All devices share one signing secret, and old signed readings are not yet blocked from being sent again. A pilot needs a key per device and a freshness check.
- The LoRa and siren steps are simulated in this repo.

## Author

Built by **Debaditya Majumder** ([@devspideyy](https://github.com/devspideyy)). Licensed under [MIT](LICENSE).
