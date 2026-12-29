// Progress: "am I improving?" answered first, then the detail behind it.
// Numbers are worked out in src/core/progress.ts and arrive ready to show.
import { render } from "preact";
import { useState } from "preact/hooks";
import { Sheet } from "./kit";

export interface ChartPoint { label: string; value: number; text: string }
export interface GoalView { name: string; value: string; unit: string; line: string; points: ChartPoint[]; target?: { value: number; text: string }; lowerIsBetter?: boolean }
export interface LiftView { eid: string; name: string; now: string; change: string; dir: number; points: ChartPoint[]; best: string; recent: Array<{ date: string; text: string }> }
export interface RunView { miles: ChartPoint[]; pace: ChartPoint[]; week: string; paceNow: string; paceChange: string; zones: Array<{ name: string; pace: string }>; zoneFrom: string }
export interface HistoryDay { date: string; label: string; what: string; count: string; find: string }
export interface ProgressProps {
  coached: boolean;
  answer: { tone: string; text: string; detail: string };
  goal: GoalView | null;
  lifts: LiftView[];
  run: RunView | null;
  weeks: ChartPoint[]; planned: number; thisWeek: number;
  volume: ChartPoint[]; volumeUnit: string;
  insights: Array<{ k: string; title: string; body: string; action?: { label: string; hash: string } }>;
  repairs?: Array<{ key: string; date: string; text: string; fix: string }>;
  history: HistoryDay[]; query?: string; today: string;
  actions: { repair?: (key: string, keep: boolean) => void; setGoal: () => void; logTest: () => void; openDay: (iso: string) => void; insight: (hash: string) => void };
}

/** The numbers behind a chart, for anyone who can't or won't read the picture. */
const Numbers = ({ title, points }: { title: string; points: ChartPoint[] }) => (
  <table class="k-sr"><caption>{title}</caption><tbody>{points.map((x, i) => <tr key={i}><th scope="row">{x.label}</th><td>{x.text}</td></tr>)}</tbody></table>
);

export function LineChart(p: { title: string; points: ChartPoint[]; target?: { value: number; text: string }; height?: number; color?: string; flip?: boolean }) {
  const n = p.points.length, [sel, setSel] = useState(-1);
  if (n < 2) return null;
  const W = 320, H = p.height || 160, L = 6, R = 6, T = 26, B = 22, vals = p.points.map((x) => x.value).concat(p.target ? [p.target.value] : []);
  const lo = Math.min(...vals), hi = Math.max(...vals), pad = (hi - lo || Math.abs(hi) * 0.1 || 1) * 0.12;
  const x = (i: number) => L + (i / (n - 1)) * (W - L - R), y = (v: number) => { const f = (v - lo + pad) / (hi - lo + 2 * pad); return T + (p.flip ? f : 1 - f) * (H - T - B); };
  const cur = sel >= 0 && sel < n ? sel : n - 1, at = p.points[cur], cx = x(cur);
  const pick = (e: PointerEvent) => { const b = (e.currentTarget as Element).getBoundingClientRect(); setSel(Math.max(0, Math.min(n - 1, Math.round((((e.clientX - b.left) / b.width) * W - L) / (W - L - R) * (n - 1))))); };
  const anchor = cx < 70 ? "start" : cx > W - 70 ? "end" : "middle";
  return (
    <div class="pg-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${p.title}. From ${p.points[0].text} to ${p.points[n - 1].text}.`} onPointerDown={pick} onPointerMove={pick} onPointerLeave={() => setSel(-1)}>
        <line class="pg-base" x1={L} x2={W - R} y1={H - B} y2={H - B} />
        {p.target ? <><line class="pg-target" x1={L} x2={W - R} y1={y(p.target.value)} y2={y(p.target.value)} /><text class="pg-lab" x={L} y={y(p.target.value) - 6}>{p.target.text}</text></> : null}
        <polyline style={`stroke:var(--${p.color || "accent"})`} class="pg-line" points={p.points.map((q, i) => `${x(i)},${y(q.value)}`).join(" ")} />
        {sel >= 0 ? <line class="pg-cross" x1={cx} x2={cx} y1={T} y2={H - B} /> : null}
        <circle style={`fill:var(--${p.color || "accent"})`} class="pg-dot" cx={cx} cy={y(at.value)} r="5" />
        {sel >= 0 ? <text class="pg-val" x={cx} y={14} text-anchor={anchor}>{at.text}</text> : null}
        <text class="pg-lab" x={sel >= 0 ? cx : L} y={H - 5} text-anchor={sel >= 0 ? anchor : "start"}>{sel >= 0 ? at.label : p.points[0].label}</text>
        {sel < 0 ? <text class="pg-lab" x={W - R} y={H - 5} text-anchor="end">{p.points[n - 1].label}</text> : null}
      </svg>
      <Numbers title={p.title} points={p.points} />
    </div>
  );
}

