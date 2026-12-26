# Figma Design Brief — Rover System (Mission Copilot) using Tallyfold Template

**Source template:** `D:\Downloads\tallyfold-v1` (Tallyfold v1 landing page)  
**Target:** Mission Copilot — SIH 2026 lunar rover telemetry & AI copilot platform  
**Design method:** Follow the Tallyfold template structure, design tokens, and component patterns exactly, re-skinned for the rover domain.

---

## 1. How Tallyfold Maps to the Rover System

Keep Tallyfold's page anatomy and swap the domain:

| Tallyfold section | Rover system equivalent | Notes |
|---|---|---|
| Header (logo, nav, theme, CTA) | Mission Control header | Logo: "ASTRO-LIGHT" or rover callsign; Nav: Dashboard, Telemetry, Sensors, Mission Log, AI Copilot; CTA: "Sync Copilot" or "Inject Fault" |
| Hero (big title, side panel, illustration, docs) | Hero: 3D rover on moon surface + live status | Rover background = the "hero illustration" (mouse-follow rotation); side panel = live telemetry readouts; docs = supported data sources (DEM, telemetry, RNN) |
| Product (card grid) | Capability cards | Physics engine, A* pathfinding, GRU RNN, anomaly detection, AI agent, DEM loader |
| Practices (tabs) | Rover modes / subsystems | Nominal, Cool Down, Hibernation, Hazard Bypass tabs |
| Security (illustration + ticks) | Fault & safety | FDIR system, anomaly types, encryption, audit log |
| Results (table → mobile cards) | Telemetry results / mission metrics | Before/after task table, anomaly resolution stats |
| FAQ (accordion) | Mission FAQ | How DEM works, fault injection, RNN learning, offline mode |
| CTA (signup + testimonial) | Demo / contact | Book a mission demo, operator testimonial |
| Footer | Footer | Mission ops links, legal, Illos-style credit |

---

## 2. Design System — Tallyfold Tokens, Re-skinned for Rover

Keep Tallyfold's token *structure*; change values where the rover domain calls for it.

### Colors (light theme = mission control light; dark theme = space dark)

| Token | Light (Mission Control) | Dark (Space Ops) | Tallyfold original |
|---|---|---|---|
| --bg | #f2f2ef (warm off-white) | #08090a (deep space) | #f2f2ef / #08090a |
| --panel | #ffffff | #101112 | #ffffff / #101112 |
| --text | #121212 | #ecece8 | #121212 / #ecece8 |
| --muted | #5a5a56 | #a2a29d | #5a5a56 / #a2a29d |
| --soft | #6c6c67 | #8a8a84 | #6c6c67 / #8a8a84 |
| --line | #deded8 | #24252a | #deded8 / #24252a |
| --line-soft | #ecece7 | #1a1b1e | #ecece7 / #1a1b1e |
| --tick | #9b9b95 | #55565b | #9b9b95 / #55565b |
| --accent | #1daf9c (teal) | #3fdec9 (bright teal) | #1daf9c / #3fdec9 |
| --accent-bg | #e1f2ee | #0e2824 | #e1f2ee / #0e2824 |
| --btn | #1daf9c | #3fdec9 | #1daf9c / #3fdec9 |
| --btn-text | #ffffff | #06201c | #ffffff / #06201c |
| --btn-hover | #0a8478 | #6ae8d7 | #0a6458 / #6ae8d7 |
| --focus | #1daf9c | #3fdec9 | #1daf9c / #3fdec9 |

**Status accents (rover-specific, added on top of Tallyfold):**
- Nominal / OK: #22c55e (green)
- Warning / Caution: #f59e0b (amber)
- Critical / Anomaly: #ef4444 (red)
- Hibernation / Sleep: #a855f7 (purple)

### Typography (exact Tallyfold stack)
- Sans: **Inter**, system-ui fallback
- Mono: **Geist Mono**, ui-monospace fallback
- Type scale (minor third from 15px):
  - --f-xs: 12px, --f-sm: 13.5px, --f-md: 15px, --f-lg: 18px, --f-xl: 21.6px, --f-2xl: 26px, --f-3xl: clamp(26px, 3vw, 37px), --f-4xl: clamp(30px, 4vw, 45px), --f-hero: clamp(38px, 6.4vw, 80px)

### Spacing (12px beat, exact Tallyfold)
- --g: 12px (grid gap)
- --p1: 12px, --p2: 24px, --p3: 36px, --p4: 60px, --p5: 96px
- --pad: clamp(12px, 2.4vw, 32px) (page padding)

