// ─────────────────────────────────────────────────────────────
//  Training profiles: 15 kinds of people, one engine.
//  Replaces the 128-plan grid (docs/program-review.md). Days, minutes,
//  equipment, focus and running base are SETTINGS inside a profile. Pure: no
//  DOM, storage or clock — ui.js passes in everything it knows about the user.
// ─────────────────────────────────────────────────────────────
import type { EquipmentInput, Goal } from "./types";
import { canDo, equipmentSet, exerciseNeeds } from "./equipment";
import { fmtPace } from "./running";
import type { PaceZones } from "./running";

export type ProfileId =
  | "first_steps" | "healthy_start" | "lean_strong" | "three_day_muscle" | "muscle_45"
  | "glutes_back" | "thirty_minute" | "strength_34" | "serious_strength" | "meet_prep"
  | "first_5k" | "faster_5k" | "half_marathon" | "lift_run" | "fitness_test";
export type WantId = "start" | "lose_fat" | "muscle" | "strength" | "run" | "lift_run" | "test";
export type FocusId = "none" | "glutes" | "legs" | "back" | "chest" | "shoulders" | "arms";
export type TestType = "military" | "fire" | "police_job" | "police_norms";
export type ProfileQuestion = "longest_run" | "event_date" | "test_type" | "focus" | "cardio";

export interface Profile {
  id: ProfileId;
  name: string;
  me: string;            // "This is me" line
  about: string;         // what the weeks do, in plain words
  goal: Goal;            // legacy goal bucket (labels, scoring)
  days: [number, number];
  minutes: [number, number];
  weeks: number;         // default block length
  weekRange: [number, number];
  asks: ProfileQuestion[];
  next: ProfileId[];
}

const P = (
  id: ProfileId, name: string, me: string, about: string, goal: Goal,
  days: [number, number], minutes: [number, number], weeks: number, weekRange: [number, number],
  asks: ProfileQuestion[], next: ProfileId[],
): Profile => ({ id, name, me, about, goal, days, minutes, weeks, weekRange, asks, next });

export const PROFILES: Profile[] = [
  P("first_steps", "First Steps", "I've never really lifted", "Two simple full-body workouts that take turns. Same moves each week, so you learn them.", "beginner", [3, 3], [35, 45], 8, [8, 8], [], ["three_day_muscle", "strength_34", "glutes_back"]),
  P("healthy_start", "Healthy Start", "I want to lose weight and don't know where to begin", "Two full-body strength days and one easy cardio day. No running and no breathless circuits.", "fat_loss", [3, 3], [35, 45], 8, [8, 8], ["focus"], ["lean_strong", "first_steps", "first_5k"]),
  P("lean_strong", "Lean & Strong", "I lift already and want to lose fat, not muscle", "Heavy enough lifting to keep muscle, with short low-impact cardio after.", "fat_loss", [3, 5], [45, 60], 12, [8, 12], ["focus"], ["muscle_45", "strength_34", "three_day_muscle"]),
  P("three_day_muscle", "Three-Day Muscle", "I want size from three solid sessions", "Three different full-body days, so every muscle is trained three times a week.", "muscle", [3, 3], [60, 75], 12, [12, 12], ["focus"], ["muscle_45", "strength_34", "lean_strong"]),
  P("muscle_45", "Muscle 4–5 Days", "I want size and love being in the gym", "Upper and lower days, with even work for every muscle.", "muscle", [4, 5], [45, 75], 12, [12, 12], ["focus"], ["serious_strength", "three_day_muscle", "lean_strong"]),
  P("glutes_back", "Glutes & Back", "I mainly want glutes and a stronger back", "Glutes and back every session, trained with real weight, plus a balanced full body.", "muscle", [3, 3], [45, 50], 12, [12, 12], [], ["muscle_45", "strength_34", "lean_strong"]),
  P("thirty_minute", "30-Minute Lifter", "I know how to lift but have no time", "Paired exercises that keep you moving. Done in under 30 minutes.", "muscle", [3, 3], [25, 29], 8, [8, 8], ["focus"], ["three_day_muscle", "strength_34", "lean_strong"]),
  P("strength_34", "Strength 3–4 Days", "I want to get stronger around a normal week", "Squat, bench and deadlift, each trained twice a week.", "strength", [3, 4], [45, 75], 13, [13, 13], ["focus"], ["serious_strength", "meet_prep", "muscle_45"]),
  P("serious_strength", "Serious Strength", "I track every lift and want new maxes", "Two muscle-building days, a power day, then heavy lower and heavy upper.", "strength", [5, 5], [60, 75], 13, [13, 13], [], ["meet_prep", "muscle_45", "strength_34"]),
  P("meet_prep", "Meet Prep", "I have a powerlifting meet or test date", "Squat, bench and deadlift several times a week, easing off so you peak on the day.", "powerlifting", [3, 5], [65, 85], 13, [8, 16], ["event_date"], ["muscle_45", "serious_strength", "strength_34"]),
  P("first_5k", "First 5K", "I can run a mile or two and want to finish a 5K", "Three easy run-walks a week that slowly get longer. No timed tests.", "endurance", [3, 3], [25, 40], 8, [8, 10], ["longest_run"], ["faster_5k", "lift_run", "first_steps"]),
  P("faster_5k", "Faster 5K/10K", "I run already and want to go faster or further", "One faster run, one long run and easy miles around them.", "endurance", [3, 5], [30, 60], 12, [10, 13], ["longest_run", "event_date"], ["half_marathon", "lift_run", "faster_5k"]),
  P("half_marathon", "Half Marathon", "I'm training for 13.1 miles", "A faster run, one strength day, an easy run and a long run that builds each week.", "endurance", [4, 4], [45, 120], 13, [10, 20], ["longest_run", "event_date"], ["faster_5k", "lift_run", "strength_34"]),
  P("lift_run", "Lift + Run", "I want to be good at both", "Full-body lifting and running on separate days, so neither spoils the other.", "hybrid", [3, 5], [45, 75], 12, [12, 12], ["longest_run", "cardio"], ["half_marathon", "strength_34", "faster_5k"]),
  P("fitness_test", "Fitness Test", "I have a police, fire or military test", "Strength, conditioning and practice at the test itself.", "hybrid", [4, 5], [50, 65], 12, [12, 24], ["test_type", "event_date", "longest_run"], ["lift_run", "strength_34", "faster_5k"]),
];
export const profileById = (id: string | null | undefined): Profile | null => PROFILES.find((p) => p.id === id) || null;

export const WANTS: Array<{ id: WantId; label: string; line: string; profiles: ProfileId[] }> = [
  { id: "start", label: "Get started", line: "I'm new, or coming back after years", profiles: ["first_steps", "healthy_start", "first_5k"] },
  { id: "lose_fat", label: "Lose fat", line: "Lose weight and feel better", profiles: ["healthy_start", "lean_strong"] },
  { id: "muscle", label: "Build muscle", line: "Get bigger or change my shape", profiles: ["first_steps", "three_day_muscle", "muscle_45", "glutes_back"] },
  { id: "strength", label: "Get stronger", line: "Lift more weight", profiles: ["first_steps", "strength_34", "serious_strength", "meet_prep"] },
  { id: "run", label: "Run", line: "Finish a race or get faster", profiles: ["first_5k", "faster_5k", "half_marathon"] },
  { id: "lift_run", label: "Lift and run", line: "Be good at both", profiles: ["lift_run"] },
  { id: "test", label: "Pass a test", line: "Police, fire or military", profiles: ["fitness_test"] },
];

export const TEST_TYPES: Array<{ id: TestType; label: string; line: string }> = [
  { id: "military", label: "Military", line: "Push-ups, core and a timed run" },
  { id: "fire", label: "Firefighter", line: "Stairs, carries and drags. No running" },
  { id: "police_job", label: "Police: job tasks", line: "Obstacles, drags and short sprints" },
  { id: "police_norms", label: "Police: fitness scores", line: "Push-ups, sit-ups, 300 m and 1.5 miles" },
];
export const FOCUS_OPTIONS: Array<{ id: FocusId; label: string }> = [
  { id: "none", label: "Balanced" }, { id: "glutes", label: "Glutes" }, { id: "legs", label: "Legs" },
  { id: "back", label: "Back" }, { id: "chest", label: "Chest" }, { id: "shoulders", label: "Shoulders" }, { id: "arms", label: "Arms" },
];

/** What a user chose inside a profile. Stored as S.profileCfg. */
export interface ProfileConfig {
  id: ProfileId;
  days: number;
  minutes: number;
  weeks: number;
  focus: FocusId;
  longestRun: number;                  // miles, longest run in the last 30 days at sign-up
  cardio: "run" | "low";               // lift_run: swap runs for bike/row/walk
  test: TestType;
  eventDate: string;                   // "" or YYYY-MM-DD
  gentle: boolean;                     // health flag not cleared yet: no hard efforts or tests
}

/** The last time an exercise was trained, before the day being built. */
export interface LiftHistory { weight: number; minReps: number; sets: number; hard: boolean; easy: boolean }

export interface BuildInputs {
  equip: EquipmentInput;
  max: { bench: number; squat: number; dead: number };
  adapt?: { bench?: number; squat?: number; dead?: number };
  zones: PaceZones;
  history?: (eid: string) => LiftHistory | null;
  /** Last two sessions both felt too hard. */
  tired?: boolean;
  lifeStage?: string;
  /** Real longest run from the log: miles and the block week it is known in. */
  recentRun?: { week: number; miles: number } | null;
}

export interface SessionExercise {
  eid: string; sets: number; reps: number; target: number; unit: string; reason: string;
  restSec: number; pair?: string; runType?: string; miles?: number;
  repRange?: [number, number]; setType?: string; isBenchmark?: boolean;
}
export interface BuiltSession {
  focus: string; warmup: string; exs: SessionExercise[]; finisher: string;
  minutes: number; kind: WeekKind; summary: string;
}

/* ---------- block shape ---------- */

export type WeekKind = "build" | "deload" | "taper" | "test" | "between";
export interface WeekInfo { week: number; kind: WeekKind; phase: string; note: string; pct: number }

const clamp = (n: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, n));
const r5 = (n: number): number => Math.round(n / 5) * 5;
const floor1 = (n: number): number => Math.floor(n * 10 + 1e-6) / 10;

/** Lighter weeks, set by profile. Beginner plans have none: they ease off only
 *  when two sessions in a row feel too hard. */
export function deloadWeeks(id: ProfileId, weeks: number): number[] {
  switch (id) {
    case "three_day_muscle": case "muscle_45": case "glutes_back": return [Math.round(weeks / 2), weeks];
    case "lean_strong": return weeks > 8 ? [Math.round(weeks / 2)] : [5];
    case "strength_34": case "serious_strength": return [5, 10];
    case "meet_prep": return [Math.round((weeks * 6) / 13)];
    case "faster_5k": case "half_marathon": {
      const out: number[] = [];
      for (let w = 4; w <= weeks - 3; w += 4) out.push(w);
      return out;
    }
    case "lift_run": return [4, 8];
    case "fitness_test": return mockTestWeeks(weeks).map((w) => w + 1);
    default: return [];
  }
}
export function taperWeeks(id: ProfileId, weeks: number): number[] {
  if (id === "meet_prep" || id === "half_marathon") return [weeks - 1];
  return [];
}
/** Practice tests: weeks 5 and 9 of 12, scaled to longer blocks. */
export function mockTestWeeks(weeks: number): number[] {
  return [Math.round((weeks * 5) / 12), Math.round((weeks * 9) / 12)];
}
const hasTest = (c: ProfileConfig): boolean =>
  !c.gentle && ["strength_34", "serious_strength", "meet_prep", "faster_5k", "half_marathon", "fitness_test"].includes(c.id);

// Main-lift load as a share of max, first → last building week.
const PCT: Partial<Record<ProfileId, [number, number]>> = {
  strength_34: [0.7, 0.9], serious_strength: [0.7, 0.91], meet_prep: [0.72, 0.92],
  lean_strong: [0.7, 0.8], lift_run: [0.68, 0.84], faster_5k: [0.68, 0.8], half_marathon: [0.7, 0.82], fitness_test: [0.7, 0.85],
};

