# Figma Design Prompt — 3D Lunar Rover Background (Mouse-Follow Rotation)

**Project:** Mission Copilot — SIH 2026  
**Context:** Background scene for the Mission Control Dashboard / Terrain View. A stylized 3D lunar rover sits on the moon surface and tilts/yaws as the mouse moves. UI panels (telemetry, gauges, chat) float on top as frosted glass overlays so the rover stays visible behind the controls.

---

## Core Concept

One full-bleed Figma frame: **deep-space sky above, cratered moon surface below, rover in the center.** The rover does not stay static — it rotates slightly based on where the mouse is on screen (yaw left/right, pitch forward/back, subtle roll). Because Figma cannot run live JavaScript, design this as **5 prototype states** linked with Smart Animate on `On hover` / `Mouse move` triggers, so the reviewer can feel the motion.

---

## Frame Specs

- **Size:** 1440 × 900 (desktop); also design 834 × 1194 tablet variant
- **Background layers (back to front):**
  1. Sky — deep space gradient (#05070a → #121a24), faint stars, subtle horizon glow at bottom
  2. Moon surface — charcoal regolith with crater rims, dust texture, long soft shadows from a single sun source (top-left)
  3. Rover group — centered, slightly toward viewer
  4. UI Glass Panel — frosted glass overlay (bottom or sides), semi-transparent, holds telemetry cards

---

## Rover Design (3D illustration style)

Build the rover as a grouped object with these parts, each on its own layer so you can rotate sub-parts in prototype states:

- **Body** — metallic white/grey chassis, angled slightly toward camera
- **Wheels (×6)** — black with tread detail, white hubs; in tilted states, front wheels dip/lift
- **Mast & camera** — vertical mast with camera head and small lens
- **Solar panel / thermal foil** — gold reflective panel on one side
- **Navigation lights** — small red dots front and back
- **Shadow** — soft drop shadow beneath the rover on the moon surface

---

## Mouse-Follow Rotation States (Smart Animate)

Create 5 variants of the rover group. Link them in prototype mode so dragging the mouse across the frame cycles through them.

| State | Mouse Position | Rover Behavior |
|---|---|---|
| **Idle** | Center | Rover faces forward, level, no tilt |
| **Left** | Left third | Rover yaws slightly left (~10–15°), body rolls left, front-left wheel appears lower |
| **Right** | Right third | Rover yaws slightly right (~10–15°), body rolls right, front-right wheel lower |
| **Up** | Top third | Rover tilts back (pitch up ~8°), as if climbing a crater rim; front wheels lift |
| **Down** | Bottom third | Rover tilts forward (pitch down ~8°), as if descending; front wheels dip |

**Prototype connections:** Add invisible hotspot frames or use `On hover` on the full background frame to transition between states with Smart Animate (ease-out, 300–500ms). Add a note for the developer: *"Implement real 3D mouse-tracking in Three.js — rotate rover on X/Z axis based on cursor distance from center."*

---

## UI Overlay (Frosted Glass)

Place on top of the rover background so telemetry is readable but the rover stays part of the scene:

- **Glass panel:** rgba(10, 14, 20, 0.6), backdrop blur, 1px border #1f2a37, rounded corners 16px
- **Contents (choose placement):** bottom-left HUD or top-right status strip
  - Connection dot + text (Connecting… / Live)
  - Grid position, tilt angle, path progress
  - Wheel slip % (green → amber → red)
  - Soil type chip (SOFT / MEDIUM / FIRM)
  - System mode chip (NOMINAL / COOL_DOWN / HIBERNATION / HAZARD_BYPASS)

---

## Color Tokens

| Token | Value | Use |
|---|---|---|
| Deep space | #05070a | Sky background |
| Moon surface | #1a2432 / #223040 | Regolith, craters |
| Rover body | #d4cfc8 | Chassis |
| Thermal foil | #c9a84c | Solar panel / gold foil |
| Wheel | #333333 | Tires |
| Hub | #888888 | Wheel centers |
| Nav light | #ff5d5d | Red navigation lights |
| Glass overlay | rgba(10,14,20,0.6) | UI panel background |
| Glass border | #1f2a37 | Panel border |
| Text primary | #e6edf3 | HUD labels |
| Text muted | #4a5a6a | HUD hints |
| Slip good | #33d17a | Slip < 20% |
| Slip warn | #ffb03a | Slip 20–40% |
| Slip bad | #ff5d5d | Slip > 40% |

---

## Typography

- **Headlines:** Plus Jakarta Sans or Inter, bold
- **Data values:** JetBrains Mono (monospace) — telemetry numbers, timestamps
- **Labels:** Inter, medium, small (10–12px)
- **Icons:** Material Symbols Outlined

---

## Figma File Structure

```
Page: Rover Background
├─ Frame: Background 1440 × 900
│   ├─ Sky layer
│   ├─ Moon surface layer
│   ├─ Rover group (main component)
│   │   ├─ Body
│   │   ├─ Wheels (×6)
│   │   ├─ Mast & camera
│   │   ├─ Solar panel
│   │   └─ Shadow
│   └─ UI Glass Panel (overlay)
├─ Component: Rover States (variant set)
│   ├─ Idle
│   ├─ Left
│   ├─ Right
│   ├─ Up
│   └─ Down
└─ Page: Prototype
    └─ Background frame with Smart Animate links between states
```

---

## Developer Handoff Note

> "The rover background is a 3D scene (recommend Three.js). Rover rotates on yaw/pitch based on mouse position relative to screen center. Figma file contains 5 key states (Idle, Left, Right, Up, Down) with Smart Animate transitions for stakeholder review. Implement continuous rotation: mouse left → yaw left, mouse right → yaw right, mouse up → pitch up, mouse down → pitch down."

---

Save this file at: `C:\Users\ASUS\Desktop\SIH_2026\FIGMA_ROVER_BACKGROUND_PROMPT.md`

Copy and paste this into Figma (or a Figma AI plugin) to generate the rover background design.