### Components (Tallyfold classes, re-named for rover where needed)
- `.panel` — framed panel with **instrument corner ticks** (the signature Tallyfold look). Use on every card, section, and HUD block.
- `.grid` — 12-column grid, gap var(--g)
- `.pad` — padding var(--pad)
- `.btn`, `.btn-main`, `.btn-ghost`, `.btn-sm` — exact Tallyfold button styles
- `.mono` — Geist Mono, uppercase, small, letter-spaced (for labels, ticks, OBT ticks)
- `.tag` — accent-bg pill with accent text (for soil type, mode, fault type chips)
- `.card` — flex column, gap var(--p1), tag + h3 + illustration + go link
- `.head` — section header: mono kicker + h2 + description
- `.tablist` — practice/subsystem tabs (rover modes)
- `.results` — table that collapses to cards on phone (telemetry history)
- `.story` — quote card with big figure + person avatar
- `.cta` — call-to-action panel with form + testimonial
- `.tick` list — security/safety feature list with check marks

---

## 3. Screens to Design (Tallyfold Structure → Rover)

### Screen 1 — Hero / Landing (maps to Tallyfold Hero)
Layout: 12-column grid, shell max-width 1360px.

**Left column (span 8):** `.panel pad hero-title`
- Mono kicker: "Lunar Rover Autonomous Navigation & Telemetry"
- H1: "Track the rover. <span>Flag what's off.</span>" (span in muted)
- CTA buttons: `.btn-main` "Sync AI Copilot", `.btn-ghost` "Take the tour"

**Right column (span 4):** `.panel pad hero-side`
- Short paragraph about real NASA DEM + Bekker-Wong physics + GRU RNN
- `.watch` link: "Watch a terrain replay" — rover traversing a crater

**Full width (1 / -1):** `.panel hero-art`
- The **3D rover on moon surface** (mouse-follow rotation background). This replaces Tallyfold's Illos SVG with a rover illustration/3D render.
- Corner ticks on the panel frame it like an instrument.

**Bottom full width:** `.panel docs`
- "Reads the files a mission runs on" — list: DEM GeoTIFF, telemetry stream, RNN state, anomaly log, agent decisions

### Screen 2 — Capabilities (maps to Tallyfold Product)
Section head: mono "01 / Capabilities", h2 "One console for the whole surface ops."

6 cards in the Tallyfold product grid pattern (`.card`, `.tag`, `.art`, `.reads`, `.go`):
1. **DEM Loader** — tag: "Terrain"; NASA LRO LOLA elevation data, 128×128 physics grid
2. **Bekker-Wong Physics** — tag: "Terramechanics"; wheel sinkage, slip ratio, soil classes (SOFT/MEDIUM/FIRM)
3. **A* Pathfinding** — tag: "Navigation"; avoids slopes >25°, emergency replanning at 15°
4. **GRU RNN** — tag: "Learning"; online NumPy neural net, learns terrain cost corrections live
5. **Anomaly Detector** — tag: "Safety"; Random Forest, motor overheat, battery drain, comms dropout, tilt hazard
6. **AI Copilot** — tag: "NVIDIA NIM"; LLaMA-3 agent, replan, mode change, hibernate

Each card gets an illustration slot (rover/terrain icon) in `.art` and a `.go` link.

### Screen 3 — Rover Modes (maps to Tallyfold Practices / Tabs)
Section head: mono "02 / Modes", h2 "Operate in four system modes."

Tallyfold `.tablist` pattern: Nominal | Cool Down | Hibernation | Hazard Bypass

Each tab panel (`.panel tabpanel`):
- Left: mode description, what triggers it, what the rover does
- Right: `.desk-side` with a big `.figure` number (e.g., "25°" max slope, "75°C" motor limit) and a blockquote from an operator

### Screen 4 — Fault & Safety (maps to Tallyfold Security)
Section head: mono "03 / Safety", h2 "Fault Detection, Isolation & Recovery."

Left: `.panel s-art` — rover/fault illustration slot  
Right: `.panel pad s-copy`
- h2: "Client files stay private." → "Rover stays safe."
- Description: anomaly detection, FDIR, signed telemetry log
- `.ticks` list:
  - Motor overheat > 75°C flagged
  - Battery drain > 3%/min flagged
  - Comms dropout < 15% flagged
  - Tilt hazard > 30° flagged
  - AI agent autonomously replans
  - Every change recorded with operator and time

### Screen 5 — Mission Results (maps to Tallyfold Results)
Section head: mono "04 / Results", h2 "Hours back in busy season."