export function weekInfo(c: ProfileConfig, week: number): WeekInfo {
  const W = c.weeks;
  if (week > W) return { week, kind: "between", phase: "Between plans", note: "Your plan is finished. These are light sessions until you pick the next one.", pct: 0.65 };
  const w = Math.max(1, week);
  const del = deloadWeeks(c.id, W), tap = taperWeeks(c.id, W);
  const kindOf = (x: number): WeekKind =>
    x === W && hasTest(c) ? "test" : tap.includes(x) && hasTest(c) ? "taper" : del.includes(x) ? "deload" : "build";
  const build: number[] = [];
  for (let i = 1; i <= W; i++) if (kindOf(i) === "build") build.push(i);
  const kind = kindOf(w);
  const pos = build.filter((x) => x <= w).length;
  const p = build.length > 1 ? clamp((pos - 1) / (build.length - 1), 0, 1) : 0;
  const [lo, hi] = PCT[c.id] || [0.65, 0.75];
  const top = c.gentle ? Math.min(hi, 0.75) : hi;
  const pct = kind === "deload" ? 0.62 : kind === "taper" ? 0.8 : lo + (top - lo) * p;
  const third = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
  const names: Record<string, [string, string, string]> = {
    beginner: ["Learn", "Build", "Grow"], fat_loss: ["Settle in", "Build", "Push on"], muscle: ["Volume", "Build", "Push hard"],
    strength: ["Muscle", "Strength", "Peak"], powerlifting: ["Muscle", "Strength", "Peak"], endurance: ["Base", "Build", "Peak"], hybrid: ["Base", "Build", "Peak"],
  };
  const prof = profileById(c.id) as Profile;
  const phase = kind === "deload" ? "Lighter week" : kind === "taper" ? "Taper"
    : kind === "test" ? (c.id === "half_marathon" ? "Race week" : c.id === "meet_prep" ? "Meet week" : "Test week") : names[prof.goal][third];
  return { week: w, kind, phase, note: weekNote(c, w, kind, third), pct };
}

function weekNote(c: ProfileConfig, w: number, kind: WeekKind, third: number): string {
  if (kind === "deload") return "A lighter week on purpose. Less work now lets the last few weeks sink in.";
  if (kind === "taper") return "Less work, same sharpness. You keep your fitness and lose the tiredness.";
  if (kind === "test") {
    if (c.id === "half_marathon") return "Race week. Short easy runs, then 13.1 miles.";
    if (c.id === "meet_prep") return "Meet week. Light practice only until the day.";
    if (c.id === "fitness_test") return "Test week. Easy days, then your test.";
    return "Test week. See how far you've come.";
  }
  if (c.id === "fitness_test" && !c.gentle && mockTestWeeks(c.weeks).includes(w)) return "Practice test this week. Treat it like the real one.";
  const run = c.id === "first_5k" || c.id === "faster_5k" || c.id === "half_marathon";
  if (run) return third === 0 ? "Easy miles first. You should be able to talk while running." : third === 1 ? "The long run grows a little each week." : "Your longest running weeks.";
  if (c.id === "first_steps" || c.id === "healthy_start") return third === 0 ? "Learn the moves. Every set should feel comfortable." : third === 1 ? "Add a rep when you can. Add weight once you reach the top number." : "Same moves, more weight than you started with.";
  const pct = PCT[c.id];
  if (pct) return third === 0 ? "Moderate weights. Leave two or three reps in the tank." : third === 1 ? "Weights go up and reps come down." : "Your heaviest weeks. Rest fully between sets.";
  return third === 0 ? "Find weights that leave one to three reps in the tank." : third === 1 ? "Beat last week by a rep or a little weight." : "Push close to your limit on the last set.";
}

/* ---------- movement pools ---------- */

/** First option the user has the equipment for wins, so one template serves a
 *  full gym, dumbbells at home, or nothing at all. */
const POOL: Record<string, string[]> = {
  squatBar: ["squat", "goblet_squat", "leg_press", "split_squat", "air_squat"],
  squatPause: ["paused_squat", "front_squat", "goblet_squat", "split_squat"],
  frontSquat: ["front_squat", "leg_press", "goblet_squat", "split_squat"],
  squatEasy: ["leg_press", "goblet_squat", "air_squat"],
  quad: ["leg_press", "bss", "split_squat", "air_squat"],
  quadIso: ["leg_ext", "step_up", "split_squat", "air_squat"],
  single: ["bss", "split_squat", "step_up"],
  lunge: ["lunge", "split_squat"],
  stepUp: ["step_up", "split_squat"],
  deadlift: ["deadlift", "db_rdl", "kb_swing", "glute_bridge"],
  hinge: ["rdl", "db_rdl", "kb_swing", "glute_bridge"],
  hingeEasy: ["db_rdl", "rdl", "back_extension", "glute_bridge"],
  thrust: ["bb_hip_thrust", "hip_thrust", "glute_bridge"],
  thrustDb: ["hip_thrust", "bb_hip_thrust", "glute_bridge"],
  ham: ["leg_curl", "back_extension", "db_rdl", "glute_bridge", "single_leg_bridge"],
  calf: ["calf_raise", "bw_calf_raise"],
  abduct: ["hip_abduction", "clamshell", "side_leg_raise"],
  abductAlt: ["side_leg_raise", "fire_hydrant"],
  benchBar: ["bench", "db_bench", "machine_chest_press", "floor_press", "db_floor_press", "pushup"],
  benchPause: ["paused_bench", "db_bench", "machine_chest_press", "floor_press", "db_floor_press", "pushup"],
  pressEasy: ["machine_chest_press", "db_bench", "db_floor_press", "pushup"],
  pressDb: ["db_bench", "machine_chest_press", "db_floor_press", "pushup"],
  incline: ["incline_db", "decline_pushup", "pushup"],
  closeGrip: ["cgbench", "dip", "floor_press", "diamond_pushup"],
  ohpBar: ["bb_ohp", "ohp", "pike_pushup"],
  ohp: ["ohp", "bb_ohp", "pike_pushup"],
  rowBar: ["row", "db_row", "seated_cable_row", "band_row", "inverted_row", "backpack_row"],
  row: ["seated_cable_row", "chest_supported_row", "db_row", "band_row", "inverted_row", "backpack_row"],
  rowDb: ["db_row", "chest_supported_row", "seated_cable_row", "band_row", "inverted_row", "backpack_row"],
  pulldown: ["lat_pulldown", "band_pulldown", "pullup", "prone_pulldown"],
  pullup: ["pullup", "lat_pulldown", "band_pulldown", "prone_pulldown"],
  side: ["lat_raise", "band_lat_raise", "floor_y_raise"],
  rear: ["rear_delt_fly", "face_pull", "floor_y_raise"],
  curl: ["db_curl", "bb_curl", "cable_curl", "band_curl", "backpack_curl"],
  curlAlt: ["hammer_curl", "cable_curl", "bb_curl", "band_curl", "backpack_curl"],
  tri: ["tricep_pushdown", "overhead_ext", "band_pressdown", "diamond_pushup"],
  triAlt: ["overhead_ext", "skullcrusher", "tricep_pushdown", "band_pressdown", "diamond_pushup"],
  fly: ["cable_fly", "pec_deck", "decline_pushup"],
  plank: ["plank"], sidePlank: ["side_plank"], deadBug: ["toe_tap"], crunch: ["cable_crunch", "toe_tap"],
  legRaise: ["hanging_leg_raise", "toe_tap"], situp: ["situp"], pushup: ["pushup"],
  carry: ["farmer", "suitcase", "side_plank"], suitcase: ["suitcase", "side_plank"],
  jump: ["box_jump", "air_squat"],
};

/** Starting working weight as a share of a known max (b/s/d), kept low on
 *  purpose. After the first session, the log takes over. */
const START: Record<string, [("b" | "s" | "d"), number]> = {
  bench: ["b", 0.65], paused_bench: ["b", 0.65], cgbench: ["b", 0.55], db_bench: ["b", 0.25], incline_db: ["b", 0.22], floor_press: ["b", 0.55], db_floor_press: ["b", 0.23], machine_chest_press: ["b", 0.5],
  squat: ["s", 0.65], paused_squat: ["s", 0.6], front_squat: ["s", 0.5], goblet_squat: ["s", 0.25], leg_press: ["s", 1.0], leg_ext: ["s", 0.28], leg_curl: ["s", 0.24], calf_raise: ["s", 0.45],
  step_up: ["s", 0.09], lunge: ["s", 0.1], bss: ["s", 0.1], hip_abduction: ["s", 0.3],
  deadlift: ["d", 0.65], rdl: ["d", 0.45], db_rdl: ["d", 0.17], bb_hip_thrust: ["d", 0.5], hip_thrust: ["d", 0.18], kb_swing: ["d", 0.14], farmer: ["d", 0.18], suitcase: ["d", 0.13], sandbag_carry: ["d", 0.2], drag: ["d", 0.35], stair_climb: ["d", 0.08],
  row: ["b", 0.5], db_row: ["b", 0.25], chest_supported_row: ["b", 0.2], seated_cable_row: ["b", 0.5], lat_pulldown: ["b", 0.5],
  ohp: ["b", 0.16], bb_ohp: ["b", 0.4], lat_raise: ["b", 0.05], rear_delt_fly: ["b", 0.05],
  arnold_press: ["b", 0.14], shrug: ["d", 0.15], hack_squat: ["s", 0.6],
  db_curl: ["b", 0.1], bb_curl: ["b", 0.22], cable_curl: ["b", 0.18], hammer_curl: ["b", 0.11], tricep_pushdown: ["b", 0.22], overhead_ext: ["b", 0.15], skullcrusher: ["b", 0.2], cable_fly: ["b", 0.08], pec_deck: ["b", 0.35], cable_crunch: ["b", 0.25],
};
const PER_HAND = new Set(["db_bench", "db_floor_press", "arnold_press", "shrug", "incline_db", "step_up", "lunge", "bss", "db_rdl", "db_row", "chest_supported_row", "ohp", "lat_raise", "rear_delt_fly", "db_curl", "hammer_curl", "cable_fly", "farmer", "suitcase"]);
const HOLD = new Set(["plank", "side_plank", "farmer", "suitcase", "sandbag_carry", "drag"]);
const BANDED = new Set(["band_curl", "band_lat_raise", "band_pressdown", "champagne", "clamshell", "band_row", "band_pulldown", "face_pull"]);

/** Maxes to size first loads from. One nobody has entered is guessed low from the others. */
const startBase = (m: { bench: number; squat: number; dead: number }) => {
  const legs = m.squat || m.dead || m.bench;
  return { b: m.bench || legs * 0.6, s: legs, d: m.dead || legs };
};

/** Unit and a careful first load for an exercise swapped in for missing gear. */
export function swapLoad(eid: string, max: { bench: number; squat: number; dead: number }): { unit: string; start: number; hold: boolean } {
  const st = START[eid], base = startBase(max);
  const hold = HOLD.has(eid);
  return {
    hold, start: st && base[st[0]] > 0 ? Math.max(5, r5(base[st[0]] * st[1] * 0.85)) : 0,
    unit: hold ? (eid === "side_plank" || eid === "suitcase" ? "sec/side" : "sec") : BANDED.has(eid) ? "band" : st ? (PER_HAND.has(eid) ? "lb/hand" : "lb") : "BW",
  };
}

