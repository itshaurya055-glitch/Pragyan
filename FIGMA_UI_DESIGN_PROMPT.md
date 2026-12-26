# Figma UI Design Prompt — Mission Copilot (SIH 2026)

**Purpose:** Design the UI for Mission Copilot, an AI-powered lunar rover autonomous navigation & telemetry platform built for Smart India Hackathon 2026. Use this prompt as the brief for a Figma file (desktop-first, with tablet breakpoint) — either for a human designer or as context for a Figma AI plugin.

---

## 1. Project Context (read this first)

Mission Copilot is a full-stack simulation and monitoring platform for a lunar rover (Pragyan, Chandrayaan-4 Surface Ops). Key capabilities:

- **Real NASA DEM terrain** (LRO LOLA) rendered as interactive 3D mesh with rover animation
- **Bekker-Wong terramechanics physics** — wheel sinkage, slip ratio, traversal cost on lunar regolith
- **A* pathfinding** — routes around slopes >25° and impassable soft soil
- **Online GRU RNN** — learns terrain traversal cost corrections live during the mission
- **Random Forest anomaly detector** — flags motor overheat, battery drain, comms dropout, tilt hazard
- **NVIDIA NIM / LLaMA-3 AI Copilot** — autonomous fault reasoning, replanning, mode changes
- **Live WebSocket telemetry** — battery, 4 wheel motor temps, tilt, wheel slip, comms signal (1 Hz)
- **Fault injection** — one-click demo faults for hackathon judging
- Two existing views: (a) React telemetry dashboard with warm light "ASTRO-LIGHT" theme, (b) dark space-themed Three.js terrain HUD

**Operator persona:** Mission control operator at a ground station (IST clock, Chandrayaan-4 branding). Desktop mission console; tablet secondary.

---

## 2. Screens to Design

Design these as **Figma frames** (1440 × 1024 desktop primary; 834 × 1194 tablet secondary). Use **Auto Layout** everywhere, and build every repeated UI piece as a **main component with variants**.

### Screen A — Mission Control Dashboard (default landing)
Shell layout:
- **Left sidebar** (collapsible: 64px icon-only ↔ 240px expanded). Items: Dashboard, Telemetry, Sensor Array, Mission Log, [divider], Fault Injection, AI Copilot, RNN State. Active item highlighted orange; hover cream; badges "NEW" on RNN.
- **Top header** (sticky, 64px): mission title "CHANDRAYAAN-4 • ASTRO-LIGHT SURFACE OPS", IST live clock, connection status pill (LIVE / OFFLINE), mode chip (NOMINAL / COOL_DOWN / HIBERNATION / HAZARD_BYPASS), "Radar Scan" + "Operator Active" buttons, language pill (EN).
- **Welcome banner** (warm gradient): "Welcome back, astro-light" + mission completion progress (89%) + "Sync AI Copilot" CTA.
- **Metrics grid** (4 × 2 cards): Ticks Processed, FL Motor Temp, Waypoints Queued, Anomalies Logged, Battery %, Wheel Slip, Comms Signal, IMU Vibration Z. Each card: big value, small label, color-coded left border + icon, small status badge.
- **Anomaly alert banner** (only visible when fault detected): red left border, score + contributing feature + source, "Dismiss" button. Auto-hides after 8s.

**Tab row** under banner: Dashboard | Telemetry | Sensors | Mission Log (pill toggle, orange active state).

Tab contents (dashboard default):
- **AI Copilot card**: online status dot, edge latency / model engine / path confidence mini-stats, chat feed (AI/user bubbles, timestamps, optional sensor-snapshot image), quick-prompt chips ("What is current status?", "Explain last anomaly", "Is path safe?", "Recommend action"), input field + voice mic toggle.
- **Recent FDIR decisions table**: OBT tick, title (e.g. "Bypass Crater Rim Edge"), reasoning, nominal status chip.

