import { useRef } from "react";
import type { FormEvent, ReactNode } from "react";

export const modes = [
  {
    title: "Nominal",
    tone: "bg-nominal",
    figure: "25°",
    unit: "Planned slope limit",
    trigger: "Default when all systems are healthy.",
    action: "Follows the planned route while sampling terrain and streaming telemetry.",
    quote: "We can watch slip and slope at the same time instead of switching between tools.",
  },
  {
    title: "Cool Down",
    tone: "bg-warning",
    figure: "75°C",
    unit: "Motor temperature limit",
    trigger: "A drive motor exceeds its temperature limit.",
    action: "Pauses drive commands and monitors the temperature before resuming.",
    quote: "The rover holds position while we check the thermal trend.",
  },
  {
    title: "Hibernation",
    tone: "bg-sleep",
    figure: "3%/min",
    unit: "Battery drain alert",
    trigger: "Rapid battery drain or a sustained loss of communications.",
    action: "Powers down nonessential activity and waits for a recovery command.",
    quote: "We preserve power first, then decide how to recover.",
  },
  {
    title: "Hazard Bypass",
    tone: "bg-critical",
    figure: "30°",
    unit: "Tilt hazard threshold",
    trigger: "A tilt hazard makes the current leg unsuitable.",
    action: "Stops forward motion and previews an alternate route around the hazard.",
    quote: "Seeing the alternate path helps us decide whether to continue.",
  },
] as const;

export const faults = [
  {
    name: "Motor Temp Spike",
    target: "Drive motor",
    value: 86,
    unit: "°C",
    nominal: "54°C",
    mode: 1,
  },
  {
    name: "Battery Drain",
    target: "Power system",
    value: 5,
    unit: "%/min",
    nominal: "0.6%/min",
    mode: 2,
  },
  { name: "Comms Dropout", target: "Radio link", value: 10, unit: "%", nominal: "98%", mode: 2 },
  { name: "Tilt Hazard", target: "Inertial sensor", value: 34, unit: "°", nominal: "0°", mode: 3 },
] as const;

export const capabilities = [
  {
    name: "DEM Loader",
    tag: "Terrain",
    read: "DEM GeoTIFF",
    copy: "Sample NASA LRO LOLA elevations into a 128 × 128 terrain grid.",
    detail:
      "Elevation cells define the surface used to estimate slope. This preview uses a prebuilt lunar scene; it does not ingest GeoTIFF files.",
  },
  {
    name: "Bekker–Wong Physics",
    tag: "Terramechanics",
    read: "Wheel telemetry",
    copy: "Estimate wheel sinkage and slip across soft, medium, and firm soil.",
    detail:
      "Bekker–Wong terramechanics relates soil pressure to wheel sinkage. Soil and wheel-slip readouts in the preview are sample data.",
  },
  {
    name: "A* Pathfinding",
    tag: "Navigation",
    read: "Terrain cost grid",
    copy: "Avoid slopes over 25° and replan at a 15° change in slope.",
    detail:
      "Route planning weighs terrain cost against distance to the waypoint. The replay and alternate route status in this preview are simulated.",
  },
  {
    name: "GRU RNN",
    tag: "Learning",
    read: "RNN state",
    copy: "Learn terrain-cost corrections from recent traction measurements.",
    detail:
      "A gated recurrent unit can retain information across recent observations. No model is trained or run in this preview.",
  },
  {
    name: "Anomaly Detector",
    tag: "Safety",
    read: "Anomaly log",
    copy: "Flag motor heat, battery drain, communications loss, and unsafe tilt.",
    detail:
      "Use the fault panel to test fixed thresholds and see how alerts change the rover’s operating mode.",
  },
  {
    name: "AI Copilot",
    tag: "NVIDIA NIM",
    read: "Agent decisions",
    copy: "Review proposed route changes, mode changes, and hibernation actions.",
    detail:
      "Sync AI Copilot opens a deterministic summary of the current simulation. No NVIDIA NIM or LLaMA service is connected.",
  },
];

export const sources = [
  "DEM GeoTIFF",
  "Telemetry stream",
  "RNN state",
  "Anomaly log",
  "Agent decisions",
];
export const nav = [
  ["Dashboard", "dashboard"],
  ["Telemetry", "telemetry"],
  ["Sensors", "sensors"],
  ["Mission Log", "mission-log"],
  ["AI Copilot", "copilot"],
];