/** Muscles each exercise trains directly. Used for focus sets and set counts. */
export const PRIMARY: Record<string, string[]> = {
  squat: ["quads", "glutes"], paused_squat: ["quads", "glutes"], front_squat: ["quads"], goblet_squat: ["quads", "glutes"], leg_press: ["quads", "glutes"], leg_ext: ["quads"], bss: ["quads", "glutes"], lunge: ["quads", "glutes"], step_up: ["quads", "glutes"], split_squat: ["quads", "glutes"], air_squat: ["quads"],
  deadlift: ["hams", "glutes", "back"], rdl: ["hams", "glutes"], db_rdl: ["hams", "glutes"], kb_swing: ["hams", "glutes"], leg_curl: ["hams"], back_extension: ["hams", "glutes"], glute_bridge: ["glutes", "hams"], single_leg_bridge: ["glutes", "hams"],
  bb_hip_thrust: ["glutes"], hip_thrust: ["glutes"], hip_abduction: ["glutes"], clamshell: ["glutes"], side_leg_raise: ["glutes"], fire_hydrant: ["glutes"],
  calf_raise: ["calves"], bw_calf_raise: ["calves"],
  bench: ["chest"], paused_bench: ["chest"], db_bench: ["chest"], incline_db: ["chest"], machine_chest_press: ["chest"], floor_press: ["chest"], db_floor_press: ["chest"], pushup: ["chest"], decline_pushup: ["chest"], cable_fly: ["chest"], pec_deck: ["chest"], cgbench: ["chest", "arms"], dip: ["chest", "arms"], diamond_pushup: ["arms"],
  row: ["back"], db_row: ["back"], chest_supported_row: ["back"], seated_cable_row: ["back"], lat_pulldown: ["back"], pullup: ["back"], band_row: ["back"], band_pulldown: ["back"], inverted_row: ["back"], backpack_row: ["back"], prone_pulldown: ["back"],
  ohp: ["shoulders"], bb_ohp: ["shoulders"], pike_pushup: ["shoulders"], lat_raise: ["shoulders"], rear_delt_fly: ["shoulders"], face_pull: ["shoulders"], band_lat_raise: ["shoulders"], floor_y_raise: ["shoulders"],
  db_curl: ["arms"], bb_curl: ["arms"], cable_curl: ["arms"], hammer_curl: ["arms"], tricep_pushdown: ["arms"], overhead_ext: ["arms"], skullcrusher: ["arms"], band_curl: ["arms"], backpack_curl: ["arms"], band_pressdown: ["arms"],
  plank: ["core"], side_plank: ["core"], toe_tap: ["core"], cable_crunch: ["core"], hanging_leg_raise: ["core"], situp: ["core"], suitcase: ["core"], farmer: ["core"],
};
/** Movement patterns, so tests can prove each week is balanced. */
export const PATTERN: Record<string, string> = (() => {
  const m: Record<string, string> = {};
  const put = (p: string, ids: string): void => ids.split(" ").forEach((i) => { m[i] = p; });
  put("squat", "squat paused_squat front_squat goblet_squat leg_press bss lunge step_up split_squat air_squat");
  put("hinge", "deadlift rdl db_rdl kb_swing back_extension glute_bridge single_leg_bridge bb_hip_thrust hip_thrust");
  put("hpush", "bench paused_bench floor_press db_floor_press db_bench incline_db machine_chest_press pushup decline_pushup cgbench dip diamond_pushup");
  put("vpush", "ohp bb_ohp pike_pushup");
  put("hpull", "row db_row chest_supported_row seated_cable_row band_row inverted_row backpack_row");
  put("vpull", "lat_pulldown pullup band_pulldown prone_pulldown");
  put("core", "plank side_plank toe_tap cable_crunch hanging_leg_raise situp suitcase farmer");
  return m;
})();
const HEAVY_LEGS = new Set(["squat", "paused_squat", "front_squat", "deadlift"]);
export const isHeavyLegs = (exs: SessionExercise[]): boolean => exs.some((e) => HEAVY_LEGS.has(e.eid));
export const isHardRun = (exs: SessionExercise[]): boolean => exs.some((e) => e.runType === "intervals" || e.runType === "progression" || e.runType === "benchmark");

/* ---------- progression ---------- */

/** Add reps to the top of the range, then weight. */
export function doubleProgression(h: LiftHistory | null, start: number, lo: number, hi: number, loaded: boolean): { weight: number; reps: number; basis: string } {
  if (!h || (loaded && !(h.weight > 0))) return { weight: start, reps: lo, basis: loaded ? "Start light. Pick a weight you could lift 2 or 3 more times." : "Stop a little before you have to." };
  const w = loaded ? h.weight : 0;
  if (h.hard) return { weight: w, reps: clamp(h.minReps, lo, hi), basis: "Same as last time. It felt hard." };
  if (h.minReps >= hi && loaded) {
    const inc = w >= 200 ? 10 : 5;
    return { weight: w + inc, reps: lo, basis: `You hit ${hi} reps, so the weight goes up ${inc} lb.` };
  }
  return { weight: w, reps: clamp(h.minReps + (h.easy ? 2 : 1), lo, hi), basis: loaded ? `Same weight, one more rep. At ${hi} reps you add weight.` : "One more rep than last time." };
}

/* ---------- entries → prescribed exercises ---------- */

interface Entry {
  pool: string; sets: number; lo: number; hi: number;
  pri: number;                              // 0 = keep, higher = first to go when short on time
  main?: "bench" | "squat" | "dead"; scale?: number; reps?: number;
  rest?: number; pair?: string; extra?: boolean; setType?: string;
}
const A = (pool: string, sets: number, lo: number, hi: number, pri = 1, o: Partial<Entry> = {}): Entry => ({ pool, sets, lo, hi, pri, ...o });
const M = (main: "bench" | "squat" | "dead", pool: string, sets: number, scale = 1, o: Partial<Entry> = {}): Entry =>
  ({ pool, sets, lo: 6, hi: 10, pri: 0, main, scale, ...o });
const X = (pool: string, sets: number, lo: number, hi: number): Entry => ({ pool, sets, lo, hi, pri: 5, extra: true });

const BARBELL_MAIN = new Set(["bench", "paused_bench", "squat", "paused_squat", "front_squat", "deadlift", "cgbench", "rdl"]);
const repsForPct = (p: number): number => (p <= 0.72 ? 6 : p <= 0.77 ? 5 : p <= 0.82 ? 4 : p <= 0.87 ? 3 : 2);

function pickEid(pool: string, equip: Set<string>, used: Set<string>): string | null {
  for (const id of POOL[pool] || [pool]) {
    if (!used.has(id) && canDo(id, equip)) return id;
  }
  return null;
}

interface Ctx { c: ProfileConfig; w: number; info: WeekInfo; inp: BuildInputs; equip: Set<string>; gentle: boolean }

function prescribe(e: Entry, ctx: Ctx, used: Set<string>): SessionExercise | null {
  const eid = pickEid(e.pool, ctx.equip, used);
  if (!eid) return null;
  used.add(eid);
  const { info, inp } = ctx;
  const light = info.kind === "deload" || info.kind === "between" || !!inp.tired;
  const sets = light ? Math.max(e.sets > 1 ? 2 : 1, Math.round(e.sets * 0.6)) : info.kind === "taper" ? Math.max(1, e.sets - 2) : e.sets;
  const base = startBase(inp.max);
  // Percent-based main lift.
  const max = e.main ? inp.max[e.main] : 0;
  if (e.main && BARBELL_MAIN.has(eid) && max > 0 && !ctx.gentle) {
    const pct = info.pct * (e.scale ?? 1) * (inp.tired ? 0.9 : 1);
    const adj = clamp(Number(inp.adapt?.[e.main]) || 1, 0.85, 1.2);
    const reps = e.reps ?? (light ? 5 : repsForPct(pct));
    return { eid, sets, reps, target: r5(max * pct * adj), unit: "lb", restSec: e.rest ?? 150, reason: `${Math.round(pct * 100)}% of your max. Stop with a rep or two left.` };
  }
  const st = START[eid];
  const loaded = !!st;
  const need = exerciseNeeds(eid);
  const hold = HOLD.has(eid);
  let [lo, hi] = [e.lo, e.hi];
  if (hold && lo < 20) [lo, hi] = [30, 45];
  else if (!hold && lo >= 20 && loaded) [lo, hi] = [10, 15];
  // Without weight to add, reps are the only way up. Low-rep sets need a barbell or a machine to be heavy enough.
  else if (!loaded && need === "bodyweight" && !hold) [lo, hi] = [Math.max(lo, 8), Math.max(hi, 20)];
  else if (!hold && lo < 8 && (need === "dumbbell" || need === "kettlebell" || need === "bands")) [lo, hi] = [8, Math.max(hi, 12)];
  if (ctx.gentle && !hold) [lo, hi] = [Math.max(lo, 10), Math.max(hi, 12)];
  const novice = ctx.c.id === "first_steps" || ctx.c.id === "healthy_start";
  const start = st ? Math.max(5, r5(base[st[0]] * st[1] * (novice || ctx.gentle ? 0.85 : 1))) : 0;
  const dp = doubleProgression(inp.history ? inp.history(eid) : null, base[st ? st[0] : "b"] > 0 ? start : 0, lo, hi, loaded);
  const weight = light && loaded ? r5(dp.weight * 0.9) : dp.weight;
  const unit = hold ? (eid === "side_plank" || eid === "suitcase" ? "sec/side" : "sec") : BANDED.has(eid) ? "band" : loaded ? (PER_HAND.has(eid) ? "lb/hand" : "lb") : "BW";
  return {
    eid, sets, reps: dp.reps, target: weight, unit, repRange: [lo, hi],
    restSec: e.rest ?? (hold ? 45 : lo <= 8 ? 90 : 60),
    reason: light ? (inp.tired && info.kind === "build" ? "Lighter today. Your last two sessions felt too hard." : "Lighter on purpose this week.") : dp.basis,
    ...(e.pair ? { pair: e.pair } : {}), ...(e.setType ? { setType: e.setType } : {}),
  };
}

/** Rough minutes for one exercise, from its sets, reps and rests. */
export function exerciseMinutes(x: SessionExercise): number {
  const u = x.unit.toLowerCase();
  if (u === "min" || (u.includes("/mi") && !u.startsWith("sec"))) return x.reps * x.sets;
  if (u.startsWith("sec (")) return (x.sets * (x.target + x.restSec)) / 60;
  const work = u === "sec" ? x.reps : u === "sec/side" ? x.reps * 2 : x.reps * 3.5;
  return (x.sets * (work + x.restSec) + (x.pair ? 30 : 60)) / 60;
}
export const sessionMinutes = (exs: SessionExercise[], warmup: number): number =>
  Math.round(warmup + exs.reduce((t, x) => t + exerciseMinutes(x), 0));

function liftSession(ctx: Ctx, entries: Entry[], warmMin: number, after: SessionExercise[] = []): SessionExercise[] {
  const used = new Set<string>();
  const budget = ctx.c.minutes;
  type Row = { e: Entry; x: SessionExercise };
  const make = (e: Entry): Row | null => { const x = prescribe(e, ctx, used); return x ? { e, x } : null; };
  const rows: Row[] = [];
  const spares: Entry[] = [];
  // Mains first so an accessory can't claim the same exercise.
  for (const e of entries) { if (e.extra) { spares.push(e); continue; } const r = make(e); if (r) rows.push(r); }
  // Focus adds a set or two. It never replaces a lift.
  const f = ctx.c.focus, light = ctx.info.kind !== "build" || !!ctx.inp.tired;
  if (f !== "none" && !light) {
    const hit = rows.filter((r) => (f === "legs" ? ["quads", "hams"] : [f]).some((m) => (PRIMARY[r.x.eid] || []).includes(m)));
    hit.slice(0, 2).forEach((r) => { r.x.sets += 1; r.e = { ...r.e, pri: Math.min(r.e.pri, 1) }; });
  }
  const total = (): number => sessionMinutes([...rows.map((r) => r.x), ...after], warmMin);
  // Too long: shorten the least important work first, then drop it.
  let guard = 60;
  while (total() > budget && guard-- > 0) {
    const cut = rows.filter((r) => r.e.pri > 0).sort((a, b) => b.e.pri - a.e.pri || b.x.sets - a.x.sets);
    const trim = cut.find((r) => r.x.sets > 2);
    if (trim) { trim.x.sets -= 1; continue; }
    const drop = cut.find((r) => r.e.pri > 1) ;
    if (drop) { rows.splice(rows.indexOf(drop), 1); continue; }
    const mains = rows.filter((r) => r.x.sets > 2).sort((a, b) => b.x.sets - a.x.sets);
    if (!mains.length) break;
    mains[0].x.sets -= 1;
  }
  // Room to spare: add an exercise, then sets.
  if (!light) {
    for (const s of spares) {
      if (total() + s.sets * 1.7 + 1 > budget) continue;
      const r = make(s); if (r) rows.push(r);
    }
    guard = 20;
    while (total() < budget * 0.88 && guard-- > 0) {
      const grow = rows.filter((r) => r.e.pri > 0 && r.x.sets < 4).sort((a, b) => a.e.pri - b.e.pri || a.x.sets - b.x.sets)[0];
      if (!grow || ctx.c.id === "first_steps" || ctx.c.id === "healthy_start") break;
      grow.x.sets += 1;
      if (total() > budget) { grow.x.sets -= 1; break; }
    }
  }
  return [...rows.map((r) => r.x), ...after];
}

