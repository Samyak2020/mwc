// One drawing per Workstream, in the Hark style on the primary navy: boxes
// and wires in white hairlines (one ramp: 0.92 primary, 0.6 secondary, 0.45
// muted text; 0.5 and 0.25 wires), MWC as the pill, and sky, the one accent,
// only where the Workstream acts. Boxes are 44 tall, 56 with two lines; ticks
// are 10 long; every legend sits on the same row. Each drawing shows what its
// Workstream's line in the doc says, and every word in it comes from that
// line. No figures.

const ink = "rgb(251 252 255 / 0.25)";
const lit = "rgb(251 252 255 / 0.6)";
const sky = "#2089d8";
// on phones the drawing is small, so its labels grow to stay readable
const text = { fontSize: 14, fontFamily: "inherit", textAnchor: "middle" as const, dominantBaseline: "central" as const, className: "max-sm:text-[17px]" };
const small = { fontSize: 13, fontFamily: "inherit", className: "max-sm:text-[16px]" };

function Box({ x, y, w, h, label, on = true }: { x: number; y: number; w: number; h: number; label: string; on?: boolean }) {
  const lines = label.split("|");
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={2} fill={on ? "rgb(251 252 255 / 0.06)" : "rgb(251 252 255 / 0.02)"} stroke={on ? "rgb(251 252 255 / 0.5)" : ink} strokeWidth={1} vectorEffect="non-scaling-stroke" />
      {lines.map((l, i) => (
        <text key={l} x={x + w / 2} y={y + h / 2 + (i - (lines.length - 1) / 2) * 17} {...text} fill={on ? "rgb(251 252 255 / 0.92)" : "rgb(251 252 255 / 0.45)"}>
          {l}
        </text>
      ))}
    </g>
  );
}

function Pill({ x, y, w, h, label }: { x: number; y: number; w: number; h: number; label: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill="rgb(251 252 255 / 0.14)" stroke="rgb(251 252 255 / 0.5)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <text x={x + w / 2} y={y + h / 2} {...text} fontWeight={600} fill="rgb(251 252 255 / 0.95)">
        {label}
      </text>
    </g>
  );
}

function Wire({ d, on = true }: { d: string; on?: boolean }) {
  return <path d={d} fill="none" stroke={on ? lit : ink} strokeWidth={1} vectorEffect="non-scaling-stroke" />;
}

/** a short sky mark where a wire meets a box: the Workstream's touch */
function Tick({ x, y, dir }: { x: number; y: number; dir: "up" | "down" | "left" | "right" }) {
  const d = { up: [0, -10], down: [0, 10], left: [-10, 0], right: [10, 0] }[dir];
  return <line x1={x} y1={y} x2={x + d[0]} y2={y + d[1]} stroke={sky} strokeWidth={2} vectorEffect="non-scaling-stroke" />;
}

/** a sky check: done */
function Check({ x, y }: { x: number; y: number }) {
  return <path d={`M${x - 5} ${y}l4 4 7-8`} fill="none" stroke={sky} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />;
}

const Flow = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 480 300" className="block h-auto w-full" aria-hidden>
    {children}
  </svg>
);

/** 1 Owner's Representative: progress, pay applications, change orders and
 * quality, verified against the contract on your behalf */
function OwnersRep() {
  const cols = ["Contractor|Progress", "Pay|Applications", "Change|Orders", "Quality"];
  return (
    <Flow>
      <Box x={170} y={20} w={140} h={44} label="You" />
      <Wire d="M240 64V118" />
      <Tick x={240} y={64} dir="down" />
      <Pill x={165} y={118} w={150} h={60} label="MWC" />
      <Wire d="M240 178V206M64 206H416M64 206V226M181 206V226M299 206V226M416 206V226" />
      {cols.map((l, i) => {
        const cx = 64 + i * 117.3;
        const two = l.includes("|");
        return (
          <g key={l}>
            <Tick x={cx} y={226} dir="up" />
            <Box x={cx - 54} y={226} w={108} h={two ? 56 : 44} label={l} />
          </g>
        );
      })}
    </Flow>
  );
}

/** 2 Project Management: scope, budget, risks and decisions, each held
 * against its approved baseline */
