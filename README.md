# Pragyan

**AI-Powered Lunar Rover Autonomous Navigation & Telemetry Mission Copilot**

Pragyan is a full-stack lunar rover simulation, telemetry monitoring, anomaly detection, and autonomous decision-support platform. It combines real lunar elevation data (DEM), Bekker-Wong terramechanics, A\* pathfinding, an online NumPy GRU model, Isolation Forest anomaly detection, and an optional NVIDIA NIM (LLaMA-3.3-70B) AI Copilot with an interactive 3D Three.js frontend.

[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-0.188-000000?logo=three.js&logoColor=white)](https://threejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [API Reference](#api-reference)
- [3D Terrain Viewer Controls](#3d-terrain-viewer-controls)
- [Lunar DEM Data](#lunar-dem-data)
- [Deployment (Render)](#deployment-render)
- [Further Documentation](#further-documentation)
- [Contributing](#contributing)
- [License](#license)

---

## Features

- **Lunar DEM Processing (`dem_processor.py`)** — Loads GeoTIFF elevation data (`data/dem.tif`) via `rasterio`, resamples to a `128x128` grid (configurable), computes slope using geographic pixel spacing, and generates a deterministic `SOFT` / `MEDIUM` / `FIRM` regolith soil map. Automatically falls back to a synthetic crater DEM if `data/dem.tif` is missing.
- **Bekker-Wong Terramechanics (`lunar_physics.py`)** — Models wheel-regolith interaction under lunar gravity ($1.62\,\text{m/s}^2$) including sinkage depth, slip ratio, and traversal cost.
- **A\* Pathfinding (`pathfinding.py`)** — Computes safe rover paths over the physics-based cost grid and supports emergency replanning with a tightened `15°` slope limit.
- **Online Terrain GRU RNN (`terrain_rnn.py`)** — Zero-dependency pure-NumPy GRU (`hidden_size=16`) that learns residual traversal cost corrections online from live telemetry, with periodic experience replay every 50 ticks.
- **Anomaly Detection (`anomaly_detector.py`)** — Pre-trained scikit-learn **Isolation Forest** + `StandardScaler` scoring live telemetry values and deltas to flag abnormal rover behavior.
- **FDIR & AI Mission Copilot (`agent.py`)** — Automated Fault Detection, Isolation, and Recovery switching rover modes (`NOMINAL`, `COOL_DOWN`, `HIBERNATION`, `HAZARD_BYPASS`), backed by an NVIDIA NIM (`meta/llama-3.3-70b-instruct`) agent with tool calling and a deterministic local fallback when no API key is set.
- **Fault Injection (`telemetry.py`)** — Live demo fault triggers for `motor_temp_spike`, `battery_drain`, `comms_dropout`, and `tilt_spike`.
- **Interactive Web Interface (`code/`)** — React 19 + TypeScript + Vite + Tailwind CSS v4 mission control UI featuring a 3D rover view, live WebSocket telemetry, fault injection, AI copilot chat, and a standalone Three.js terrain viewer (`code/public/terrain.html`).

---

## Architecture

```text
                    +----------------------------------+
                    |   Frontend (code/ - React + TS)  |
                    |  Mission Control UI + Rover 3D   |
                    |  Standalone Terrain View (3D)    |
                    +----------------+-----------------+
                                     |
                          REST API + WebSocket
                         (/api/*, /ws/telemetry)
                                     |
                    +----------------v-----------------+
                    |     Backend (backend/main.py)    |
                    |             FastAPI              |
                    +---+--------+--------+--------+---+
                        |        |        |        |
            +-----------+   +----+   +----+   +----+-----------+
            |               |        |        |                |
            v               v        v        v                v
      DEM Processor   Bekker-Wong  A* Path  Online GRU    Isolation Forest
      (rasterio)      Physics      Finder   (NumPy RNN)   Anomaly Detector
            |               |        |        |                |
            +---------------+--------+--------+----------------+
                                     |
                          +----------v----------+
                          |  AI Agent (agent.py)|
                          |  NVIDIA NIM / Mock  |
                          +---------------------+
```

---

## Project Structure

```text
Pragyan/
├── backend/
│   ├── main.py                 # FastAPI app, REST endpoints, WebSocket loop, FDIR
│   ├── telemetry.py            # Rover telemetry simulator & fault injection
│   ├── dem_processor.py        # GeoTIFF DEM loader, slope & soil cost grid
│   ├── lunar_physics.py        # Bekker-Wong terramechanics model
│   ├── pathfinding.py          # A* pathfinding over physics cost grid
│   ├── terrain_rnn.py          # Pure-NumPy online GRU RNN
│   ├── anomaly_detector.py     # Isolation Forest anomaly detector
│   ├── agent.py                # NVIDIA NIM (LLaMA-3.3-70B) agent + fallback
│   ├── generate_test_dem.py    # Synthetic crater DEM generator (fallback)
│   ├── models/                 # Saved Isolation Forest & scaler (.joblib)
│   └── requirements.txt        # Python dependencies
├── code/                       # React 19 + TypeScript + Vite + Three.js frontend
│   ├── src/
│   │   ├── App.tsx             # Main mission control dashboard & WebSocket client
│   │   ├── Rover.tsx           # Interactive 3D rover component
│   │   ├── MissionSections.tsx # Capabilities, modes, safety & demo sections
│   │   └── main.tsx            # Entry point
│   ├── public/
│   │   └── terrain.html        # Standalone Three.js 3D terrain & overlay viewer
│   ├── package.json
│   └── vite.config.ts
├── data/
│   └── dem.tif                 # Included lunar DEM GeoTIFF (~6.4 MB)
├── ml/
│   └── README.md               # ML & data notes
├── check_dem.py                # CLI validator for custom GeoTIFF DEM files
├── render.yaml                 # Render deployment blueprint (backend + static site)
├── SYSTEM_ARCHITECTURE_AND_MODELS.md
├── LICENSE
└── README.md
```

---

## Quick Start

### Prerequisites

- **Python** 3.11+ (3.10+ supported locally; Render is pinned to `3.11.9`)
- **Node.js** 18+ and npm
- **Git**

### 1. Clone the Repository

```bash
git clone https://github.com/itshaurya055-glitch/Pragyan.git
cd Pragyan
```

### 2. Start the Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Backend URLs:
- API base: `http://127.0.0.1:8000`
- Health check: `http://127.0.0.1:8000/api/status`
- Interactive OpenAPI docs: `http://127.0.0.1:8000/docs`

### 3. Start the Frontend

In a second terminal:

```bash
cd code
npm install
npm run dev
```

By default, Vite serves the app on `http://localhost:8443` (or the port set in `PORT`).
To open the 3D terrain viewer directly, navigate to `/terrain.html` on the frontend server (e.g. `http://localhost:8443/terrain.html`).

### 4. Optional: Enable the AI Copilot

Without an API key, the agent runs automatically in deterministic local fallback mode. To enable live LLaMA-3.3-70B reasoning via [NVIDIA NIM](https://build.nvidia.com), create a `.env` file in the repository root:

```env
NVIDIA_API_KEY=nvapi-your-key-here
```

> `.env` is already listed in `.gitignore` and should never be committed.

---

## Configuration

### Backend Environment Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `DEM_PATH` | `../data/dem.tif` | Path to the GeoTIFF DEM file (falls back to synthetic crater DEM if missing) |
| `GRID_SIZE` | `128` | Resampled elevation/physics grid resolution (`GRID_SIZE × GRID_SIZE`) |
| `NVIDIA_API_KEY` | *(unset)* | Optional NVIDIA NIM API key for live AI Copilot reasoning |

### Frontend Environment Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | `http://127.0.0.1:8000` | Base HTTP URL for the FastAPI backend (WebSocket URL is derived automatically) |
| `PORT` | `8443` | Dev/preview server port |

**PowerShell example (custom DEM / grid size):**

```powershell
$env:DEM_PATH="../data/dem.tif"; $env:GRID_SIZE="128"; uvicorn main:app --reload --port 8000
```

---

## API Reference

### WebSocket

| Endpoint | Description |
| :--- | :--- |
| `WS /ws/telemetry` | Live telemetry stream (1 reading/sec) including battery, 4-wheel motor temps, tilt, slip, soil type, RNN correction, anomaly score, mode, and path progress |

### REST Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/status` | Health check, connected clients, active DEM source, grid size, agent status, RNN step count |
| `GET` | `/api/terrain` | Heightmap, soil map, and slip map payloads for rendering |
| `GET` | `/api/terrain/physics?row=64&col=64` | Full Bekker-Wong physics breakdown and RNN correction for a single cell |
| `GET` | `/api/rnn/state` | Online GRU learning metrics (before/after MAE, improvement %, step count) |
| `POST` | `/api/path` | Compute an A\* path (`start_row`, `start_col`, `goal_row`, `goal_col`) |
| `GET` | `/api/path` | Get the rover's currently active path and waypoint count |
| `GET` | `/api/mission_log?limit=50` | Recent anomaly log entries |
| `POST` | `/api/inject_fault` | Inject a fault (`motor_temp_spike`, `battery_drain`, `comms_dropout`, `tilt_spike`) |
| `POST` | `/api/mode` | Manually set rover mode (`NOMINAL`, `COOL_DOWN`, `HIBERNATION`, `HAZARD_BYPASS`) |
| `POST` | `/api/reset_battery` | Recharge battery to `95%`, clear active faults, and reset mode to `NOMINAL` |
| `POST` | `/api/agent/chat` | Send a message to the AI Mission Copilot |
| `GET` | `/api/agent/decisions` | Retrieve autonomous agent decision history |

### Example: Inject a Fault

```bash
curl -X POST http://127.0.0.1:8000/api/inject_fault \
  -H "Content-Type: application/json" \
  -d '{"fault_type": "motor_temp_spike", "target": "front_left", "magnitude": 2.0, "duration_ticks": 30}'
```

---

## 3D Terrain Viewer Controls

Available at `/terrain.html` (supports `?api=<backend-url>` when pointing at a remote backend):

| Action | Control |
| :--- | :--- |
| Set rover goal & compute A\* path | Click anywhere on the terrain mesh |
| Cycle overlays (Height → Slip → Soil → Learned) | On-screen overlay button |
| Height elevation overlay | Press `H` |
| Soil type overlay | Press `S` |
| Learned RNN residual cost overlay | Press `L` |

---

## Lunar DEM Data

A real lunar DEM (`data/dem.tif`, ~6.4 MB) is included in the repository so the project runs out of the box and deploys cleanly on Render.

To test or swap in your own regional GeoTIFF DEM (e.g., from the [USGS Astrogeology Astropedia Catalog](https://astrogeology.usgs.gov/search)), validate it first:

```bash
python check_dem.py path/to/your_dem.tif
```

If `data/dem.tif` is removed or `DEM_PATH` points to a missing file, the backend automatically generates a synthetic crater DEM inside `backend/test_data/`.

---

## Deployment (Render)

This repository includes a [`render.yaml`](render.yaml) blueprint defining two services:

1. **`pragyan-backend`** — Python `3.11.9` web service (`rootDir: backend`), runs `uvicorn main:app --host 0.0.0.0 --port $PORT` with health check at `/api/status`.
2. **`pragyan-frontend`** — Static site (`rootDir: code`), builds with `npm ci && npm run build` and publishes `dist`.

Set `NVIDIA_API_KEY` (optional) on the backend and `VITE_API_URL` (your backend's public URL) on the frontend in the Render dashboard.

---

## Further Documentation

- [`SYSTEM_ARCHITECTURE_AND_MODELS.md`](SYSTEM_ARCHITECTURE_AND_MODELS.md) — Detailed mathematical formulation of Bekker-Wong terramechanics, GRU equations, and DEM processing
- [`ml/README.md`](ml/README.md) — Notes on telemetry fault modeling and anomaly data

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## License

This project is licensed under the [MIT License](LICENSE).