/* ---------- cardio and running ---------- */

function lowCardio(ctx: Ctx, minutes: number, hard = false): SessionExercise {
  const order = hard ? ["bike_erg", "row_erg", "incline_walk", "brisk_walk"] : ["incline_walk", "easy_bike", "brisk_walk"];
  const eid = order.find((id) => canDo(id, ctx.equip)) || "brisk_walk";
  return { eid, sets: 1, reps: Math.max(5, Math.round(minutes)), target: 0, unit: "min", restSec: 0, reason: hard ? "Go harder for 1 minute, easy for 2, and repeat." : "Easy enough to hold a conversation." };
}

const LONG_GOAL: Partial<Record<ProfileId, [number, number]>> = { faster_5k: [3, 8], half_marathon: [8, 12.5], lift_run: [3, 7], fitness_test: [2.5, 5] };

/** Longest run each week. Never more than 10% past the longest run of the
 *  previous four weeks, starting from what the runner has really done. */
export function longRunMiles(c: ProfileConfig, week: number, recent?: { week: number; miles: number } | null): number {
  const [from, to] = LONG_GOAL[c.id] || [2, 6];
  const baseline = clamp(c.longestRun || 2, 1, to);
  const lastHard = c.weeks - (hasTest(c) ? (c.id === "half_marathon" ? 2 : 1) : 0);
  const del = deloadWeeks(c.id, c.weeks);
  const log: Array<{ w: number; mi: number }> = [{ w: 0, mi: baseline }];
  let out = baseline;
  const last = clamp(week, 1, c.weeks);
  for (let w = 1; w <= last; w++) {
    if (recent && recent.week === w) { log.length = 0; log.push({ w: w - 1, mi: Math.max(1, recent.miles) }); }
    const seen = log.filter((l) => l.w >= w - 4).map((l) => l.mi);
    const ceiling = 1.1 * (seen.length ? Math.max(...seen) : baseline);
    const goal = from + (to - from) * clamp((w - 1) / Math.max(1, lastHard - 1), 0, 1);
    let mi: number;
    if (del.includes(w)) mi = 0.75 * Math.max(...seen);
    else if (w > lastHard) mi = 0.65 * Math.max(...seen);
    else mi = Math.min(Math.max(goal, baseline), ceiling, to);
    out = Math.max(1, floor1(mi));
    log.push({ w, mi: out });
  }
  return out;
}

const cap = (ctx: Ctx, miles: number, pace: number, warm = 5): number => Math.max(1, floor1(Math.min(miles, ((ctx.c.minutes - warm) * 60) / pace)));
function runEx(eid: string, type: string, miles: number, pace: number, reason: string): SessionExercise {
  return { eid, sets: 1, reps: Math.max(8, Math.round((miles * pace) / 60)), target: pace, unit: `${fmtPace(pace)}/mi`, restSec: 0, runType: type, miles, reason: `${miles} miles. ${reason}` };
}
const easyRun = (ctx: Ctx, share: number): SessionExercise => {
  const z = ctx.inp.zones, long = longRunMiles(ctx.c, ctx.w, ctx.inp.recentRun);
  return runEx("steady_run", "steady", cap(ctx, long * share, z.easy), z.easy, "Easy enough to talk in full sentences.");
};
const longEx = (ctx: Ctx): SessionExercise => {
  const z = ctx.inp.zones, mi = longRunMiles(ctx.c, ctx.w, ctx.inp.recentRun);
  // Outside race training, a long run still has to fit the time the user gave.
  return runEx("long_run", "long", ctx.c.id === "half_marathon" ? mi : cap(ctx, mi, z.long), z.long, "Slow and steady. Distance matters, pace doesn't.");
};
/** The week's one faster run, sized to the runner's own long run. */
function qualityRun(ctx: Ctx): { title: string; warmup: string; exs: SessionExercise[] } {
  const z = ctx.inp.zones, long = longRunMiles(ctx.c, ctx.w, ctx.inp.recentRun);
  const shortBase = (ctx.c.longestRun || 0) < 3;
  if (ctx.info.kind !== "build" || ctx.gentle || (shortBase && ctx.w <= 4)) return { title: "Easy Run", warmup: "5 min walk", exs: [easyRun(ctx, 0.7)] };
  const total = cap(ctx, Math.min(long * 0.85, 6), z.easy);
  if (total < 2) return { title: "Easy Run", warmup: "5 min walk", exs: [easyRun(ctx, 0.7)] };
  if (ctx.w % 2 === 0) {
    const mi = Math.max(1, floor1(total));
    return { title: "Finish-Fast Run", warmup: "5 min walk or slow jog", exs: [runEx("pace_prog", "progression", mi, z.steady, `Start easy. Run the last third at about ${fmtPace(z.tempo)}/mi.`)] };
  }
  const rep = ctx.w > ctx.c.weeks / 2 && total >= 4 ? 0.5 : 0.25;
  const n = clamp(Math.round((total * 0.45) / rep), 3, rep === 0.5 ? 6 : 10);
  const warmMi = Math.max(0.5, floor1((total - n * rep) / 2));
  return {
    title: `Intervals · ${n} × ${rep === 0.5 ? 800 : 400} m`, warmup: `${warmMi} miles easy jog`,
    exs: [{ eid: "intervals", sets: n, reps: 1, target: Math.round(z.interval * rep), unit: `sec (${fmtPace(z.interval)}/mi)`, restSec: 90, runType: "intervals", miles: floor1(n * rep + 2 * warmMi), reason: `${n} × ${rep === 0.5 ? 800 : 400} m, fast but repeatable. Jog 90 seconds between, then jog ${warmMi} miles easy to finish.` }],
  };
}
/** First 5K: total distance includes walking; the running part grows ≤10% a week. */
export function firstFiveK(c: ProfileConfig, week: number): { total: number; run: number } {
  const w = clamp(week, 1, c.weeks), p = c.weeks > 1 ? (w - 1) / (c.weeks - 1) : 1;
  const total = Math.round((1.5 + 1.6 * p) * 10) / 10;
  const base = clamp(c.longestRun || 0.5, 0.5, 3);
  const run = Math.min(total, floor1(Math.min(base * Math.pow(1.1, w), Math.max(base, total * (0.6 + 0.4 * p)))));
  return { total, run };
}
function runWalk(ctx: Ctx, share: number, strides: boolean): SessionExercise {
  const { total, run } = firstFiveK(ctx.c, ctx.w);
  const easyWeek = ctx.info.kind === "between" || ctx.inp.tired ? 0.8 : 1;
  const mi = Math.max(1, floor1(total * share * easyWeek)), runMi = Math.min(mi, floor1(run * share * easyWeek));
  const frac = runMi / mi, walkPace = 1080;
  const how = frac >= 0.97 ? "Run it all if you can still talk." : frac >= 0.75 ? "Run 4 minutes, walk 1, and repeat." : frac >= 0.5 ? "Run 2 minutes, walk 1, and repeat." : "Run 1 minute, walk 2, and repeat.";
  // The two shorter days fit the time given; the long one takes what the distance takes.
  const raw = Math.round((runMi * ctx.inp.zones.recovery + (mi - runMi) * walkPace) / 60);
  const min = share < 1 ? Math.min(ctx.c.minutes - 5, raw) : raw;
  return { eid: "run_walk", sets: 1, reps: Math.max(12, min), target: 0, unit: "min", restSec: 0, runType: "easy", miles: mi, reason: `About ${mi} miles. ${how} You should be able to talk.${strides ? " Finish with 4 relaxed 20-second pick-ups." : ""}` };
}

/* ---------- weeks ---------- */

export const slotKey = (id: ProfileId, i: number): string => `${id}:${i + 1}`;
export function parseSlot(slot: string | null | undefined): { id: ProfileId; index: number } | null {
  const m = /^([a-z0-9_]+):(\d+)$/.exec(String(slot || ""));
  return m && profileById(m[1]) ? { id: m[1] as ProfileId, index: Number(m[2]) - 1 } : null;
}
export function weekSlots(c: ProfileConfig): string[] {
  const p = profileById(c.id) as Profile;
  return Array.from({ length: clamp(c.days, p.days[0], p.days[1]) }, (_, i) => slotKey(c.id, i));
}

type Built = { title: string; warmup?: string; warm?: number; exs: SessionExercise[]; summary: string; finisher?: string };
const LIFT_WARM = "5 min easy cardio → 10 bodyweight squats → 10 arm circles";

export function buildSession(c: ProfileConfig, index: number, week: number, inp: BuildInputs): BuiltSession {
  const stage = inp.lifeStage === "pregnancy" || inp.lifeStage === "postpartum";
  const info = weekInfo(stage ? { ...c, gentle: true } : c, week);
  const cfg = stage ? { ...c, gentle: true } : c;
  const ctx: Ctx = { c: cfg, w: Math.min(Math.max(1, week), c.weeks), info, inp, equip: equipmentSet(inp.equip), gentle: cfg.gentle || stage };
  const b = BUILDERS[c.id](ctx, index);
  let exs = b.exs;
  if (stage) exs = exs.map((x) => (x.runType || x.eid === "box_jump" ? { ...lowCardio(ctx, Math.min(30, x.unit === "min" || x.unit.includes("/mi") ? Math.max(10, x.reps > 5 ? x.reps : 20) : 10)), reason: "Low-impact in place of running or jumping." } : x)).filter((x, i, a) => a.findIndex((y) => y.eid === x.eid) === i);
  const warm = b.warm ?? 6;
  const suffix = info.kind === "deload" ? " · lighter week" : "";
  return { focus: b.title + suffix, warmup: b.warmup ?? LIFT_WARM, exs, finisher: b.finisher || "", minutes: sessionMinutes(exs, warm), kind: info.kind, summary: b.summary };
}

const lift = (ctx: Ctx, title: string, summary: string, entries: Entry[], after: SessionExercise[] = [], warm = 6): Built =>
  ({ title, summary, warm, exs: liftSession(ctx, entries, warm, after) });

function testLift(ctx: Ctx, title: string, lifts: Array<["bench" | "squat" | "dead", string]>, rest: Entry[] = []): Built {
  const names = { bench: "bench", squat: "squat", dead: "deadlift" };
  const used = lifts.map(([m, pool]) => prescribe(M(m, pool, 3, 1, { reps: 1 }), { ...ctx, info: { ...ctx.info, pct: 0.97 } }, new Set())).filter((x): x is SessionExercise => !!x)
    .map((x) => (BARBELL_MAIN.has(x.eid) && x.reps === 1 ? { ...x, restSec: 240, reason: "Three singles: about 90%, then 96%, then a new best if it moves well. Never miss a rep." } : x));
  const more = liftSession({ ...ctx, c: { ...ctx.c, minutes: 25 } }, rest, 0);
  return { title, summary: `See what you can ${lifts.map(([m]) => names[m]).join(" and ")} today.`, warm: 12, exs: [...used, ...more.filter((x) => !used.some((u) => u.eid === x.eid))] };
}