`.panel table-wrap` with `.results` table (Tallyfold table that becomes cards on phone):
Columns: Task | Before | With Mission Copilot | Result
Rows: Path replan, Anomaly review, Terrain analysis, Fault injection test, Battery reset, Comms reconnect

Right side: two `.panel pad story` cards with:
- Big `.figure` number (e.g., "64%" fewer review notes, "2.7×" more engagements)
- Blockquote from operator
- `.person` avatar with initials

### Screen 6 — FAQ (maps to Tallyfold FAQ)
Section head: mono "05 / FAQ", h2 "What operators ask us first."

`.panel faq` with Tallyfold `<details>` accordion pattern:
- How do I load a real DEM file?
- Is telemetry used to train the AI model?
- What happens when a figure doesn't tie?
- Can we export mission logs?
- Does it work without NVIDIA NIM?

### Screen 7 — Demo CTA (maps to Tallyfold CTA)
`.panel cta` with:
- h2: "Send one client file. We'll tie it out on the call." → "Run one rover mission. We'll replay it on the call."
- Signup form: work email input + "Pick a time" button
- Right: `.cta figure` with blockquote testimonial + `.person`

### Screen 8 — Footer (maps to Tallyfold Footer)
- Logo + one-line description
- Column links: Product, Modes, Safety, Company
- Legal line + credit

---

## 4. Rover-Specific Additions (on top of Tallyfold)

These are **not** in Tallyfold but belong in your rover system. Design them using Tallyfold's panel/token language:

### Rover Background (hero illustration replacement)
- Full-bleed or panel-contained: moon surface + 3D rover
- Mouse-follow rotation: 5 states (Idle, Left, Right, Up, Down) prototyped with Smart Animate
- Use `--illos-*` color roles if you import Illos-style SVG rover art; otherwise use the rover color palette:
  - Rover body: #d4cfc8
  - Thermal foil: #c9a84c
  - Wheels: #333333
  - Nav lights: #ff5d5d
  - Moon surface: #1a2432 / #223040
  - Deep space: #05070a

### Telemetry HUD Overlay (frosted glass panel over the rover background)
- `.panel` with backdrop blur, semi-transparent bg
- Connection dot + status (LIVE / OFFLINE)
- Grid position, tilt, path progress
- Wheel slip % (green → amber → red bar)
- Soil type chip (`.tag`)
- System mode chip (`.tag`)

### Fault Injection Panel
- Buttons for Motor Temp Spike, Battery Drain, Comms Dropout, Tilt Hazard
- Each with target + magnitude + duration
- Tallyfold `.btn` styles, `.btn-ghost` default, `.btn-main` for inject

---

## 5. Figma File Setup (following Tallyfold)

1. **Page: Design System** — color variables (light/dark modes), typography styles (Inter + Geist Mono), spacing scale, corner-tick panel component, button variants
2. **Page: Components** — main components with variants: Panel, Button, Tag, Card, Story, Person, Tablist tab, Results table row, Figure stat
3. **Page: Screens** — frames at 1440 × 1024 desktop, 1024 × 768 tablet, 640 × 960 phone
   - Hero / Landing
   - Capabilities
   - Rover Modes (tabs)
   - Fault & Safety
   - Mission Results
   - FAQ
   - Demo CTA
   - Footer
4. **Page: Prototype** — Smart Animate links for: tab switching, accordion FAQ, table→mobile cards, rover rotation states, theme switch

---

## 6. Developer Handoff Note

> "Build this exactly like Tallyfold v1: semantic HTML, 12-column grid, `.panel` frames with CSS corner ticks, Inter + Geist Mono fonts, light/dark theme via `data-theme`, and the same token structure (`--bg`, `--panel`, `--text`, `--accent`, etc.). The rover background is a 3D scene (Three.js) with mouse-follow rotation; Figma contains 5 key states (Idle, Left, Right, Up, Down) with Smart Animate for review. All telemetry readouts use Geist Mono. Status colors: green nominal, amber warning, red critical, purple hibernation."

---

**Files created:**
- `C:\Users\ASUS\Desktop\SIH_2026\FIGMA_TALLYFOLD_ROVER_DESIGN_BRIEF.md` (this brief)
- `C:\Users\ASUS\Desktop\SIH_2026\FIGMA_ROVER_BACKGROUND_PROMPT.md` (rover background-specific prompt)
- `C:\Users\ASUS\Desktop\SIH_2026\FIGMA_UI_DESIGN_PROMPT.md` (original comprehensive brief)

Copy this brief into Figma (or a Figma AI plugin) to generate the rover system UI following the Tallyfold template design.