function ProjectManagement() {
  const labels = ["Scope", "Budget", "Risks", "Decisions"];
  const bars = [0.62, 0.7, 0.5, 0.66];
  const top = 24;
  const bot = 214;
  const cw = 114;
  const base = bot - (bot - top) * 0.64;
  return (
    <Flow>
      <defs>
        <linearGradient id="d6-bar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="rgb(251 252 255 / 0.28)" />
          <stop offset="1" stopColor="rgb(251 252 255 / 0.04)" />
        </linearGradient>
      </defs>
      {labels.map((l, i) => {
        const x = 12 + i * cw;
        const h = (bot - top) * bars[i];
        return (
          <g key={l}>
            <line x1={x} y1={top - 8} x2={x} y2={bot + 44} stroke="rgb(251 252 255 / 0.18)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
            <rect x={x} y={bot - h} width={cw} height={h} fill="url(#d6-bar)" />
            <line x1={x} y1={bot - h} x2={x + cw} y2={bot - h} stroke="rgb(251 252 255 / 0.55)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
            <text x={x + 10} y={bot + 24} {...small} fill="rgb(251 252 255 / 0.9)">
              {l}
            </text>
          </g>
        );
      })}
      <line x1={468} y1={top - 8} x2={468} y2={bot + 44} stroke="rgb(251 252 255 / 0.18)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <line x1={12} y1={bot + 44} x2={468} y2={bot + 44} stroke="rgb(251 252 255 / 0.18)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      {/* the approved baseline, across every column */}
      <line x1={12} y1={base} x2={468} y2={base} stroke={sky} strokeWidth={1} strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
      <line x1={24} y1={282} x2={52} y2={282} stroke={sky} strokeWidth={1} strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
      <text x={60} y={286} {...small} fill="rgb(251 252 255 / 0.6)">
        Approved baseline
      </text>
    </Flow>
  );
}

/** 3 Project Scheduling: the baseline built around the critical path */
function Scheduling() {
  const rows = [
    [20, 110, false],
    [120, 100, false],
    [210, 130, true],
    [330, 90, false],
    [400, 60, false],
  ] as const;
  return (
    <Flow>
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={20 + i * 55} y1={20} x2={20 + i * 55} y2={250} stroke="rgb(251 252 255 / 0.14)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      ))}
      {rows.map(([x, w, crit], i) => (
        <g key={i}>
          <rect x={x} y={40 + i * 42} width={w} height={18} fill={crit ? "rgb(32 137 216 / 0.35)" : "rgb(251 252 255 / 0.12)"} stroke={crit ? sky : "rgb(251 252 255 / 0.45)"} strokeWidth={1} vectorEffect="non-scaling-stroke" />
          {i < rows.length - 1 && <Wire d={`M${x + w} ${49 + i * 42}V${82 + i * 42}H${rows[i + 1][0]}`} on={crit || i === 2} />}
        </g>
      ))}
      <line x1={24} y1={282} x2={52} y2={282} stroke={sky} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      <text x={60} y={286} {...small} fill="rgb(251 252 255 / 0.6)">
        Critical path
      </text>
    </Flow>
  );
}

/** 4 Construction Management: progress, quality, inspections and
 * documentation, tracked daily through turnover */
function ConstructionManagement() {
  return (
    <Flow>
      {["Progress", "Quality", "Inspections", "Documentation"].map((l, i) => (
        <g key={l}>
          <Box x={4 + i * 118} y={20} w={112} h={44} label={l} />
          <Wire d={`M${60 + i * 118} 64V92`} />
          <Tick x={60 + i * 118} y={64} dir="down" />
        </g>
      ))}
      <Wire d="M60 92H414M240 92V128" />
      <Pill x={165} y={128} w={150} h={60} label="MWC" />
      <Wire d="M240 188V226" />
      <Tick x={240} y={226} dir="up" />
      <Box x={170} y={226} w={140} h={44} label="Turnover" />
    </Flow>
  );
}