const resultRows = [
  ["Path replan", "12 min", "4 min", "67% faster"],
  ["Anomaly review", "25 min", "9 min", "64% faster"],
  ["Terrain analysis", "40 min", "15 min", "63% faster"],
  ["Fault injection test", "18 min", "7 min", "61% faster"],
  ["Battery reset", "10 min", "4 min", "60% faster"],
  ["Comms reconnect", "8 min", "3 min", "63% faster"],
];

const questions = [
  [
    "How do I load a real DEM file?",
    "A full deployment would read an LRO LOLA DEM GeoTIFF, sample elevations to a 128 × 128 grid, then calculate slopes. This prototype uses a fixed terrain scene and does not upload files.",
  ],
  [
    "Is telemetry used to train the AI model?",
    "No telemetry is sent for model training. The proposed GRU learns local terrain cost adjustments; the Make preview does not train a model.",
  ],
  [
    "What happens when a sensor reading looks wrong?",
    "Readings outside the simulated thresholds open an alert and switch the rover to a matching recovery mode. The mission log records the event.",
  ],
  [
    "Can we export mission logs?",
    "Yes. Export CSV downloads the current session’s sample and simulated events. No server stores the log.",
  ],
  [
    "Does it work without NVIDIA NIM?",
    "Yes. The local simulation and scripted copilot work without a model endpoint. A production language-model integration would be separate.",
  ],
];

export function Glyph({ name, size = 18 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
    diagonal: <path d="M6 18 18 6M7 6h11v11" />,
    play: <path d="m9 5 11 7-11 7Z" />,
    moon: <path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z" />,
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2" />
      </>
    ),
    grid: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M4 12h16M12 4v16" />
      </>
    ),
    cross: (
      <>
        <circle cx="12" cy="12" r="7" />
        <path d="M12 2v5m0 10v5M2 12h5m10 0h5" />
      </>
    ),
    file: (
      <>
        <path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    plus: <path d="M5 12h14m-7-7v14" />,
    close: <path d="m5 5 14 14M19 5 5 19" />,
    signal: <path d="M4 19v-4m5 4v-7m5 7V8m5 11V4" />,
    bot: (
      <>
        <rect x="4" y="8" width="16" height="11" rx="3" />
        <path d="M12 4v4M8 4h8M9 13h.01M15 13h.01M9 16h6M2 13h2m16 0h2" />
      </>
    ),
  };
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

export function Brand() {
  return (
    <a
      href="#dashboard"
      className="group inline-flex min-h-11 w-fit items-center gap-2.5 whitespace-nowrap font-bold tracking-[-.045em]"
    >
      <span className="grid size-9 place-items-center rounded-full bg-accent-bg text-accent-ink transition-transform duration-300 motion-safe:group-hover:-rotate-6">
        <svg
          aria-hidden="true"
          viewBox="0 0 120 72"
          width={28}
          height={18}
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="36" y1="34" x2="28" y2="12" />
          <circle cx="28" cy="11" r="4" />
          <rect x="28" y="34" width="60" height="14" rx="4" />
          <line x1="34" y1="34" x2="86" y2="26" />
          <path d="M36 48 L24 58 M58 48 L58 60 M80 48 L96 58" />
          <circle cx="24" cy="58" r="8" />
          <circle cx="58" cy="60" r="8" />
          <circle cx="96" cy="58" r="8" />
        </svg>
      </span>
      PRAGYAN
    </a>
  );
}

function Head({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="mb-6 grid gap-2.5">
      <div className="mono flex items-center gap-2.5 text-accent-ink">
        <span className="size-1.5 rounded-full bg-accent" />
        {kicker}
      </div>
      <h2 className="text-[length:var(--f-4xl)] leading-[1.08] font-semibold tracking-[-.06em]">
        {title}
      </h2>
      {children && <p className="max-w-xl text-muted">{children}</p>}
    </header>
  );
}

