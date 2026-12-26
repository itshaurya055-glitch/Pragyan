# Mission Copilot — Tallyfold v1 design handoff

**Target:** ASTRO–LIGHT / Mission Copilot, SIH 2026  
**Reference:** Tallyfold v1 landing page (`D:\Downloads\tallyfold-v1`). The local template was not available to Figma Make; the implementation uses the supplied page structure, token values, and component descriptions.

## Figma Design setup

1. **Design System:** Create light (Mission Control) and dark (Space Ops) variable modes. Use the `--bg`, `--panel`, `--text`, `--muted`, `--soft`, `--line`, `--line-soft`, `--tick`, `--accent`, `--accent-bg`, `--btn`, `--btn-text`, `--btn-hover`, and `--focus` roles from `src/index.css`. Add green, amber, red, and purple status colors. Set Inter for UI and Geist Mono for telemetry. Use a 12-column grid, 12 px gaps, and a 1360 px shell.
2. **Components:** Create panel frames with instrument corner ticks. Include buttons (main, ghost, small), tags, capability cards, quote cards, avatars, tabs, metric figures, result rows, FAQ items, and telemetry HUD variants.
3. **Screens:** Design on 1440 × 1024, 1024 × 768, and 640 × 960 frames. Keep the order below. Adapt the results table into cards on phones and stack the HUD under the rover viewport where needed.
4. **Prototype:** Link the theme, modes, FAQ, and the five rover poses. See [Rover Background Prompt](FIGMA_ROVER_BACKGROUND_PROMPT.md) for cursor zones and Smart Animate settings. Table and phone card layouts are responsive alternatives; use separate frames to show each in Figma.

## Screen order

| Section | Content |
| --- | --- |
| Landing | ASTRO–LIGHT navigation, “Track the rover. Flag what's off.”, Sync AI Copilot, terrain replay, corner-tick Three.js viewport, frosted telemetry, supported data sources |
| Capabilities | DEM Loader, Bekker–Wong Physics, A* Pathfinding, GRU RNN, Anomaly Detector, AI Copilot |
| Modes | Nominal, Cool Down, Hibernation, Hazard Bypass; trigger, response, example operator quote |
| Fault & Safety | FDIR illustration, thresholds, audit trail, and fault injection with target, magnitude, and duration |
| Mission Results | Six before/after example results, two story cards, mission log and CSV export |
| FAQ | DEM files, training, anomalies, exports, and operation without NVIDIA NIM |
| Demo | Work email, “Pick a time” preview, testimonial |
| Footer | Product, Modes, Safety, Company, legal and credit |

## Prototype vs. production

The Make preview uses the local Three.js rover model, continuous pointer-driven yaw/pitch/roll, and five named poses. All telemetry, mission results, FDIR responses, and copilot messages are simulated. The email and time picker are local demonstration controls, not an actual booking service. No NASA data ingestion, trained model, signed logging service, booking service, or external rover connection is included.

Copy this handoff into Figma Design or a compatible plugin. Save a Windows copy as `C:\Users\ASUS\Desktop\SIH_2026\FIGMA_TALLYFOLD_ROVER_DESIGN_BRIEF.md` if needed.