/** 5 Safety Management: one site-specific plan, enforced on every contractor */
function Safety() {
  return (
    <Flow>
      <Pill x={110} y={24} w={260} h={60} label="Site-Specific Safety Plan" />
      <Wire d="M240 84V124M62 124H418M62 124V144M181 124V144M299 124V144M418 124V144" />
      {[62, 181, 299, 418].map((x) => (
        <g key={x}>
          <Tick x={x} y={144} dir="up" />
          <Box x={x - 50} y={144} w={100} h={44} label="Contractor" />
        </g>
      ))}
      <line x1={24} y1={282} x2={52} y2={282} stroke={sky} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      <text x={60} y={286} {...small} fill="rgb(251 252 255 / 0.6)">
        Requirements enforced on site
      </text>
    </Flow>
  );
}

/** 6 Project Coordination: the log, each line with an owner and a due date,
 * and the commitments met */
function Coordination() {
  const rows = ["Submittals", "Action Items", "Permits", "Decisions"];
  const y0 = 64;
  const rh = 46;
  return (
    <Flow>
      {/* the columns: the item, its owner, its due date, done */}
      <text x={236} y={34} {...small} fill="rgb(251 252 255 / 0.6)">
        Owner
      </text>
      <text x={330} y={34} {...small} fill="rgb(251 252 255 / 0.6)">
        Due Date
      </text>
      <line x1={20} y1={48} x2={460} y2={48} stroke="rgb(251 252 255 / 0.4)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      {rows.map((r, i) => {
        const y = y0 + i * rh;
        return (
          <g key={r}>
            <text x={24} y={y + 6} {...small} fill="rgb(251 252 255 / 0.9)">
              {r}
            </text>
            {/* the owner and the date, as marks */}
            <rect x={236} y={y - 2} width={56 - (i % 2) * 12} height={10} rx={1} fill="rgb(251 252 255 / 0.22)" />
            <rect x={330} y={y - 2} width={64} height={10} rx={1} fill="rgb(251 252 255 / 0.22)" />
            {i < 3 ? <Check x={436} y={y + 2} /> : <circle cx={437} cy={y + 2} r={4} fill="none" stroke={ink} strokeWidth={1} vectorEffect="non-scaling-stroke" />}
            <line x1={20} y1={y + 24} x2={460} y2={y + 24} stroke="rgb(251 252 255 / 0.18)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
          </g>
        );
      })}
      <Check x={24} y={282} />
      <text x={44} y={286} {...small} fill="rgb(251 252 255 / 0.6)">
        Commitment met
      </text>
    </Flow>
  );
}

/** 7 Engineering Services: designs, constructability and technical issues
 * reviewed before they reach the field */
function Engineering() {
  return (
    <Flow>
      {["Designs", "Constructability", "Technical Issues"].map((l, i) => (
        <g key={l}>
          <Box x={10 + i * 155} y={20} w={150} h={44} label={l} />
          <Wire d={`M${85 + i * 155} 64V92`} />
          <Tick x={85 + i * 155} y={64} dir="down" />
        </g>
      ))}
      <Wire d="M85 92H395M240 92V128" />
      <Pill x={165} y={128} w={150} h={60} label="MWC" />
      <Wire d="M240 188V226" on={false} />
      <Box x={170} y={226} w={140} h={44} label="The Field" on={false} />
    </Flow>
  );
}

/** 8 Technology Project Management: planned, tested, then cut over, with
 * your operations running underneath throughout */
function Technology() {
  const steps = ["Planned", "Tested", "Cut Over"];
  return (
    <Flow>
      {steps.map((l, i) => (
        <g key={l}>
          <Box x={24 + i * 160} y={40} w={120} h={44} label={l} />
          {i < 2 && (
            <>
              <Wire d={`M${144 + i * 160} 62H${184 + i * 160}`} />
              <Tick x={174 + i * 160} y={62} dir="right" />
            </>
          )}
        </g>
      ))}
      {/* the cutover lands on operations, which never stop */}
      <Wire d="M404 84V148" />
      <Tick x={404} y={148} dir="up" />
      <Box x={24} y={148} w={440} h={44} label="Your Operations" />
      <line x1={24} y1={282} x2={52} y2={282} stroke={sky} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      <text x={60} y={286} {...small} fill="rgb(251 252 255 / 0.6)">
        Around your operations
      </text>
    </Flow>
  );
}

export const GRAPHICS = [OwnersRep, ProjectManagement, Scheduling, ConstructionManagement, Safety, Coordination, Engineering, Technology];