function Diagram({ index }: { index: number }) {
  const lines = [
    <g key="terrain">
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          transform={`translate(0 ${i * 7})`}
          d="M37 52 86 26l78 30-52 28zM60 50l28-14 52 20-28 15Z"
        />
      ))}
    </g>,
    <g key="wheel">
      <ellipse cx="101" cy="59" rx="35" ry="33" />
      <ellipse cx="101" cy="59" rx="23" ry="22" />
      <ellipse cx="101" cy="59" rx="9" ry="8" />
      <path d="m73 34-12 8-5 25 12 19 18 6m4-65-9 13m36-9-5 12m22 3-12 6m13 20-14-4m-4 19-7-10m-20 14 4-13M44 98h107m-96 6h34m29 0h22" />
    </g>,
    <g key="route">
      <path
        d="M50 28h100v65H50zM70 28v65m20-65v65m20-65v65m20-65v65M50 49h100M50 71h100"
        strokeOpacity=".37"
      />
      <path d="M57 81h26V58h20V39h36" strokeWidth="3" />
      <circle cx="57" cy="81" r="5" fill="currentColor" />
      <circle cx="139" cy="39" r="5" fill="currentColor" />
    </g>,
    <g key="learning">
      <path
        d="M64 35l34 24-34 25m34-25 31-25m-31 25 31 26M64 35l65 50m0-51L64 84"
        strokeOpacity=".6"
      />
      {[
        [64, 35],
        [64, 84],
        [98, 59],
        [129, 34],
        [129, 85],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="8" fill="var(--accent-bg)" />
      ))}
    </g>,
    <g key="anomaly">
      <path d="M42 75h26l10-17 11 28 12-47 11 36h44M46 34h108v61H46z" />
      <path d="M46 53h108" strokeDasharray="3 4" />
      <circle cx="101" cy="39" r="4" fill="currentColor" />
    </g>,
    <g key="agent">
      <rect x="59" y="31" width="82" height="61" rx="9" />
      <path d="M77 49h46v26H77zM100 19v12m-53 20h12m-12 19h12m82-19h12m-12 19h12M87 59v5m26-5v5" />
      <circle cx="100" cy="17" r="3" fill="currentColor" />
    </g>,
  ];
  return (
    <svg
      viewBox="0 0 200 120"
      aria-hidden="true"
      className="mx-auto h-28 w-full max-w-56 text-accent-ink transition-transform duration-500 ease-out motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-3"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
    >
      <ellipse cx="100" cy="60" rx="82" ry="48" strokeOpacity=".22" strokeDasharray="2 5" />
      <ellipse cx="100" cy="60" rx="72" ry="39" strokeOpacity=".13" />
      {lines[index]}
    </svg>
  );
}

