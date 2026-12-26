# Figma Design Prompt — 3D Lunar Rover Background (Mouse-Follow Rotation)

**Project:** Mission Copilot — SIH 2026  
**Context:** Mission Control Dashboard / Terrain View

Build a full-bleed lunar scene in Figma Design. The sky fills the upper frame, cratered terrain fills the lower frame, and a stylized six-wheel rover sits near the center. Keep it visible behind a floating telemetry HUD. Use five discrete variants and Smart Animate to approximate mouse-follow rotation in the Figma prototype.

## Frames and layers

Create a **1440 × 900** desktop frame and an **834 × 1194** tablet frame. Name the page **Rover Background**. In each frame, use these layers from back to front:

1. **Sky:** Deep-space gradient from `#05070a` to `#121a24`, faint stars, and a subtle horizon glow.
2. **Moon surface:** Charcoal-blue regolith (`#1a2432` / `#223040`), crater rims, dust texture, and long soft shadows from a single upper-left light source.
3. **Rover:** Metallic white/gray chassis (`#d4cfc8`) angled slightly toward the viewer. Group the body, each of the black treaded wheels (`#333333` tires, `#888888` hubs), camera mast and lens, gold solar panel or thermal foil (`#c9a84c`), and small front/rear red navigation lights (`#ff5d5d`). Keep a soft ground shadow beneath the rover on its own layer.
4. **Telemetry HUD:** Position the overlay at the bottom or in the top-right. Use `rgba(10, 14, 20, 0.6)` with background blur, a 1 px `#1f2a37` border, and a 16 px corner radius. Include a connection indicator (Connecting… / Live), grid position, tilt angle, path progress, wheel slip %, soil type (SOFT / MEDIUM / FIRM), and system mode (NOMINAL / COOL_DOWN / HIBERNATION / HAZARD_BYPASS).

Use Inter or Plus Jakarta Sans for bold headlines, JetBrains Mono for values, Inter for labels, and Material Symbols Outlined-style icons. Set primary text to `#e6edf3`. The muted hint token is `#4a5a6a`; use a lighter tone where needed for accessible text contrast. Slip colors: good (`#33d17a`) below 20%, warning (`#ffb03a`) from 20–40%, bad (`#ff5d5d`) above 40%.

## Rover States component set

Use the same layer names and hierarchy in all variants so Smart Animate can match their parts.

| Variant | Cursor zone | Pose |
| --- | --- | --- |
| Idle | Center | Forward-facing, level |
| Left | Left third | Yaw left 10–15°, roll left; front-left wheel appears lower |
| Right | Right third | Yaw right 10–15°, roll right; front-right wheel appears lower |
| Up | Top third | Pitch up about 8°; front wheels lift |
| Down | Bottom third | Pitch down about 8°; front wheels dip |

Create a **Prototype** page with the desktop and tablet scenes. Route pointer entry using non-overlapping invisible hotspot frames and **Mouse enter** or **While hovering** interactions. Use the center third as the Idle target, and resolve corner overlaps consistently by assigning each corner to a single zone. For direct movement between zones, include the same hotspot layout in each prototype state. Keep the HUD above the hotspots. Use **Smart Animate**, ease-out, 300–500 ms. The Figma prototype illustrates five key poses rather than tracking the pointer continuously.

## Developer handoff

> Use Three.js for the production rover scene. Compute cursor position relative to the scene center and map horizontal movement to yaw and subtle roll, and vertical movement to pitch. Moving left/right yaws the rover left/right; moving up/down pitches the rover up/down. The five Figma states are reference poses, not a limit on the web implementation.

Copy this prompt into Figma Design or a compatible Figma AI plugin. To keep it at the requested Windows location, save a copy as `C:\Users\ASUS\Desktop\SIH_2026\FIGMA_ROVER_BACKGROUND_PROMPT.md`.
