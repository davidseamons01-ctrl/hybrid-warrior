/**
 * Reads what the "Hybrid Health" Apple Shortcut copies (scripts/build-shortcut.mjs):
 * raw heart-rate, active-calorie and step readings from the last 24 hours.
 *
 * Shortcuts can't read workouts from Apple Health, so they are found here: while
 * the watch records a workout it takes a pulse every few seconds, and otherwise
 * only every few minutes. Pure: no storage, no clipboard.
 */
export interface Pulse { t: number; v: number }
export interface Amount { s: number; e: number; v: number; src: string }
export interface HealthReading { now: number; hr: Pulse[]; cal: Amount[]; steps: Amount[]; missing: string[] }
/** One stretch of exercise on the watch. `rough`: timed from logged sets instead. */
export interface WatchWorkout { date: string; start: number; end: number; min: number; avg: number; max: number; cal: number; rough?: boolean }

const MIN = 60_000;

/** ISO 8601, or whatever date style the phone falls back to. NaN if unreadable. */
export function readDate(raw: string): number {
  const s = raw.trim().replace(/[\u202f\u00a0]/g, " ");
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return Date.parse(s.replace(/([+-]\d{2})(\d{2})$/, "$1:$2"));
  return Date.parse(s.replace(/ at /i, " ").replace(/^(\w+day), /i, ""));
}
/** "1,008.1", "7,25", "412 count" → number. NaN if there isn't one. */
export function readNumber(raw: string): number {
  const m = raw.replace(/[\u202f\u00a0’']/g, "").match(/-?\d[\d.,]*/);
  if (!m) return NaN;
  let n = m[0];
  const dot = n.lastIndexOf("."), comma = n.lastIndexOf(",");
  if (dot >= 0 && comma >= 0) n = dot > comma ? n.replace(/,/g, "") : n.replace(/\./g, "").replace(",", ".");
  else if (comma >= 0) n = /^-?\d{1,3}(,\d{3})+$/.test(n) ? n.replace(/,/g, "") : n.replace(",", ".");
  return Number(n);
}

export function readHealth(text: string): HealthReading | null {
  const lines = String(text || "").split(/\r?\n/);
  if (!/^\s*HYBRID HEALTH 1\s*$/.test(lines[0] || "")) return null;
  const part: Record<string, string[]> = {};
  let key = "";
  for (const l of lines.slice(1)) {
    const h = l.match(/^#([a-z]+(?:\.[a-z]+)?)\s*$/);
    if (h) part[(key = h[1])] = []; else if (key && l.trim()) part[key].push(l.trim());
  }
  const col = (k: string) => part[k] || [], missing: string[] = [];
  const now = readDate(col("now")[0] || "");
  // Rows are matched by position, so lists of different lengths can't be trusted.
  const amounts = (k: string): Amount[] => {
    const s = col(`${k}.start`), e = col(`${k}.end`), v = col(`${k}.value`), src = col(`${k}.source`), unit = col(`${k}.unit`);
    if (!s.length || s.length !== v.length || s.length !== e.length) { missing.push(k); return []; }
    return s.map((x, i) => ({ s: readDate(x), e: readDate(e[i]), src: src.length === s.length ? src[i] : "",
      v: readNumber(v[i]) * (/^kj$/i.test((unit.length === s.length ? unit[i] : unit[0]) || "") ? 1 / 4.184 : 1) })).filter((r) => r.e >= r.s && r.v >= 0);
  };
  const t = col("hr.start"), v = col("hr.value");
  let hr: Pulse[] = [];
  if (!t.length || t.length !== v.length) missing.push("hr");
  else {
    hr = t.map((x, i) => ({ t: readDate(x), v: readNumber(v[i]) })).filter((p) => p.t > 0 && p.v > 0);
    if (hr.length && hr.every((p) => p.v < 5)) hr = hr.map((p) => ({ t: p.t, v: p.v * 60 })); // beats per second
    hr = hr.filter((p) => p.v >= 25 && p.v <= 250).sort((a, b) => a.t - b.t);
  }
  return { now: now > 0 ? now : Date.now(), hr, cal: withoutDoubles(amounts("cal")), steps: withoutDoubles(amounts("steps")), missing };
}

/**
 * The phone and the watch both count. Sources go one at a time, watch first and
 * phone last (other names, like a renamed device, in between, fullest first). A
 * record that overlaps one already kept from another source is left out whole.
 */
export function withoutDoubles(rows: Amount[]): Amount[] {
  const by = new Map<string, Amount[]>();
  for (const r of rows) { const l = by.get(r.src); if (l) l.push(r); else by.set(r.src, [r]); }
  const rank = (src: string) => (/watch/i.test(src) ? 0 : /iphone|ipad/i.test(src) ? 2 : 1), sum = (l: Amount[]) => l.reduce((t, r) => t + r.v, 0);
  const layers = [...by].sort((a, b) => rank(a[0]) - rank(b[0]) || sum(b[1]) - sum(a[1])).map(([, l]) => l);
  const out: Amount[] = [];
  let taken: Array<[number, number]> = [];
  for (const mine of layers) {
    const free = mine.filter((r) => {
      let lo = 0, hi = taken.length; // first span that ends after this one starts
      while (lo < hi) { const m = (lo + hi) >> 1; if (taken[m][1] > r.s) hi = m; else lo = m + 1; }
      return !(lo < taken.length && taken[lo][0] < Math.max(r.e, r.s + 1));
    });
    out.push(...free);
    const all = [...taken, ...free.map((r): [number, number] => [r.s, r.e])].sort((a, b) => a[0] - b[0]);
    taken = [];
    for (const [s, e] of all) { const l = taken[taken.length - 1]; if (l && s <= l[1]) l[1] = Math.max(l[1], e); else taken.push([s, e]); }
  }
  return out.sort((a, b) => a.s - b.s);
}

/** Total between two times; a record that is partly inside counts partly. */
export function sumBetween(rows: Amount[], from: number, to: number): number {
  return rows.reduce((t, r) => {
    if (r.e === r.s) return t + (r.s >= from && r.s < to ? r.v : 0);
    const inside = Math.min(r.e, to) - Math.max(r.s, from);
    return inside > 0 ? t + (r.v * inside) / (r.e - r.s) : t;
  }, 0);
}

/** Each pulse counts until the next one, for at most a minute, so gaps don't skew the average. */
function pulseStats(p: Pulse[]): { avg: number; max: number } {
  let sum = 0, w = 0;
  p.forEach((x, i) => { const d = i + 1 < p.length ? Math.min(MIN, Math.max(1, p[i + 1].t - x.t)) : 5000; sum += x.v * d; w += d; });
  return { avg: Math.round(sum / w), max: Math.round(Math.max(...p.map((x) => x.v))) };
}

/**
 * Workouts in the reading. `logged` holds when sets were saved in the app, by
 * date: without a watch workout, those times stand in for it.
 */
export function findWorkouts(h: HealthReading, dateOf: (ms: number) => string, logged: Record<string, number[]> = {}): WatchWorkout[] {
  const make = (p: Pulse[], start: number, end: number, rough?: boolean): WatchWorkout =>
    ({ date: dateOf(start), start, end, min: Math.max(1, Math.round((end - start) / MIN)), ...pulseStats(p), cal: Math.round(sumBetween(h.cal, start, end)), ...(rough ? { rough } : {}) });
  const runs: Pulse[][] = [];
  for (const p of h.hr) { const r = runs[runs.length - 1]; if (r && p.t - r[r.length - 1].t <= MIN) r.push(p); else runs.push([p]); }
  const dense = runs.filter((r) => { const span = r[r.length - 1].t - r[0].t; return span >= 90_000 && span / (r.length - 1) <= 20_000; });
  // A paused workout or a lost pulse splits one workout in two.
  const whole: Pulse[][] = [];
  for (const r of dense) { const l = whole[whole.length - 1]; if (l && r[0].t - l[l.length - 1].t <= 4 * MIN) l.push(...r); else whole.push([...r]); }
  const out = whole.filter((r) => r[r.length - 1].t - r[0].t >= 5 * MIN).map((r) => make(r, r[0].t, r[r.length - 1].t));
  for (const [date, times] of Object.entries(logged)) {
    const at = times.filter((x) => x > 0).sort((a, b) => a - b);
    if (at.length < 2 || out.some((w) => w.date === date)) continue;
    const s = at[0], e = at[at.length - 1], p = h.hr.filter((x) => x.t >= s && x.t <= e);
    if (e - s >= 5 * MIN && e - s <= 240 * MIN && p.length >= 3) out.push({ ...make(p, s, e, true), date });
  }
  return out.sort((a, b) => a.start - b.start);
}

/** Add new workouts to the saved ones. The same workout read twice is kept once, in its fullest version. */
export function mergeWorkouts(saved: WatchWorkout[], fresh: WatchWorkout[]): WatchWorkout[] {
  let out = [...saved];
  for (const w of fresh) {
    const same = out.filter((x) => x.start < w.end && w.start < x.end);
    if (same.some((x) => !x.rough && (w.rough || x.min > w.min))) continue;
    out = out.filter((x) => !same.includes(x)).concat(w);
  }
  return out.sort((a, b) => a.start - b.start);
}