export function Capabilities({ onOpen }: { onOpen: (index: number) => void }) {
  return (
    <section id="sensors" className="scroll-mt-6">
      <Head kicker="01 / Capabilities" title="One console for the whole surface ops.">
        From elevation data to recovery decisions, see what the rover is reading and how it
        responds.
      </Head>
      <div className="mission-grid">
        {capabilities.map((item, i) => (
          <article
            key={item.name}
            className="panel glass-lift group pad col-span-12 flex flex-col gap-3 sm:col-span-6 lg:col-span-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="tag">{item.tag}</span>
              <span className="mono text-soft">0{i + 1}</span>
            </div>
            <h3 className="text-[length:var(--f-xl)] leading-tight font-semibold tracking-tight">
              {item.name}
            </h3>
            <p className="text-muted">{item.copy}</p>
            <div className="mt-auto overflow-hidden rounded-[50%] bg-[radial-gradient(ellipse,var(--aura),transparent_69%)]">
              <Diagram index={i} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-2 border-t border-line-soft pt-1">
              <span className="flex items-center gap-1.5 text-sm text-muted">
                <Glyph name="file" size={15} />
                {item.read}
              </span>
              <button
                className="btn btn-sm text-accent-ink hover:bg-accent-bg"
                type="button"
                onClick={() => onOpen(i)}
                aria-label={`Explore ${item.name}`}
              >
                Explore <Glyph name="diagonal" size={15} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Quote({
  figure,
  unit,
  text,
  person = "Mission Operator",
  initials = "MO",
}: {
  figure: string;
  unit: string;
  text: string;
  person?: string;
  initials?: string;
}) {
  return (
    <figure className="grid content-start gap-2.5">
      <div className="font-mono text-[length:var(--f-4xl)] leading-none tracking-[-.075em] text-accent-ink">
        {figure}
      </div>
      <div className="mono text-muted">{unit}</div>
      <blockquote className="text-[length:var(--f-lg)] leading-snug">“{text}”</blockquote>
      <figcaption className="mt-2 flex items-center gap-2.5 text-sm text-muted">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent-bg font-mono text-xs font-semibold text-accent-ink">
          {initials}
        </span>
        {person} · Example quote
      </figcaption>
    </figure>
  );
}

export function Modes({ active, onChange }: { active: number; onChange: (mode: number) => void }) {
  const mode = modes[active];
  const tablist = useRef<HTMLDivElement>(null);
  return (
    <section id="modes" className="scroll-mt-6">
      <Head kicker="02 / Modes" title="Operate in four system modes.">
        Select a mode to preview its effect on the rover’s status.
      </Head>
      <div
        className="tablist mb-3 grid grid-cols-2 gap-3 sm:grid-cols-4"
        ref={tablist}
        role="tablist"
        aria-label="Rover modes"
      >
        {modes.map((item, i) => (
          <button
            type="button"
            key={item.title}
            id={`mode-tab-${i}`}
            aria-controls="mode-panel"
            role="tab"
            aria-selected={active === i}
            tabIndex={active === i ? 0 : -1}
            onClick={() => onChange(i)}
            onKeyDown={(event) => {
              const next =
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? 3
                    : event.key === "ArrowRight"
                      ? (i + 1) % 4
                      : event.key === "ArrowLeft"
                        ? (i + 3) % 4
                        : null;
              if (next === null) return;
              event.preventDefault();
              onChange(next);
              tablist.current?.querySelectorAll("button")[next]?.focus();
            }}
            className={`btn btn-ghost justify-start ${active === i ? "border-accent bg-accent-bg text-accent-ink" : ""}`}
          >
            <span className={`size-2 shrink-0 rounded-full ${item.tone}`} />
            {item.title}
          </button>
        ))}
      </div>
      <div
        id="mode-panel"
        role="tabpanel"
        tabIndex={0}
        aria-labelledby={`mode-tab-${active}`}
        className="panel pad grid gap-6 md:grid-cols-[1.3fr_1fr]"
      >
        <div>
          <span className="tag">
            <span className={`size-2 rounded-full ${mode.tone}`} />
            Selected mode
          </span>
          <h3 className="mt-3 text-[length:var(--f-3xl)] font-semibold tracking-tighter">
            {mode.title}
          </h3>
          <dl className="mt-2 grid gap-3 text-muted">
            <div>
              <dt className="font-semibold text-ink">Trigger</dt>
              <dd>{mode.trigger}</dd>
            </div>
            <div>
              <dt className="font-semibold text-ink">Rover response</dt>
              <dd>{mode.action}</dd>
            </div>
          </dl>
        </div>
        <div className="desk-side border-t border-line pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-6">
          <Quote figure={mode.figure} unit={mode.unit} text={mode.quote} />
        </div>
      </div>
    </section>
  );
}

export type FaultRun = {
  index: number;
  magnitude: number;
  duration: number;
  ends: number;
  triggered: boolean;
};
export function Safety({
  run,
  remaining,
  onInject,
  onClear,
}: {
  run: FaultRun | null;
  remaining: number;
  onInject: (index: number, magnitude: number, duration: number) => void;
  onClear: () => void;
}) {
  const thresholds = [
    "Motor overheat above 75°C",
    "Battery drain above 3% per minute",
    "Communications signal below 15%",
    "Tilt hazard above 30°",
    "Copilot recovery recommendations",
    "Session log with operator and timestamps",
  ];
  return (
    <section id="safety" className="scroll-mt-6">
      <Head kicker="03 / Safety" title="Fault Detection, Isolation & Recovery." />
      <div className="mission-grid">
        <div className="panel col-span-12 grid min-h-64 place-content-center bg-accent-bg p-6 lg:col-span-5">
          <div className="mono text-center text-accent-ink">FDIR / Sensor Monitor</div>
          <div className="w-52 sm:w-72">
            <Diagram index={4} />
          </div>
          <div className="mono text-center text-muted">Detect → Isolate → Recover</div>
        </div>
        <div className="panel pad col-span-12 lg:col-span-7">
          <h3 className="text-[length:var(--f-3xl)] font-semibold tracking-tighter">
            Rover stays safe.
          </h3>
          <p className="mt-1 max-w-xl text-muted">
            Review sensor alerts and recovery actions. In a full deployment, signed telemetry would
            protect record integrity.
          </p>
          <ul className="mt-4 grid gap-2 lg:grid-cols-2">
            {thresholds.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-0.5 shrink-0 text-accent-ink">
                  <Glyph name="check" size={17} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div id="faults" className="panel pad col-span-12 scroll-mt-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-[length:var(--f-xl)] font-semibold tracking-tight">
                Fault injection
              </h3>
              <p className="text-muted">
                Test how the local simulation responds to a sensor reading.
              </p>
            </div>
            {run && (
              <button type="button" className="btn btn-ghost" onClick={onClear}>
                Clear fault
              </button>
            )}
          </div>
          {run && (
            <p className="my-3 rounded-2xl border border-line bg-canvas p-3 text-sm" role="status">
              <strong>{faults[run.index].name}:</strong> {run.magnitude}
              {faults[run.index].unit} · {remaining}s remaining ·{" "}
              {run.triggered ? "Threshold crossed" : "Within threshold"}
            </p>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {faults.map((fault, index) => (
              <form
                className="glass-lift grid gap-2 rounded-2xl border border-line p-3"
                key={fault.name}
                onSubmit={(event) => {
                  event.preventDefault();
                  const fields = new FormData(event.currentTarget);
                  onInject(index, Number(fields.get("magnitude")), Number(fields.get("duration")));
                }}
              >
                <div>
                  <h4 className="font-semibold">{fault.name}</h4>
                  <p className="text-sm text-muted">{fault.target}</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="grid gap-1 text-sm text-muted">
                    Value ({fault.unit})
                    <input
                      required
                      name="magnitude"
                      type="number"
                      step="0.1"
                      min={0}
                      max={index === 0 ? 200 : 100}
                      defaultValue={fault.value}
                      className="min-h-11 w-full rounded-full border border-line bg-panel px-3 font-mono text-ink"
                    />
                  </label>
                  <label className="grid gap-1 text-sm text-muted">
                    Duration (s)
                    <input
                      required
                      name="duration"
                      type="number"
                      min={3}
                      max={120}
                      defaultValue={20}
                      className="min-h-11 w-full rounded-full border border-line bg-panel px-3 font-mono text-ink"
                    />
                  </label>
                </div>
                <button
                  className={`btn mt-1 ${run?.index === index ? "btn-main" : "btn-ghost"}`}
                  type="submit"
                  aria-label={`Inject ${fault.name}`}
                >
                  {run?.index === index ? "Restart test" : "Inject"}
                </button>
              </form>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export type LogEntry = { date: Date; event: string; detail: string };
export function Results({ log, onExport }: { log: LogEntry[]; onExport: () => void }) {
  return (
    <section id="mission-log" className="scroll-mt-6">
      <Head kicker="04 / Results" title="Less time reviewing each mission.">
        Example benchmarks, not measured production results. Your simulation events appear in the
        log below.
      </Head>
      <div className="mission-grid">
        <div className="panel col-span-12 self-start overflow-hidden lg:col-span-8">
          <div className="hidden sm:block">
            <table className="results w-full border-collapse text-left text-sm">
              <caption className="sr-only">Illustrative mission workflow results</caption>
              <thead className="bg-canvas text-muted">
                <tr>
                  {["Task", "Before", "With Mission Copilot", "Result"].map((column) => (
                    <th key={column} scope="col" className="px-3 py-3 font-semibold md:px-5">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {resultRows.map(([task, ...data]) => (
                  <tr key={task} className="border-t border-line">
                    <th scope="row" className="px-3 py-3 font-semibold md:px-5">
                      {task}
                    </th>
                    {data.map((cell, i) => (
                      <td
                        key={i}
                        className={`px-3 py-3 font-mono md:px-5 ${i === 2 ? "text-accent-ink" : "text-muted"}`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="sm:hidden">
            {resultRows.map(([task, before, after, result]) => (
              <article key={task} className="border-b border-line p-3 last:border-0">
                <h3 className="font-semibold">{task}</h3>
                <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <dt>Before</dt>
                    <dd className="font-mono">{before}</dd>
                  </div>
                  <div>
                    <dt>With Copilot</dt>
                    <dd className="font-mono">{after}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="sr-only">Result</dt>
                    <dd className="tag">{result}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>
        <div className="col-span-12 grid gap-3 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
          <div className="panel pad story">
            <Quote
              figure="64%"
              unit="Faster anomaly review"
              text="We could go straight to the flagged readings instead of scanning the whole run."
              person="Flight Lead"
              initials="FL"
            />
          </div>
          <div className="panel pad story">
            <Quote
              figure="2.7×"
              unit="Example review throughput"
              text="Replaying the fault made the recovery sequence much easier to explain."
              person="Terrain Analyst"
              initials="TA"
            />
          </div>
        </div>
        <div className="panel pad col-span-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[length:var(--f-xl)] font-semibold tracking-tight">
                Mission log
              </h3>
              <p className="text-muted">Current session · Local operator</p>
            </div>
            <button className="btn btn-ghost" type="button" onClick={onExport}>
              <Glyph name="file" />
              Export CSV
            </button>
          </div>
          <ol className="mt-3 max-h-64 overflow-y-auto">
            {log.map((item, i) => (
              <li
                key={`${item.date.getTime()}-${i}`}
                className="grid gap-1 border-t border-line py-2.5 sm:grid-cols-[110px_1fr]"
              >
                <time dateTime={item.date.toISOString()} className="font-mono text-sm text-muted">
                  {item.date.toLocaleTimeString([], { hour12: false })}
                </time>
                <div>
                  <span className="font-semibold">{item.event}</span>
                  <span className="text-muted"> · {item.detail}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-6">
      <Head kicker="05 / FAQ" title="What operators ask us first." />
      <div className="panel">
        {questions.map(([title, answer]) => (
          <details
            name="mission-faq"
            key={title}
            className="group border-b border-line last:border-0"
          >
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 rounded-full px-4 py-3 font-semibold transition-colors hover:text-accent-ink sm:px-6">
              {title}
              <span className="shrink-0 text-accent-ink transition-transform group-open:rotate-45">
                <Glyph name="plus" />
              </span>
            </summary>
            <p className="max-w-3xl px-4 pb-4 text-muted sm:px-6">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Demo({ onSubmit }: { onSubmit: (email: string) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(String(new FormData(event.currentTarget).get("email")));
  }
  return (
    <section
      id="demo"
      className="panel pad grid scroll-mt-6 gap-6 bg-accent-bg md:grid-cols-[1.45fr_1fr]"
    >
      <div>
        <p className="mono text-accent-ink">SIH 2026 / Mission demo</p>
        <h2 className="mt-2 text-[length:var(--f-4xl)] leading-[1.08] font-semibold tracking-[-.06em]">
          Run one rover mission. We’ll replay it on the call.
        </h2>
        <form className="mt-5 grid max-w-lg gap-2" onSubmit={submit}>
          <label htmlFor="demo-email" className="text-sm font-semibold">
            Work email
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id="demo-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              className="min-h-11 min-w-0 flex-1 rounded-full border border-line bg-panel px-4 text-ink placeholder:text-muted"
            />
            <button type="submit" className="btn btn-main">
              Pick a time <Glyph name="arrow" />
            </button>
          </div>
          <p className="text-sm text-muted">Demo scheduler preview. Nothing is sent or booked.</p>
        </form>
      </div>
      <div className="border-t border-line pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-6">
        <Quote
          figure="01"
          unit="Mission replay"
          text="The replay connected the terrain, rover response, and operator decision in one view."
          person="Mission Reviewer"
          initials="MR"
        />
      </div>
    </section>
  );
}

export function Footer() {
  const groups = [
    ["Product", "Dashboard", "dashboard", "Telemetry", "telemetry"],
    ["Modes", "Operating modes", "modes", "Sensors", "sensors"],
    ["Safety", "Fault injection", "faults", "Mission log", "mission-log"],
    ["Company", "FAQ", "faq", "Demo", "demo"],
  ];
  return (
    <footer className="shell mt-[var(--p4)] border-t border-line py-6">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-[2fr_repeat(4,1fr)]">
        <div>
          <Brand />
          <p className="mt-2 max-w-60 text-sm text-muted">
            Mission Copilot for lunar surface operations.
          </p>
        </div>
        {groups.map(([title, one, a, two, b]) => (
          <div key={title}>
            <h3 className="mono text-muted">{title}</h3>
            <a href={`#${a}`} className="flex min-h-11 items-center text-sm hover:text-accent-ink">
              {one}
            </a>
            <a href={`#${b}`} className="flex min-h-11 items-center text-sm hover:text-accent-ink">
              {two}
            </a>
          </div>
        ))}
      </div>
      <div className="mono mt-6 flex flex-wrap justify-between gap-2 border-t border-line pt-4 text-muted">
        <span>© 2026 Pragyan / SIH 2026</span>
        <span>Original rover artwork · Tallyfold-inspired system</span>
      </div>
    </footer>
  );
}