/** Strength day used inside running plans: heavy and short, plus jumps. */
function runnerStrength(ctx: Ctx, jumps: boolean): Built {
  const fewer = ctx.info.kind === "taper" || ctx.info.kind === "test";
  return lift({ ...ctx, c: { ...ctx.c, minutes: Math.min(ctx.c.minutes, fewer ? 30 : 50) } }, "Strength for Runners", "Heavy but short, for stronger legs and fewer injuries.", [
    ...(jumps && !ctx.gentle && !fewer ? [A("jump", 3, 4, 5, 2, { rest: 90 })] : []),
    M("squat", "squatBar", 3), M("dead", "hinge", 3, 0.7, { reps: 6 }),
    A("stepUp", 2, 8, 10, 2), A("rowDb", 3, 8, 12), A("pressDb", 2, 8, 12, 2), A("pulldown", 2, 8, 12, 3), A("calf", 3, 10, 15, 1), A("sidePlank", 2, 25, 40, 2),
  ]);
}
const run = (title: string, summary: string, exs: SessionExercise[], warmup = "5 min brisk walk → leg swings"): Built => ({ title, summary, warmup, warm: 5, exs });
const quality = (ctx: Ctx): Built => {
  const q = qualityRun(ctx);
  const x = q.exs[0];
  const jogs = x.runType === "intervals" ? Math.round((((x.miles || 0) - x.sets * (x.reason.includes("800") ? 0.5 : 0.25)) * ctx.inp.zones.easy) / 60) : 5;
  return { title: q.title, summary: x.runType === "steady" ? "A relaxed run at a pace you could chat at." : "The one faster run of the week.", warmup: q.warmup, warm: jogs, exs: q.exs };
};

