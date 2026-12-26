import { useEffect, useRef, useState } from 'react'
import type { FormEvent, PointerEvent as ReactPointerEvent } from 'react'
import { Rover } from './Rover'
import type { Look, Pose } from './Rover'
import { Brand, Capabilities, Demo, Faq, Footer, Glyph, Modes, Results, Safety, capabilities, faults, modes, nav, sources } from './MissionSections'
import type { FaultRun, LogEntry } from './MissionSections'

const API_BASE = (import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000').replace(/\/$/, '')
const WS_URL = `${API_BASE.replace(/^http/, 'ws')}/ws/telemetry`
const MODE_KEYS = ['NOMINAL', 'COOL_DOWN', 'HIBERNATION', 'HAZARD_BYPASS'] as const
const FAULT_SPECS = [
  { fault_type: 'motor_temp_spike', target: 'front_left', scale: (v: number) => Math.max(0.5, v / 40) },
  { fault_type: 'battery_drain', target: 'battery', scale: (v: number) => Math.max(0.5, v) },
  { fault_type: 'comms_dropout', target: 'comms', scale: (v: number) => Math.max(0.5, (100 - v) / 30) },
  { fault_type: 'tilt_spike', target: 'imu', scale: (v: number) => Math.max(0.5, v / 15) },
] as const

type TelemetryReading = {
  tick: number
  timestamp: number
  battery_pct: number
  motor_temp: Record<string, number>
  tilt_deg: number
  comms_signal: number
  position: { x: number; y: number }
  active_fault_count: number
  mode: (typeof MODE_KEYS)[number]
  wheel_slip_pct: number
  grid_pos?: [number, number]
  path_progress?: { index: number; total: number }
  physics_slip?: number
  rnn_correction?: number
  soil_type?: string
  replan_requested?: boolean
  anomaly?: {
    is_anomaly: boolean
    anomaly_score?: number
    detected_by?: string
    top_contributing_features?: { feature: string; z_score?: number }[]
  }
}

type MissionLogApiEntry = {
  tick: number
  timestamp: number
  detected_by?: string
  mode?: string
  top_contributing_features?: { feature: string; z_score?: number }[]
}

const poses = {
  Idle: { yaw: 0, pitch: 0, roll: 0 },
  Left: { yaw: -13, pitch: 0, roll: -3 },
  Right: { yaw: 13, pitch: 0, roll: 3 },
  Up: { yaw: 0, pitch: 8, roll: 0 },
  Down: { yaw: 0, pitch: -8, roll: 0 },
} satisfies Record<string, Pose>
type Direction = keyof typeof poses

const controls: [Direction, string][] = [['Left', '←'], ['Up', '↑'], ['Idle', '◎'], ['Down', '↓'], ['Right', '→']]
type Overlay = { kind: 'capability'; index: number } | { kind: 'demo'; email: string }
type ChatMessage = { role: 'user' | 'assistant'; content: string; tools?: string[] }
const QUICK_PROMPTS = ['Where is the rover?', 'Slope & soil here?', 'Path status?'] as const

function modeIndex(name?: string) {
  const index = MODE_KEYS.indexOf((name ?? '').toUpperCase() as (typeof MODE_KEYS)[number])
  return index >= 0 ? index : 0
}

export default function App() {
  const [direction, setDirection] = useState<Direction>('Idle')
  const [pose, setPose] = useState<Pose>(poses.Idle)
  const [terrainMissing, setTerrainMissing] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try { return localStorage.getItem('pragyan-theme') === 'light' ? 'light' : 'dark' }
    catch { return 'dark' }
  })
  const [connected, setConnected] = useState(false)
  const [telemetry, setTelemetry] = useState<TelemetryReading | null>(null)
  const [mode, setMode] = useState(0)
  const [run, setRun] = useState<FaultRun | null>(null)
  const [now, setNow] = useState(Date.now)
  const [log, setLog] = useState<LogEntry[]>(() => [{ date: new Date(), event: 'Session initialized', detail: 'Connecting to backend telemetry' }])
  const [overlay, setOverlay] = useState<Overlay | null>(null)
  const [copilotOpen, setCopilotOpen] = useState(false)
  const [copilotSize, setCopilotSize] = useState({ width: 460, height: 600 })
  const [copilotExpanded, setCopilotExpanded] = useState(false)
  const [copilotLoading, setCopilotLoading] = useState(false)
  const [copilotInput, setCopilotInput] = useState('')
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => [{
    role: 'assistant',
    content: 'Hi! Ask me about the rover position, grid coordinates, slope, soil type, or path progress.',
  }])
  const chatEndRef = useRef<HTMLDivElement>(null)
  const resizeOrigin = useRef<{ x: number; y: number; width: number; height: number } | null>(null)
  const [slot, setSlot] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const terrain = useRef<HTMLElement>(null)
  const look = useRef<Look | null>(null)
  const manual = useRef(false)
  const lastAnomalyTick = useRef<number | null>(null)
  const addLog = (event: string, detail: string) => setLog(entries => [{ date: new Date(), event, detail }, ...entries].slice(0, 200))

  function select(next: Direction) {
    resetLook()
    setDirection(next)
    setPose(poses[next])
  }

  function resetLook() {
    look.current = null
    terrain.current?.style.removeProperty('--scene-x')
    terrain.current?.style.removeProperty('--scene-y')
  }

  useEffect(() => {
    try { localStorage.setItem('pragyan-theme', theme) } catch { /* Theme still works in this session. */ }
  }, [theme])

  useEffect(() => {
    if (!overlay || dialog.current?.open) return
    dialog.current?.showModal()
  }, [overlay])

  useEffect(() => {
    if (copilotOpen) chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [chatMessages, copilotOpen, copilotLoading])

  // Load recent mission log entries from backend
  useEffect(() => {
    fetch(`${API_BASE}/api/mission_log?limit=30`)
      .then(res => res.ok ? res.json() : null)
      .then((data: { entries?: MissionLogApiEntry[] } | null) => {
        if (!data?.entries?.length) return
        const mapped: LogEntry[] = data.entries.map(entry => {
          const top = entry.top_contributing_features?.[0]
          const detail = top
            ? `Tick ${entry.tick} · ${top.feature}${top.z_score !== undefined ? ` (z=${top.z_score})` : ''} · ${entry.mode ?? 'NOMINAL'}`
            : `Tick ${entry.tick} · ${entry.detected_by ?? 'anomaly'} · ${entry.mode ?? 'NOMINAL'}`
          return { date: new Date(entry.timestamp * 1000), event: 'Anomaly detected', detail }
        })
        setLog(entries => [...mapped, ...entries].slice(0, 200))
      })
      .catch(() => { /* Backend unavailable; keep local session log. */ })
  }, [])

  // Live WebSocket telemetry stream
  useEffect(() => {
    let closed = false
    let retryTimer: number | undefined
    let socket: WebSocket | null = null

    function connect() {
      if (closed) return
      socket = new WebSocket(WS_URL)
      socket.onopen = () => {
        if (closed) return
        setConnected(true)
        setLog(entries => [{ date: new Date(), event: 'Backend connected', detail: WS_URL }, ...entries].slice(0, 200))
      }
      socket.onmessage = (event) => {
        if (closed) return
        try {
          const data = JSON.parse(event.data) as TelemetryReading
          setTelemetry(data)
          if (data.mode) setMode(modeIndex(data.mode))
          if (!manual.current && !look.current) {
            const pitch = Math.max(-18, Math.min(18, Math.round(data.tilt_deg * 0.5)))
            setPose(prev => prev.pitch === pitch && prev.yaw === 0 && prev.roll === 0 ? prev : { yaw: 0, pitch, roll: 0 })
          }
          if (data.anomaly?.is_anomaly && lastAnomalyTick.current !== data.tick) {
            lastAnomalyTick.current = data.tick
            const top = data.anomaly.top_contributing_features?.[0]
            const detail = top
              ? `Tick ${data.tick} · ${top.feature}${top.z_score !== undefined ? ` (z=${top.z_score})` : ''} · ${data.mode}`
              : `Tick ${data.tick} · ${data.anomaly.detected_by ?? 'anomaly'} · ${data.mode}`
            setLog(entries => [{ date: new Date(data.timestamp * 1000), event: 'Anomaly detected', detail }, ...entries].slice(0, 200))
          }
        } catch { /* Ignore malformed frames. */ }
      }
      socket.onclose = () => {
        if (closed) return
        setConnected(false)
        retryTimer = window.setTimeout(connect, 2000)
      }
      socket.onerror = () => socket?.close()
    }

    connect()
    return () => {
      closed = true
      if (retryTimer !== undefined) window.clearTimeout(retryTimer)
      socket?.close()
    }
  }, [])

  useEffect(() => {
    if (!run) return
    const tick = window.setInterval(() => {
      const time = Date.now()
      setNow(time)
      if (time >= run.ends) {
        setRun(null)
        setLog(entries => [{ date: new Date(), event: 'Fault test ended', detail: faults[run.index].name }, ...entries].slice(0, 200))
      }
    }, 250)
    return () => window.clearInterval(tick)
  }, [run])

  function follow(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'touch' || (event.target as Element).closest('[data-hud]') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const bounds = viewport.current?.getBoundingClientRect()
    if (!bounds?.width || !bounds.height) return
    const x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1))
    const y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1))
    const next = Math.abs(x) < 1 / 3 && Math.abs(y) < 1 / 3 ? 'Idle' : Math.abs(x) > Math.abs(y) ? (x < 0 ? 'Left' : 'Right') : (y < 0 ? 'Up' : 'Down')
    manual.current = false
    setDirection(next)
    look.current = { x, y, yaw: x * 23, pitch: -y * 11, roll: x * 4 }
    terrain.current?.style.setProperty('--scene-x', x.toFixed(3))
    terrain.current?.style.setProperty('--scene-y', y.toFixed(3))
    setPose(previous => {
      const yaw = Math.round(x * 23), pitch = Math.round(-y * 11), roll = Math.round(x * 4)
      return previous.yaw === yaw && previous.pitch === pitch && previous.roll === roll ? previous : { yaw, pitch, roll }
    })
  }

  async function inject(index: number, magnitude: number, duration: number) {
    const triggered = [magnitude > 75, magnitude > 3, magnitude < 15, magnitude > 30][index]
    const spec = FAULT_SPECS[index]
    const time = Date.now()
    setNow(time)
    setRun({ index, magnitude, duration, ends: time + duration * 1000, triggered })
    try {
      const res = await fetch(`${API_BASE}/api/inject_fault`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fault_type: spec.fault_type,
          target: spec.target,
          magnitude: Number(spec.scale(magnitude).toFixed(2)),
          duration_ticks: Math.max(1, Math.round(duration)),
        }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      addLog('Fault injected', `${faults[index].name} · ${magnitude}${faults[index].unit} for ${duration}s · Sent to backend`)
    } catch {
      addLog('Fault failed', `${faults[index].name} · Backend unreachable`)
    }
  }

  async function clearFault() {
    setRun(null)
    try {
      const res = await fetch(`${API_BASE}/api/reset_battery`, { method: 'POST' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setMode(0)
      addLog('Faults cleared', 'Backend battery & mode reset to Nominal')
    } catch {
      addLog('Reset failed', 'Backend unreachable')
    }
  }

  async function changeMode(next: number) {
    if (next === mode) return
    setMode(next)
    try {
      const res = await fetch(`${API_BASE}/api/mode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: MODE_KEYS[next] }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      addLog('Mode selected', `${modes[next].title} · Synced to backend`)
    } catch {
      addLog('Mode update failed', `${modes[next].title} · Backend unreachable`)
    }
  }

  async function askCopilot(message: string) {
    const trimmed = message.trim()
    if (!trimmed || copilotLoading) return
    const history = chatMessages.slice(-8).map(({ role, content }) => ({ role, content }))
    setChatMessages(prev => [...prev, { role: 'user', content: trimmed }])
    setCopilotLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/agent/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, history }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json() as { response?: string; tools_used?: string[]; tools_called?: string[] }
      setChatMessages(prev => [...prev, {
        role: 'assistant',
        content: data.response ?? 'No response returned.',
        tools: data.tools_used ?? data.tools_called ?? [],
      }])
    } catch {
      setChatMessages(prev => [...prev, {
        role: 'assistant',
        content: `Backend unreachable at ${API_BASE}. Make sure uvicorn is running on port 8000.`,
      }])
    } finally {
      setCopilotLoading(false)
    }
  }

  function sync() {
    addLog('Copilot synced', `${modes[mode].title} · ${progress}% route progress`)
    setCopilotOpen(true)
    if (chatMessages.length <= 1) {
      void askCopilot('Give a concise positioning and telemetry briefing: grid position, DEM tilt, soil type, slip, and path progress.')
    }
  }

  function submitCopilot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = copilotInput.trim()
    if (!message || copilotLoading) return
    setCopilotInput('')
    void askCopilot(message)
  }

  function startResize(event: ReactPointerEvent<HTMLDivElement>) {
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    const width = copilotExpanded ? Math.min(760, window.innerWidth - 32) : copilotSize.width
    const height = copilotExpanded ? Math.min(760, window.innerHeight - 96) : copilotSize.height
    resizeOrigin.current = { x: event.clientX, y: event.clientY, width, height }
    setCopilotExpanded(false)
  }

  function moveResize(event: ReactPointerEvent<HTMLDivElement>) {
    const origin = resizeOrigin.current
    if (!origin) return
    const nextWidth = Math.round(Math.max(340, Math.min(window.innerWidth - 32, origin.width + (origin.x - event.clientX))))
    const nextHeight = Math.round(Math.max(380, Math.min(window.innerHeight - 96, origin.height + (origin.y - event.clientY))))
    setCopilotSize({ width: nextWidth, height: nextHeight })
  }

  function endResize(event: ReactPointerEvent<HTMLDivElement>) {
    if (!resizeOrigin.current) return
    resizeOrigin.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  function exportLog() {
    const csv = ['Time,Operator,Event,Detail', ...log.map(item => [item.date.toISOString(), 'Local operator', item.event, item.detail].map(cell => `"${cell.replaceAll('"', '""')}"`).join(','))].join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'mission-copilot-log.csv'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const progress = telemetry?.path_progress && telemetry.path_progress.total > 0
    ? Math.round((telemetry.path_progress.index / telemetry.path_progress.total) * 100)
    : 0
  const offline = !connected || (telemetry !== null && telemetry.comms_signal < 15)
  const tilt = telemetry ? telemetry.tilt_deg : (pose.pitch || pose.roll)
  const slip = telemetry ? telemetry.wheel_slip_pct : 0
  const slipTone = slip > 40 ? 'bg-critical' : slip >= 20 ? 'bg-warning' : 'bg-nominal'
  const grid = telemetry?.grid_pos
    ? `X:${String(telemetry.grid_pos[1]).padStart(3, '0')} Y:${String(telemetry.grid_pos[0]).padStart(3, '0')}`
    : 'X:--- Y:---'
  const soil = telemetry?.soil_type ?? '--'
  const currentMode = modes[mode]
  const remaining = run ? Math.max(0, Math.ceil((run.ends - now) / 1000)) : 0
  const demoTimes = [1, 2, 3].map((days, index) => {
    const date = new Date()
    date.setDate(date.getDate() + days)
    date.setHours([10, 14, 16][index], 0, 0, 0)
    return date.toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
  })

  return <div data-theme={theme} id="dashboard" className="glass-page flow-root min-h-svh text-[length:var(--f-md)] text-ink">
    <header className="panel shell z-30 mt-3 lg:mt-5">
      <div className="flex min-h-16 flex-wrap items-center justify-between gap-x-4 px-3 py-2 sm:px-5 lg:px-6">
        <div className="flex items-center gap-3"><Brand /><span className="mono hidden border-l border-line pl-3 text-muted xl:inline">SIH 2026</span></div>
        <nav aria-label="Main navigation" className="order-last flex w-full flex-wrap items-center gap-x-4 border-t border-line lg:order-none lg:w-auto lg:border-t-0 xl:gap-x-6">
          {nav.map(([name, id]) => id === 'copilot' ? <button key={id} type="button" onClick={sync} className="inline-flex min-h-11 cursor-pointer items-center text-sm font-medium text-muted hover:text-accent-ink">{name}</button> :
            <a key={id} href={`#${id}`} className={`inline-flex min-h-11 items-center gap-1.5 text-sm font-medium hover:text-accent-ink ${id === 'dashboard' ? 'text-ink' : 'text-muted'}`}>{id === 'dashboard' && <span className="size-1.5 rounded-full bg-accent" />}{name}</a>)}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" aria-label="Dark theme" title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'} aria-pressed={theme === 'dark'} className="btn btn-ghost size-11 p-0 lg:w-auto lg:px-3" onClick={() => setTheme(current => current === 'light' ? 'dark' : 'light')}><Glyph name={theme === 'light' ? 'moon' : 'sun'} /><span className="hidden lg:inline">{theme === 'light' ? 'Light' : 'Dark'}</span></button>
          <a href="#faults" className="btn btn-ghost">Inject Fault <Glyph name="diagonal" size={14} /></a>
        </div>
      </div>
    </header>

    <main className="shell grid gap-[var(--p4)] pt-5 sm:pt-7">
      <div className="mission-grid">
        <section className="col-span-12 grid content-center gap-4 px-2 py-3 sm:px-6 sm:py-5 lg:col-span-8">
          <p className="tag normal-case"><span className="size-1.5 shrink-0 rounded-full bg-accent" />Lunar Rover Autonomous Navigation &amp; Telemetry</p>
          <h1 className="text-[length:var(--f-hero)] leading-[.98] font-semibold tracking-[-.079em]">Track the rover.<br /><span className="text-[color:var(--headline-secondary,var(--accent-ink))]">Flag what's off.</span></h1>
          <div className="mt-1 flex flex-wrap gap-2.5">
            <button type="button" className="btn btn-main" onClick={sync}>Sync AI Copilot <Glyph name="arrow" size={16} /></button>
            <a href="#sensors" className="btn btn-ghost">Take the tour <Glyph name="diagonal" size={15} /></a>
          </div>
        </section>
        <aside className="panel glass-lift pad col-span-12 flex flex-col justify-between gap-4 lg:col-span-4">
          <div>
            <div className="mono flex items-center justify-between gap-2 text-muted"><span>Mission Copilot / SIH 2026</span><Glyph name="cross" size={17} /></div>
            <hr className="my-3 border-line" />
            <p className="max-w-sm text-[length:var(--f-lg)] leading-[1.45] tracking-[-.025em]">Monitor lunar terrain with NASA elevation data, Bekker–Wong physics, and a GRU that learns from wheel slip.</p>
          </div>
          <a
            href={`${import.meta.env.BASE_URL}terrain.html${import.meta.env.VITE_API_URL ? `?api=${encodeURIComponent(API_BASE)}` : ''}`}
            onClick={() => addLog('Terrain viewer opened', 'Live 3D DEM · /terrain.html')}
            className="group flex min-h-11 w-fit cursor-pointer items-center gap-2.5 text-left text-sm font-semibold hover:text-accent-ink"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-canvas text-accent-ink group-hover:border-accent"><Glyph name="play" size={15} /></span>
            Watch a terrain replay
          </a>
        </aside>

        <section id="telemetry" data-theme="dark" ref={terrain} onPointerLeave={() => {
          if (!manual.current) select('Idle')
        }} className="panel col-span-12 isolate grid scroll-mt-4 grid-rows-[auto_auto] overflow-hidden bg-canvas text-ink md:min-h-[448px] md:grid-cols-[minmax(0,1fr)_265px] md:grid-rows-1 lg:grid-cols-[minmax(0,1fr)_292px]">
          {!terrainMissing && <img src={`${import.meta.env.BASE_URL}lunar-earthrise.webp`} onError={() => setTerrainMissing(true)} alt="Earth above the Moon’s cratered horizon" className="terrain-parallax pointer-events-none absolute inset-x-0 top-0 -z-20 h-[350px] w-full object-cover object-[48%_center] md:h-full md:object-[83%_56%] lg:object-[72%_56%]" />}
          {terrainMissing && <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-20 h-[55%] bg-[radial-gradient(ellipse_at_24%_42%,#111924_0%,#111924_8%,#304050_9%,transparent_11%),linear-gradient(150deg,#354353,#101620)]" />}
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_235px,#08090a_350px)] md:bg-[linear-gradient(90deg,transparent_62%,#08090aa6),linear-gradient(180deg,transparent_68%,#08090a66)]" />
          <div className="terrain-light pointer-events-none absolute inset-0 -z-10" />
          <div ref={viewport} onPointerMove={follow} className="relative min-h-[326px] md:min-h-[448px]">
            <div className="mono glass-strong pointer-events-none absolute top-4 left-4 z-10 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-line px-3.5 py-2.5 text-white sm:top-5 sm:left-5"><Glyph name="cross" size={16} />Terrain view <span className="text-muted">/ Sector 07-B</span></div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-[14%] bottom-[15%] h-[26%] rounded-[50%] border border-accent/30 shadow-[0_0_35px_-16px_var(--accent)]"><div className="absolute inset-[14%] rounded-[50%] border border-accent/20" /></div>
            <div className="pointer-events-none absolute inset-x-0 top-8 bottom-20 flex items-center justify-center md:bottom-8">
              <div className="flex size-full justify-center transition-transform duration-700"><Rover pose={pose} look={look} /></div>
            </div>
            <div className="absolute inset-x-3 bottom-2 flex flex-wrap items-end justify-between gap-x-3 sm:inset-x-5 sm:bottom-4" data-hud>
              <div className="mono flex min-h-11 items-center gap-2 text-white"><span className="size-1.5 rounded-full bg-accent" />MC-01 · Pragyan</div>
              <div className="glass-strong flex items-center gap-0.5 rounded-full border border-line p-1 backdrop-blur-lg" role="group" aria-label="Rover orientation">
                {controls.map(([option, symbol]) => <button type="button" key={option} title={`${option} pose`} aria-label={`${option} pose`} aria-pressed={direction === option} onClick={() => { manual.current = true; select(option) }} className={`btn size-11 p-0 ${direction === option ? 'border-accent bg-accent-bg text-accent-ink' : 'text-white hover:border-line hover:bg-accent-bg'}`}>{symbol}</button>)}
              </div>
            </div>
          </div>
          <aside data-hud aria-label="Rover telemetry" className="panel glass-strong relative z-10 m-3 mt-0 self-center p-3 sm:p-4 md:m-4 md:ml-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
              <h2 className="mono flex items-center gap-1.5 text-ink"><Glyph name="signal" size={16} />Rover telemetry</h2>
              <span className="tag"><span className={`size-1.5 rounded-full ${offline ? 'bg-critical' : 'bg-nominal'}`} />{offline ? 'Offline' : 'Live'}</span>
            </div>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-3 py-3">
              <div><dt className="text-sm text-muted">Grid position</dt><dd className="mt-0.5 font-mono text-sm text-ink">{grid}</dd></div>
              <div><dt className="text-sm text-muted">Tilt angle</dt><dd className="mt-0.5 font-mono text-sm text-ink">{tilt.toFixed(1)}°</dd></div>
              <div><dt className="text-sm text-muted">Path progress</dt><dd className="mt-0.5 font-mono text-sm">{progress}%<div className="mt-1.5 h-1 bg-line" aria-hidden="true"><div className="h-full bg-accent" style={{ width: `${progress}%` }} /></div></dd></div>
              <div><dt className="text-sm text-muted">Wheel slip</dt><dd className="mt-0.5 font-mono text-sm">{slip.toFixed(1)}%<div className="mt-1.5 h-1 bg-line" aria-hidden="true"><div className={`h-full ${slipTone}`} style={{ width: `${Math.min(100, slip)}%` }} /></div></dd></div>
              <div><dt className="mb-1 text-sm text-muted">Soil type</dt><dd className="tag">{soil}</dd></div>
              <div><dt className="mb-1 text-sm text-muted">System mode</dt><dd className="tag"><span className={`size-1.5 shrink-0 rounded-full ${currentMode.tone}`} />{currentMode.title}</dd></div>
            </dl>
            {run && <p className="border-t border-line py-2 text-sm text-ink">{faults[run.index].target}: <span className="font-mono">{run.magnitude}{faults[run.index].unit}</span></p>}
            <p className="mono border-t border-line pt-2 text-muted">{connected ? `Live backend / Tick #${telemetry?.tick ?? 0}` : 'Backend offline / Retrying'}</p>
          </aside>
        </section>
        <section className="panel col-span-12 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 px-4 py-3" aria-label="Supported mission data">
          <p className="text-sm font-semibold">Reads the files a mission runs on</p>
          <ul className="flex flex-wrap gap-2">{sources.map(source => <li key={source} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 font-mono text-xs text-muted"><Glyph name="file" size={13} />{source}</li>)}</ul>
        </section>
      </div>
      <Capabilities onOpen={index => setOverlay({ kind: 'capability', index })} />
      <Modes active={mode} onChange={changeMode} />
      <Safety run={run} remaining={remaining} onInject={inject} onClear={clearFault} />
      <Results log={log} onExport={exportLog} />
      <Faq />
      <Demo onSubmit={email => { setSlot(''); setConfirmed(false); setOverlay({ kind: 'demo', email }) }} />
    </main>
    <Footer />

    <dialog ref={dialog} aria-labelledby="overlay-title" onClose={() => setOverlay(null)} className="panel glass-strong pad fixed! inset-0 m-auto max-h-[85svh] w-[min(calc(100%_-_2rem),34rem)] max-w-none overflow-y-auto text-ink backdrop:bg-black/60 backdrop:backdrop-blur-sm">
      <div className="flex items-start justify-between gap-4">
        <div><p className="mono text-accent-ink">Pragyan / Mission Copilot</p><h2 id="overlay-title" className="mt-1 text-[length:var(--f-3xl)] leading-tight font-semibold tracking-tighter">{overlay?.kind === 'capability' ? capabilities[overlay.index].name : 'Choose a demo time'}</h2></div>
        <button type="button" className="btn btn-ghost size-11 shrink-0 p-0" aria-label="Close dialog" onClick={() => dialog.current?.close()}><Glyph name="close" /></button>
      </div>
      {overlay?.kind === 'capability' && <p className="mt-4 text-muted">{capabilities[overlay.index].detail}</p>}
      {overlay?.kind === 'demo' && (confirmed ? <p role="status" className="mt-4 text-muted">Preview slot selected: <strong className="text-ink">{slot}</strong> for {overlay.email}. No invitation was sent.</p> : <form className="mt-4 grid gap-2" onSubmit={event => { event.preventDefault(); setConfirmed(true) }}>
        <p className="text-sm text-muted">Sample times in your local time zone. Nothing is booked.</p>
        {demoTimes.map(time => <label key={time} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line px-3 hover:bg-accent-bg"><input type="radio" name="slot" value={time} required checked={slot === time} onChange={() => setSlot(time)} className="accent-accent" />{time}</label>)}
        <button className="btn btn-main mt-2 w-fit" type="submit">Preview selection</button>
      </form>)}
    </dialog>

    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2">
      {copilotOpen && (
        <section
          aria-label="Pragyan Copilot Chat"
          style={copilotExpanded
            ? { width: 'min(760px, calc(100vw - 2rem))', height: 'min(760px, calc(100svh - 6rem))' }
            : { width: `min(${copilotSize.width}px, calc(100vw - 2rem))`, height: `min(${copilotSize.height}px, calc(100svh - 6rem))` }}
          className="panel glass-strong relative flex flex-col overflow-hidden"
        >
          <div
            onPointerDown={startResize}
            onPointerMove={moveResize}
            onPointerUp={endResize}
            onPointerCancel={endResize}
            title="Drag to resize"
            aria-label="Resize Copilot chat"
            className="absolute top-1.5 left-1.5 z-20 flex size-7 cursor-nwse-resize items-start justify-start p-1 text-muted hover:text-accent-ink"
          >
            <svg width="13" height="13" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <path d="M1.5 9 9 1.5M1.5 5 5 1.5" />
            </svg>
          </div>
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3 pl-6">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent-bg text-accent-ink">
                <Glyph name="bot" size={18} />
              </span>
              <div>
                <h2 className="text-sm font-semibold leading-tight">Pragyan Copilot</h2>
                <p className="mono flex items-center gap-1.5 text-[10px] text-muted">
                  <span className={`size-1.5 rounded-full ${connected ? 'bg-nominal' : 'bg-critical'}`} />
                  {connected ? `Live · ${grid}` : 'Offline'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                className="btn btn-ghost size-9 shrink-0 p-0 text-sm"
                title={copilotExpanded ? 'Restore size' : 'Expand chat'}
                aria-label={copilotExpanded ? 'Restore Copilot size' : 'Expand Copilot chat'}
                onClick={() => setCopilotExpanded(v => !v)}
              >
                {copilotExpanded ? '⤡' : '⤢'}
              </button>
              <button
                type="button"
                className="btn btn-ghost size-9 shrink-0 p-0"
                aria-label="Close Copilot chat"
                onClick={() => setCopilotOpen(false)}
              >
                <Glyph name="close" size={16} />
              </button>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto px-4 py-3">
            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-snug whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[var(--btn)] text-[var(--btn-text)]'
                      : 'border border-line bg-canvas text-ink'
                  }`}
                >
                  {msg.content}
                </div>
                {msg.tools && msg.tools.length > 0 && (
                  <div className="flex flex-wrap gap-1 px-1">
                    {msg.tools.map(tool => (
                      <span key={tool} className="rounded-full bg-accent-bg px-2 py-0.5 font-mono text-[10px] text-accent-ink">{tool}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {copilotLoading && (
              <div className="w-fit rounded-2xl border border-line bg-canvas px-3.5 py-2 text-sm text-muted">
                Checking telemetry…
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="flex flex-wrap gap-1.5 border-t border-line-soft px-3 pt-2.5">
            {QUICK_PROMPTS.map(prompt => (
              <button
                key={prompt}
                type="button"
                disabled={copilotLoading}
                onClick={() => void askCopilot(prompt)}
                className="cursor-pointer rounded-full border border-line bg-canvas px-2.5 py-1 text-xs text-muted transition-colors hover:border-accent hover:text-accent-ink disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form className="flex gap-2 p-3" onSubmit={submitCopilot}>
            <input
              type="text"
              value={copilotInput}
              onChange={e => setCopilotInput(e.target.value)}
              placeholder="Ask about position, slope, path..."
              className="min-h-10 min-w-0 flex-1 rounded-full border border-line bg-panel px-3.5 text-sm text-ink placeholder:text-muted"
            />
            <button type="submit" disabled={copilotLoading || !copilotInput.trim()} className="btn btn-main min-h-10 px-4">
              Send
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setCopilotOpen(open => !open)}
        aria-expanded={copilotOpen}
        aria-label={copilotOpen ? 'Hide Pragyan Copilot' : 'Open Pragyan Copilot'}
        className="btn btn-main h-14 gap-2.5 rounded-full px-6 text-base shadow-[0_14px_34px_-8px_rgba(0,0,0,0.5)]"
      >
        <Glyph name={copilotOpen ? 'close' : 'bot'} size={22} />
        <span>Copilot</span>
        <span className={`size-2.5 rounded-full ${connected ? 'bg-nominal' : 'bg-critical'}`} />
      </button>
    </div>
  </div>
}