export function BarChart(p: { title: string; points: ChartPoint[]; color?: string; plan?: number; height?: number }) {
  const [sel, setSel] = useState(-1), max = Math.max(p.plan || 0, ...p.points.map((x) => x.value)) || 1, cur = sel >= 0 ? sel : p.points.length - 1;
  return (
    <div class="pg-chart">
      <p class="pg-read" aria-live="polite">{p.points[cur].label}: <b>{p.points[cur].text}</b></p>
      <div class="pg-bars" style={`height:${p.height || 96}px`} onPointerLeave={() => setSel(-1)}>
        {p.plan ? <i class="pg-plan" style={`bottom:${(p.plan / max) * 100}%`} aria-hidden="true" /> : null}
        {p.points.map((x, i) => <button key={i} type="button" aria-label={`${x.label}: ${x.text}`} class={i === cur ? "on" : ""} onPointerEnter={() => setSel(i)} onFocus={() => setSel(i)} onClick={() => setSel(i)}><i style={`height:${x.value ? Math.max(4, (x.value / max) * 100) : 0}%;background:var(--${p.color || "accent"})`} /></button>)}
      </div>
      <div class="pg-axis" aria-hidden="true"><span>{p.points[0].label}</span><span>{p.points[p.points.length - 1].label}</span></div>
    </div>
  );
}

function LiftRow({ l, coached }: { l: LiftView; coached: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div class="pg-lift">
      <button type="button" class="pg-row" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span class="pg-row-name">{l.name}</span>
        <span class="pg-row-val">{l.now}<small class={l.dir > 0 ? "up" : l.dir < 0 ? "down" : ""}>{l.change}</small></span>
        <span class="pg-chev" aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      {open ? <div class="pg-open">
        <LineChart title={`${l.name}, estimated one-rep max`} points={l.points} height={130} />
        <p class="k-sub">Best set: {l.best}{coached ? "" : ` · est. 1RM ${l.now}`}</p>
        <ul class="pg-recent">{l.recent.map((r, i) => <li key={i}><span>{r.date}</span><span>{r.text}</span></li>)}</ul>
      </div> : null}
    </div>
  );
}