const BUILDERS: Record<ProfileId, (ctx: Ctx, i: number) => Built> = {
  first_steps(ctx, i) {
    const s = ctx.w <= 2 ? 2 : 3;
    const isA = (ctx.w - 1 + i) % 2 === 0;
    return isA
      ? lift(ctx, "Full Body A", "Legs, chest, back and core. Learn the moves and stay comfortable.", [A("squatEasy", s, 8, 12, 0), A("pressEasy", s, 8, 12, 0), A("row", s, 8, 12, 0), A("ham", s, 10, 12, 1), A("calf", 2, 10, 15, 3), A("plank", 2, 20, 40, 2)])
      : lift(ctx, "Full Body B", "Hips, shoulders, back and core. Learn the moves and stay comfortable.", [A("hingeEasy", s, 8, 12, 0), A("ohp", s, 8, 12, 0), A("pulldown", s, 8, 12, 0), A("squatEasy", s, 10, 12, 1), A("curl", 2, 10, 15, 3), A("deadBug", 2, 8, 12, 2)]);
  },
  healthy_start(ctx, i) {
    const s = ctx.w <= 2 ? 2 : 3;
    if (i === 1) {
      const m = Math.min(ctx.c.minutes - 5, 20 + 2 * (ctx.w - 1));
      return { title: "Easy Cardio", summary: "Steady and low impact. You should be able to talk the whole time.", warmup: "3 min slow walk", warm: 3, exs: [lowCardio(ctx, m)], finisher: "" };
    }
    return i === 0
      ? lift(ctx, "Full Body A", "Whole-body strength at a comfortable effort.", [A("squatEasy", s, 10, 12, 0), A("row", s, 10, 12, 0), A("pressEasy", s, 10, 12, 0), A("ham", 2, 10, 15, 2), A("suitcase", 2, 20, 30, 2)])
      : lift(ctx, "Full Body B", "Whole-body strength at a comfortable effort.", [A("hingeEasy", s, 10, 12, 0), A("pulldown", s, 10, 12, 0), A("ohp", s, 10, 12, 0), A("stepUp", 2, 8, 12, 2), A("deadBug", 2, 8, 12, 2)]);
  },
  lean_strong(ctx, i) {
    const d = clamp(ctx.c.days, 3, 5), cardio = [lowCardio(ctx, ctx.c.minutes >= 55 ? 12 : 8)];
    const upperA = (): Built => lift(ctx, "Upper Body", "Heavy pressing and rowing to hold on to muscle.", [M("bench", "benchBar", 3), A("rowBar", 3, 6, 10, 0), A("ohp", 3, 8, 12), A("pulldown", 3, 8, 12), A("curl", 2, 10, 15, 3), A("tri", 2, 10, 15, 3)], cardio);
    const lowerA = (): Built => lift(ctx, "Lower Body", "Squats and hamstrings, then easy cardio.", [M("squat", "squatBar", 3), A("hinge", 3, 8, 10, 0), A("single", 2, 8, 12, 2), A("ham", 2, 10, 15, 2), A("calf", 2, 10, 15, 3), A("plank", 2, 30, 45, 2)], cardio);
    const upperB = (): Built => lift(ctx, "Upper Body 2", "Shoulders and back first today.", [M("bench", "pressDb", 3), A("pullup", 3, 6, 10, 0), A("incline", 3, 8, 12), A("row", 3, 8, 12), A("side", 2, 12, 15, 3), A("curlAlt", 2, 10, 15, 3)], cardio);
    const lowerB = (): Built => lift(ctx, "Lower Body 2", "Deadlifts and glutes, then easy cardio.", [M("dead", "deadlift", 3), A("quad", 3, 8, 12, 0), A("thrust", 3, 8, 12), A("quadIso", 2, 10, 15, 3), A("sidePlank", 2, 25, 40, 2)], cardio);
    if (d === 3) {
      return [
        lift(ctx, "Full Body A", "Squat, press and row, then easy cardio.", [M("squat", "squatBar", 3), M("bench", "benchBar", 3), A("row", 3, 8, 12, 0), A("ham", 2, 10, 15, 2), A("plank", 2, 30, 45, 2)], cardio),
        lift(ctx, "Full Body B", "Deadlift, shoulders and back, then easy cardio.", [M("dead", "deadlift", 3), A("ohp", 3, 8, 10, 0), A("pulldown", 3, 8, 12, 0), A("single", 2, 8, 12, 2), A("calf", 2, 10, 15, 3)], cardio),
        lift(ctx, "Full Body C", "One more pass at everything, then easy cardio.", [A("quad", 3, 8, 12, 0), A("incline", 3, 8, 12, 0), A("rowDb", 3, 8, 12, 0), A("thrust", 2, 8, 12, 2), A("sidePlank", 2, 25, 40, 2)], cardio),
      ][i];
    }
    if (d === 4) return [upperA, lowerA, upperB, lowerB][i]();
    if (i === 2) return { title: "Easy Cardio", summary: "Low impact, so your legs recover between lifting days.", warmup: "3 min slow walk", warm: 3, exs: [lowCardio(ctx, Math.min(40, ctx.c.minutes - 5))] };
    return [upperA, lowerA, null, upperB, lowerB][i]!();
  },
  three_day_muscle(ctx, i) {
    return [
      lift(ctx, "Full Body A", "Squats, chest and back, with shoulders and calves.", [A("squatBar", 4, 6, 10, 0, { rest: 120 }), A("benchBar", 4, 6, 10, 0, { rest: 120 }), A("row", 4, 8, 12, 0), A("ham", 3, 10, 15), A("side", 3, 12, 15, 2), A("calf", 3, 10, 15, 1), X("curl", 3, 10, 15), X("plank", 2, 30, 45)]),
      lift(ctx, "Full Body B", "Hamstrings, upper chest and lats, with arms.", [A("hinge", 4, 8, 12, 0, { rest: 120 }), A("incline", 4, 8, 12, 0), A("pulldown", 4, 8, 12, 0), A("quad", 4, 10, 15), A("curl", 3, 10, 15, 2), A("calf", 3, 10, 15, 1), A("crunch", 2, 10, 15, 2), X("tri", 3, 10, 15)]),
      lift(ctx, "Full Body C", "Single-leg work, chest and rows, with arms.", [A("single", 3, 8, 12, 0), A("pressDb", 4, 8, 12, 0), A("rowDb", 4, 8, 12, 0), A("quadIso", 3, 10, 15), A("ham", 3, 10, 15), A("tri", 3, 10, 15, 2), A("ohp", 2, 8, 12, 2), X("calf", 2, 10, 15), X("rear", 3, 12, 15)]),
    ][i];
  },
  muscle_45(ctx, i) {
    const upper1 = (): Built => lift(ctx, "Upper Body", "Chest and back first, then shoulders and arms.", [A("benchBar", 4, 6, 10, 0, { rest: 120 }), A("rowBar", 4, 6, 10, 0, { rest: 120 }), A("ohp", 3, 8, 12), A("pulldown", 3, 8, 12), A("curl", 3, 10, 15, 2), A("tri", 3, 10, 15, 2), X("rear", 3, 12, 15)]);
    const lower1 = (): Built => lift(ctx, "Lower Body", "Squats and hamstrings, then calves and core.", [A("squatBar", 4, 6, 10, 0, { rest: 120 }), A("hinge", 3, 8, 12, 0, { rest: 120 }), A("quadIso", 3, 10, 15), A("ham", 3, 10, 15), A("calf", 4, 10, 15, 1), A("plank", 2, 30, 45, 2)]);
    const upper2 = (): Built => lift(ctx, "Upper Body 2", "Upper chest and lats, with shoulder and arm work.", [A("incline", 4, 8, 12, 0), A("pullup", 4, 6, 12, 0), A("pressDb", 3, 8, 12), A("row", 3, 8, 12), A("side", 3, 12, 15, 2), A("curlAlt", 2, 10, 15, 3), A("triAlt", 2, 10, 15, 3), X("fly", 2, 12, 15)]);
    const lower2 = (): Built => lift(ctx, "Lower Body 2", "Glutes and single-leg work, then calves.", [A("quad", 4, 8, 12, 0), A("thrust", 4, 8, 12, 0), A("single", 3, 8, 12), A("ham", 3, 10, 15), A("calf", 4, 10, 15, 1), A("crunch", 2, 10, 15, 2)]);
    if (clamp(ctx.c.days, 4, 5) === 4) return [upper1, lower1, upper2, lower2][i]();
    return [
      () => lift(ctx, "Push", "Chest, shoulders and triceps.", [A("benchBar", 4, 6, 10, 0, { rest: 120 }), A("ohp", 3, 8, 12, 0), A("incline", 3, 8, 12), A("side", 3, 12, 15), A("tri", 3, 10, 15, 2), X("triAlt", 2, 10, 15)]),
      () => lift(ctx, "Pull", "Back, rear shoulders and biceps.", [A("rowBar", 4, 6, 10, 0, { rest: 120 }), A("pulldown", 4, 8, 12, 0), A("rowDb", 2, 8, 12), A("rear", 3, 12, 15), A("curl", 3, 10, 15, 2), X("curlAlt", 2, 10, 15)]),
      lower1,
      () => lift(ctx, "Upper Body", "A second pass at chest, back and shoulders.", [A("pressDb", 4, 8, 12, 0), A("row", 4, 8, 12, 0), A("pullup", 3, 6, 12), A("side", 2, 12, 15), A("curlAlt", 2, 10, 15, 3), A("triAlt", 2, 10, 15, 3)]),
      lower2,
    ][i]();
  },
  glutes_back(ctx, i) {
    const fin = ctx.c.minutes >= 50 && ctx.info.kind === "build" ? "Optional: 12–15 min incline walk or easy bike." : "";
    const s = [
      lift(ctx, "Thrust & Row", "Heavy hip thrusts and rows, then legs.", [A("thrust", 4, 6, 10, 0, { rest: 120 }), A("row", 3, 8, 12, 0), A("squatEasy", 3, 8, 12, 0), A("abduct", 3, 12, 20, 1), A("pressDb", 2, 8, 12, 2), A("plank", 2, 30, 45, 3)]),
      lift(ctx, "Hinge & Pulldown", "Hamstrings, glutes and lats.", [A("hinge", 4, 8, 12, 0, { rest: 120 }), A("pulldown", 3, 8, 12, 0), A("thrustDb", 3, 10, 15, 0), A("abduct", 3, 12, 20, 1), A("ohp", 2, 8, 12, 2), A("deadBug", 2, 8, 12, 3)]),
      lift(ctx, "Single-Leg & Back", "Split squats for glutes, plus more back work.", [A("single", 3, 8, 12, 0), A("thrust", 3, 10, 15, 0), A("rowDb", 3, 8, 12, 0), A("abduct", 3, 12, 20, 1), A("ham", 2, 10, 15, 2), A("rear", 2, 12, 15, 3)]),
    ][i];
    return { ...s, finisher: fin };
  },
  thirty_minute(ctx, i) {
    const q = (pool: string, pair: string, pri: number, lo = 8, hi = 12): Entry => A(pool, 3, lo, hi, pri, { rest: 40, pair });
    const c: Ctx = { ...ctx, c: { ...ctx.c, minutes: Math.min(29, ctx.c.minutes) } };
    const d = [
      ["Full Body A", "Squat with a press, row with a hinge.", [q("squatBar", "A", 0, 6, 10), q("pressDb", "A", 0), q("row", "B", 0), q("hingeEasy", "B", 0), q("side", "C", 2, 12, 15), q("plank", "C", 2, 25, 40)]],
      ["Full Body B", "Hinge with shoulders, pulldown with legs.", [q("hinge", "A", 0, 6, 10), q("ohp", "A", 0), q("pulldown", "B", 0), q("single", "B", 0), q("curl", "C", 2, 10, 15), q("tri", "C", 2, 10, 15)]],
      ["Full Body C", "Legs with rows, chest with hamstrings.", [q("quad", "A", 0), q("rowDb", "A", 0), q("incline", "B", 0), q("ham", "B", 0, 10, 15), q("calf", "C", 2, 12, 15), q("sidePlank", "C", 2, 20, 35)]],
    ][i] as [string, string, Entry[]];
    const s = lift(c, d[0], `${d[1]} Switch between the pair with short rests.`, d[2], [], 4);
    // An exercise whose partner was cut is no longer a pair.
    s.exs.forEach((x) => { if (x.pair && s.exs.filter((y) => y.pair === x.pair).length < 2) delete x.pair; });
    const last = s.exs.filter((x) => x.pair && !HOLD.has(x.eid)).slice(-1)[0];
    if (last && ctx.info.kind === "build" && ctx.w >= 3 && !ctx.inp.tired) last.setType = "Rest-Pause";
    return { ...s, warmup: "2 min brisk walk → 10 squats → 10 push-ups on a wall or bench" };
  },
  strength_34(ctx, i) {
    const d = clamp(ctx.c.days, 3, 4), k = ctx.info.kind;
    const s = ctx.info.pct < 0.8 ? 4 : 5;
    if (k === "test") {
      if (d === 3) return [
        testLift(ctx, "Squat Test", [["squat", "squatBar"]], [A("row", 2, 8, 10), A("plank", 2, 30, 45)]),
        testLift(ctx, "Bench Test", [["bench", "benchBar"]], [A("pulldown", 2, 8, 10)]),
        testLift(ctx, "Deadlift Test", [["dead", "deadlift"]], [A("plank", 2, 30, 45)]),
      ][i];
      return [
        testLift(ctx, "Squat Test", [["squat", "squatBar"]], [A("plank", 2, 30, 45)]),
        testLift(ctx, "Bench Test", [["bench", "benchBar"]], [A("row", 2, 8, 10)]),
        testLift(ctx, "Deadlift Test", [["dead", "deadlift"]], [A("sidePlank", 2, 25, 40)]),
        lift(ctx, "Easy Upper Body", "Light work to finish the block.", [A("pressDb", 2, 10, 12, 0), A("pulldown", 2, 10, 12, 0), A("ohp", 2, 10, 12)]),
      ][i];
    }
    if (d === 3) return [
      lift(ctx, "Squat & Bench", "Your heaviest squats, with bench volume.", [M("squat", "squatBar", s), M("bench", "benchBar", 3, 0.88), A("row", 3, 8, 10, 0), A("plank", 2, 30, 45, 2), X("curl", 3, 10, 12)], [], 8),
      lift(ctx, "Deadlift & Press", "Heavy pulls, overhead work and lats.", [M("dead", "deadlift", Math.min(4, s)), A("ohpBar", 3, 5, 8, 0, { rest: 120 }), A("pulldown", 3, 8, 10, 0), A("single", 2, 8, 10, 2), A("sidePlank", 2, 25, 40, 2)], [], 8),
      lift(ctx, "Bench & Light Lower", "Your heaviest bench, with lighter squats and hinges.", [M("bench", "benchBar", s), M("squat", "squatBar", 3, 0.82), M("dead", "hinge", 3, 0.62, { reps: 8 }), A("rowDb", 3, 8, 12, 1), X("tri", 3, 10, 12)], [], 8),
    ][i];
    return [
      lift(ctx, "Heavy Squat", "Your heaviest squats, then hamstrings.", [M("squat", "squatBar", s), M("dead", "hinge", 3, 0.65, { reps: 8 }), A("quad", 3, 8, 12), A("plank", 3, 30, 45), X("calf", 3, 10, 15)], [], 8),
      lift(ctx, "Heavy Bench", "Your heaviest bench, with rows.", [M("bench", "benchBar", s), A("rowBar", 4, 6, 10, 0), A("ohp", 3, 8, 10), A("tri", 3, 10, 12, 2), X("rear", 3, 12, 15)], [], 8),
      lift(ctx, "Heavy Deadlift", "Your heaviest pulls, with lighter squats.", [M("dead", "deadlift", Math.min(4, s)), M("squat", "squatBar", 3, 0.82), A("ham", 3, 10, 12), A("carry", 3, 30, 40, 2), X("sidePlank", 2, 25, 40)], [], 8),
      lift(ctx, "Bench Volume", "More bench practice, lats and shoulders.", [M("bench", "benchBar", 4, 0.88), A("pullup", 4, 5, 10, 0), A("ohpBar", 3, 6, 10), A("curl", 3, 10, 12, 2), X("side", 3, 12, 15)], [], 8),
    ][i];
  },
  serious_strength(ctx, i) {
    const k = ctx.info.kind, s = ctx.info.pct < 0.8 ? 4 : 5;
    if (k === "test" && i === 3) return testLift(ctx, "Squat & Deadlift Test", [["squat", "squatBar"], ["dead", "deadlift"]]);
    if (k === "test" && i === 4) return testLift(ctx, "Bench Test", [["bench", "benchBar"]], [A("row", 2, 8, 10)]);
    const c: Ctx = k === "test" ? { ...ctx, info: { ...ctx.info, kind: "deload", pct: 0.6 } } : ctx;
    const out = [
      () => lift(c, "Lower Body Muscle", "Moderate squats and hinges for size.", [M("squat", "frontSquat", 4, 0.72, { reps: 8, rest: 120 }), M("dead", "hinge", 4, 0.62, { reps: 8, rest: 120 }), A("single", 3, 8, 12), A("ham", 3, 10, 15), A("calf", 3, 10, 15, 2), X("plank", 3, 30, 45)], [], 8),
      () => lift(c, "Upper Body Muscle", "Moderate pressing and rowing for size.", [M("bench", "benchBar", 4, 0.82, { reps: 8, rest: 120 }), A("rowBar", 4, 8, 10, 0), A("ohp", 3, 8, 12), A("pulldown", 3, 8, 12), A("tri", 3, 10, 15, 2), A("curl", 3, 10, 15, 2)], [], 8),
      () => lift(c, "Power & Bench Skill", "Fast, crisp reps. Nothing should grind.", [M("squat", "squatBar", 5, 0.78, { reps: 2, rest: 120 }), M("bench", "benchPause", 4, 0.85, { reps: 3 }), M("dead", "deadlift", 4, 0.78, { reps: 1, rest: 90 }), A("pullup", 3, 5, 8, 1), X("rear", 3, 12, 15)], [], 8),
      () => lift(c, "Heavy Lower Body", "Your heaviest squats and deadlifts.", [M("squat", "squatBar", s), M("dead", "deadlift", 3, 0.97), A("ham", 3, 8, 12), A("plank", 3, 30, 45, 2)], [], 8),
      () => lift(c, "Heavy Upper Body", "Your heaviest bench and rows.", [M("bench", "benchBar", s), A("ohpBar", 3, 5, 8, 0, { rest: 120 }), A("rowBar", 4, 6, 8, 0), A("triAlt", 3, 8, 12, 2), X("curlAlt", 3, 8, 12)], [], 8),
    ][i]();
    return k === "test" ? { ...out, title: "Easy " + out.title.replace("Heavy ", ""), summary: "Light and quick, to stay fresh for test day." } : out;
  },
  meet_prep(ctx, i) {
    const d = clamp(ctx.c.days, 3, 5), k = ctx.info.kind, last = i === d - 1;
    const singles = ctx.info.pct >= 0.84 && k === "build";
    const s = ctx.info.pct < 0.82 ? 4 : 5;
    if (k === "test") {
      if (last) return testLift(ctx, "Meet Day", [["squat", "squatBar"], ["bench", "benchBar"], ["dead", "deadlift"]]);
      const c: Ctx = { ...ctx, info: { ...ctx.info, kind: "taper", pct: i === 0 ? 0.85 : 0.55 } };
      return i === 0
        ? lift(c, "Last Heavy Bench", "One crisp bench session, then you're done with heavy work.", [M("bench", "benchPause", 4, 1, { reps: 1 }), M("squat", "squatBar", 3, 0.65, { reps: 2 }), A("row", 3, 8, 10)], [], 8)
        : lift(c, "Easy Practice", "Very light. Only to stay loose.", [M("squat", "squatBar", 3, 1, { reps: 2 }), M("bench", "benchBar", 3, 1, { reps: 2 }), A("plank", 3, 20, 30)], [], 8);
    }
    if (k === "taper") {
      if (i === 0) return lift(ctx, "Last Heavy Deadlift", "The last heavy pull, about two weeks out.", [M("dead", "deadlift", 4, 1.14, { reps: 1, rest: 180 }), M("bench", "benchBar", 5, 1, { reps: 3 }), A("row", 4, 8, 10)], [], 10);
      if (last) return lift(ctx, "Last Heavy Squat", "Your opener, done once and done well.", [M("squat", "squatBar", 4, 1.14, { reps: 1, rest: 180 }), M("bench", "benchPause", 4, 1.05, { reps: 2 }), A("plank", 3, 30, 45)], [], 10);
      return lift(ctx, "Bench Practice", "Paused reps at a moderate weight.", [M("bench", "benchPause", 5, 1, { reps: 2 }), A("pulldown", 4, 8, 10), A("plank", 3, 30, 45)], [], 8);
    }
    const top = singles ? " Work up to one clean single first." : "";
    const D: Record<string, () => Built> = {
      sqHeavy: () => lift(ctx, "Heavy Squat", `Your heaviest squats, plus bench practice.${top}`, [M("squat", "squatBar", s, 1, { rest: 180 }), M("bench", "benchBar", 3, 0.82, { reps: 5 }), A("quad", 3, 8, 12), A("plank", 3, 30, 45, 2), X("row", 3, 8, 12)], [], 9),
      benHeavy: () => lift(ctx, "Heavy Bench", `Paused bench, the way you'll do it on the day.${top}`, [M("bench", "benchPause", s, 0.97, { rest: 180 }), A("rowBar", 4, 6, 10, 0), A("closeGrip", 3, 6, 10), A("rear", 3, 12, 15, 2)], [], 9),
      deadHeavy: () => lift(ctx, "Heavy Deadlift", `Your heaviest pulls, plus light bench.${top}`, [M("dead", "deadlift", Math.min(s, 4), 1, { rest: 180 }), M("bench", "benchBar", 3, 0.75, { reps: 5 }), A("ham", 3, 8, 12), A("carry", 3, 30, 40, 2), X("sidePlank", 2, 25, 40)], [], 9),
      volume: () => lift(ctx, "Squat & Bench Volume", "Lighter squats and bench for practice.", [M("squat", "squatPause", 4, 0.78, { reps: 4 }), M("bench", "benchBar", 4, 0.86), M("dead", "hinge", 3, 0.62, { reps: 6 }), A("pulldown", 3, 8, 12), X("tri", 3, 10, 15)], [], 9),
      benLight: () => lift(ctx, "Bench & Upper Back", "Bench practice and the muscles that support it.", [M("bench", "benchBar", 4, 0.8, { reps: 5 }), A("pullup", 4, 6, 10, 0), A("ohp", 3, 8, 10), A("curl", 3, 10, 15, 2)], [], 9),
    };
    if (d === 3) return [
      D.sqHeavy,
      () => lift(ctx, "Heavy Bench & Deadlift Practice", "Paused bench, then lighter pulls.", [M("bench", "benchPause", s, 0.97, { rest: 180 }), M("dead", "deadlift", 3, 0.78, { reps: 3 }), A("rowBar", 4, 6, 10, 0), A("plank", 2, 30, 45, 2)], [], 9),
      () => lift(ctx, "Heavy Deadlift & Light Squat", `Your heaviest pulls, with lighter squats and bench.${top}`, [M("dead", "deadlift", Math.min(s, 4), 1, { rest: 180 }), M("squat", "squatBar", 3, 0.78, { reps: 4 }), M("bench", "benchBar", 3, 0.8, { reps: 5 }), A("pulldown", 3, 8, 12, 2)], [], 9),
    ][i]();
    return (d === 4 ? [D.sqHeavy, D.benHeavy, D.deadHeavy, D.volume] : [D.sqHeavy, D.benHeavy, D.deadHeavy, D.benLight, D.volume])[i]();
  },
  first_5k(ctx, i) {
    const strides = ctx.w >= 6 && i === 1 && !ctx.gentle && ctx.info.kind === "build";
    const last = ctx.w === ctx.c.weeks && i === 2 && ctx.info.kind !== "between";
    return [
      run("Easy Run-Walk", "Short and relaxed.", [runWalk(ctx, 0.8, false)], "5 min brisk walk"),
      run("Easy Run-Walk", strides ? "Relaxed, with a few quick steps at the end." : "Short and relaxed.", [runWalk(ctx, 0.75, strides)], "5 min brisk walk"),
      run(last ? "Your First 5K" : "Longer Run-Walk", last ? "Cover 3.1 miles at any speed. Walk whenever you like." : "The longest one this week. Go slower than you think.", [runWalk(ctx, 1, false)], "5 min brisk walk"),
    ][i];
  },
  faster_5k(ctx, i) {
    const d = clamp(ctx.c.days, 3, 5), k = ctx.info.kind;
    const order = d === 3 ? ["q", "e", "l"] : d === 4 ? ["q", "s", "e", "l"] : ["q", "s", "e", "e2", "l"];
    const t = order[i];
    if (t === "l" && k === "test") return run("5K Time Trial", "Run 5K as fast as you can hold evenly.", [{ eid: "fivek_test", sets: 1, reps: Math.round((ctx.inp.zones.threshold * 3.1) / 60), target: 0, unit: "min", restSec: 0, runType: "benchmark", isBenchmark: true, miles: 3.1, reason: "3.1 miles. Start steady and finish hard. Log your time to update your paces." }], "10 min easy jog → 4 short pick-ups");
    if (t === "q") return quality(ctx);
    if (t === "s") return runnerStrength(ctx, false);
    if (t === "l") return run("Long Run", "Your longest run of the week.", [longEx(ctx)]);
    return run(t === "e2" ? "Short Easy Run" : "Easy Run", "Easy miles that build your engine.", [easyRun(ctx, t === "e2" ? 0.5 : 0.65)]);
  },
  half_marathon(ctx, i) {
    const k = ctx.info.kind;
    if (i === 0) return quality(ctx);
    if (i === 1) return runnerStrength(ctx, true);
    if (i === 2) return run("Easy Run", "Easy miles that build your engine.", [easyRun(ctx, k === "test" ? 0.4 : 0.55)]);
    const ready = longRunMiles(ctx.c, ctx.c.weeks - 2, ctx.inp.recentRun) >= 10;
    if (k === "test" && ready) return run("Race Day", "13.1 miles. Start slower than you want to.", [{ ...runEx("long_run", "race", 13.1, ctx.inp.zones.steady, "Hold back for the first 3 miles. Drink at every station.") }], "10 min easy jog");
    if (k === "test") return run("Long Run", "Your build hasn't reached 10 miles yet, so the race distance would be a big jump. Extend your plan first.", [longEx(ctx)]);
    return run("Long Run", "Your longest run of the week.", [longEx(ctx)]);
  },
  lift_run(ctx, i) {
    const d = clamp(ctx.c.days, 3, 5), low = ctx.c.cardio === "low";
    const q = (): Built => (low ? { title: "Hard Cardio", summary: "Bike, row or a steep walk, with short hard efforts.", warmup: "5 min easy", warm: 5, exs: [lowCardio(ctx, Math.min(30, ctx.c.minutes - 10), ctx.info.kind === "build" && !ctx.gentle)] } : quality(ctx));
    const l = (): Built => (low ? { title: "Long Easy Cardio", summary: "Steady and easy, to build your engine.", warmup: "3 min easy", warm: 3, exs: [lowCardio(ctx, Math.min(60, ctx.c.minutes - 5))] } : run("Long Run", "Your longest run of the week, at an easy pace.", [longEx(ctx)]));
    const e = (): Built => (low ? { title: "Easy Cardio", summary: "Short and easy.", warmup: "3 min easy", warm: 3, exs: [lowCardio(ctx, 30)] } : run("Easy Run", "Short and easy, to recover.", [easyRun(ctx, 0.6)]));
    const a = (): Built => lift(ctx, "Full Body A", "Squats and bench, with rows and hamstrings.", [M("squat", "squatBar", 4), M("bench", "benchBar", 4), A("row", 3, 8, 12, 0), A("ham", 2, 10, 12, 2), A("plank", 2, 30, 45, 2), X("curl", 3, 10, 15)], [], 8);
    const b = (): Built => lift(ctx, "Full Body B", "Deadlifts and shoulders, with pull-ups and single-leg work.", [M("dead", "deadlift", 3), A("ohp", 3, 6, 10, 0), A("pullup", 3, 6, 10, 0), A("stepUp", 2, 8, 12, 2), A("pressDb", 2, 8, 12, 2), A("sidePlank", 2, 25, 40, 2)], [], 8);
    if (d === 3) return [ctx.w % 2 === 0 ? q : l, a, b][i]();
    return (d === 4 ? [q, a, l, b] : [q, a, e, b, l])[i]();
  },
  fitness_test(ctx, i) {
    const d = clamp(ctx.c.days, 4, 5), fire = ctx.c.test === "fire", k = ctx.info.kind;
    // Heavy legs never sit the day before sprints. Test week is all light, so the test goes last.
    const order = k === "test" ? (d === 5 ? ["hard", "sA", "easy", "sB", "task"] : ["hard", "sA", "sB", "task"]) : d === 5 ? ["hard", "sA", "easy", "task", "sB"] : ["hard", "task", "sA", "sB"];
    const mock = !ctx.gentle && (k === "test" || (k === "build" && mockTestWeeks(ctx.c.weeks).includes(ctx.w)));
    const t = order[i], lightWeek = k === "test";
    const c: Ctx = lightWeek ? { ...ctx, info: { ...ctx.info, kind: "deload", pct: 0.62 } } : ctx;
    if (t === "sA") return lift(c, "Strength A", "Squats, pressing and pulling.", [M("squat", "squatBar", 4), M("bench", "benchBar", 4), A("pullup", 3, 5, 10, 0), A("plank", 3, 40, 75, 1), X("ham", 3, 10, 12)], [], 8);
    if (t === "sB") return lift(c, "Strength B", "Deadlifts, shoulders and rows.", [M("dead", "deadlift", 3), A("ohp", 3, 6, 10, 0), A("row", 3, 8, 12, 0), A("stepUp", 3, 8, 12, 1), A("carry", 3, 30, 45, 1)], [], 8);
    if (t === "easy") return fire
      ? { title: "Easy Cardio", summary: "Low impact, to recover.", warmup: "3 min easy", warm: 3, exs: [lowCardio(c, 35)] }
      : run("Easy Run", "Easy miles that build your engine.", [longEx(c)]);
    const min = (eid: string, sets: number, m: number, rest: number, why: string): SessionExercise => ({ eid, sets, reps: m, target: 0, unit: "min", restSec: rest, reason: why });
    const load = (eid: string, sets: number, sec: number, rest: number, why: string): SessionExercise => {
      const h = ctx.inp.history ? ctx.inp.history(eid) : null;
      const start = Math.max(10, r5(ctx.inp.max[START[eid][0] === "d" ? "dead" : "squat"] * START[eid][1]));
      return { eid, sets, reps: sec, target: h && h.weight > 0 ? h.weight + (h.hard ? 0 : 5) : start, unit: "sec", restSec: rest, reason: why };
    };
    const bw = (eid: string, sets: number, share: number, why: string): SessionExercise => {
      const h = ctx.inp.history ? ctx.inp.history(eid) : null;
      return { eid, sets, reps: Math.max(5, Math.round((h ? h.minReps + 1 : 10) * share)), target: 0, unit: "BW", restSec: 90, reason: why };
    };
    if (t === "hard") {
      if (!fire) return quality(c);
      const n = clamp(3 + Math.floor(ctx.w / 3), 3, 6);
      return { title: "Loaded Stairs", summary: "Climbing with weight, the hardest part of the fire test.", warmup: "5 min easy steps with no weight", warm: 5, exs: [{ ...min("stair_climb", lightWeek ? 2 : n, 3, 90, "Steady pace with a vest or pack. Start light and add weight slowly."), target: Math.max(10, r5(ctx.inp.max.dead * 0.08)), unit: "min" }, lowCardio(c, 10)] };
    }
    // Task day: practice at the test itself, or a full mock test.
    const all = "As many as you can with good form, in the time your test allows.";
    const hardRun = (mi: number, name: string): SessionExercise => ({ eid: "test_run", sets: 1, reps: Math.max(1, Math.round((ctx.inp.zones.tempo * mi) / 60)), target: 0, unit: "min", restSec: 0, runType: "benchmark", miles: mi, reason: `${name}. Pace it evenly and write down your time.` });
    const title = mock ? (k === "test" ? "Test Day" : "Practice Test") : "Test Skills";
    const tasks: Record<TestType, SessionExercise[]> = {
      military: mock ? [bw("pushup", 1, 1.5, all), { ...bw("plank", 1, 1, "Hold as long as you can."), reps: 90, unit: "sec" }, hardRun(2, "2-mile timed run")]
        : [bw("pushup", 5, 0.7, "Stop each set with 2 reps left."), { ...bw("plank", 3, 1, "Straight line from head to heels."), reps: 45, unit: "sec" }, bw("pullup", 3, 0.6, "Clean reps only."), easyRun(ctx, 0.5)],
      fire: mock ? [{ ...min("stair_climb", 1, 3, 60, "Three minutes at test pace with your test weight."), target: 25 }, load("sandbag_carry", 2, 60, 60, "Carry without stopping."), load("drag", 2, 40, 60, "Stay low and keep moving.")]
        : [load("sandbag_carry", 4, 45, 75, "Hug it tight and walk tall."), load("drag", 4, 30, 90, "Stay low and take short steps."), { ...min("stair_climb", 3, 2, 60, "Add a little weight each week."), target: 20 }, { ...bw("plank", 3, 1, "Brace like you're carrying gear."), reps: 45, unit: "sec" }],
      police_job: mock ? [{ ...min("shuttle_run", 1, 3, 90, "Your obstacle course, or fast shuttles with turns."), runType: "benchmark" }, load("drag", 1, 40, 60, "Drag a dummy or sled at test weight."), bw("pushup", 1, 1.3, all)]
        : [{ ...min("shuttle_run", 4, 1, 90, "Sprint, turn, sprint back."), runType: ctx.gentle || ctx.w <= 2 ? "easy" : "intervals" }, load("drag", 4, 30, 90, "Stay low and take short steps."), bw("pushup", 4, 0.7, "Stop each set with 2 reps left."), { ...bw("plank", 3, 1, "Straight line from head to heels."), reps: 45, unit: "sec" }],
      police_norms: mock ? [bw("pushup", 1, 1.5, all), bw("situp", 1, 1.5, "As many as you can in 1 minute."), hardRun(1.5, "1.5-mile timed run")]
        : [bw("pushup", 5, 0.7, "Stop each set with 2 reps left."), bw("situp", 4, 0.8, "Smooth and quick."), bw("pullup", 3, 0.6, "Clean reps only."), easyRun(ctx, 0.5)],
    };
    const tk = tasks[ctx.c.test].map((x) => (k === "deload" ? { ...x, sets: Math.max(1, Math.round(x.sets * 0.6)) } : x))
      .filter((x) => canDo(x.eid, ctx.equip));
    return { title, summary: mock ? "Do every event in order and write down your scores." : "Practice at the events you'll be scored on.", warmup: "8 min easy jog or bike → 10 squats → 5 push-ups", warm: 8, exs: tk };
  },
};