### Screen B — 3D Terrain Navigation View
Dark space theme (#05070a deep space, fog). This frames the Three.js canvas:
- **Canvas** fills the frame; overlay HUD top-left (glass panel, rgba(10,14,20,0.88), backdrop blur):
  - Connection dot + text (Connecting… / Live telemetry connected)
  - Grid position, Tilt (DEM slope), Path progress (X / N)
  - Wheel slip % with green→orange→red progress bar
  - Soil type (SOFT red / MEDIUM amber / FIRM green)
  - Physics sinkage (cm)
  - Anomaly status, System mode, RNN correction (±value), RNN improvement %, DEM elevation range
- **Controls** bottom-left HUD: "Clear path" button, "Overlay: Height / Slip / Soil / RNN" cycle button (hotkey hints H/S/L), click-to-set-goal hint.
- **Rover goal marker** (red emissive sphere) appears after double-click; path line (green) drawn from rover to goal via A*.

### Screen C — AI Copilot Chat (standalone / side panel)
- Conversation list with AI (bolt avatar, orange soft bg) and user (person avatar, primary gradient bg) bubbles.
- AI bubbles may include a sensor snapshot image with caption ("LIDAR Slice #891").
- Typing indicator ("Synthesizing response…"), quick-prompt chips row, text input, voice recording toggle ("Listening…" state).
- Fallback dictionary responses shown when backend is offline.

### Screen D — Sensor Array & Fault Injection
- Four wheel motor temp gauges (circular dial gauges, 0–100°C, orange ring), per-wheel labels (FL/FR/RL/RR).
- Chassis pitch/roll/tilt readouts, battery voltage chart (sparkline), comms signal strength bar.
- **Fault Injection panel**: buttons for Motor Temp Spike, Battery Drain, Comms Dropout, Tilt Hazard — each with target selector + magnitude slider + duration ticks, "Inject" button. Confirmation toast after inject.
- Battery reset / solar recharge button.

### Screen E — Mission Log & FDIR Decisions
- Reverse-chronological log table: OBT tick, ISO timestamp, event type, severity chip, auto-resolved vs manual.
- Decision history cards: action taken, reasoning, before/after telemetry snapshot.

### Screen F — States & Edge Cases
- **Disconnected/Offline**: backend unreachable banner, retry button, cached last-known telemetry shown stale.
- **No path found**: terrain view alert ("Area too steep or soft soil impassable — try elsewhere").
- **Empty mission log**: "No anomalies logged" illustration + hint.
- **Critical fault**: full-screen red alert overlay with auto-hibernate recommendation from AI Copilot.

---

## 3. Design System (Figma Styles & Variables)

### Color Tokens
Define as Figma color variables/styles, with **Light** (dashboard) and **Dark** (terrain view) modes:

| Token | Light (Dashboard) | Dark (Terrain HUD) | Usage |
|---|---|---|---|
| bg-base | #fdf8f2 (warm cream) | #05070a (deep space) | Page background |
| bg-sidebar | #ffffff | #0a0e16 | Sidebar surface |
| bg-card | #ffffff | #121a24 | Cards / panels |
| bg-muted | #f8f4ef | #1a2432 | Subtle fills |
| text-primary | #1c1917 | #e6edf3 | Headlines / labels |
| text-secondary | #57534e | #b7c2cd | Secondary text |
| text-muted | #a8a29e | #4a5a6a | Captions / hints |
| primary | #f97316 (orange) | #4da3ff (bright blue) | Brand, active states, accents |
| primary-soft | #fff7ed | rgba(77,163,255,0.15) | Active chip fills |
| primary-light | #fed7aa | — | Light accents |
| status-nominal | #22c55e | #33d17a | OK / live |
| status-warning | #f59e0b | #ffb03a | Caution |
| status-critical | #ef4444 | #ff5d5d | Anomaly / fault |
| border-card | #ede8e3 | #1f2a37 | Card borders |
| border-light | #e8e0d8 | #1f2a37 | Dividers |

**Accent card borders:** blue #3b82f6, pink #ec4899, teal #14b8a6, purple #a855f7, green #22c55e.

### Typography (Google Fonts — add to Figma as local styles)
- **Headlines:** Plus Jakarta Sans (500–800)
- **Body:** Inter (400–700)
- **Mono/data:** JetBrains Mono (telemetry values, timestamps, OBT ticks, labels)
- **Icons:** Material Symbols Outlined (variable font, FILL 0, wght 400)

### Spacing & Radius
- 4px base grid; padding tokens: 8 / 12 / 16 / 20 / 24 / 28
- Border radius: sm 6px, md 10px, lg 12px, xl 16px, 2xl 24px, full 9999px
- Shadows: sm (0 1px 3px rgba(0,0,0,0.06)), md (0 4px 12px rgba(0,0,0,0.08)), lg (0 8px 24px rgba(0,0,0,0.10))

### Components to build (with variants)
1. **MetricCard** — value, label, unit, accent color (blue/pink/teal/purple/orange/green), status badge (nominal/active/sched/offers), hover state, compact/expanded size.
2. **DialGauge** — circular progress ring (0–100%), value + unit, label, accent color, glow on/off.
3. **StatusPill** — LIVE (green), OFFLINE (red), mode chips (NOMINAL orange / COOL_DOWN amber / HIBERNATION red / HAZARD_BYPASS purple), connected/disconnected dot.
4. **ChatBubble** — role: AI vs user; with/without image attachment; loading skeleton state.
5. **PromptChip** — quick-send suggestions with leading icon.
6. **FaultButton** — fault type, target, magnitude, duration; default / hovered / active / injected states.
7. **TerminalLine** — timestamp, "›" prompt, monospace text, highlight (anomaly) variant.
8. **HUDReadout** — label + value + color-coded unit (for terrain HUD).
9. **OverlayToggle** — cycle button: Height / Slip / Soil / RNN with hotkey badge.
10. **AnomalyBanner** — dismissible alert with score, feature, source.
11. **SidebarNavItem** — icon + label + badge; default / active / hover / collapsed icon-only.
12. **WelcomeBanner** — gradient, tag, title, subtitle, progress bar, CTA.

### Icon set (Material Symbols)
dashboard, bar_chart, sensors, list_alt, warning, smart_toy, neurology, rocket_launch, radar, verified_user, space_dashboard, battery_charging_full, speed, cell_tower, graphic_eq, thermostat, timer, route, bolt, person, expand_more, language, open_in_new, insert_chart, auto_awesome, radio_button_checked, insomnia (for sleep/hibernate).

---

## 4. Interactions & Data States to Annotate

- **WebSocket connection pulse:** status dot animates when LIVE; red dot + retry when OFFLINE.
- **Mode color:** header status pill changes color by rover mode (NOMINAL green / COOL_DOWN orange / HIBERNATION red / HAZARD_BYPASS purple).
- **Anomaly banner:** appears 8s, red accent, auto-dismiss; also shows in terrain HUD top-left.
- **Fault injection:** clicking inject sends POST to `/api/inject_fault`; show toast "FAULT INJECTED: MOTOR_TEMP_SPIKE ON FRONT_LEFT".
- **Chat:** user bubble right-aligned orange gradient; AI bubble left-aligned muted bg; typing state shows pulsing "Synthesizing response…"; quick chips insert text into input.
- **Terrain overlays:** cycle through Height → Slip → Soil → Learned (RNN) with H/S/L hotkeys; slip bar color shifts green → amber → red past 20% / 40%.
- **Click-to-goal:** double-click terrain → red goal marker → green A* path line; if no path, show "No traversable path" alert.
- **Sidebar:** hover expands 64px → 240px; labels fade in/out.
- **Responsive:** 1440px desktop; collapse sidebar to icons on ≤900px; stack metrics grid 2-col on tablet.

---

## 5. Figma File Setup Instructions

1. Create file `Mission Copilot — SIH 2026 UI`.
2. **Local styles:** add all color, typography, effect (shadow), and layout grid styles from Section 3.
3. **Variables (optional but recommended):** `mode: light | dark` color mode for theme switching between dashboard and terrain views.
4. **Frames:**
   - `Dashboard 1440` (1440 × 1024)
   - `Terrain View 1440` (1440 × 1024, dark bg)
   - `Tablet 834` (834 × 1194)
   - `Components` reference frame
   - `States` reference frame (connected/disconnected/anomaly/fault modes)
5. Publish main components to a **Team Library** so screens stay consistent.
6. Name layers using the component names above; document auto-layout rules in frame descriptions.

---

## 6. Deliverable Checklist

- [ ] Design system page (colors, type, spacing, radius, shadows, icons)
- [ ] Component library page (all 12 components with variants)
- [ ] Screen A — Mission Control Dashboard (light theme)
- [ ] Screen B — 3D Terrain Navigation View (dark theme, HUD + canvas placeholder)
- [ ] Screen C — AI Copilot Chat
- [ ] Screen D — Sensor Array & Fault Injection
- [ ] Screen E — Mission Log & FDIR Decisions
- [ ] Screen F — Edge states (offline, no path, empty log, critical fault)
- [ ] Tablet breakpoint adaptation
- [ ] Prototype connections: sidebar nav → tab switches, anomaly banner dismiss, fault inject → alert, overlay cycle, chat send

---

## Notes for the Designer

- Keep the **warm light portal aesthetic** for the dashboard (cream/orange accents, inspired by Indian government internship portals) and **high-contrast dark space aesthetic** for the terrain HUD — this matches the existing codebase (`frontend/src/index.css` and `frontend/terrain.html`).
- Data is live (1 Hz WebSocket) — design for frequently changing numbers, not static mock data.
- Use real telemetry field names where helpful: `battery_pct`, `motor_temp.front_left`, `tilt_deg`, `wheel_slip_pct`, `comms_signal`, `soil_type`, `mode`, `anomaly.is_anomaly`, `rnn_correction`.
- This is a hackathon demo (Smart India Hackathon 2026): prioritize clarity, dramatic status changes (anomaly → AI response → replan), and fault-injection showmanship over enterprise polish.

Save this file at: `C:\Users\ASUS\Desktop\SIH_2026\FIGMA_UI_DESIGN_PROMPT.md`