function Progress(p: ProgressProps) {
  const g = p.goal, r = p.run;
  return (
    <div class="pg">
      <header class={`pg-answer ${p.answer.tone}`}><p>Am I improving?</p><h2>{p.answer.text}</h2>{p.answer.detail ? <p class="pg-detail">{p.answer.detail}</p> : null}</header>
      {g ? (
        <section class="pg-card" aria-label="Main goal">
          <h2>{g.name}</h2>
          <p class="pg-big">{g.value}<small>{g.unit}</small></p>
          <p class="k-sub">{g.line}</p>
          <LineChart title={g.name} points={g.points} target={g.target} color="gold" flip={g.lowerIsBetter} />
          <button type="button" class="k-btn k-btn-sm" onClick={p.actions.setGoal}>Change goal</button>
        </section>
      ) : <section class="pg-card"><h2>Pick a target</h2><p class="k-sub">Set a number to aim for and we'll tell you when you're likely to get there.</p><button type="button" class="k-btn" onClick={p.actions.setGoal}>Set a goal</button></section>}
      {p.insights.map((i) => <section key={i.k} class="pg-note"><h2>{i.title}</h2><p class="k-sub">{i.body}</p>{i.action ? <button type="button" class="k-btn k-btn-sm" onClick={() => p.actions.insight(i.action!.hash)}>{i.action.label}</button> : null}</section>)}
      {p.lifts.length ? <section class="pg-sec"><h2>Lifts</h2><p class="k-sub">{p.coached ? "The most we think you could lift once, and how it's changed." : "Estimated 1RM and change over the last 8 weeks."}</p>{p.lifts.map((l) => <LiftRow key={l.eid} l={l} coached={p.coached} />)}</section> : null}
      {r ? (
        <section class="pg-sec">
          <h2>Running</h2>
          {r.miles.some((m) => m.value) ? <BarChart title="Distance each week" points={r.miles} color="ice" /> : null}
          {r.pace.length > 1 ? <><h3>Easy pace: {r.paceNow}</h3>{r.paceChange ? <p class="k-sub">{r.paceChange}</p> : null}<LineChart title="Easy pace" points={r.pace} color="ice" height={120} flip /></> : <p class="k-sub">Log an easy run in two different weeks to see your pace.</p>}
          <details class="pg-more"><summary>Your training paces</summary><ul class="pg-recent">{r.zones.map((z) => <li key={z.name}><span>{z.name}</span><span>{z.pace}</span></li>)}</ul><p class="k-sub">{r.zoneFrom}</p></details>
          <button type="button" class="k-btn" onClick={p.actions.logTest}>Log a fitness test</button>
        </section>
      ) : null}
      <section class="pg-sec">
        <h2>Consistency</h2>
        <p class="k-sub">{p.thisWeek} of {p.planned} planned day{p.planned === 1 ? "" : "s"} this week. Rest days don't count against you.</p>
        <BarChart title="Training days each week" points={p.weeks} plan={p.planned} color="mint" height={72} />
      </section>
      {p.volume.some((v) => v.value) ? <details class="pg-more"><summary>Weekly lifting volume</summary><BarChart title={`Total ${p.volumeUnit} lifted each week`} points={p.volume} /></details> : null}
    </div>
  );
}

function History(p: ProgressProps) {
  const [q, setQ] = useState(p.query || ""), [n, setN] = useState(8), [add, setAdd] = useState(false), [d, setD] = useState("");
  const s = q.trim().toLowerCase(), hits = s ? p.history.filter((h) => h.find.includes(s)) : p.history;
  return (
    <section class="pg-sec" id="prog-history">
      <h2>Workout history</h2>
      <p class="k-sub">Open a day to fix, add or delete sets.</p>
      {(p.repairs || []).length ? <div class="pg-fix" role="group" aria-label="Entries to check">
        <b>{p.repairs!.length === 1 ? "One entry looks wrong" : `${p.repairs!.length} entries look wrong`}</b>
        {p.repairs!.slice(0, 5).map((r) => <div key={r.key} class="pg-fix-item"><p>{r.text}</p><div class="k-row">
          <button type="button" class="k-btn k-btn-sm" onClick={() => p.actions.repair!(r.key, false)}>{r.fix}</button>
          {r.date <= p.today ? <button type="button" class="k-btn k-btn-sm" onClick={() => p.actions.openDay(r.date)}>Open day</button> : null}
          <button type="button" class="k-btn k-btn-sm" onClick={() => p.actions.repair!(r.key, true)}>It's right</button>
        </div></div>)}
      </div> : null}
      {p.history.length > 8 || q ? <input class="pg-search" type="search" aria-label="Search workouts" placeholder="Search exercise or date" value={q} onInput={(e) => setQ((e.target as HTMLInputElement).value)} /> : null}
      {hits.slice(0, n).map((h) => <button key={h.date} type="button" class="pg-row" onClick={() => p.actions.openDay(h.date)}><span class="pg-row-name">{h.label}<small>{h.what}</small></span><span class="pg-row-val"><small>{h.count}</small></span><span class="pg-chev" aria-hidden="true">›</span></button>)}
      {!hits.length ? <p class="k-sub">{q ? "No workouts match." : "No workouts yet."}</p> : null}
      <div class="k-row">
        {hits.length > n ? <button type="button" class="k-btn" onClick={() => setN(n + 30)}>Show more</button> : null}
        {add ? <><label class="k-field">Day<input type="date" max={p.today} value={d} onInput={(e) => setD((e.target as HTMLInputElement).value)} /></label><button type="button" class="k-btn" disabled={!d || d > p.today} onClick={() => p.actions.openDay(d)}>Open</button></> : <button type="button" class="k-btn" onClick={() => setAdd(true)}>Add a past workout</button>}
      </div>
    </section>
  );
}
export function mountProgress(c: Element, p: ProgressProps): void { render(<Progress {...p} />, c as unknown as import("preact").ContainerNode); }
export function mountHistory(c: Element, p: ProgressProps): void { render(<History {...p} />, c as unknown as import("preact").ContainerNode); }