/* ---------- choosing a profile ---------- */

export interface MatchAnswers {
  want: WantId;
  pick?: ProfileId | null;           // the card they said sounds like them
  experience: "never" | "some" | "regular";
  days: number;
  minutes: number;
  longestRun?: number;
}
export interface Match { id: ProfileId; why: string; notes: string[]; alternatives: ProfileId[] }

const LIFTING: ProfileId[] = ["three_day_muscle", "muscle_45", "glutes_back", "strength_34", "serious_strength", "meet_prep", "thirty_minute"];

export function matchProfile(a: MatchAnswers): Match {
  const list = (WANTS.find((w) => w.id === a.want) || WANTS[0]).profiles;
  const notes: string[] = [];
  const longest = Number(a.longestRun) || 0;
  let id: ProfileId = a.pick && profileById(a.pick) ? a.pick : list[0];
  const picked = id;
  const name = (x: ProfileId): string => (profileById(x) as Profile).name;
  // Default inside a goal when they didn't tap a card.
  if (!a.pick) {
    if (a.want === "muscle") id = a.experience === "never" ? "first_steps" : a.days >= 4 ? "muscle_45" : "three_day_muscle";
    else if (a.want === "strength") id = a.experience === "never" ? "first_steps" : a.days >= 5 ? "serious_strength" : "strength_34";
    else if (a.want === "lose_fat") id = a.experience === "regular" ? "lean_strong" : "healthy_start";
    else if (a.want === "run") id = longest >= 3 ? "faster_5k" : "first_5k";
  }
  if (a.experience === "never" && (LIFTING.includes(id) || id === "lean_strong")) {
    const later = name(id);
    id = id === "lean_strong" ? "healthy_start" : "first_steps";
    notes.push(`You haven't lifted before, so start here. ${later} comes next.`);
  } else if ((id === "faster_5k" || id === "half_marathon") && longest < 3) {
    notes.push(`Your longest recent run is under 3 miles, so First 5K comes before ${name(id)}.`);
    id = "first_5k";
  } else if (a.minutes <= 30 && a.experience !== "never" && LIFTING.includes(id) && id !== "thirty_minute") {
    notes.push(`${name(id)} needs longer sessions. This one is built for 30 minutes.`);
    id = "thirty_minute";
  }
  // Fewer days than the profile needs: nearest one that fits.
  const down: Partial<Record<ProfileId, ProfileId>> = { serious_strength: "strength_34", muscle_45: "three_day_muscle", half_marathon: "faster_5k", fitness_test: "lift_run" };
  const need = (profileById(id) as Profile).days[0];
  if (a.days < need && down[id]) {
    notes.push(`${name(id)} needs ${need} days a week. This is the closest plan for ${a.days}.`);
    id = down[id] as ProfileId;
  }
  const p = profileById(id) as Profile;
  if (a.days > p.days[1]) notes.push(`This plan uses ${p.days[1]} days. Keep the others for rest or easy walks.`);
  if (a.minutes < p.minutes[0]) notes.push(`We trimmed sessions to about ${a.minutes} minutes. ${p.minutes[0]} works better.`);
  const near: ProfileId[] = [picked, ...list, ...p.next].filter((x, i, arr) => x !== id && arr.indexOf(x) === i);
  const wantText: Record<WantId, string> = { start: "you're getting started", lose_fat: "you want to lose fat", muscle: "you want to build muscle", strength: "you want to get stronger", run: "you want to run", lift_run: "you want to lift and run", test: "you have a test to pass" };
  const exp = a.want === "run" ? (longest > 0 ? `your longest recent run is ${longest} ${longest === 1 ? "mile" : "miles"}` : "you're new to running")
    : a.experience === "never" ? "you're new to lifting" : a.experience === "some" ? "you've lifted a little" : "you already lift";
  return { id, why: `Because ${wantText[a.want]}, ${exp} and have ${a.days} days a week.`, notes, alternatives: near.slice(0, 2) };
}

const daysApart = (a: string, b: string): number => {
  const t = (s: string): number => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((t(b) - t(a)) / 86400000);
};
/** Block length: the profile's own, stretched for a race date or a short running base. */
export function planWeeks(id: ProfileId, o: { longestRun?: number; eventDate?: string; startDate?: string } = {}): { weeks: number; note: string } {
  const p = profileById(id) as Profile, [lo, hi] = p.weekRange;
  if (o.eventDate && o.startDate && p.asks.includes("event_date")) {
    const n = Math.floor(daysApart(o.startDate, o.eventDate) / 7) + 1;
    if (n >= lo && n <= hi) return { weeks: n, note: `Timed to finish on ${o.eventDate}.` };
    if (n > hi) return { weeks: hi, note: `Your date is ${n} weeks away. This ${hi}-week plan ends before it, and then we'll plan the last stretch.` };
    return { weeks: lo, note: n > 0 ? `Your date is only ${n} week${n === 1 ? "" : "s"} away. ${lo} weeks is the safest short build, so the plan runs past it.` : "That date has passed, so we used the normal length." };
  }
  const L = Number(o.longestRun) || 0;
  if (id === "first_5k") return { weeks: L >= 1.5 ? 8 : 10, note: "" };
  if (id === "half_marathon" && L < 8) {
    for (let w = p.weeks; w <= hi; w++) if (longRunMiles({ ...defaultConfig(id), weeks: w, longestRun: Math.max(3, L) }, w - 2) >= 11) return { weeks: w, note: w > p.weeks ? `A little longer than usual, so your long run can build safely from ${L} miles.` : "" };
    return { weeks: hi, note: `Built long and slow because your longest run is ${L} miles.` };
  }
  return { weeks: p.weeks, note: "" };
}
export function defaultConfig(id: ProfileId): ProfileConfig {
  const p = profileById(id) as Profile;
  return { id, days: p.days[0], minutes: p.minutes[1] > 100 ? 60 : Math.round((p.minutes[0] + p.minutes[1]) / 2), weeks: p.weeks, focus: "none", longestRun: id === "half_marathon" ? 6 : id === "first_5k" ? 1 : 3, cardio: "run", test: "military", eventDate: "", gentle: false };
}
/** Fill gaps and force stored values back into range. */
export function normalizeConfig(raw: Partial<ProfileConfig> & { id?: string }): ProfileConfig | null {
  const p = profileById(raw && raw.id);
  if (!p) return null;
  const d = defaultConfig(p.id);
  const num = (v: unknown, def: number, lo: number, hi: number): number => (Number.isFinite(Number(v)) && v !== "" && v != null ? clamp(Number(v), lo, hi) : def);
  return {
    id: p.id,
    days: Math.round(num(raw.days, d.days, p.days[0], p.days[1])),
    minutes: Math.round(num(raw.minutes, d.minutes, Math.min(25, p.minutes[0]), Math.max(p.minutes[1], p.id === "half_marathon" ? 120 : 0))),
    weeks: Math.round(num(raw.weeks, d.weeks, p.weekRange[0], p.weekRange[1])),
    focus: FOCUS_OPTIONS.some((f) => f.id === raw.focus) ? (raw.focus as FocusId) : "none",
    longestRun: num(raw.longestRun, d.longestRun, 0, 30),
    cardio: raw.cardio === "low" ? "low" : "run",
    test: TEST_TYPES.some((t) => t.id === raw.test) ? (raw.test as TestType) : "military",
    eventDate: /^\d{4}-\d{2}-\d{2}$/.test(String(raw.eventDate || "")) ? String(raw.eventDate) : "",
    gentle: !!raw.gentle,
  };
}

/** Which profile each of the old 128 plans becomes (docs/program-review.md). */
export function profileForLegacyPlan(planId: number): { id: ProfileId; focus: FocusId; cardio: "run" | "low"; days: number } {
  const n = planId + 1, sc = ((planId >> 1) & 1) === 1, adv = (planId & 1) === 1;
  const band = Math.floor((n - 1) / 16), k = (n - 1) % 16;
  const days = k < 4 ? 3 : k < 8 ? (band === 3 ? 3 : 4) : 5;
  const out = (id: ProfileId, focus: FocusId = "none", cardio: "run" | "low" = "run") => {
    const p = profileById(id) as Profile;
    return { id, focus, cardio, days: clamp(days, p.days[0], p.days[1]) };
  };
  const g: FocusId = sc ? "glutes" : "none";
  switch (band) {
    case 0:
      if (sc) return n === 7 || n === 8 ? out("strength_34", "back") : out("glutes_back");
      return out(n === 2 ? "thirty_minute" : n === 9 || n === 10 || n === 14 ? "serious_strength" : "strength_34");
    case 1:
      if (sc) return [19, 20, 27, 28].includes(n) ? out("glutes_back") : out("lift_run", "none", "low");
      return out(n === 29 ? "fitness_test" : "lift_run");
    case 2: return out(adv ? "lean_strong" : "healthy_start", g);
    case 3:
      if (n === 49) return out("first_steps");
      if (n === 50) return out("thirty_minute");
      if (n === 53 || n === 54) return out("three_day_muscle");
      if ([51, 52, 55, 56].includes(n)) return out("glutes_back");
      return out("muscle_45", g);
    case 4: return out("first_steps");
    case 5: return out(adv ? "meet_prep" : days === 5 ? "serious_strength" : "strength_34");
    case 6: return out(n === 97 || n === 99 ? "first_5k" : "faster_5k");
    default: return out(adv || n === 125 ? "half_marathon" : "faster_5k");
  }
}

/** Pick n of the chosen weekdays, spread out as evenly as possible. Sunday is
 *  last, so a week reads Monday to Sunday. */
export function spacedDays(days: number[], n: number): number[] {
  const order = (d: number): number => (d + 6) % 7;
  const all = [...new Set(days)].filter((d) => d >= 0 && d <= 6).sort((a, b) => order(a) - order(b));
  if (all.length <= n) return all;
  let best = all.slice(0, n), bestScore = -Infinity;
  const walk = (start: number, cur: number[]): void => {
    if (cur.length === n) {
      const pos = cur.map(order), gaps = pos.map((p, i) => (i + 1 < n ? pos[i + 1] - p : pos[0] + 7 - p));
      let run = 1, longest = 1; // days in a row
      for (let i = 0; i < n - 1; i++) { run = gaps[i] === 1 ? run + 1 : 1; longest = Math.max(longest, run); }
      const score = Math.min(...gaps) * 1000 - longest * 100 - Math.max(...gaps);
      if (score > bestScore) { bestScore = score; best = cur; }
      return;
    }
    for (let i = start; i < all.length; i++) walk(i + 1, [...cur, all[i]]);
  };
  walk(0, []);
  return best;
}
/** Good default weekdays for a number of sessions. */
export const DEFAULT_DAYS: Record<number, number[]> = { 3: [1, 3, 5], 4: [1, 2, 4, 6], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6] };