// ── Two small sheets: pick a goal, log a fitness test ───────────────────
export interface GoalOption { id: string; label: string; hint: string; value: string; clock?: boolean }
function GoalSheet(p: { options: GoalOption[]; current: string; onSave: (id: string, value: string) => string | null; onClose: () => void }) {
  const [id, setId] = useState(p.current || p.options[0].id), o = p.options.find((x) => x.id === id) || p.options[0];
  const [v, setV] = useState<Record<string, string>>({}), [err, setErr] = useState("");
  return (
    <Sheet title="Your main goal" onClose={p.onClose}>
      <div class="k-stack" role="radiogroup" aria-label="Goal">{p.options.map((x) => <button key={x.id} type="button" role="radio" aria-checked={x.id === id} class={`k-btn k-btn-left pg-pick ${x.id === id ? "on" : ""}`} onClick={() => { setId(x.id); setErr(""); }}>{x.label}</button>)}</div>
      <label class="k-field k-field-big">{o.hint}<input key={o.id} type="text" inputMode={o.clock ? "text" : "decimal"} placeholder={o.clock ? "25:00" : ""} value={v[id] ?? o.value} onInput={(e) => setV({ ...v, [id]: (e.target as HTMLInputElement).value })} /></label>
      {err ? <p class="k-err" role="alert">{err}</p> : null}
      <button type="button" class="k-btn k-btn-main" onClick={() => setErr(p.onSave(id, v[id] ?? o.value) || "")}>Save goal</button>
    </Sheet>
  );
}
export function mountGoalSheet(c: Element, p: Parameters<typeof GoalSheet>[0]): void { render(<GoalSheet {...p} />, c as unknown as import("preact").ContainerNode); }

const TESTS: ReadonlyArray<readonly [string, string]> = [["mile", "1 mile"], ["fivek", "5K"], ["cooper", "12 minutes"]];
function TestSheet(p: { distUnit: string; onSave: (kind: string, value: string) => string | null; onClose: () => void }) {
  const [kind, setKind] = useState("mile"), [v, setV] = useState(""), [err, setErr] = useState("");
  return (
    <Sheet title="Log a fitness test" onClose={p.onClose}>
      <p class="k-sub">Enter a hard effort you've just done. It resets your training paces.</p>
      <div class="k-seg" role="radiogroup" aria-label="Test">{TESTS.map(([id, label]) => <button key={id} type="button" role="radio" aria-checked={id === kind} class={id === kind ? "on" : ""} onClick={() => { setKind(id); setV(""); setErr(""); }}>{label}</button>)}</div>
      <label class="k-field k-field-big">{kind === "cooper" ? `Distance covered (${p.distUnit})` : "Time (minutes:seconds)"}<input type="text" inputMode={kind === "cooper" ? "decimal" : "text"} placeholder={kind === "cooper" ? "1.5" : kind === "mile" ? "8:00" : "25:00"} value={v} onInput={(e) => setV((e.target as HTMLInputElement).value)} /></label>
      {err ? <p class="k-err" role="alert">{err}</p> : null}
      <button type="button" class="k-btn k-btn-main" onClick={() => setErr(p.onSave(kind, v) || "")}>Save and set my paces</button>
    </Sheet>
  );
}
export function mountTestSheet(c: Element, p: Parameters<typeof TestSheet>[0]): void { render(<TestSheet {...p} />, c as unknown as import("preact").ContainerNode); }
