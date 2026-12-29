// ⚠️ AUTO-GENERATED from src/core/*.ts — do not edit by hand.
// Regenerate with:  npm run build:core

// src/core/goals.ts
var BASE_GOALS = ["strength", "hybrid", "fat_loss", "muscle"];
var ALL_GOALS = [
  "strength",
  "hybrid",
  "fat_loss",
  "muscle",
  "beginner",
  "powerlifting",
  "endurance"
];
var FOCUS_GOAL_WEIGHTS = {
  "Bench Press": { strength: 3, muscle: 1 },
  Squat: { strength: 3, muscle: 1 },
  Deadlift: { strength: 3, muscle: 1 },
  "5K Running": { hybrid: 3, fat_loss: 1 },
  "Improve Conditioning": { hybrid: 3, fat_loss: 2 },
  "Lose Weight": { fat_loss: 4 },
  "Build Muscle": { muscle: 4 },
  "General Fitness": { hybrid: 2, muscle: 1, fat_loss: 1 },
  "Hourglass Shape": { muscle: 3, fat_loss: 1 },
  "Glute Shelf": { muscle: 3, strength: 1 },
  "Posture & Back Tone": { muscle: 2, hybrid: 1 },
  "Pilates Plus Tone": { fat_loss: 2, muscle: 1 },
  "Home-Friendly Workouts": { hybrid: 1, fat_loss: 1, muscle: 1 },
  "Pregnancy Safe": { hybrid: 1 },
  "Postpartum Recovery": { hybrid: 1 },
  // Wave-2 archetype focus areas
  "Brand New to Training": { beginner: 6 },
  "Powerlifting Total": { powerlifting: 6, strength: 1 },
  "Run a Race (5K/10K/Half)": { endurance: 6, hybrid: 1 }
};
function goalFromFocus(focusAreas, primaryGoal) {
  const scores = {};
  for (const g of ALL_GOALS) scores[g] = 0;
  for (const fa of focusAreas || []) {
    const w = FOCUS_GOAL_WEIGHTS[fa];
    if (!w) continue;
    for (const g of Object.keys(w)) scores[g] += w[g];
  }
  if (primaryGoal && FOCUS_GOAL_WEIGHTS[primaryGoal]) {
    const w = FOCUS_GOAL_WEIGHTS[primaryGoal];
    for (const g of Object.keys(w)) scores[g] += w[g] * 2;
  }
  let goal = "hybrid";
  let best = -1;
  for (const g of ALL_GOALS)
    if (scores[g] > best) {
      best = scores[g];
      goal = g;
    }
  if (best <= 0) goal = "hybrid";
  return { goal, scores };
}

// src/core/equipment.ts
var ALL_EQUIPMENT = [
  "barbell",
  "dumbbell",
  "kettlebell",
  "machine",
  "bands",
  "pullup_bar",
  "bench",
  "rack",
  "cable",
  "treadmill",
  "bike",
  "rower",
  "dip_bars",
  "box",
  "jump_rope",
  "medball",
  "bodyweight"
];
var IMPLIED = {
  barbell: ["rack"],
  machine: ["cable", "treadmill", "bike", "rower", "dip_bars", "box", "jump_rope", "medball"]
};
function equipmentSet(equip) {
  if (Array.isArray(equip)) {
    const s = new Set(equip);
    s.add("bodyweight");
    if (!s.delete("exact")) for (const k of [...s]) for (const i of IMPLIED[k] || []) s.add(i);
    return s;
  }
  if (equip === "home") return /* @__PURE__ */ new Set(["dumbbell", "bands", "bodyweight"]);
  if (equip === "minimal" || equip === "none") return /* @__PURE__ */ new Set(["bodyweight"]);
  return new Set(ALL_EQUIPMENT);
}
var INSTEAD = {
  // push
  bench: "db_bench machine_chest_press floor_press db_floor_press pushup",
  paused_bench: "db_bench machine_chest_press floor_press db_floor_press pushup",
  db_bench: "db_floor_press machine_chest_press pushup",
  machine_chest_press: "db_bench db_floor_press pushup",
  floor_press: "db_floor_press pushup",
  db_floor_press: "pushup",
  incline_db: "db_floor_press machine_chest_press decline_pushup",
  cgbench: "floor_press tricep_pushdown db_floor_press band_pressdown diamond_pushup",
  cable_fly: "pec_deck decline_pushup",
  pec_deck: "cable_fly decline_pushup",
  dip: "tricep_pushdown band_pressdown diamond_pushup",
  ohp: "bb_ohp pike_pushup",
  bb_ohp: "ohp pike_pushup",
  arnold_press: "ohp bb_ohp pike_pushup",
  pushup: "decline_pushup",
  decline_pushup: "pushup diamond_pushup",
  diamond_pushup: "pushup",
  pike_pushup: "decline_pushup",
  // shoulders and arms
  lat_raise: "band_lat_raise floor_y_raise",
  band_lat_raise: "floor_y_raise",
  champagne: "lat_raise floor_y_raise",
  rear_delt_fly: "face_pull floor_y_raise",
  face_pull: "rear_delt_fly floor_y_raise",
  cross_press: "band_row floor_y_raise",
  floor_y_raise: "prone_pulldown",
  db_curl: "bb_curl cable_curl band_curl backpack_curl",
  hammer_curl: "bb_curl cable_curl band_curl backpack_curl",
  bb_curl: "db_curl cable_curl band_curl backpack_curl",
  cable_curl: "db_curl bb_curl band_curl backpack_curl",
  band_curl: "backpack_curl",
  tricep_pushdown: "overhead_ext band_pressdown diamond_pushup",
  overhead_ext: "tricep_pushdown band_pressdown diamond_pushup",
  skullcrusher: "overhead_ext tricep_pushdown band_pressdown diamond_pushup",
  band_pressdown: "diamond_pushup",
  // squat and lunge
  squat: "leg_press goblet_squat split_squat air_squat",
  paused_squat: "front_squat goblet_squat leg_press split_squat",
  front_squat: "goblet_squat leg_press split_squat",
  goblet_squat: "split_squat air_squat",
  leg_press: "goblet_squat bss split_squat",
  hack_squat: "leg_press goblet_squat split_squat",
  leg_ext: "step_up split_squat air_squat",
  bss: "split_squat",
  lunge: "split_squat",
  step_up: "split_squat",
  split_squat: "air_squat",
  air_squat: "split_squat",
  wall_ball: "goblet_squat air_squat",
  box_jump: "air_squat",
  // hinge, glutes and calves
  deadlift: "db_rdl kb_swing single_leg_bridge",
  rdl: "db_rdl kb_swing single_leg_bridge",
  db_rdl: "kb_swing single_leg_bridge",
  kb_swing: "db_rdl single_leg_bridge",
  back_extension: "db_rdl single_leg_bridge",
  leg_curl: "db_rdl single_leg_bridge",
  bb_hip_thrust: "hip_thrust single_leg_bridge",
  hip_thrust: "single_leg_bridge",
  single_leg_bridge: "glute_bridge",
  glute_bridge: "single_leg_bridge donkey_kick",
  hip_abduction: "clamshell side_leg_raise",
  clamshell: "side_leg_raise",
  side_leg_raise: "fire_hydrant",
  calf_raise: "bw_calf_raise",
  // pull
  row: "db_row seated_cable_row band_row inverted_row backpack_row",
  seated_cable_row: "db_row row band_row inverted_row backpack_row",
  chest_supported_row: "db_row seated_cable_row band_row inverted_row backpack_row",
  db_row: "band_row row inverted_row backpack_row",
  band_row: "inverted_row backpack_row",
  inverted_row: "band_row backpack_row",
  backpack_row: "prone_pulldown",
  pullup: "lat_pulldown chinup band_pulldown prone_pulldown",
  chinup: "pullup lat_pulldown band_pulldown prone_pulldown",
  lat_pulldown: "band_pulldown pullup prone_pulldown",
  band_pulldown: "prone_pulldown",
  prone_pulldown: "floor_y_raise",
  shrug: "farmer backpack_row",
  // core and carries
  hanging_leg_raise: "toe_tap",
  cable_crunch: "situp",
  db_leg_raise: "toe_tap",
  kb_around: "russian_twist",
  farmer: "suitcase side_plank",
  suitcase: "farmer side_plank",
  sandbag_carry: "farmer side_plank",
  drag: "sandbag_carry side_plank",
  toe_tap: "plank",
  side_plank: "plank",
  russian_twist: "situp",
  situp: "toe_tap",
  // cardio
  row_erg: "bike_erg incline_walk brisk_walk",
  bike_erg: "row_erg incline_walk brisk_walk",
  incline_walk: "easy_bike brisk_walk",
  easy_bike: "incline_walk brisk_walk",
  jump_rope: "mountain_climber",
  medball_circuit: "mountain_climber"
};
var EX_EQUIP = {
  bench: "barbell",
  cgbench: "barbell",
  squat: "barbell",
  deadlift: "barbell",
  rdl: "barbell",
  row: "barbell",
  ohp: "dumbbell",
  incline_db: "dumbbell",
  dip: "bodyweight",
  farmer: "dumbbell",
  lunge: "dumbbell",
  bss: "dumbbell",
  lat_raise: "dumbbell",
  pullup: "pullup_bar",
  face_pull: "bands",
  // Wave 2 catalog
  front_squat: "barbell",
  goblet_squat: "dumbbell",
  leg_press: "machine",
  hack_squat: "machine",
  leg_ext: "machine",
  leg_curl: "machine",
  calf_raise: "machine",
  step_up: "dumbbell",
  glute_bridge: "bodyweight",
  bb_hip_thrust: "barbell",
  kb_swing: "kettlebell",
  lat_pulldown: "machine",
  seated_cable_row: "machine",
  chest_supported_row: "dumbbell",
  inverted_row: "bodyweight",
  chinup: "pullup_bar",
  shrug: "dumbbell",
  machine_chest_press: "machine",
  cable_fly: "machine",
  pec_deck: "machine",
  pike_pushup: "bodyweight",
  decline_pushup: "bodyweight",
  diamond_pushup: "bodyweight",
  bb_ohp: "barbell",
  arnold_press: "dumbbell",
  rear_delt_fly: "dumbbell",
  bb_curl: "barbell",
  db_curl: "dumbbell",
  hammer_curl: "dumbbell",
  cable_curl: "machine",
  tricep_pushdown: "machine",
  skullcrusher: "barbell",
  overhead_ext: "dumbbell",
  hanging_leg_raise: "pullup_bar",
  cable_crunch: "machine",
  russian_twist: "bodyweight",
  side_plank: "bodyweight",
  mountain_climber: "bodyweight",
  row_erg: "machine",
  bike_erg: "machine",
  jump_rope: "bodyweight",
  box_jump: "bodyweight",
  wall_ball: "machine",
  // Sculpt / 28-day catalog. These need an implement but were never mapped, so
  // exerciseNeeds() read them as bodyweight — they survived an "I don't have
  // dumbbells" filter and skipped load tracking. SUBS already treats champagne
  // as the bands option for ohp and hip_thrust as the dumbbell option for rdl.
  db_leg_raise: "dumbbell",
  cross_press: "dumbbell",
  suitcase: "dumbbell",
  kb_around: "kettlebell",
  hip_thrust: "dumbbell",
  clamshell: "bands",
  champagne: "bands",
  // Training-profile catalog
  paused_bench: "barbell",
  paused_squat: "barbell",
  db_bench: "dumbbell",
  db_rdl: "dumbbell",
  db_row: "dumbbell",
  hip_abduction: "machine",
  back_extension: "machine",
  band_row: "bands",
  band_pulldown: "bands",
  floor_press: "barbell",
  db_floor_press: "dumbbell",
  band_curl: "bands",
  band_lat_raise: "bands",
  band_pressdown: "bands",
  incline_walk: "machine",
  easy_bike: "machine",
  sandbag_carry: "dumbbell",
  drag: "machine"
};
function exerciseNeeds(eid) {
  return EX_EQUIP[eid] || "bodyweight";
}
var GEAR = {
  bench: ["barbell", "bench", "rack"],
  paused_bench: ["barbell", "bench", "rack"],
  cgbench: ["barbell", "bench", "rack"],
  squat: ["barbell", "rack"],
  paused_squat: ["barbell", "rack"],
  front_squat: ["barbell", "rack"],
  bb_hip_thrust: ["barbell", "bench"],
  incline_db: ["dumbbell", "bench"],
  db_bench: ["dumbbell", "bench"],
  chest_supported_row: ["dumbbell", "bench"],
  db_floor_press: ["dumbbell|kettlebell"],
  goblet_squat: ["dumbbell|kettlebell"],
  db_row: ["dumbbell|kettlebell"],
  hip_thrust: ["dumbbell|kettlebell"],
  bss: ["dumbbell|kettlebell"],
  lunge: ["dumbbell|kettlebell"],
  step_up: ["dumbbell|kettlebell"],
  farmer: ["dumbbell|kettlebell"],
  suitcase: ["dumbbell|kettlebell"],
  shrug: ["dumbbell|kettlebell"],
  sandbag_carry: ["dumbbell|kettlebell"],
  lat_pulldown: ["cable"],
  seated_cable_row: ["cable"],
  cable_fly: ["cable"],
  cable_curl: ["cable"],
  tricep_pushdown: ["cable"],
  cable_crunch: ["cable"],
  row_erg: ["rower"],
  bike_erg: ["bike"],
  easy_bike: ["bike"],
  incline_walk: ["treadmill"],
  wall_ball: ["medball"],
  dip: ["dip_bars"],
  inverted_row: ["rack"],
  box_jump: ["box"],
  jump_rope: ["jump_rope"],
  medball_circuit: ["medball"]
};
function exerciseGear(eid) {
  const n = exerciseNeeds(eid);
  return GEAR[eid] || (n === "bodyweight" ? [] : [n]);
}
var canDo = (eid, have) => exerciseGear(eid).every((g) => g.split("|").some((x) => have.has(x)));
function fitEid(eid, have, used = /* @__PURE__ */ new Set()) {
  const queue = [eid], seen = new Set(queue);
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i];
    if (canDo(id, have) && !used.has(id)) return id;
    for (const n of (INSTEAD[id] || "").split(" ")) if (n && !seen.has(n)) {
      seen.add(n);
      queue.push(n);
    }
  }
  return null;
}
function substituteEid(eid, equip) {
  return fitEid(eid, equipmentSet(equip)) || eid;
}
function capLoad(weight, reps, cap2, last) {
  if (!(cap2 > 0) || !(weight > cap2)) return { weight, reps };
  const even = Math.round(30 * (weight * (1 + reps / 30) / cap2 - 1));
  const next = last && last.weight >= cap2 * 0.98 ? last.reps + 1 : 0;
  return { weight: cap2, reps: Math.max(reps, Math.min(25, Math.max(even, next))) };
}

// src/core/periodization.ts
function isDeloadWeek(w) {
  return w === 4 || w === 8;
}
function peakIsMaxTest(goal) {
  return goal === "strength" || goal === "hybrid" || goal === "powerlifting";
}
function phaseLabel(goal, w) {
  if (goal === "fat_loss") return w <= 4 ? "Base" : w <= 8 ? "Build" : w <= 12 ? "Burn" : "Benchmark";
  if (goal === "muscle") return w <= 4 ? "Volume" : w <= 8 ? "Overload" : w <= 12 ? "Intensify" : "Pump Peak";
  if (goal === "beginner") return w <= 4 ? "Learn" : w <= 8 ? "Build" : w <= 12 ? "Grow" : "Check-In";
  if (goal === "endurance") return w <= 4 ? "Base" : w <= 8 ? "Build" : w <= 12 ? "Peak" : "Taper";
  return w <= 4 ? "Hypertrophy" : w <= 8 ? "Strength" : w <= 12 ? "Peak" : "Test";
}
var WK_FACTOR = {
  strength: [0.62, 0.65, 0.68, 0.6, 0.72, 0.76, 0.79, 0.65, 0.8, 0.84, 0.88, 0.92, 0.85],
  hybrid: [0.62, 0.65, 0.68, 0.6, 0.72, 0.76, 0.79, 0.65, 0.8, 0.84, 0.88, 0.92, 0.85],
  muscle: [0.65, 0.68, 0.7, 0.6, 0.7, 0.72, 0.74, 0.64, 0.72, 0.75, 0.77, 0.78, 0.7],
  fat_loss: [0.55, 0.58, 0.6, 0.52, 0.6, 0.62, 0.64, 0.56, 0.62, 0.64, 0.66, 0.66, 0.6],
  beginner: [0.5, 0.52, 0.55, 0.5, 0.58, 0.6, 0.62, 0.56, 0.64, 0.66, 0.68, 0.68, 0.65],
  powerlifting: [0.65, 0.68, 0.72, 0.62, 0.76, 0.8, 0.84, 0.68, 0.86, 0.9, 0.93, 0.95, 0.9],
  endurance: [0.55, 0.58, 0.6, 0.52, 0.62, 0.64, 0.66, 0.58, 0.66, 0.66, 0.64, 0.58, 0.55]
};
function wkFactorFor(goal, w) {
  const arr = WK_FACTOR[goal] || WK_FACTOR.strength;
  const i = Math.max(1, Math.min(13, w)) - 1;
  return arr[i];
}
function phaseRepsFor(goal, w) {
  if (goal === "muscle") return w <= 4 ? [12, 12, 10, 12] : w <= 8 ? [10, 10, 8, 10] : w <= 12 ? [8, 8, 6, 8] : [12, 15, 12, 15];
  if (goal === "fat_loss") return w <= 4 ? [15, 12, 15, 12] : w <= 8 ? [12, 12, 12, 15] : w <= 12 ? [12, 10, 12, 15] : [15, 20, 15, 20];
  if (goal === "beginner") return w <= 4 ? [12, 12, 12, 12] : w <= 8 ? [10, 10, 10, 12] : w <= 12 ? [8, 10, 8, 10] : [10, 12, 10, 12];
  if (goal === "powerlifting") return w <= 4 ? [6, 5, 5, 5] : w <= 8 ? [5, 4, 3, 4] : w <= 12 ? [3, 2, 2, 2] : [2, 1, 1, 1];
  if (goal === "endurance") return w <= 4 ? [10, 10, 8, 10] : w <= 8 ? [8, 8, 8, 10] : w <= 12 ? [8, 6, 8, 8] : [10, 10, 10, 12];
  return w <= 4 ? [10, 8, 8, 6] : w <= 8 ? [6, 5, 4, 3] : w <= 12 ? [4, 3, 2, 2] : [3, 2, 1, 1];
}
function phaseSetsFor(goal, w) {
  if (isDeloadWeek(w)) return goal === "fat_loss" ? 2 : 3;
  if (goal === "muscle") return w <= 4 ? 4 : w <= 8 ? 4 : w <= 12 ? 5 : 4;
  if (goal === "fat_loss") return 3;
  if (goal === "beginner") return 3;
  if (goal === "endurance") return 3;
  if (goal === "powerlifting") return w <= 4 ? 4 : w <= 12 ? 5 : 3;
  return w <= 4 ? 4 : w <= 12 ? 5 : 3;
}
function warmupSets(topSetLb, opts) {
  const o = opts || {};
  const bar = o.bar != null ? o.bar : 45;
  const unit = o.unit || "lb";
  const top = Number(topSetLb) || 0;
  if (top <= bar * 1.2) return [];
  const round2 = (n) => Math.round(n / 5) * 5;
  const steps = [
    { pct: 0, reps: 10, w: bar },
    { pct: 0.5, reps: 8 },
    { pct: 0.7, reps: 5 },
    { pct: 0.85, reps: 3 }
  ];
  const out = [];
  let lastW = -1;
  for (const s of steps) {
    let w = s.w != null ? s.w : round2(top * s.pct);
    if (w >= top * 0.9) break;
    if (w < bar) w = bar;
    if (w === lastW) continue;
    lastW = w;
    out.push({ weight: w, reps: s.reps, unit });
  }
  return out;
}
function warmupText(topSetLb, opts) {
  const sets = warmupSets(topSetLb, opts);
  if (!sets.length) return "";
  const unit = opts && opts.unit || "lb";
  return sets.map(
    (s, i) => i === 0 && s.weight === (opts && opts.bar || 45) ? `bar\xD7${s.reps}` : `${s.weight}${unit}\xD7${s.reps}`
  ).join(", ");
}
function accessoryReps(goal, w, isolation) {
  const strengthy = goal === "strength" || goal === "powerlifting" || goal === "hybrid";
  const lean = goal === "fat_loss" || goal === "endurance";
  if (isolation) {
    if (strengthy) return w <= 8 ? 12 : 10;
    if (lean) return 15;
    return w <= 4 ? 15 : w <= 12 ? 12 : 15;
  }
  if (strengthy) return w <= 4 ? 10 : w <= 8 ? 8 : w <= 12 ? 6 : 8;
  if (lean) return 12;
  return w <= 4 ? 12 : w <= 12 ? 10 : 12;
}
function accessoryRx(opts) {
  const o = opts || {};
  const goal = o.goal || "strength";
  const w = Math.max(1, Number(o.week) || 1);
  const iso = !!o.isolation;
  const exp = Number(o.experienceMonths) || 0;
  const deload = isDeloadWeek(w);
  const reps = accessoryReps(goal, w, iso);
  let sets = exp >= 18 ? iso ? 3 : 4 : exp >= 6 ? 3 : 2;
  if (deload) sets = Math.max(2, sets - 1);
  let target = Number(o.estTarget) || 0;
  let basis = "scaled to your strength";
  const last = Number(o.lastLogged) || 0;
  if (last > 0) {
    target = last;
    basis = "from your last session";
    if (o.lastFeel === "easy" || o.beatTarget) {
      target = last * 1.04;
      basis = "progressed from last time";
    } else if (o.lastFeel === "hard") {
      basis = "held (last time was hard)";
    }
  }
  return { sets, reps, target: Math.max(0, target), basis };
}

// src/core/strength.ts
function epley(w, r) {
  return r <= 0 || w <= 0 ? 0 : w * (1 + r / 30);
}
function recentBestE1RM(logs, exerciseName, opts) {
  const o = opts || {};
  const windowDays = o.windowDays || 56;
  const nowMs = o.now != null ? o.now : Date.now();
  const cutoff = nowMs - windowDays * 864e5;
  let best = 0;
  for (const l of logs || []) {
    if (!l || l.exercise !== exerciseName) continue;
    const t = (/* @__PURE__ */ new Date(String(l.date) + "T12:00:00")).getTime();
    if (!Number.isNaN(t) && t < cutoff) continue;
    const e = epley(Number(l.aW) || 0, Number(l.aR) || 0);
    if (e > best) best = e;
  }
  return Math.round(best);
}
function workingMax(profileMax, recentBest, opts) {
  const o = opts || {};
  const pm = Number(profileMax) || 0;
  const rb = Number(recentBest) || 0;
  if (pm <= 0) return Math.round(rb);
  if (rb <= 0) return pm;
  const maxUp = o.maxUp != null ? o.maxUp : 0.12;
  const cappedUp = Math.min(rb, pm * (1 + maxUp));
  return Math.round(Math.max(pm, cappedUp));
}
function e1rmSeries(logs, exerciseName) {
  const byDate = {};
  for (const l of logs || []) {
    if (!l || l.exercise !== exerciseName) continue;
    const e = epley(Number(l.aW) || 0, Number(l.aR) || 0);
    if (e > (byDate[l.date] || 0)) byDate[l.date] = e;
  }
  return Object.keys(byDate).sort().map((d) => byDate[d]);
}
function detectPlateau(series, opts) {
  const o = opts || {};
  const min = o.minSessions || 4;
  const tol = o.tol != null ? o.tol : 0.01;
  const s = (series || []).filter((n) => n > 0);
  if (s.length < min) return { plateaued: false, reason: "insufficient data", sessions: s.length };
  const recent = s.slice(-min);
  const first = recent[0];
  const last = recent[recent.length - 1];
  const best = Math.max.apply(null, recent);
  const gain = first > 0 ? (last - first) / first : 0;
  const freshPeak = best > recent[0] * (1 + tol);
  if (gain <= tol && !freshPeak) return { plateaued: true, reason: `no progress in last ${min} sessions`, sessions: min };
  return { plateaued: false, sessions: min };
}
function projectWeeksToGoal(current, target, perWeek) {
  const c = Number(current);
  const t = Number(target);
  const r = Number(perWeek);
  if (![c, t, r].every(Number.isFinite) || r === 0) return null;
  const remaining = t - c;
  if (remaining === 0) return { weeks: 0 };
  if (Math.sign(remaining) !== Math.sign(r)) return null;
  const weeks = Math.ceil(remaining / r);
  return { weeks: Math.max(0, weeks) };
}

// src/core/scoring.ts
function scorePlan(plan, ctx) {
  const { goal, sex, trainingDays, sessionMin, experienceMonths } = ctx;
  let s = 0;
  if (plan.goal === goal) s += 100;
  else if (goal === "hybrid" && plan.goal === "strength" || goal === "strength" && plan.goal === "hybrid") s += 40;
  else if (goal === "fat_loss" && plan.goal === "hybrid" || goal === "muscle" && plan.goal === "strength") s += 30;
  const wantSculpt = ctx.sculptGoals != null ? ctx.sculptGoals : sex === "female";
  const isSculpt = plan.variant ? plan.variant === "sculpt" : /Women/i.test(plan.name);
  if (wantSculpt === isSculpt) s += 30;
  const days = Math.max(1, (trainingDays || []).length || 5);
  const slots = (plan.slots || []).length || 3;
  s -= Math.abs(slots - days) * 8;
  const planHiFreq = /5-6 Day/i.test(plan.name);
  if (days >= 5 === planHiFreq) s += 15;
  const wantExpress = (sessionMin || 45) <= 30;
  const isExpress = /Express/i.test(plan.name);
  if (wantExpress === isExpress) s += 12;
  const advanced = (experienceMonths || 0) >= 18;
  const isAdvanced = /Advanced/i.test(plan.name);
  if (advanced === isAdvanced) s += 12;
  return s;
}
function rankPlans(plans, ctx) {
  const ranked = plans.map((plan) => ({ plan, score: scorePlan(plan, ctx), why: whyPlan(plan, ctx) }));
  ranked.sort((a, b) => b.score - a.score || a.plan.id - b.plan.id);
  return ranked;
}
function bestPlanId(plans, ctx) {
  const r = rankPlans(plans, ctx);
  return r.length ? r[0].plan.id : 0;
}
var GOAL_NAMES = {
  strength: "strength",
  hybrid: "hybrid",
  fat_loss: "fat loss",
  muscle: "muscle",
  beginner: "beginner",
  powerlifting: "powerlifting",
  endurance: "endurance"
};
function whyPlan(plan, ctx) {
  const bits = [];
  const goalName = GOAL_NAMES[plan.goal] || plan.goal;
  if (plan.goal === ctx.goal) bits.push(`matches your ${goalName} goal`);
  const days = (ctx.trainingDays || []).length || 5;
  const slots = (plan.slots || []).length;
  if (Math.abs(slots - days) <= 1) bits.push(`fits ${days} training day${days !== 1 ? "s" : ""}/week`);
  if ((ctx.sessionMin || 45) <= 30 === /Express/i.test(plan.name)) {
    bits.push(/Express/i.test(plan.name) ? "short sessions" : "full sessions");
  }
  if ((ctx.experienceMonths || 0) >= 18 === /Advanced/i.test(plan.name)) {
    bits.push(/Advanced/i.test(plan.name) ? "advanced progression" : "beginner-friendly ramp");
  }
  const wantSculpt = ctx.sculptGoals != null ? ctx.sculptGoals : ctx.sex === "female";
  const isSculpt = plan.variant ? plan.variant === "sculpt" : /Women/i.test(plan.name);
  if (wantSculpt && isSculpt) bits.push("glute & curve emphasis");
  return bits.length ? bits.join(" \xB7 ") : "balanced general fit";
}

// src/core/media.ts
function toEmbedUrl(url) {
  if (!url || typeof url !== "string") return url;
  let id = "";
  let m;
  if (m = url.match(/[?&]v=([\w-]{6,})/)) id = m[1];
  else if (m = url.match(/youtu\.be\/([\w-]{6,})/)) id = m[1];
  else if (m = url.match(/\/shorts\/([\w-]{6,})/)) id = m[1];
  else if (m = url.match(/\/embed\/([\w-]{6,})/)) id = m[1];
  if (!id) return url;
  return `https://www.youtube.com/embed/${id}`;
}

// src/core/events.ts
function dateTs(date) {
  const t = (/* @__PURE__ */ new Date(String(date) + "T12:00:00")).getTime();
  return Number.isNaN(t) ? 0 : t;
}
function setLoggedFromLog(log) {
  const logId = String(
    log.id != null ? log.id : `${log.date}|${log.exercise}|${log.aW}|${log.aR}|${log.aS}`
  );
  const e = {
    id: "ev_" + logId,
    ts: dateTs(String(log.date)),
    type: "SetLogged",
    logId,
    date: String(log.date),
    exercise: String(log.exercise),
    weight: Number(log.aW) || 0,
    reps: Number(log.aR) || 0,
    sets: Number(log.aS) || 0
  };
  if (log.tW != null) e.targetWeight = Number(log.tW);
  if (log.tR != null) e.targetReps = Number(log.tR);
  if (log.tS != null) e.targetSets = Number(log.tS);
  if (log.liftFeel != null) e.feel = String(log.liftFeel);
  if (log.outcome != null) e.outcome = String(log.outcome);
  if (log.week != null) e.week = Number(log.week);
  if (log.score != null) e.score = Number(log.score);
  if (log.note != null) e.note = String(log.note);
  if (Number(log.aDist) > 0) e.distance = Number(log.aDist);
  if (Number(log.aHR) > 0) e.hr = Number(log.aHR);
  if (log.partnerSession) e.partner = true;
  if (log.shoeId) e.shoe = String(log.shoeId);
  if (log.runType) e.runType = String(log.runType);
  return e;
}
function editedLogEvent(log, now) {
  const rev = now != null ? now : Date.now();
  const e = setLoggedFromLog(log);
  return { ...e, id: `${e.id}_r${rev}`, rev };
}
function setDeletedEvent(logId, ts) {
  const t = ts != null ? ts : Date.now();
  return { id: "del_" + String(logId), ts: t, type: "SetDeleted", logId: String(logId) };
}
function eventToLog(e) {
  const log = {
    id: e.logId,
    date: e.date,
    exercise: e.exercise,
    aW: e.weight,
    aR: e.reps,
    aS: e.sets
  };
  if (e.targetWeight !== void 0) log.tW = e.targetWeight;
  if (e.targetReps !== void 0) log.tR = e.targetReps;
  if (e.targetSets !== void 0) log.tS = e.targetSets;
  if (e.feel !== void 0) log.liftFeel = e.feel;
  if (e.outcome !== void 0) log.outcome = e.outcome;
  if (e.week !== void 0) log.week = e.week;
  if (e.score !== void 0) log.score = e.score;
  if (e.note !== void 0) log.note = e.note;
  if (e.distance !== void 0) log.aDist = e.distance;
  if (e.hr !== void 0) log.aHR = e.hr;
  if (e.partner) log.partnerSession = true;
  if (e.shoe) log.shoeId = e.shoe;
  if (e.runType) log.runType = e.runType;
  return log;
}

// src/core/eventlog.ts
function mergeEvents(a, b) {
  const byId = /* @__PURE__ */ new Map();
  for (const e of a || []) if (e && e.id) byId.set(e.id, e);
  for (const e of b || []) if (e && e.id && !byId.has(e.id)) byId.set(e.id, e);
  return [...byId.values()].sort((x, y) => x.ts - y.ts || (x.id < y.id ? -1 : x.id > y.id ? 1 : 0));
}
function projectLogs(events) {
  const deleted = /* @__PURE__ */ new Set();
  for (const e of events || []) if (e.type === "SetDeleted") deleted.add(e.logId);
  const latest = /* @__PURE__ */ new Map();
  for (const e of events || []) {
    if (e.type !== "SetLogged" || deleted.has(e.logId)) continue;
    const cur = latest.get(e.logId);
    if (!cur || (e.rev || 0) >= (cur.rev || 0)) latest.set(e.logId, e);
  }
  return [...latest.values()].sort((a, b) => a.ts - b.ts || (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)).map(eventToLog);
}
function fromLegacyLogs(logs) {
  return (logs || []).map(setLoggedFromLog);
}
function mergeLogSets(localLogs, remoteLogs) {
  return projectLogs(mergeEvents(fromLegacyLogs(localLogs), fromLegacyLogs(remoteLogs)));
}

// src/core/partner.ts
var VIBE_SCHEMES = {
  strength: { sets: 5, reps: 3, intensityPct: 85 },
  hypertrophy: { sets: 4, reps: 8, intensityPct: 70 },
  pump: { sets: 3, reps: 12, intensityPct: 60 }
};
var PARTNER_COMPOUNDS = [
  { eid: "squat", name: "Back Squat", tags: ["legs", "quads", "glutes", "posterior", "strength"], equipment: "barbell", increment: 5 },
  { eid: "frontsquat", name: "Front Squat", tags: ["legs", "quads", "core", "strength"], equipment: "barbell", increment: 5 },
  { eid: "bench", name: "Bench Press", tags: ["push", "chest", "upper", "strength"], equipment: "barbell", increment: 5 },
  { eid: "incline", name: "Incline Bench", tags: ["push", "chest", "shoulders", "upper"], equipment: "barbell", increment: 5 },
  { eid: "deadlift", name: "Deadlift", tags: ["hinge", "posterior", "glutes", "back", "strength"], equipment: "barbell", increment: 5 },
  { eid: "rdl", name: "Romanian Deadlift", tags: ["hinge", "posterior", "glutes", "hamstrings"], equipment: "barbell", increment: 5 },
  { eid: "hipthrust", name: "Hip Thrust", tags: ["glutes", "posterior", "legs"], equipment: "barbell", increment: 5 },
  { eid: "ohp", name: "Overhead Press", tags: ["push", "shoulders", "upper", "strength"], equipment: "barbell", increment: 5 },
  { eid: "row", name: "Barbell Row", tags: ["pull", "back", "upper", "posterior"], equipment: "barbell", increment: 5 },
  { eid: "pullup", name: "Pull-up", tags: ["pull", "back", "upper"], equipment: "bodyweight", increment: 0 },
  { eid: "lunge", name: "Walking Lunge", tags: ["legs", "quads", "glutes"], equipment: "dumbbell", increment: 5 },
  { eid: "legpress", name: "Leg Press", tags: ["legs", "quads", "glutes"], equipment: "machine", increment: 10 }
];
function roundToIncrement(load, increment) {
  if (!(increment > 0)) return Math.max(0, Math.round(load));
  return Math.max(0, Math.round(load / increment) * increment);
}
function scaleLoad(max, intensityPct, increment = 5) {
  if (!(max > 0) || !(intensityPct > 0)) return 0;
  return roundToIncrement(max * intensityPct / 100, increment);
}
function calibrationToMax(weight, reps) {
  return Math.round(epley(weight, reps));
}
var BW_MULT = {
  squat: 1.4,
  frontsquat: 1.1,
  bench: 1,
  incline: 0.85,
  deadlift: 1.75,
  rdl: 1.4,
  hipthrust: 1.6,
  ohp: 0.6,
  row: 0.9,
  lunge: 0.5,
  legpress: 2.2,
  pullup: 0
};
var EXP_FACTOR = { beginner: 0.65, intermediate: 1, advanced: 1.3 };
function estimateMaxFromBodyweight(eid, bodyweightLb, experience = "intermediate") {
  const m = BW_MULT[eid];
  if (m == null || !(bodyweightLb > 0)) return 0;
  const f = EXP_FACTOR[experience] ?? 1;
  return Math.round(bodyweightLb * m * f / 5) * 5;
}
function resolveMax(user, eid) {
  const logged = Number(user.maxes?.[eid]) || 0;
  if (logged > 0) return { value: logged, source: "logged" };
  const est = user.bodyweightLb ? estimateMaxFromBodyweight(eid, user.bodyweightLb, user.experience) : 0;
  if (est > 0) return { value: est, source: "estimated" };
  return { value: 0, source: "none" };
}
function fitScore(user, c) {
  const focus = new Set(user.focus || []);
  let s = 0;
  for (const t of c.tags) if (focus.has(t)) s++;
  return s;
}
function canPerform(user, c) {
  if ((user.blockedEids || []).includes(c.eid)) return false;
  if (c.equipment !== "bodyweight" && !(user.equipment || []).includes(c.equipment)) return false;
  return true;
}
function suggestSharedLifts(users, catalog = PARTNER_COMPOUNDS, opts = {}) {
  const max = opts.max ?? 3;
  const out = [];
  for (const c of catalog) {
    if (!users.length || !users.every((u) => canPerform(u, c))) continue;
    const fits2 = users.map((u) => fitScore(u, c));
    const minFit = Math.min(...fits2);
    const sumFit = fits2.reduce((a, b) => a + b, 0);
    const continuity = users.filter((u) => (u.todayEids || []).includes(c.eid)).length;
    const jointScore = minFit * 100 + sumFit * 10 + continuity;
    if (jointScore <= 0) continue;
    const reason = continuity ? "In a program today, fits everyone" : minFit > 0 ? "Fits everyone's goals" : "Shared compound";
    out.push({ eid: c.eid, name: c.name, jointScore, reason });
  }
  out.sort((a, b) => b.jointScore - a.jointScore || a.eid.localeCompare(b.eid));
  return out.slice(0, Math.max(0, max));
}
function buildSharedLiftPlan(sug, users, scheme, increment = 5) {
  const loads = users.map((u) => {
    const rm = resolveMax(u, sug.eid);
    return {
      uid: u.uid,
      name: u.name,
      load: scaleLoad(rm.value, scheme.intensityPct, increment),
      maxSource: rm.source,
      needsCalibration: rm.source === "none"
    };
  });
  return { eid: sug.eid, name: sug.name, scheme, loads };
}
function mergeSession(users, suggestions, planByUid, opts = {}) {
  const vibe = opts.vibe ?? "hypertrophy";
  const baseScheme = VIBE_SCHEMES[vibe];
  const catalog = opts.catalog ?? PARTNER_COMPOUNDS;
  const incrByEid = {};
  for (const c of catalog) incrByEid[c.eid] = c.increment;
  const overrides = opts.schemeOverrides || {};
  const shared = suggestions.map(
    (s) => buildSharedLiftPlan(s, users, overrides[s.eid] || baseScheme, incrByEid[s.eid] ?? 5)
  );
  const sharedEids = new Set(suggestions.map((s) => s.eid));
  const splits = {};
  for (const u of users) {
    splits[u.uid] = (planByUid[u.uid] || []).filter((eid) => !sharedEids.has(eid));
  }
  return { vibe, shared, splits };
}

// src/core/partner-pairing.ts
function participantFromUser(u, opts) {
  return {
    uid: u.uid,
    handle: u.handle,
    name: u.name || u.handle,
    role: opts.role,
    maxes: opts.shareMaxes ? u.maxes || {} : {},
    maxesShared: !!opts.shareMaxes,
    focus: u.focus || [],
    equipment: u.equipment || [],
    dayPlan: u.dayPlan || [],
    ready: false,
    lastSeen: opts.now ?? Date.now(),
    progress: { sharedDone: 0, splitDone: 0 }
  };
}
function newPartnerSession(host, opts) {
  const now = opts.now ?? Date.now();
  const host0 = participantFromUser(host, { role: "host", shareMaxes: opts.shareMaxes ?? false, now });
  return {
    id: opts.id,
    hostUid: host.uid,
    status: "lobby",
    createdAt: now,
    updatedAt: now,
    vibe: opts.vibe ?? "hypertrophy",
    joinCode: opts.code ?? null,
    participants: { [host.uid]: host0 },
    sharedLifts: [],
    jointLifts: {},
    liveState: { currentLiftIndex: 0, turn: null, restEndsAt: null }
  };
}
function withParticipant(s, p) {
  return { ...s, participants: { ...s.participants, [p.uid]: p }, updatedAt: p.lastSeen };
}
function setReady(s, uid, ready, now = Date.now()) {
  const p = s.participants[uid];
  if (!p) return s;
  return withParticipant({ ...s, updatedAt: now }, { ...p, ready, lastSeen: now });
}
function touchPresence(s, uid, now = Date.now()) {
  const p = s.participants[uid];
  if (!p) return s;
  return { ...s, participants: { ...s.participants, [uid]: { ...p, lastSeen: now } } };
}
function isOnline(p, now = Date.now(), staleMs = 3e4) {
  return !!p && now - p.lastSeen <= staleMs;
}
function participantCount(s) {
  return Object.keys(s.participants || {}).length;
}
function allReady(s) {
  const ps = Object.values(s.participants || {});
  return ps.length > 0 && ps.every((p) => p.ready);
}
var FLOW = {
  lobby: ["proposing", "abandoned"],
  proposing: ["active", "lobby", "abandoned"],
  active: ["split", "abandoned"],
  split: ["complete", "abandoned"],
  complete: [],
  abandoned: []
};
function canTransition(from, to) {
  return to === "abandoned" ? from !== "complete" : (FLOW[from] || []).includes(to);
}
var JOIN_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var DEFAULT_CODE_TTL_MS = 10 * 60 * 1e3;
function makeJoinCode(len = 6, rand = Math.random) {
  let s = "";
  for (let i = 0; i < len; i++) s += JOIN_CODE_ALPHABET[Math.floor(rand() * JOIN_CODE_ALPHABET.length)];
  return s;
}
function normalizeJoinCode(input) {
  return String(input || "").toUpperCase().replace(/[\s-]+/g, "");
}
function isValidJoinCode(input, len = 6) {
  const c = normalizeJoinCode(input);
  return c.length === len && [...c].every((ch) => JOIN_CODE_ALPHABET.includes(ch));
}
function codeRecord(code, sessionId, hostUid, opts = {}) {
  const now = opts.now ?? Date.now();
  return { code: normalizeJoinCode(code), sessionId, hostUid, expiresAt: now + (opts.ttlMs ?? DEFAULT_CODE_TTL_MS) };
}
function isCodeExpired(rec, now = Date.now()) {
  return !rec || now >= rec.expiresAt;
}
function joinHash(code) {
  return "#join=" + normalizeJoinCode(code);
}
function parseJoinHash(hash) {
  const m = String(hash || "").match(/[#&]join=([A-Za-z0-9-]+)/);
  if (!m) return null;
  const c = normalizeJoinCode(m[1]);
  return isValidJoinCode(c) ? c : null;
}
function addGymBuddy(list, buddy) {
  return [...(list || []).filter((b) => b.uid !== buddy.uid), buddy];
}
function removeGymBuddy(list, uid) {
  return (list || []).filter((b) => b.uid !== uid);
}
function hasGymBuddy(list, uid) {
  return (list || []).some((b) => b.uid === uid);
}
function makeInvite(from, sessionId, opts = {}) {
  const now = opts.now ?? Date.now();
  return { id: opts.id ?? from.uid + "_" + now, fromUid: from.uid, fromHandle: from.handle, sessionId, createdAt: now };
}

// src/core/partner-session.ts
function fsMerge(base, patch) {
  if (patch === null || typeof patch !== "object" || Array.isArray(patch)) return patch;
  const out = base && typeof base === "object" && !Array.isArray(base) ? { ...base } : {};
  for (const k of Object.keys(patch)) {
    const pv = patch[k];
    const bv = out[k];
    out[k] = pv && typeof pv === "object" && !Array.isArray(pv) && bv && typeof bv === "object" && !Array.isArray(bv) ? fsMerge(bv, pv) : pv;
  }
  return out;
}
var clone = (x) => JSON.parse(JSON.stringify(x));
function createInMemoryBackend(opts = {}) {
  const sessions = /* @__PURE__ */ new Map();
  const codes = /* @__PURE__ */ new Map();
  const feeds = /* @__PURE__ */ new Map();
  const sessionSubs = /* @__PURE__ */ new Map();
  const feedSubs = /* @__PURE__ */ new Map();
  let counter = 0;
  const now = opts.now || (() => Date.now());
  const newId = opts.idSeq || (() => "id" + ++counter);
  const feedArr = (id) => [...(feeds.get(id) || /* @__PURE__ */ new Map()).values()].sort((a, b) => a.ts - b.ts);
  const emitSession = (id) => (sessionSubs.get(id) || []).forEach((cb) => cb(sessions.has(id) ? clone(sessions.get(id)) : null));
  const emitFeed = (id) => (feedSubs.get(id) || []).forEach((cb) => cb(feedArr(id)));
  const be = {
    now,
    newId,
    _sessions: sessions,
    _codes: codes,
    _feeds: feeds,
    async createSession(s) {
      sessions.set(s.id, clone(s));
      emitSession(s.id);
    },
    async getSession(id) {
      return sessions.has(id) ? clone(sessions.get(id)) : null;
    },
    async patchSession(id, patch) {
      const cur = sessions.get(id);
      if (!cur) return;
      sessions.set(id, fsMerge(cur, patch));
      emitSession(id);
    },
    watchSession(id, cb) {
      if (!sessionSubs.has(id)) sessionSubs.set(id, /* @__PURE__ */ new Set());
      sessionSubs.get(id).add(cb);
      cb(sessions.has(id) ? clone(sessions.get(id)) : null);
      return () => {
        sessionSubs.get(id)?.delete(cb);
      };
    },
    async putCode(rec) {
      codes.set(normalizeJoinCode(rec.code), { ...rec });
    },
    async getCode(code) {
      const r = codes.get(normalizeJoinCode(code));
      return r ? { ...r } : null;
    },
    async deleteCode(code) {
      codes.delete(normalizeJoinCode(code));
    },
    async appendFeed(id, ev) {
      if (!feeds.has(id)) feeds.set(id, /* @__PURE__ */ new Map());
      feeds.get(id).set(ev.id, { ...ev });
      emitFeed(id);
    },
    watchFeed(id, cb) {
      if (!feedSubs.has(id)) feedSubs.set(id, /* @__PURE__ */ new Set());
      feedSubs.get(id).add(cb);
      cb(feedArr(id));
      return () => {
        feedSubs.get(id)?.delete(cb);
      };
    }
  };
  return be;
}
async function hostCreateSession(be, host, opts = {}) {
  const id = be.newId();
  const code = normalizeJoinCode(opts.code ?? makeJoinCode(opts.codeLen ?? 6));
  const session = newPartnerSession(host, { id, code, vibe: opts.vibe, shareMaxes: opts.shareMaxes, now: be.now() });
  await be.createSession(session);
  await be.putCode(codeRecord(code, id, host.uid, { ttlMs: opts.ttlMs, now: be.now() }));
  return { session, code };
}
async function joinByCode(be, user, codeInput, opts = {}) {
  const code = normalizeJoinCode(codeInput);
  const rec = await be.getCode(code);
  if (!rec) return { ok: false, error: "not-found" };
  if (isCodeExpired(rec, be.now())) return { ok: false, error: "expired" };
  const session = await be.getSession(rec.sessionId);
  if (!session) return { ok: false, error: "gone" };
  if (session.status === "abandoned" || session.status === "complete") return { ok: false, error: "closed" };
  if (!session.participants[user.uid]) {
    const p = participantFromUser(user, { role: "guest", shareMaxes: !!opts.shareMaxes, now: be.now() });
    await be.patchSession(rec.sessionId, { participants: { [user.uid]: p }, updatedAt: be.now() });
  }
  return { ok: true, session: await be.getSession(rec.sessionId) };
}
async function setReadyRemote(be, id, uid, ready) {
  await be.patchSession(id, { participants: { [uid]: { ready, lastSeen: be.now() } }, updatedAt: be.now() });
}
async function heartbeat(be, id, uid) {
  await be.patchSession(id, { participants: { [uid]: { lastSeen: be.now() } } });
}
async function toggleJointLift(be, id, joint, eid) {
  await be.patchSession(id, { jointLifts: { [eid]: joint }, updatedAt: be.now() });
}
async function publishJointRx(be, id, uid, rx) {
  await be.patchSession(id, { participants: { [uid]: { jointRx: rx } }, updatedAt: be.now() });
}
async function setSharedBlock(be, id, lifts, vibe) {
  const patch = { sharedLifts: lifts, updatedAt: be.now() };
  if (vibe) patch.vibe = vibe;
  await be.patchSession(id, patch);
}
async function transition(be, id, to) {
  const s = await be.getSession(id);
  if (!s || !canTransition(s.status, to)) return false;
  await be.patchSession(id, { status: to, updatedAt: be.now() });
  return true;
}
async function logSharedSet(be, id, ev) {
  await be.appendFeed(id, { ...ev, ts: ev.ts ?? be.now() });
}
async function advanceTurn(be, id, order) {
  if (!order.length) return;
  const s = await be.getSession(id);
  if (!s) return;
  const turn = s.liveState.turn;
  let uid = order[0], setNo = 1;
  if (turn) {
    const i = order.indexOf(turn.uid);
    if (i < 0 || i === order.length - 1) {
      uid = order[0];
      setNo = turn.setNo + 1;
    } else {
      uid = order[i + 1];
      setNo = turn.setNo;
    }
  }
  await be.patchSession(id, { liveState: { turn: { uid, setNo } }, updatedAt: be.now() });
}

// src/core/partner-match.ts
function liftKeyForName(name) {
  const s = String(name || "").toLowerCase();
  if (s.includes("bench")) return "bench";
  if (s.includes("deadlift") || s.includes("rdl") || s.includes("romanian")) return "deadlift";
  if (s.includes("hip thrust") || s.includes("hipthrust")) return "hipthrust";
  if (s.includes("overhead") || s.includes("ohp") || s.includes("military") || s.includes("shoulder press")) return "ohp";
  if (s.includes("pull-up") || s.includes("pullup") || s.includes("pull up") || s.includes("chin-up") || s.includes("chinup")) return "pullup";
  if (s.includes("row")) return "row";
  if (s.includes("squat")) return "squat";
  return s.trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "lift";
}
function resolveJointRx(lifter, joint) {
  const mine = lifter.dayPlan.find((it) => it.eid === joint.eid);
  const base = { key: joint.key, eid: joint.eid, name: joint.name, unit: lifter.unit };
  if (mine) {
    return { ...base, sets: mine.sets, reps: mine.reps, load: mine.load, source: "programmed" };
  }
  const sch = lifter.scheme;
  const skey = joint.key || liftKeyForName(joint.name);
  const max = lifter.strengthByKey[skey] || 0;
  if (max > 0) {
    const inc = lifter.incrementByKey && lifter.incrementByKey[skey] || 5;
    return { ...base, sets: sch.sets, reps: sch.reps, load: scaleLoad(max, sch.intensityPct, inc), source: "estimated" };
  }
  if ((lifter.bodyweightKeys || []).includes(skey) || (lifter.bodyweightKeys || []).includes(joint.eid)) {
    return { ...base, sets: sch.sets, reps: sch.reps, load: 0, source: "estimated" };
  }
  return { ...base, sets: sch.sets, reps: sch.reps, load: 0, source: "needs-calibration" };
}
function buildJointPlan(lifter, joints) {
  return joints.map((j) => resolveJointRx(lifter, j));
}
function accessoriesFor(lifter, joints) {
  const taken = new Set(joints.map((j) => j.eid));
  return lifter.dayPlan.filter((it) => !taken.has(it.eid));
}
function jointLiftsFromMap(map) {
  return Object.values(map || {}).filter((j) => !!j).sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0) || a.eid.localeCompare(b.eid));
}
function needsCalibration(lifter, joints) {
  return buildJointPlan(lifter, joints).filter((r) => r.source === "needs-calibration");
}

// src/core/running.ts
var MILE_PER_5K = 3.106855;
function cooperVo2max(distanceMiles) {
  const meters = Math.max(0, distanceMiles) * 1609.344;
  return Math.max(0, Math.round((meters - 504.9) / 44.73 * 10) / 10);
}
function thresholdPaceFromBenchmark(b) {
  if (b.kind === "cooper") {
    const d = Math.max(0.1, b.value);
    const cooperPace = 12 * 60 / d;
    return Math.round(cooperPace * 1.08);
  }
  if (b.kind === "mile") {
    return Math.round(b.value * 1.15);
  }
  const fivekPace = b.value / MILE_PER_5K;
  return Math.round(fivekPace * 1.03);
}
var ZONE_MULT = {
  interval: 0.94,
  tempo: 1,
  steady: 1.1,
  easy: 1.18,
  long: 1.22,
  recovery: 1.3
};
function paceZonesFromBenchmark(b) {
  const t = thresholdPaceFromBenchmark(b);
  return {
    threshold: t,
    interval: Math.round(t * ZONE_MULT.interval),
    tempo: Math.round(t * ZONE_MULT.tempo),
    steady: Math.round(t * ZONE_MULT.steady),
    easy: Math.round(t * ZONE_MULT.easy),
    long: Math.round(t * ZONE_MULT.long),
    recovery: Math.round(t * ZONE_MULT.recovery)
  };
}
function fmtPace(sec) {
  if (!(sec > 0)) return "\u2014";
  const m = Math.floor(sec / 60), s = Math.round(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
var TRACK_FULL = ["distance", "time", "pace", "hr"];
function benchmarkWorkout(kind) {
  if (kind === "cooper") {
    return {
      type: "benchmark",
      title: "Cooper 12-min Test",
      zone: null,
      targetPaceSecPerMi: null,
      totalMin: 12,
      totalMiles: null,
      segments: [
        { label: "Warm-up", kind: "warmup", durationSec: 600 },
        { label: "Run as far as you can in 12:00", kind: "work", durationSec: 720 },
        { label: "Cool-down", kind: "cooldown", durationSec: 300 }
      ],
      cue: "Even, hard effort \u2014 log the distance you covered. This sets your pace zones.",
      tracks: TRACK_FULL
    };
  }
  if (kind === "mile") {
    return {
      type: "benchmark",
      title: "1-Mile Time Trial",
      zone: null,
      targetPaceSecPerMi: null,
      totalMin: null,
      totalMiles: 1,
      segments: [
        { label: "Warm-up", kind: "warmup", durationSec: 600 },
        { label: "1 mile all-out", kind: "work", distanceMi: 1 },
        { label: "Cool-down", kind: "cooldown", durationSec: 300 }
      ],
      cue: "One hard mile. Log your time \u2014 this sets your pace zones.",
      tracks: TRACK_FULL
    };
  }
  return {
    type: "benchmark",
    title: "5K Time Trial",
    zone: null,
    targetPaceSecPerMi: null,
    totalMin: null,
    totalMiles: MILE_PER_5K,
    segments: [
      { label: "Warm-up", kind: "warmup", durationSec: 600 },
      { label: "5K all-out", kind: "work", distanceMi: MILE_PER_5K },
      { label: "Cool-down", kind: "cooldown", durationSec: 300 }
    ],
    cue: "Race effort over 5K. Log your time \u2014 this sets your pace zones.",
    tracks: TRACK_FULL
  };
}
function steadyRun(z, miles) {
  return {
    type: "steady",
    title: `Steady Run \xB7 ${miles} mi`,
    zone: "steady",
    targetPaceSecPerMi: z.steady,
    totalMin: null,
    totalMiles: miles,
    segments: [{ label: `${miles} mi @ ${fmtPace(z.steady)}/mi`, kind: "steady", distanceMi: miles, paceSecPerMi: z.steady }],
    cue: "Relaxed, conversational-plus. Focus on form and breathing.",
    tracks: TRACK_FULL
  };
}
function longRun(z, miles) {
  return {
    type: "long",
    title: `Long Run \xB7 ${miles} mi`,
    zone: "long",
    targetPaceSecPerMi: z.long,
    totalMin: null,
    totalMiles: miles,
    segments: [{ label: `${miles} mi @ ${fmtPace(z.long)}/mi`, kind: "steady", distanceMi: miles, paceSecPerMi: z.long }],
    cue: "Keep it easy and steady \u2014 time on feet builds the engine. Push the distance.",
    tracks: TRACK_FULL
  };
}
function intervalSession(z, opts = {}) {
  const reps = opts.reps ?? 8;
  const repDist = opts.repDistanceMi ?? 0.25;
  const rec = opts.recoverySec ?? 90;
  const work = { label: `${reps} \xD7 ${Math.round(repDist * 1609)}m @ ${fmtPace(z.interval)}/mi`, kind: "work", reps, distanceMi: repDist, paceSecPerMi: z.interval };
  const recovery = { label: `${rec}s easy jog between`, kind: "recovery", durationSec: rec, paceSecPerMi: z.recovery };
  return {
    type: "intervals",
    title: `Intervals \xB7 ${reps}\xD7${Math.round(repDist * 1609)}m`,
    zone: "interval",
    targetPaceSecPerMi: z.interval,
    totalMin: null,
    totalMiles: Math.round(reps * repDist * 100) / 100,
    segments: [{ label: "Warm-up 10 min easy", kind: "warmup", durationSec: 600, paceSecPerMi: z.easy }, work, recovery, { label: "Cool-down 5 min", kind: "cooldown", durationSec: 300, paceSecPerMi: z.recovery }],
    cue: "Hard but repeatable \u2014 hit each rep at target pace, jog the recovery.",
    tracks: TRACK_FULL
  };
}
function hiitSession(z, opts = {}) {
  const rounds = opts.rounds ?? 8, work = opts.workSec ?? 30, rec = opts.recoverySec ?? 90;
  return {
    type: "intervals",
    title: `HIIT \xB7 ${rounds}\xD7${work}s`,
    zone: "interval",
    targetPaceSecPerMi: z.interval,
    totalMin: Math.round(rounds * (work + rec) / 60) + 15,
    totalMiles: null,
    segments: [
      { label: "Warm-up 10 min easy", kind: "warmup", durationSec: 600, paceSecPerMi: z.easy },
      { label: `${work}s @ 80\u201390% effort`, kind: "work", reps: rounds, durationSec: work, paceSecPerMi: z.interval },
      { label: `${rec}s recovery`, kind: "recovery", durationSec: rec, paceSecPerMi: z.recovery },
      { label: "Cool-down 5 min", kind: "cooldown", durationSec: 300, paceSecPerMi: z.recovery }
    ],
    cue: "All-out on the work bouts, full recovery between. 8\u201310 rounds.",
    tracks: TRACK_FULL
  };
}
function fartlek(z, opts = {}) {
  const total = opts.totalMin ?? 30, surge = opts.surgeSec ?? 30, every = opts.everyMin ?? 4.5;
  return {
    type: "fartlek",
    title: `Fartlek \xB7 ${total} min`,
    zone: "steady",
    targetPaceSecPerMi: z.steady,
    totalMin: total,
    totalMiles: null,
    segments: [
      { label: `${total} min steady @ ~${fmtPace(z.steady)}/mi`, kind: "steady", durationSec: total * 60, paceSecPerMi: z.steady },
      { label: `${surge}s surge @ ${fmtPace(z.interval)}/mi every ${every} min`, kind: "work", durationSec: surge, paceSecPerMi: z.interval }
    ],
    cue: "Cruise the base pace, then surge hard for the bursts. Play with it.",
    tracks: TRACK_FULL
  };
}
function progressionRun(z, opts = {}) {
  const miles = opts.miles ?? 2;
  const steps = Math.max(2, Math.round(miles / 0.5));
  const segs = [];
  for (let i = 0; i < steps; i++) {
    const f = i / (steps - 1);
    const pace = Math.round(z.steady + (z.tempo - z.steady) * f);
    segs.push({ label: `\xBD mi @ ${fmtPace(pace)}/mi`, kind: "steady", distanceMi: 0.5, paceSecPerMi: pace });
  }
  return {
    type: "progression",
    title: `Pace Progression \xB7 ${miles} mi`,
    zone: "tempo",
    targetPaceSecPerMi: z.tempo,
    totalMin: null,
    totalMiles: miles,
    segments: segs,
    cue: "Start steady, drop the pace every half-mile, finish at tempo.",
    tracks: TRACK_FULL
  };
}
function recoveryRun(z, minutes = 20) {
  return {
    type: "recovery",
    title: `Recovery Jog \xB7 ${minutes} min`,
    zone: "recovery",
    targetPaceSecPerMi: z.recovery,
    totalMin: minutes,
    totalMiles: null,
    segments: [{ label: `${minutes} min very easy @ ${fmtPace(z.recovery)}/mi`, kind: "steady", durationSec: minutes * 60, paceSecPerMi: z.recovery }],
    cue: "Easy on purpose. Let the body absorb the work.",
    tracks: ["distance", "time", "pace"]
  };
}
function mindfulRun(minutes = 25) {
  return {
    type: "mindful",
    title: `Mindful Run \xB7 ${minutes} min`,
    zone: null,
    targetPaceSecPerMi: null,
    totalMin: minutes,
    totalMiles: null,
    segments: [{ label: `${minutes} min by feel \u2014 no watch`, kind: "steady", durationSec: minutes * 60 }],
    cue: "Leave the metrics behind. Let the run carry you; just note how you feel after.",
    tracks: ["time"]
  };
}
function progressiveDistance(baseMiles, weeksIn, opts = {}) {
  const pct = opts.weeklyPct ?? 0.1;
  const raw = baseMiles * Math.pow(1 + pct, Math.max(0, weeksIn));
  const capped = opts.capMiles ? Math.min(raw, opts.capMiles) : raw;
  return Math.round(capped * 4) / 4;
}
function latestBenchmark(list) {
  if (!list || !list.length) return null;
  return [...list].sort((a, b) => String(b.date || "").localeCompare(String(a.date || ""))).find(() => true) || list[list.length - 1];
}

// src/core/abs.ts
var AB_TEMPLATES = [
  {
    id: "weighted-core",
    name: "Weighted Core",
    focus: "Loaded strength",
    minutes: 5,
    exercises: [
      { eid: "cable_crunch", name: "Cable Crunch", region: "upper", mode: "weighted", base: 12, sets: 3, restSec: 45, seed: { from: "bench", pct: 0.35 }, increment: 10 },
      { eid: "db_leg_raise", name: "DB Leg Raise", region: "lower", mode: "weighted", base: 12, sets: 3, restSec: 45, seed: { from: "bodyweight", pct: 0.08 }, increment: 5 },
      { eid: "suitcase", name: "Suitcase Carry", region: "rotation", mode: "time", base: 30, sets: 2, restSec: 30, perSide: true }
    ]
  },
  {
    id: "lower-ab",
    name: "Lower-Ab Ladder",
    focus: "Lower abs & hip flexors",
    minutes: 5,
    exercises: [
      { eid: "hanging_leg_raise", name: "Hanging Leg Raise", region: "lower", mode: "reps", base: 10, sets: 3, restSec: 45 },
      { eid: "toe_tap", name: "Dead Bug", region: "stability", mode: "reps", base: 10, sets: 3, restSec: 30, perSide: true },
      { eid: "db_leg_raise", name: "DB Leg Raise", region: "lower", mode: "weighted", base: 12, sets: 2, restSec: 30, seed: { from: "bodyweight", pct: 0.06 }, increment: 5 }
    ]
  },
  {
    id: "oblique",
    name: "Oblique & Anti-Rotation",
    focus: "Sides & rotary control",
    minutes: 5,
    exercises: [
      { eid: "side_plank", name: "Side Plank", region: "oblique", mode: "time", base: 30, sets: 2, restSec: 20, perSide: true },
      { eid: "russian_twist", name: "Russian Twist", region: "oblique", mode: "weighted", base: 16, sets: 3, restSec: 40, perSide: false, seed: { from: "bodyweight", pct: 0.05 }, increment: 5 },
      { eid: "suitcase", name: "Suitcase Carry", region: "rotation", mode: "time", base: 30, sets: 2, restSec: 30, perSide: true }
    ]
  },
  {
    id: "stability-brace",
    name: "Stability Brace",
    focus: "Bracing & endurance",
    minutes: 5,
    exercises: [
      { eid: "plank", name: "Plank Hold", region: "stability", mode: "time", base: 45, sets: 3, restSec: 30 },
      { eid: "toe_tap", name: "Dead Bug", region: "stability", mode: "reps", base: 12, sets: 3, restSec: 30, perSide: true },
      { eid: "side_plank", name: "Side Plank", region: "oblique", mode: "time", base: 30, sets: 2, restSec: 20, perSide: true }
    ]
  },
  {
    id: "core-pyramid",
    name: "Core Pyramid",
    focus: "Balanced mix",
    minutes: 5,
    exercises: [
      { eid: "cable_crunch", name: "Cable Crunch", region: "upper", mode: "weighted", base: 12, sets: 3, restSec: 40, seed: { from: "bench", pct: 0.3 }, increment: 10 },
      { eid: "hanging_leg_raise", name: "Hanging Leg Raise", region: "lower", mode: "reps", base: 10, sets: 3, restSec: 40 },
      { eid: "russian_twist", name: "Russian Twist", region: "oblique", mode: "reps", base: 20, sets: 2, restSec: 30 }
    ]
  },
  {
    id: "metabolic",
    name: "Metabolic Core",
    focus: "Conditioning + core",
    minutes: 5,
    exercises: [
      { eid: "mountain_climber", name: "Mountain Climbers", region: "stability", mode: "time", base: 40, sets: 3, restSec: 25 },
      { eid: "russian_twist", name: "Russian Twist", region: "oblique", mode: "reps", base: 20, sets: 3, restSec: 25 },
      { eid: "plank", name: "Plank Hold", region: "stability", mode: "time", base: 40, sets: 2, restSec: 25 }
    ]
  }
];
var round = (n, step) => Math.max(0, Math.round(n / step) * step);
function seedLoad(spec, ctx) {
  if (!spec.seed) return 0;
  const base = spec.seed.from === "bodyweight" ? ctx.bodyweightLb : ctx.maxes[spec.seed.from] || 0;
  return round(base * spec.seed.pct, spec.increment || 5);
}
function resolveAbRx(spec, ctx) {
  const base = { eid: spec.eid, name: spec.name, region: spec.region, mode: spec.mode, sets: spec.sets, unit: ctx.unit, perSide: spec.perSide, load: 0 };
  const h = ctx.historyByEid[spec.eid];
  if (spec.mode === "time") {
    const seconds = h && h.reps > 0 ? Math.min(spec.base * 2, Math.max(spec.base, h.reps + 5)) : spec.base;
    return { ...base, seconds, source: h ? "progressed" : "base", note: h ? "+5s on last hold" : "starting hold" };
  }
  if (spec.mode === "weighted") {
    const inc = spec.increment || 5;
    if (h && h.weight > 0) {
      if (h.reps >= spec.base) return { ...base, load: round(h.weight + inc, inc), reps: spec.base, source: "progressed", note: `+${inc} ${ctx.unit} on last` };
      return { ...base, load: round(h.weight, inc), reps: Math.max(spec.base, h.reps), source: "progressed", note: "match last load, add a rep" };
    }
    const seeded = seedLoad(spec, ctx);
    return { ...base, load: seeded, reps: spec.base, source: seeded > 0 ? "seeded" : "base", note: seeded > 0 ? "seeded from your strength" : "bodyweight to start" };
  }
  const reps = h && h.reps > 0 ? Math.min(spec.base * 2, Math.max(spec.base, h.reps + 1)) : spec.base;
  return { ...base, reps, source: h ? "progressed" : "base", note: h ? "+1 rep on last" : "starting reps" };
}
function buildAbFinisher(template, ctx) {
  return template.exercises.map((s) => resolveAbRx(s, ctx));
}
function abTemplateById(id, templates = AB_TEMPLATES) {
  return templates.find((t) => t.id === id);
}
function selectAbTemplate(ctx, templates = AB_TEMPLATES) {
  const staleness = (t) => t.exercises.reduce((s, e) => s + (ctx.historyByEid[e.eid] ? ctx.historyByEid[e.eid].daysAgo : 999), 0) / t.exercises.length;
  let best = templates[0], bestScore = -1;
  for (const t of templates) {
    const score = staleness(t);
    if (score > bestScore) {
      bestScore = score;
      best = t;
    }
  }
  return best;
}

// src/core/schedule.ts
var MS_DAY = 864e5;
var toUTC = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};
function addDaysIso(iso, n) {
  return new Date(toUTC(iso) + n * MS_DAY).toISOString().slice(0, 10);
}
function dowOf(iso) {
  return new Date(toUTC(iso)).getUTCDay();
}
function daysBetween(a, b) {
  return Math.round((toUTC(b) - toUTC(a)) / MS_DAY);
}
function weekStart(iso, startDow = 1) {
  const diff = (dowOf(iso) - startDow + 7) % 7;
  return addDaysIso(iso, -diff);
}
function weekDates(iso, startDow = 1) {
  const ws = weekStart(iso, startDow);
  return Array.from({ length: 7 }, (_, i) => addDaysIso(ws, i));
}
function calendarBlockWeek(anchorIso, dateIso, total = 13) {
  if (!anchorIso || dateIso < anchorIso) return 1;
  return Math.max(1, Math.min(total, Math.floor(daysBetween(anchorIso, dateIso) / 7) + 1));
}
function weekFromAnchor(anchorIso, anchorWeek, dateIso, total = 13) {
  const w = anchorWeek + Math.floor(daysBetween(anchorIso, dateIso) / 7);
  return Math.max(1, Math.min(total, w));
}
function defaultPlacement(dates, defaultDays, slots) {
  const set = new Set(defaultDays);
  let si = 0;
  return dates.map((date) => {
    const dow = dowOf(date);
    if (set.has(dow) && si < slots.length) return { date, dow, slot: slots[si++] };
    return { date, dow, slot: null };
  });
}
function overridesFromBoard(board, def) {
  const defByDate = {};
  def.forEach((d) => {
    defByDate[d.date] = d;
  });
  const out = {};
  for (const b of board) {
    const d = defByDate[b.date];
    const slotChanged = !d || d.slot !== b.slot;
    if (slotChanged || b.equip) out[b.date] = b.equip ? { slot: b.slot, equip: b.equip } : { slot: b.slot };
  }
  return out;
}
function boardStatus(board, slots) {
  const trainingDays = board.filter((b) => b.slot).length;
  return { trainingDays, total: slots.length, complete: trainingDays >= slots.length };
}
var DOW_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// src/core/qr.ts
var ECC_L = [
  { ec: 7, data: 19, align: [] },
  // v1, 21×21
  { ec: 10, data: 34, align: [6, 18] },
  // v2, 25×25
  { ec: 15, data: 55, align: [6, 22] },
  // v3, 29×29
  { ec: 20, data: 80, align: [6, 26] },
  // v4, 33×33
  { ec: 26, data: 108, align: [6, 30] }
  // v5, 37×37
];
var EXP = new Array(512);
var LOG = new Array(256);
(function initGF() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 256) x ^= 285;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
})();
var gfMul = (a, b) => a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
function reedSolomon(data, n) {
  let gen = [1];
  for (let i = 0; i < n; i++) {
    const next = new Array(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= gfMul(gen[j], EXP[i]);
    }
    gen = next;
  }
  const res = data.concat(new Array(n).fill(0));
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) for (let j = 1; j < gen.length; j++) res[i + j] ^= gfMul(gen[j], coef);
  }
  return res.slice(data.length);
}
function utf8(text) {
  const out = [];
  for (const b of new TextEncoder().encode(text)) out.push(b);
  return out;
}
var getBit = (x, i) => (x >>> i & 1) !== 0;
function newGrid(size) {
  const mod = [];
  const fn = [];
  for (let r = 0; r < size; r++) {
    mod.push(new Array(size).fill(false));
    fn.push(new Array(size).fill(false));
  }
  return { mod, fn };
}
function placeFinder(mod, fn, R, C, size) {
  for (let dr = -1; dr <= 7; dr++) {
    for (let dc = -1; dc <= 7; dc++) {
      const r = R + dr, c = C + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      fn[r][c] = true;
      let dark = false;
      if (dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6) {
        const d = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
        dark = d === 3 || d <= 1;
      }
      mod[r][c] = dark;
    }
  }
}
function placeAlignment(mod, fn, cr, cc) {
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      fn[cr + dr][cc + dc] = true;
      mod[cr + dr][cc + dc] = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
    }
  }
}
function formatBits(mask) {
  const data = 1 << 3 | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = rem << 1 ^ (rem >> 9) * 1335;
  return (data << 10 | rem) ^ 21522;
}
function reserveFormat(fn, size) {
  for (let i = 0; i < 9; i++) {
    fn[8][i] = true;
    fn[i][8] = true;
  }
  for (let i = 0; i < 8; i++) {
    fn[8][size - 1 - i] = true;
    fn[size - 1 - i][8] = true;
  }
}
function drawFormat(mod, size, mask) {
  const bits = formatBits(mask);
  for (let i = 0; i < 6; i++) mod[i][8] = getBit(bits, i);
  mod[7][8] = getBit(bits, 6);
  mod[8][8] = getBit(bits, 7);
  mod[8][7] = getBit(bits, 8);
  for (let i = 9; i < 15; i++) mod[8][14 - i] = getBit(bits, i);
  for (let i = 0; i < 8; i++) mod[8][size - 1 - i] = getBit(bits, i);
  for (let i = 8; i < 15; i++) mod[size - 15 + i][8] = getBit(bits, i);
  mod[size - 8][8] = true;
}
var MASK_FN = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => r * c % 2 + r * c % 3 === 0,
  (r, c) => (r * c % 2 + r * c % 3) % 2 === 0,
  (r, c) => ((r + c) % 2 + r * c % 3) % 2 === 0
];
function penalty(mod, size) {
  let p = 0;
  for (let i = 0; i < size; i++) {
    let runR = 1, runC = 1;
    for (let j = 1; j < size; j++) {
      if (mod[i][j] === mod[i][j - 1]) {
        runR++;
        if (runR === 5) p += 3;
        else if (runR > 5) p++;
      } else runR = 1;
      if (mod[j][i] === mod[j - 1][i]) {
        runC++;
        if (runC === 5) p += 3;
        else if (runC > 5) p++;
      } else runC = 1;
    }
  }
  for (let r = 0; r < size - 1; r++)
    for (let c = 0; c < size - 1; c++)
      if (mod[r][c] === mod[r][c + 1] && mod[r][c] === mod[r + 1][c] && mod[r][c] === mod[r + 1][c + 1]) p += 3;
  const A2 = [true, false, true, true, true, false, true, false, false, false, false];
  const B = [false, false, false, false, true, false, true, true, true, false, true];
  const matches = (get, start) => {
    for (let pat = 0; pat < 11; pat++) if (get(start + pat) !== A2[pat]) return matchB(get, start);
    return true;
  };
  const matchB = (get, start) => {
    for (let pat = 0; pat < 11; pat++) if (get(start + pat) !== B[pat]) return false;
    return true;
  };
  for (let i = 0; i < size; i++)
    for (let j = 0; j <= size - 11; j++) {
      if (matches((k) => mod[i][k], j)) p += 40;
      if (matches((k) => mod[k][i], j)) p += 40;
    }
  let dark = 0;
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (mod[r][c]) dark++;
  const ratio = dark * 100 / (size * size);
  p += Math.floor(Math.abs(ratio - 50) / 5) * 10;
  return p;
}
function qrMatrix(text) {
  const bytes = utf8(text);
  const need = 4 + 8 + bytes.length * 8;
  let vi = -1;
  for (let i = 0; i < ECC_L.length; i++) if (ECC_L[i].data * 8 >= need) {
    vi = i;
    break;
  }
  if (vi < 0) return null;
  const spec = ECC_L[vi];
  const size = 17 + 4 * (vi + 1);
  const bits = [];
  const push = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push(getBit(val, i));
  };
  push(4, 4);
  push(bytes.length, 8);
  for (const b of bytes) push(b, 8);
  const cap2 = spec.data * 8;
  for (let i = 0; i < 4 && bits.length < cap2; i++) bits.push(false);
  while (bits.length % 8 !== 0) bits.push(false);
  const padBytes = [236, 17];
  for (let i = 0; bits.length < cap2; i++) push(padBytes[i % 2], 8);
  const dataCw = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = b << 1 | (bits[i + j] ? 1 : 0);
    dataCw.push(b);
  }
  const all = dataCw.concat(reedSolomon(dataCw, spec.ec));
  const { mod, fn } = newGrid(size);
  placeFinder(mod, fn, 0, 0, size);
  placeFinder(mod, fn, 0, size - 7, size);
  placeFinder(mod, fn, size - 7, 0, size);
  for (let i = 8; i < size - 8; i++) {
    const v = i % 2 === 0;
    if (!fn[6][i]) {
      mod[6][i] = v;
      fn[6][i] = true;
    }
    if (!fn[i][6]) {
      mod[i][6] = v;
      fn[i][6] = true;
    }
  }
  if (spec.align.length) {
    const first = spec.align[0], last = spec.align[spec.align.length - 1];
    for (const r of spec.align) for (const c of spec.align) {
      if (r === first && c === first || r === first && c === last || r === last && c === first) continue;
      placeAlignment(mod, fn, r, c);
    }
  }
  reserveFormat(fn, size);
  fn[size - 8][8] = true;
  let bi = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const col = right - j;
        const upward = (right + 1 & 2) === 0;
        const row = upward ? size - 1 - vert : vert;
        if (!fn[row][col] && bi < all.length * 8) {
          mod[row][col] = getBit(all[bi >> 3], 7 - (bi & 7));
          bi++;
        }
      }
    }
  }
  let best = -1, bestPenalty = Infinity;
  for (let m = 0; m < 8; m++) {
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (!fn[r][c] && MASK_FN[m](r, c)) mod[r][c] = !mod[r][c];
    drawFormat(mod, size, m);
    const pen = penalty(mod, size);
    if (pen < bestPenalty) {
      bestPenalty = pen;
      best = m;
    }
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (!fn[r][c] && MASK_FN[m](r, c)) mod[r][c] = !mod[r][c];
  }
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (!fn[r][c] && MASK_FN[best](r, c)) mod[r][c] = !mod[r][c];
  drawFormat(mod, size, best);
  return mod;
}
function qrSvg(text, opts = {}) {
  const m = qrMatrix(text);
  if (!m) return null;
  const margin = opts.margin ?? 4;
  const n = m.length;
  const dim = n + margin * 2;
  let path = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (m[r][c]) path += `M${c + margin} ${r + margin}h1v1h-1z`;
  return `<svg viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect width="${dim}" height="${dim}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
}

// src/core/profiles.ts
var P = (id, name, me, about, goal, days, minutes, weeks, weekRange, asks, next) => ({ id, name, me, about, goal, days, minutes, weeks, weekRange, asks, next });
var PROFILES = [
  P("first_steps", "First Steps", "I've never really lifted", "Two simple full-body workouts that take turns. Same moves each week, so you learn them.", "beginner", [3, 3], [35, 45], 8, [8, 8], [], ["three_day_muscle", "strength_34", "glutes_back"]),
  P("healthy_start", "Healthy Start", "I want to lose weight and don't know where to begin", "Two full-body strength days and one easy cardio day. No running and no breathless circuits.", "fat_loss", [3, 3], [35, 45], 8, [8, 8], ["focus"], ["lean_strong", "first_steps", "first_5k"]),
  P("lean_strong", "Lean & Strong", "I lift already and want to lose fat, not muscle", "Heavy enough lifting to keep muscle, with short low-impact cardio after.", "fat_loss", [3, 5], [45, 60], 12, [8, 12], ["focus"], ["muscle_45", "strength_34", "three_day_muscle"]),
  P("three_day_muscle", "Three-Day Muscle", "I want size from three solid sessions", "Three different full-body days, so every muscle is trained three times a week.", "muscle", [3, 3], [60, 75], 12, [12, 12], ["focus"], ["muscle_45", "strength_34", "lean_strong"]),
  P("muscle_45", "Muscle 4\u20135 Days", "I want size and love being in the gym", "Upper and lower days, with even work for every muscle.", "muscle", [4, 5], [45, 75], 12, [12, 12], ["focus"], ["serious_strength", "three_day_muscle", "lean_strong"]),
  P("glutes_back", "Glutes & Back", "I mainly want glutes and a stronger back", "Glutes and back every session, trained with real weight, plus a balanced full body.", "muscle", [3, 3], [45, 50], 12, [12, 12], [], ["muscle_45", "strength_34", "lean_strong"]),
  P("thirty_minute", "30-Minute Lifter", "I know how to lift but have no time", "Paired exercises that keep you moving. Done in under 30 minutes.", "muscle", [3, 3], [25, 29], 8, [8, 8], ["focus"], ["three_day_muscle", "strength_34", "lean_strong"]),
  P("strength_34", "Strength 3\u20134 Days", "I want to get stronger around a normal week", "Squat, bench and deadlift, each trained twice a week.", "strength", [3, 4], [45, 75], 13, [13, 13], ["focus"], ["serious_strength", "meet_prep", "muscle_45"]),
  P("serious_strength", "Serious Strength", "I track every lift and want new maxes", "Two muscle-building days, a power day, then heavy lower and heavy upper.", "strength", [5, 5], [60, 75], 13, [13, 13], [], ["meet_prep", "muscle_45", "strength_34"]),
  P("meet_prep", "Meet Prep", "I have a powerlifting meet or test date", "Squat, bench and deadlift several times a week, easing off so you peak on the day.", "powerlifting", [3, 5], [65, 85], 13, [8, 16], ["event_date"], ["muscle_45", "serious_strength", "strength_34"]),
  P("first_5k", "First 5K", "I can run a mile or two and want to finish a 5K", "Three easy run-walks a week that slowly get longer. No timed tests.", "endurance", [3, 3], [25, 40], 8, [8, 10], ["longest_run"], ["faster_5k", "lift_run", "first_steps"]),
  P("faster_5k", "Faster 5K/10K", "I run already and want to go faster or further", "One faster run, one long run and easy miles around them.", "endurance", [3, 5], [30, 60], 12, [10, 13], ["longest_run", "event_date"], ["half_marathon", "lift_run", "faster_5k"]),
  P("half_marathon", "Half Marathon", "I'm training for 13.1 miles", "A faster run, one strength day, an easy run and a long run that builds each week.", "endurance", [4, 4], [45, 120], 13, [10, 20], ["longest_run", "event_date"], ["faster_5k", "lift_run", "strength_34"]),
  P("lift_run", "Lift + Run", "I want to be good at both", "Full-body lifting and running on separate days, so neither spoils the other.", "hybrid", [3, 5], [45, 75], 12, [12, 12], ["longest_run", "cardio"], ["half_marathon", "strength_34", "faster_5k"]),
  P("fitness_test", "Fitness Test", "I have a police, fire or military test", "Strength, conditioning and practice at the test itself.", "hybrid", [4, 5], [50, 65], 12, [12, 24], ["test_type", "event_date", "longest_run"], ["lift_run", "strength_34", "faster_5k"])
];
var profileById = (id) => PROFILES.find((p) => p.id === id) || null;
var WANTS = [
  { id: "start", label: "Get started", line: "I'm new, or coming back after years", profiles: ["first_steps", "healthy_start", "first_5k"] },
  { id: "lose_fat", label: "Lose fat", line: "Lose weight and feel better", profiles: ["healthy_start", "lean_strong"] },
  { id: "muscle", label: "Build muscle", line: "Get bigger or change my shape", profiles: ["first_steps", "three_day_muscle", "muscle_45", "glutes_back"] },
  { id: "strength", label: "Get stronger", line: "Lift more weight", profiles: ["first_steps", "strength_34", "serious_strength", "meet_prep"] },
  { id: "run", label: "Run", line: "Finish a race or get faster", profiles: ["first_5k", "faster_5k", "half_marathon"] },
  { id: "lift_run", label: "Lift and run", line: "Be good at both", profiles: ["lift_run"] },
  { id: "test", label: "Pass a test", line: "Police, fire or military", profiles: ["fitness_test"] }
];
var TEST_TYPES = [
  { id: "military", label: "Military", line: "Push-ups, core and a timed run" },
  { id: "fire", label: "Firefighter", line: "Stairs, carries and drags. No running" },
  { id: "police_job", label: "Police: job tasks", line: "Obstacles, drags and short sprints" },
  { id: "police_norms", label: "Police: fitness scores", line: "Push-ups, sit-ups, 300 m and 1.5 miles" }
];
var FOCUS_OPTIONS = [
  { id: "none", label: "Balanced" },
  { id: "glutes", label: "Glutes" },
  { id: "legs", label: "Legs" },
  { id: "back", label: "Back" },
  { id: "chest", label: "Chest" },
  { id: "shoulders", label: "Shoulders" },
  { id: "arms", label: "Arms" }
];
var clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
var r5 = (n) => Math.round(n / 5) * 5;
var floor1 = (n) => Math.floor(n * 10 + 1e-6) / 10;
function deloadWeeks(id, weeks) {
  switch (id) {
    case "three_day_muscle":
    case "muscle_45":
    case "glutes_back":
      return [Math.round(weeks / 2), weeks];
    case "lean_strong":
      return weeks > 8 ? [Math.round(weeks / 2)] : [5];
    case "strength_34":
    case "serious_strength":
      return [5, 10];
    case "meet_prep":
      return [Math.round(weeks * 6 / 13)];
    case "faster_5k":
    case "half_marathon": {
      const out = [];
      for (let w = 4; w <= weeks - 3; w += 4) out.push(w);
      return out;
    }
    case "lift_run":
      return [4, 8];
    case "fitness_test":
      return mockTestWeeks(weeks).map((w) => w + 1);
    default:
      return [];
  }
}
function taperWeeks(id, weeks) {
  if (id === "meet_prep" || id === "half_marathon") return [weeks - 1];
  return [];
}
function mockTestWeeks(weeks) {
  return [Math.round(weeks * 5 / 12), Math.round(weeks * 9 / 12)];
}
var hasTest = (c) => !c.gentle && ["strength_34", "serious_strength", "meet_prep", "faster_5k", "half_marathon", "fitness_test"].includes(c.id);
var PCT = {
  strength_34: [0.7, 0.9],
  serious_strength: [0.7, 0.91],
  meet_prep: [0.72, 0.92],
  lean_strong: [0.7, 0.8],
  lift_run: [0.68, 0.84],
  faster_5k: [0.68, 0.8],
  half_marathon: [0.7, 0.82],
  fitness_test: [0.7, 0.85]
};
function weekInfo(c, week) {
  const W = c.weeks;
  if (week > W) return { week, kind: "between", phase: "Between plans", note: "Your plan is finished. These are light sessions until you pick the next one.", pct: 0.65 };
  const w = Math.max(1, week);
  const del = deloadWeeks(c.id, W), tap = taperWeeks(c.id, W);
  const kindOf = (x) => x === W && hasTest(c) ? "test" : tap.includes(x) && hasTest(c) ? "taper" : del.includes(x) ? "deload" : "build";
  const build = [];
  for (let i = 1; i <= W; i++) if (kindOf(i) === "build") build.push(i);
  const kind = kindOf(w);
  const pos = build.filter((x) => x <= w).length;
  const p = build.length > 1 ? clamp((pos - 1) / (build.length - 1), 0, 1) : 0;
  const [lo, hi] = PCT[c.id] || [0.65, 0.75];
  const top = c.gentle ? Math.min(hi, 0.75) : hi;
  const pct = kind === "deload" ? 0.62 : kind === "taper" ? 0.8 : lo + (top - lo) * p;
  const third = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
  const names = {
    beginner: ["Learn", "Build", "Grow"],
    fat_loss: ["Settle in", "Build", "Push on"],
    muscle: ["Volume", "Build", "Push hard"],
    strength: ["Muscle", "Strength", "Peak"],
    powerlifting: ["Muscle", "Strength", "Peak"],
    endurance: ["Base", "Build", "Peak"],
    hybrid: ["Base", "Build", "Peak"]
  };
  const prof = profileById(c.id);
  const phase = kind === "deload" ? "Lighter week" : kind === "taper" ? "Taper" : kind === "test" ? c.id === "half_marathon" ? "Race week" : c.id === "meet_prep" ? "Meet week" : "Test week" : names[prof.goal][third];
  return { week: w, kind, phase, note: weekNote(c, w, kind, third), pct };
}
function weekNote(c, w, kind, third) {
  if (kind === "deload") return "A lighter week on purpose. Less work now lets the last few weeks sink in.";
  if (kind === "taper") return "Less work, same sharpness. You keep your fitness and lose the tiredness.";
  if (kind === "test") {
    if (c.id === "half_marathon") return "Race week. Short easy runs, then 13.1 miles.";
    if (c.id === "meet_prep") return "Meet week. Light practice only until the day.";
    if (c.id === "fitness_test") return "Test week. Easy days, then your test.";
    return "Test week. See how far you've come.";
  }
  if (c.id === "fitness_test" && !c.gentle && mockTestWeeks(c.weeks).includes(w)) return "Practice test this week. Treat it like the real one.";
  const run2 = c.id === "first_5k" || c.id === "faster_5k" || c.id === "half_marathon";
  if (run2) return third === 0 ? "Easy miles first. You should be able to talk while running." : third === 1 ? "The long run grows a little each week." : "Your longest running weeks.";
  if (c.id === "first_steps" || c.id === "healthy_start") return third === 0 ? "Learn the moves. Every set should feel comfortable." : third === 1 ? "Add a rep when you can. Add weight once you reach the top number." : "Same moves, more weight than you started with.";
  const pct = PCT[c.id];
  if (pct) return third === 0 ? "Moderate weights. Leave two or three reps in the tank." : third === 1 ? "Weights go up and reps come down." : "Your heaviest weeks. Rest fully between sets.";
  return third === 0 ? "Find weights that leave one to three reps in the tank." : third === 1 ? "Beat last week by a rep or a little weight." : "Push close to your limit on the last set.";
}
var POOL = {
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
  plank: ["plank"],
  sidePlank: ["side_plank"],
  deadBug: ["toe_tap"],
  crunch: ["cable_crunch", "toe_tap"],
  legRaise: ["hanging_leg_raise", "toe_tap"],
  situp: ["situp"],
  pushup: ["pushup"],
  carry: ["farmer", "suitcase", "side_plank"],
  suitcase: ["suitcase", "side_plank"],
  jump: ["box_jump", "air_squat"]
};
var START = {
  bench: ["b", 0.65],
  paused_bench: ["b", 0.65],
  cgbench: ["b", 0.55],
  db_bench: ["b", 0.25],
  incline_db: ["b", 0.22],
  floor_press: ["b", 0.55],
  db_floor_press: ["b", 0.23],
  machine_chest_press: ["b", 0.5],
  squat: ["s", 0.65],
  paused_squat: ["s", 0.6],
  front_squat: ["s", 0.5],
  goblet_squat: ["s", 0.25],
  leg_press: ["s", 1],
  leg_ext: ["s", 0.28],
  leg_curl: ["s", 0.24],
  calf_raise: ["s", 0.45],
  step_up: ["s", 0.09],
  lunge: ["s", 0.1],
  bss: ["s", 0.1],
  hip_abduction: ["s", 0.3],
  deadlift: ["d", 0.65],
  rdl: ["d", 0.45],
  db_rdl: ["d", 0.17],
  bb_hip_thrust: ["d", 0.5],
  hip_thrust: ["d", 0.18],
  kb_swing: ["d", 0.14],
  farmer: ["d", 0.18],
  suitcase: ["d", 0.13],
  sandbag_carry: ["d", 0.2],
  drag: ["d", 0.35],
  stair_climb: ["d", 0.08],
  row: ["b", 0.5],
  db_row: ["b", 0.25],
  chest_supported_row: ["b", 0.2],
  seated_cable_row: ["b", 0.5],
  lat_pulldown: ["b", 0.5],
  ohp: ["b", 0.16],
  bb_ohp: ["b", 0.4],
  lat_raise: ["b", 0.05],
  rear_delt_fly: ["b", 0.05],
  arnold_press: ["b", 0.14],
  shrug: ["d", 0.15],
  hack_squat: ["s", 0.6],
  db_curl: ["b", 0.1],
  bb_curl: ["b", 0.22],
  cable_curl: ["b", 0.18],
  hammer_curl: ["b", 0.11],
  tricep_pushdown: ["b", 0.22],
  overhead_ext: ["b", 0.15],
  skullcrusher: ["b", 0.2],
  cable_fly: ["b", 0.08],
  pec_deck: ["b", 0.35],
  cable_crunch: ["b", 0.25]
};
var PER_HAND = /* @__PURE__ */ new Set(["db_bench", "db_floor_press", "arnold_press", "shrug", "incline_db", "step_up", "lunge", "bss", "db_rdl", "db_row", "chest_supported_row", "ohp", "lat_raise", "rear_delt_fly", "db_curl", "hammer_curl", "cable_fly", "farmer", "suitcase"]);
var HOLD = /* @__PURE__ */ new Set(["plank", "side_plank", "farmer", "suitcase", "sandbag_carry", "drag"]);
var BANDED = /* @__PURE__ */ new Set(["band_curl", "band_lat_raise", "band_pressdown", "champagne", "clamshell", "band_row", "band_pulldown", "face_pull"]);
var startBase = (m) => {
  const legs = m.squat || m.dead || m.bench;
  return { b: m.bench || legs * 0.6, s: legs, d: m.dead || legs };
};
function swapLoad(eid, max) {
  const st = START[eid], base = startBase(max);
  const hold = HOLD.has(eid);
  return {
    hold,
    start: st && base[st[0]] > 0 ? Math.max(5, r5(base[st[0]] * st[1] * 0.85)) : 0,
    unit: hold ? eid === "side_plank" || eid === "suitcase" ? "sec/side" : "sec" : BANDED.has(eid) ? "band" : st ? PER_HAND.has(eid) ? "lb/hand" : "lb" : "BW"
  };
}
var PRIMARY = {
  squat: ["quads", "glutes"],
  paused_squat: ["quads", "glutes"],
  front_squat: ["quads"],
  goblet_squat: ["quads", "glutes"],
  leg_press: ["quads", "glutes"],
  leg_ext: ["quads"],
  bss: ["quads", "glutes"],
  lunge: ["quads", "glutes"],
  step_up: ["quads", "glutes"],
  split_squat: ["quads", "glutes"],
  air_squat: ["quads"],
  deadlift: ["hams", "glutes", "back"],
  rdl: ["hams", "glutes"],
  db_rdl: ["hams", "glutes"],
  kb_swing: ["hams", "glutes"],
  leg_curl: ["hams"],
  back_extension: ["hams", "glutes"],
  glute_bridge: ["glutes", "hams"],
  single_leg_bridge: ["glutes", "hams"],
  bb_hip_thrust: ["glutes"],
  hip_thrust: ["glutes"],
  hip_abduction: ["glutes"],
  clamshell: ["glutes"],
  side_leg_raise: ["glutes"],
  fire_hydrant: ["glutes"],
  calf_raise: ["calves"],
  bw_calf_raise: ["calves"],
  bench: ["chest"],
  paused_bench: ["chest"],
  db_bench: ["chest"],
  incline_db: ["chest"],
  machine_chest_press: ["chest"],
  floor_press: ["chest"],
  db_floor_press: ["chest"],
  pushup: ["chest"],
  decline_pushup: ["chest"],
  cable_fly: ["chest"],
  pec_deck: ["chest"],
  cgbench: ["chest", "arms"],
  dip: ["chest", "arms"],
  diamond_pushup: ["arms"],
  row: ["back"],
  db_row: ["back"],
  chest_supported_row: ["back"],
  seated_cable_row: ["back"],
  lat_pulldown: ["back"],
  pullup: ["back"],
  band_row: ["back"],
  band_pulldown: ["back"],
  inverted_row: ["back"],
  backpack_row: ["back"],
  prone_pulldown: ["back"],
  ohp: ["shoulders"],
  bb_ohp: ["shoulders"],
  pike_pushup: ["shoulders"],
  lat_raise: ["shoulders"],
  rear_delt_fly: ["shoulders"],
  face_pull: ["shoulders"],
  band_lat_raise: ["shoulders"],
  floor_y_raise: ["shoulders"],
  db_curl: ["arms"],
  bb_curl: ["arms"],
  cable_curl: ["arms"],
  hammer_curl: ["arms"],
  tricep_pushdown: ["arms"],
  overhead_ext: ["arms"],
  skullcrusher: ["arms"],
  band_curl: ["arms"],
  backpack_curl: ["arms"],
  band_pressdown: ["arms"],
  plank: ["core"],
  side_plank: ["core"],
  toe_tap: ["core"],
  cable_crunch: ["core"],
  hanging_leg_raise: ["core"],
  situp: ["core"],
  suitcase: ["core"],
  farmer: ["core"]
};
var PATTERN = (() => {
  const m = {};
  const put = (p, ids) => ids.split(" ").forEach((i) => {
    m[i] = p;
  });
  put("squat", "squat paused_squat front_squat goblet_squat leg_press bss lunge step_up split_squat air_squat");
  put("hinge", "deadlift rdl db_rdl kb_swing back_extension glute_bridge single_leg_bridge bb_hip_thrust hip_thrust");
  put("hpush", "bench paused_bench floor_press db_floor_press db_bench incline_db machine_chest_press pushup decline_pushup cgbench dip diamond_pushup");
  put("vpush", "ohp bb_ohp pike_pushup");
  put("hpull", "row db_row chest_supported_row seated_cable_row band_row inverted_row backpack_row");
  put("vpull", "lat_pulldown pullup band_pulldown prone_pulldown");
  put("core", "plank side_plank toe_tap cable_crunch hanging_leg_raise situp suitcase farmer");
  return m;
})();
var HEAVY_LEGS = /* @__PURE__ */ new Set(["squat", "paused_squat", "front_squat", "deadlift"]);
var isHeavyLegs = (exs) => exs.some((e) => HEAVY_LEGS.has(e.eid));
var isHardRun = (exs) => exs.some((e) => e.runType === "intervals" || e.runType === "progression" || e.runType === "benchmark");
function doubleProgression(h, start, lo, hi, loaded) {
  if (!h || loaded && !(h.weight > 0)) return { weight: start, reps: lo, basis: loaded ? "Start light. Pick a weight you could lift 2 or 3 more times." : "Stop a little before you have to." };
  const w = loaded ? h.weight : 0;
  if (h.hard) return { weight: w, reps: clamp(h.minReps, lo, hi), basis: "Same as last time. It felt hard." };
  if (h.minReps >= hi && loaded) {
    const inc = w >= 200 ? 10 : 5;
    return { weight: w + inc, reps: lo, basis: `You hit ${hi} reps, so the weight goes up ${inc} lb.` };
  }
  return { weight: w, reps: clamp(h.minReps + (h.easy ? 2 : 1), lo, hi), basis: loaded ? `Same weight, one more rep. At ${hi} reps you add weight.` : "One more rep than last time." };
}
var A = (pool, sets, lo, hi, pri = 1, o = {}) => ({ pool, sets, lo, hi, pri, ...o });
var M = (main, pool, sets, scale = 1, o = {}) => ({ pool, sets, lo: 6, hi: 10, pri: 0, main, scale, ...o });
var X = (pool, sets, lo, hi) => ({ pool, sets, lo, hi, pri: 5, extra: true });
var BARBELL_MAIN = /* @__PURE__ */ new Set(["bench", "paused_bench", "squat", "paused_squat", "front_squat", "deadlift", "cgbench", "rdl"]);
var repsForPct = (p) => p <= 0.72 ? 6 : p <= 0.77 ? 5 : p <= 0.82 ? 4 : p <= 0.87 ? 3 : 2;
function pickEid(pool, equip, used) {
  for (const id of POOL[pool] || [pool]) {
    if (!used.has(id) && canDo(id, equip)) return id;
  }
  return null;
}
function prescribe(e, ctx, used) {
  const eid = pickEid(e.pool, ctx.equip, used);
  if (!eid) return null;
  used.add(eid);
  const { info, inp } = ctx;
  const light = info.kind === "deload" || info.kind === "between" || !!inp.tired;
  const sets = light ? Math.max(e.sets > 1 ? 2 : 1, Math.round(e.sets * 0.6)) : info.kind === "taper" ? Math.max(1, e.sets - 2) : e.sets;
  const base = startBase(inp.max);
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
  else if (!loaded && need === "bodyweight" && !hold) [lo, hi] = [Math.max(lo, 8), Math.max(hi, 20)];
  else if (!hold && lo < 8 && (need === "dumbbell" || need === "kettlebell" || need === "bands")) [lo, hi] = [8, Math.max(hi, 12)];
  if (ctx.gentle && !hold) [lo, hi] = [Math.max(lo, 10), Math.max(hi, 12)];
  const novice = ctx.c.id === "first_steps" || ctx.c.id === "healthy_start";
  const start = st ? Math.max(5, r5(base[st[0]] * st[1] * (novice || ctx.gentle ? 0.85 : 1))) : 0;
  const dp = doubleProgression(inp.history ? inp.history(eid) : null, base[st ? st[0] : "b"] > 0 ? start : 0, lo, hi, loaded);
  const weight = light && loaded ? r5(dp.weight * 0.9) : dp.weight;
  const unit = hold ? eid === "side_plank" || eid === "suitcase" ? "sec/side" : "sec" : BANDED.has(eid) ? "band" : loaded ? PER_HAND.has(eid) ? "lb/hand" : "lb" : "BW";
  return {
    eid,
    sets,
    reps: dp.reps,
    target: weight,
    unit,
    repRange: [lo, hi],
    restSec: e.rest ?? (hold ? 45 : lo <= 8 ? 90 : 60),
    reason: light ? inp.tired && info.kind === "build" ? "Lighter today. Your last two sessions felt too hard." : "Lighter on purpose this week." : dp.basis,
    ...e.pair ? { pair: e.pair } : {},
    ...e.setType ? { setType: e.setType } : {}
  };
}
function exerciseMinutes(x) {
  const u = x.unit.toLowerCase();
  if (u === "min" || u.includes("/mi") && !u.startsWith("sec")) return x.reps * x.sets;
  if (u.startsWith("sec (")) return x.sets * (x.target + x.restSec) / 60;
  const work = u === "sec" ? x.reps : u === "sec/side" ? x.reps * 2 : x.reps * 3.5;
  return (x.sets * (work + x.restSec) + (x.pair ? 30 : 60)) / 60;
}
var sessionMinutes = (exs, warmup) => Math.round(warmup + exs.reduce((t, x) => t + exerciseMinutes(x), 0));
function liftSession(ctx, entries, warmMin, after = []) {
  const used = /* @__PURE__ */ new Set();
  const budget = ctx.c.minutes;
  const make = (e) => {
    const x = prescribe(e, ctx, used);
    return x ? { e, x } : null;
  };
  const rows = [];
  const spares = [];
  for (const e of entries) {
    if (e.extra) {
      spares.push(e);
      continue;
    }
    const r = make(e);
    if (r) rows.push(r);
  }
  const f = ctx.c.focus, light = ctx.info.kind !== "build" || !!ctx.inp.tired;
  if (f !== "none" && !light) {
    const hit = rows.filter((r) => (f === "legs" ? ["quads", "hams"] : [f]).some((m) => (PRIMARY[r.x.eid] || []).includes(m)));
    hit.slice(0, 2).forEach((r) => {
      r.x.sets += 1;
      r.e = { ...r.e, pri: Math.min(r.e.pri, 1) };
    });
  }
  const total = () => sessionMinutes([...rows.map((r) => r.x), ...after], warmMin);
  let guard = 60;
  while (total() > budget && guard-- > 0) {
    const cut = rows.filter((r) => r.e.pri > 0).sort((a, b) => b.e.pri - a.e.pri || b.x.sets - a.x.sets);
    const trim = cut.find((r) => r.x.sets > 2);
    if (trim) {
      trim.x.sets -= 1;
      continue;
    }
    const drop = cut.find((r) => r.e.pri > 1);
    if (drop) {
      rows.splice(rows.indexOf(drop), 1);
      continue;
    }
    const mains = rows.filter((r) => r.x.sets > 2).sort((a, b) => b.x.sets - a.x.sets);
    if (!mains.length) break;
    mains[0].x.sets -= 1;
  }
  if (!light) {
    for (const s of spares) {
      if (total() + s.sets * 1.7 + 1 > budget) continue;
      const r = make(s);
      if (r) rows.push(r);
    }
    guard = 20;
    while (total() < budget * 0.88 && guard-- > 0) {
      const grow = rows.filter((r) => r.e.pri > 0 && r.x.sets < 4).sort((a, b) => a.e.pri - b.e.pri || a.x.sets - b.x.sets)[0];
      if (!grow || ctx.c.id === "first_steps" || ctx.c.id === "healthy_start") break;
      grow.x.sets += 1;
      if (total() > budget) {
        grow.x.sets -= 1;
        break;
      }
    }
  }
  return [...rows.map((r) => r.x), ...after];
}
function lowCardio(ctx, minutes, hard = false) {
  const order = hard ? ["bike_erg", "row_erg", "incline_walk", "brisk_walk"] : ["incline_walk", "easy_bike", "brisk_walk"];
  const eid = order.find((id) => canDo(id, ctx.equip)) || "brisk_walk";
  return { eid, sets: 1, reps: Math.max(5, Math.round(minutes)), target: 0, unit: "min", restSec: 0, reason: hard ? "Go harder for 1 minute, easy for 2, and repeat." : "Easy enough to hold a conversation." };
}
var LONG_GOAL = { faster_5k: [3, 8], half_marathon: [8, 12.5], lift_run: [3, 7], fitness_test: [2.5, 5] };
function longRunMiles(c, week, recent) {
  const [from, to] = LONG_GOAL[c.id] || [2, 6];
  const baseline = clamp(c.longestRun || 2, 1, to);
  const lastHard = c.weeks - (hasTest(c) ? c.id === "half_marathon" ? 2 : 1 : 0);
  const del = deloadWeeks(c.id, c.weeks);
  const log = [{ w: 0, mi: baseline }];
  let out = baseline;
  const last = clamp(week, 1, c.weeks);
  for (let w = 1; w <= last; w++) {
    if (recent && recent.week === w) {
      log.length = 0;
      log.push({ w: w - 1, mi: Math.max(1, recent.miles) });
    }
    const seen = log.filter((l) => l.w >= w - 4).map((l) => l.mi);
    const ceiling = 1.1 * (seen.length ? Math.max(...seen) : baseline);
    const goal = from + (to - from) * clamp((w - 1) / Math.max(1, lastHard - 1), 0, 1);
    let mi;
    if (del.includes(w)) mi = 0.75 * Math.max(...seen);
    else if (w > lastHard) mi = 0.65 * Math.max(...seen);
    else mi = Math.min(Math.max(goal, baseline), ceiling, to);
    out = Math.max(1, floor1(mi));
    log.push({ w, mi: out });
  }
  return out;
}
var cap = (ctx, miles, pace, warm = 5) => Math.max(1, floor1(Math.min(miles, (ctx.c.minutes - warm) * 60 / pace)));
function runEx(eid, type, miles, pace, reason) {
  return { eid, sets: 1, reps: Math.max(8, Math.round(miles * pace / 60)), target: pace, unit: `${fmtPace(pace)}/mi`, restSec: 0, runType: type, miles, reason: `${miles} miles. ${reason}` };
}
var easyRun = (ctx, share) => {
  const z = ctx.inp.zones, long = longRunMiles(ctx.c, ctx.w, ctx.inp.recentRun);
  return runEx("steady_run", "steady", cap(ctx, long * share, z.easy), z.easy, "Easy enough to talk in full sentences.");
};
var longEx = (ctx) => {
  const z = ctx.inp.zones, mi = longRunMiles(ctx.c, ctx.w, ctx.inp.recentRun);
  return runEx("long_run", "long", ctx.c.id === "half_marathon" ? mi : cap(ctx, mi, z.long), z.long, "Slow and steady. Distance matters, pace doesn't.");
};
function qualityRun(ctx) {
  const z = ctx.inp.zones, long = longRunMiles(ctx.c, ctx.w, ctx.inp.recentRun);
  const shortBase = (ctx.c.longestRun || 0) < 3;
  if (ctx.info.kind !== "build" || ctx.gentle || shortBase && ctx.w <= 4) return { title: "Easy Run", warmup: "5 min walk", exs: [easyRun(ctx, 0.7)] };
  const total = cap(ctx, Math.min(long * 0.85, 6), z.easy);
  if (total < 2) return { title: "Easy Run", warmup: "5 min walk", exs: [easyRun(ctx, 0.7)] };
  if (ctx.w % 2 === 0) {
    const mi = Math.max(1, floor1(total));
    return { title: "Finish-Fast Run", warmup: "5 min walk or slow jog", exs: [runEx("pace_prog", "progression", mi, z.steady, `Start easy. Run the last third at about ${fmtPace(z.tempo)}/mi.`)] };
  }
  const rep = ctx.w > ctx.c.weeks / 2 && total >= 4 ? 0.5 : 0.25;
  const n = clamp(Math.round(total * 0.45 / rep), 3, rep === 0.5 ? 6 : 10);
  const warmMi = Math.max(0.5, floor1((total - n * rep) / 2));
  return {
    title: `Intervals \xB7 ${n} \xD7 ${rep === 0.5 ? 800 : 400} m`,
    warmup: `${warmMi} miles easy jog`,
    exs: [{ eid: "intervals", sets: n, reps: 1, target: Math.round(z.interval * rep), unit: `sec (${fmtPace(z.interval)}/mi)`, restSec: 90, runType: "intervals", miles: floor1(n * rep + 2 * warmMi), reason: `${n} \xD7 ${rep === 0.5 ? 800 : 400} m, fast but repeatable. Jog 90 seconds between, then jog ${warmMi} miles easy to finish.` }]
  };
}
function firstFiveK(c, week) {
  const w = clamp(week, 1, c.weeks), p = c.weeks > 1 ? (w - 1) / (c.weeks - 1) : 1;
  const total = Math.round((1.5 + 1.6 * p) * 10) / 10;
  const base = clamp(c.longestRun || 0.5, 0.5, 3);
  const run2 = Math.min(total, floor1(Math.min(base * Math.pow(1.1, w), Math.max(base, total * (0.6 + 0.4 * p)))));
  return { total, run: run2 };
}
function runWalk(ctx, share, strides) {
  const { total, run: run2 } = firstFiveK(ctx.c, ctx.w);
  const easyWeek = ctx.info.kind === "between" || ctx.inp.tired ? 0.8 : 1;
  const mi = Math.max(1, floor1(total * share * easyWeek)), runMi = Math.min(mi, floor1(run2 * share * easyWeek));
  const frac = runMi / mi, walkPace = 1080;
  const how = frac >= 0.97 ? "Run it all if you can still talk." : frac >= 0.75 ? "Run 4 minutes, walk 1, and repeat." : frac >= 0.5 ? "Run 2 minutes, walk 1, and repeat." : "Run 1 minute, walk 2, and repeat.";
  const raw = Math.round((runMi * ctx.inp.zones.recovery + (mi - runMi) * walkPace) / 60);
  const min = share < 1 ? Math.min(ctx.c.minutes - 5, raw) : raw;
  return { eid: "run_walk", sets: 1, reps: Math.max(12, min), target: 0, unit: "min", restSec: 0, runType: "easy", miles: mi, reason: `About ${mi} miles. ${how} You should be able to talk.${strides ? " Finish with 4 relaxed 20-second pick-ups." : ""}` };
}
var slotKey = (id, i) => `${id}:${i + 1}`;
function parseSlot(slot) {
  const m = /^([a-z0-9_]+):(\d+)$/.exec(String(slot || ""));
  return m && profileById(m[1]) ? { id: m[1], index: Number(m[2]) - 1 } : null;
}
function weekSlots(c) {
  const p = profileById(c.id);
  return Array.from({ length: clamp(c.days, p.days[0], p.days[1]) }, (_, i) => slotKey(c.id, i));
}
var LIFT_WARM = "5 min easy cardio \u2192 10 bodyweight squats \u2192 10 arm circles";
function buildSession(c, index, week, inp) {
  const stage = inp.lifeStage === "pregnancy" || inp.lifeStage === "postpartum";
  const info = weekInfo(stage ? { ...c, gentle: true } : c, week);
  const cfg = stage ? { ...c, gentle: true } : c;
  const ctx = { c: cfg, w: Math.min(Math.max(1, week), c.weeks), info, inp, equip: equipmentSet(inp.equip), gentle: cfg.gentle || stage };
  const b = BUILDERS[c.id](ctx, index);
  let exs = b.exs;
  if (stage) exs = exs.map((x) => x.runType || x.eid === "box_jump" ? { ...lowCardio(ctx, Math.min(30, x.unit === "min" || x.unit.includes("/mi") ? Math.max(10, x.reps > 5 ? x.reps : 20) : 10)), reason: "Low-impact in place of running or jumping." } : x).filter((x, i, a) => a.findIndex((y) => y.eid === x.eid) === i);
  const warm = b.warm ?? 6;
  const suffix = info.kind === "deload" ? " \xB7 lighter week" : "";
  return { focus: b.title + suffix, warmup: b.warmup ?? LIFT_WARM, exs, finisher: b.finisher || "", minutes: sessionMinutes(exs, warm), kind: info.kind, summary: b.summary };
}
var lift = (ctx, title, summary, entries, after = [], warm = 6) => ({ title, summary, warm, exs: liftSession(ctx, entries, warm, after) });
function testLift(ctx, title, lifts, rest = []) {
  const names = { bench: "bench", squat: "squat", dead: "deadlift" };
  const used = lifts.map(([m, pool]) => prescribe(M(m, pool, 3, 1, { reps: 1 }), { ...ctx, info: { ...ctx.info, pct: 0.97 } }, /* @__PURE__ */ new Set())).filter((x) => !!x).map((x) => BARBELL_MAIN.has(x.eid) && x.reps === 1 ? { ...x, restSec: 240, reason: "Three singles: about 90%, then 96%, then a new best if it moves well. Never miss a rep." } : x);
  const more = liftSession({ ...ctx, c: { ...ctx.c, minutes: 25 } }, rest, 0);
  return { title, summary: `See what you can ${lifts.map(([m]) => names[m]).join(" and ")} today.`, warm: 12, exs: [...used, ...more.filter((x) => !used.some((u) => u.eid === x.eid))] };
}
function runnerStrength(ctx, jumps) {
  const fewer = ctx.info.kind === "taper" || ctx.info.kind === "test";
  return lift({ ...ctx, c: { ...ctx.c, minutes: Math.min(ctx.c.minutes, fewer ? 30 : 50) } }, "Strength for Runners", "Heavy but short, for stronger legs and fewer injuries.", [
    ...jumps && !ctx.gentle && !fewer ? [A("jump", 3, 4, 5, 2, { rest: 90 })] : [],
    M("squat", "squatBar", 3),
    M("dead", "hinge", 3, 0.7, { reps: 6 }),
    A("stepUp", 2, 8, 10, 2),
    A("rowDb", 3, 8, 12),
    A("pressDb", 2, 8, 12, 2),
    A("pulldown", 2, 8, 12, 3),
    A("calf", 3, 10, 15, 1),
    A("sidePlank", 2, 25, 40, 2)
  ]);
}
var run = (title, summary, exs, warmup = "5 min brisk walk \u2192 leg swings") => ({ title, summary, warmup, warm: 5, exs });
var quality = (ctx) => {
  const q = qualityRun(ctx);
  const x = q.exs[0];
  const jogs = x.runType === "intervals" ? Math.round(((x.miles || 0) - x.sets * (x.reason.includes("800") ? 0.5 : 0.25)) * ctx.inp.zones.easy / 60) : 5;
  return { title: q.title, summary: x.runType === "steady" ? "A relaxed run at a pace you could chat at." : "The one faster run of the week.", warmup: q.warmup, warm: jogs, exs: q.exs };
};
var BUILDERS = {
  first_steps(ctx, i) {
    const s = ctx.w <= 2 ? 2 : 3;
    const isA = (ctx.w - 1 + i) % 2 === 0;
    return isA ? lift(ctx, "Full Body A", "Legs, chest, back and core. Learn the moves and stay comfortable.", [A("squatEasy", s, 8, 12, 0), A("pressEasy", s, 8, 12, 0), A("row", s, 8, 12, 0), A("ham", s, 10, 12, 1), A("calf", 2, 10, 15, 3), A("plank", 2, 20, 40, 2)]) : lift(ctx, "Full Body B", "Hips, shoulders, back and core. Learn the moves and stay comfortable.", [A("hingeEasy", s, 8, 12, 0), A("ohp", s, 8, 12, 0), A("pulldown", s, 8, 12, 0), A("squatEasy", s, 10, 12, 1), A("curl", 2, 10, 15, 3), A("deadBug", 2, 8, 12, 2)]);
  },
  healthy_start(ctx, i) {
    const s = ctx.w <= 2 ? 2 : 3;
    if (i === 1) {
      const m = Math.min(ctx.c.minutes - 5, 20 + 2 * (ctx.w - 1));
      return { title: "Easy Cardio", summary: "Steady and low impact. You should be able to talk the whole time.", warmup: "3 min slow walk", warm: 3, exs: [lowCardio(ctx, m)], finisher: "" };
    }
    return i === 0 ? lift(ctx, "Full Body A", "Whole-body strength at a comfortable effort.", [A("squatEasy", s, 10, 12, 0), A("row", s, 10, 12, 0), A("pressEasy", s, 10, 12, 0), A("ham", 2, 10, 15, 2), A("suitcase", 2, 20, 30, 2)]) : lift(ctx, "Full Body B", "Whole-body strength at a comfortable effort.", [A("hingeEasy", s, 10, 12, 0), A("pulldown", s, 10, 12, 0), A("ohp", s, 10, 12, 0), A("stepUp", 2, 8, 12, 2), A("deadBug", 2, 8, 12, 2)]);
  },
  lean_strong(ctx, i) {
    const d = clamp(ctx.c.days, 3, 5), cardio = [lowCardio(ctx, ctx.c.minutes >= 55 ? 12 : 8)];
    const upperA = () => lift(ctx, "Upper Body", "Heavy pressing and rowing to hold on to muscle.", [M("bench", "benchBar", 3), A("rowBar", 3, 6, 10, 0), A("ohp", 3, 8, 12), A("pulldown", 3, 8, 12), A("curl", 2, 10, 15, 3), A("tri", 2, 10, 15, 3)], cardio);
    const lowerA = () => lift(ctx, "Lower Body", "Squats and hamstrings, then easy cardio.", [M("squat", "squatBar", 3), A("hinge", 3, 8, 10, 0), A("single", 2, 8, 12, 2), A("ham", 2, 10, 15, 2), A("calf", 2, 10, 15, 3), A("plank", 2, 30, 45, 2)], cardio);
    const upperB = () => lift(ctx, "Upper Body 2", "Shoulders and back first today.", [M("bench", "pressDb", 3), A("pullup", 3, 6, 10, 0), A("incline", 3, 8, 12), A("row", 3, 8, 12), A("side", 2, 12, 15, 3), A("curlAlt", 2, 10, 15, 3)], cardio);
    const lowerB = () => lift(ctx, "Lower Body 2", "Deadlifts and glutes, then easy cardio.", [M("dead", "deadlift", 3), A("quad", 3, 8, 12, 0), A("thrust", 3, 8, 12), A("quadIso", 2, 10, 15, 3), A("sidePlank", 2, 25, 40, 2)], cardio);
    if (d === 3) {
      return [
        lift(ctx, "Full Body A", "Squat, press and row, then easy cardio.", [M("squat", "squatBar", 3), M("bench", "benchBar", 3), A("row", 3, 8, 12, 0), A("ham", 2, 10, 15, 2), A("plank", 2, 30, 45, 2)], cardio),
        lift(ctx, "Full Body B", "Deadlift, shoulders and back, then easy cardio.", [M("dead", "deadlift", 3), A("ohp", 3, 8, 10, 0), A("pulldown", 3, 8, 12, 0), A("single", 2, 8, 12, 2), A("calf", 2, 10, 15, 3)], cardio),
        lift(ctx, "Full Body C", "One more pass at everything, then easy cardio.", [A("quad", 3, 8, 12, 0), A("incline", 3, 8, 12, 0), A("rowDb", 3, 8, 12, 0), A("thrust", 2, 8, 12, 2), A("sidePlank", 2, 25, 40, 2)], cardio)
      ][i];
    }
    if (d === 4) return [upperA, lowerA, upperB, lowerB][i]();
    if (i === 2) return { title: "Easy Cardio", summary: "Low impact, so your legs recover between lifting days.", warmup: "3 min slow walk", warm: 3, exs: [lowCardio(ctx, Math.min(40, ctx.c.minutes - 5))] };
    return [upperA, lowerA, null, upperB, lowerB][i]();
  },
  three_day_muscle(ctx, i) {
    return [
      lift(ctx, "Full Body A", "Squats, chest and back, with shoulders and calves.", [A("squatBar", 4, 6, 10, 0, { rest: 120 }), A("benchBar", 4, 6, 10, 0, { rest: 120 }), A("row", 4, 8, 12, 0), A("ham", 3, 10, 15), A("side", 3, 12, 15, 2), A("calf", 3, 10, 15, 1), X("curl", 3, 10, 15), X("plank", 2, 30, 45)]),
      lift(ctx, "Full Body B", "Hamstrings, upper chest and lats, with arms.", [A("hinge", 4, 8, 12, 0, { rest: 120 }), A("incline", 4, 8, 12, 0), A("pulldown", 4, 8, 12, 0), A("quad", 4, 10, 15), A("curl", 3, 10, 15, 2), A("calf", 3, 10, 15, 1), A("crunch", 2, 10, 15, 2), X("tri", 3, 10, 15)]),
      lift(ctx, "Full Body C", "Single-leg work, chest and rows, with arms.", [A("single", 3, 8, 12, 0), A("pressDb", 4, 8, 12, 0), A("rowDb", 4, 8, 12, 0), A("quadIso", 3, 10, 15), A("ham", 3, 10, 15), A("tri", 3, 10, 15, 2), A("ohp", 2, 8, 12, 2), X("calf", 2, 10, 15), X("rear", 3, 12, 15)])
    ][i];
  },
  muscle_45(ctx, i) {
    const upper1 = () => lift(ctx, "Upper Body", "Chest and back first, then shoulders and arms.", [A("benchBar", 4, 6, 10, 0, { rest: 120 }), A("rowBar", 4, 6, 10, 0, { rest: 120 }), A("ohp", 3, 8, 12), A("pulldown", 3, 8, 12), A("curl", 3, 10, 15, 2), A("tri", 3, 10, 15, 2), X("rear", 3, 12, 15)]);
    const lower1 = () => lift(ctx, "Lower Body", "Squats and hamstrings, then calves and core.", [A("squatBar", 4, 6, 10, 0, { rest: 120 }), A("hinge", 3, 8, 12, 0, { rest: 120 }), A("quadIso", 3, 10, 15), A("ham", 3, 10, 15), A("calf", 4, 10, 15, 1), A("plank", 2, 30, 45, 2)]);
    const upper2 = () => lift(ctx, "Upper Body 2", "Upper chest and lats, with shoulder and arm work.", [A("incline", 4, 8, 12, 0), A("pullup", 4, 6, 12, 0), A("pressDb", 3, 8, 12), A("row", 3, 8, 12), A("side", 3, 12, 15, 2), A("curlAlt", 2, 10, 15, 3), A("triAlt", 2, 10, 15, 3), X("fly", 2, 12, 15)]);
    const lower2 = () => lift(ctx, "Lower Body 2", "Glutes and single-leg work, then calves.", [A("quad", 4, 8, 12, 0), A("thrust", 4, 8, 12, 0), A("single", 3, 8, 12), A("ham", 3, 10, 15), A("calf", 4, 10, 15, 1), A("crunch", 2, 10, 15, 2)]);
    if (clamp(ctx.c.days, 4, 5) === 4) return [upper1, lower1, upper2, lower2][i]();
    return [
      () => lift(ctx, "Push", "Chest, shoulders and triceps.", [A("benchBar", 4, 6, 10, 0, { rest: 120 }), A("ohp", 3, 8, 12, 0), A("incline", 3, 8, 12), A("side", 3, 12, 15), A("tri", 3, 10, 15, 2), X("triAlt", 2, 10, 15)]),
      () => lift(ctx, "Pull", "Back, rear shoulders and biceps.", [A("rowBar", 4, 6, 10, 0, { rest: 120 }), A("pulldown", 4, 8, 12, 0), A("rowDb", 2, 8, 12), A("rear", 3, 12, 15), A("curl", 3, 10, 15, 2), X("curlAlt", 2, 10, 15)]),
      lower1,
      () => lift(ctx, "Upper Body", "A second pass at chest, back and shoulders.", [A("pressDb", 4, 8, 12, 0), A("row", 4, 8, 12, 0), A("pullup", 3, 6, 12), A("side", 2, 12, 15), A("curlAlt", 2, 10, 15, 3), A("triAlt", 2, 10, 15, 3)]),
      lower2
    ][i]();
  },
  glutes_back(ctx, i) {
    const fin = ctx.c.minutes >= 50 && ctx.info.kind === "build" ? "Optional: 12\u201315 min incline walk or easy bike." : "";
    const s = [
      lift(ctx, "Thrust & Row", "Heavy hip thrusts and rows, then legs.", [A("thrust", 4, 6, 10, 0, { rest: 120 }), A("row", 3, 8, 12, 0), A("squatEasy", 3, 8, 12, 0), A("abduct", 3, 12, 20, 1), A("pressDb", 2, 8, 12, 2), A("plank", 2, 30, 45, 3)]),
      lift(ctx, "Hinge & Pulldown", "Hamstrings, glutes and lats.", [A("hinge", 4, 8, 12, 0, { rest: 120 }), A("pulldown", 3, 8, 12, 0), A("thrustDb", 3, 10, 15, 0), A("abduct", 3, 12, 20, 1), A("ohp", 2, 8, 12, 2), A("deadBug", 2, 8, 12, 3)]),
      lift(ctx, "Single-Leg & Back", "Split squats for glutes, plus more back work.", [A("single", 3, 8, 12, 0), A("thrust", 3, 10, 15, 0), A("rowDb", 3, 8, 12, 0), A("abduct", 3, 12, 20, 1), A("ham", 2, 10, 15, 2), A("rear", 2, 12, 15, 3)])
    ][i];
    return { ...s, finisher: fin };
  },
  thirty_minute(ctx, i) {
    const q = (pool, pair, pri, lo = 8, hi = 12) => A(pool, 3, lo, hi, pri, { rest: 40, pair });
    const c = { ...ctx, c: { ...ctx.c, minutes: Math.min(29, ctx.c.minutes) } };
    const d = [
      ["Full Body A", "Squat with a press, row with a hinge.", [q("squatBar", "A", 0, 6, 10), q("pressDb", "A", 0), q("row", "B", 0), q("hingeEasy", "B", 0), q("side", "C", 2, 12, 15), q("plank", "C", 2, 25, 40)]],
      ["Full Body B", "Hinge with shoulders, pulldown with legs.", [q("hinge", "A", 0, 6, 10), q("ohp", "A", 0), q("pulldown", "B", 0), q("single", "B", 0), q("curl", "C", 2, 10, 15), q("tri", "C", 2, 10, 15)]],
      ["Full Body C", "Legs with rows, chest with hamstrings.", [q("quad", "A", 0), q("rowDb", "A", 0), q("incline", "B", 0), q("ham", "B", 0, 10, 15), q("calf", "C", 2, 12, 15), q("sidePlank", "C", 2, 20, 35)]]
    ][i];
    const s = lift(c, d[0], `${d[1]} Switch between the pair with short rests.`, d[2], [], 4);
    s.exs.forEach((x) => {
      if (x.pair && s.exs.filter((y) => y.pair === x.pair).length < 2) delete x.pair;
    });
    const last = s.exs.filter((x) => x.pair && !HOLD.has(x.eid)).slice(-1)[0];
    if (last && ctx.info.kind === "build" && ctx.w >= 3 && !ctx.inp.tired) last.setType = "Rest-Pause";
    return { ...s, warmup: "2 min brisk walk \u2192 10 squats \u2192 10 push-ups on a wall or bench" };
  },
  strength_34(ctx, i) {
    const d = clamp(ctx.c.days, 3, 4), k = ctx.info.kind;
    const s = ctx.info.pct < 0.8 ? 4 : 5;
    if (k === "test") {
      if (d === 3) return [
        testLift(ctx, "Squat Test", [["squat", "squatBar"]], [A("row", 2, 8, 10), A("plank", 2, 30, 45)]),
        testLift(ctx, "Bench Test", [["bench", "benchBar"]], [A("pulldown", 2, 8, 10)]),
        testLift(ctx, "Deadlift Test", [["dead", "deadlift"]], [A("plank", 2, 30, 45)])
      ][i];
      return [
        testLift(ctx, "Squat Test", [["squat", "squatBar"]], [A("plank", 2, 30, 45)]),
        testLift(ctx, "Bench Test", [["bench", "benchBar"]], [A("row", 2, 8, 10)]),
        testLift(ctx, "Deadlift Test", [["dead", "deadlift"]], [A("sidePlank", 2, 25, 40)]),
        lift(ctx, "Easy Upper Body", "Light work to finish the block.", [A("pressDb", 2, 10, 12, 0), A("pulldown", 2, 10, 12, 0), A("ohp", 2, 10, 12)])
      ][i];
    }
    if (d === 3) return [
      lift(ctx, "Squat & Bench", "Your heaviest squats, with bench volume.", [M("squat", "squatBar", s), M("bench", "benchBar", 3, 0.88), A("row", 3, 8, 10, 0), A("plank", 2, 30, 45, 2), X("curl", 3, 10, 12)], [], 8),
      lift(ctx, "Deadlift & Press", "Heavy pulls, overhead work and lats.", [M("dead", "deadlift", Math.min(4, s)), A("ohpBar", 3, 5, 8, 0, { rest: 120 }), A("pulldown", 3, 8, 10, 0), A("single", 2, 8, 10, 2), A("sidePlank", 2, 25, 40, 2)], [], 8),
      lift(ctx, "Bench & Light Lower", "Your heaviest bench, with lighter squats and hinges.", [M("bench", "benchBar", s), M("squat", "squatBar", 3, 0.82), M("dead", "hinge", 3, 0.62, { reps: 8 }), A("rowDb", 3, 8, 12, 1), X("tri", 3, 10, 12)], [], 8)
    ][i];
    return [
      lift(ctx, "Heavy Squat", "Your heaviest squats, then hamstrings.", [M("squat", "squatBar", s), M("dead", "hinge", 3, 0.65, { reps: 8 }), A("quad", 3, 8, 12), A("plank", 3, 30, 45), X("calf", 3, 10, 15)], [], 8),
      lift(ctx, "Heavy Bench", "Your heaviest bench, with rows.", [M("bench", "benchBar", s), A("rowBar", 4, 6, 10, 0), A("ohp", 3, 8, 10), A("tri", 3, 10, 12, 2), X("rear", 3, 12, 15)], [], 8),
      lift(ctx, "Heavy Deadlift", "Your heaviest pulls, with lighter squats.", [M("dead", "deadlift", Math.min(4, s)), M("squat", "squatBar", 3, 0.82), A("ham", 3, 10, 12), A("carry", 3, 30, 40, 2), X("sidePlank", 2, 25, 40)], [], 8),
      lift(ctx, "Bench Volume", "More bench practice, lats and shoulders.", [M("bench", "benchBar", 4, 0.88), A("pullup", 4, 5, 10, 0), A("ohpBar", 3, 6, 10), A("curl", 3, 10, 12, 2), X("side", 3, 12, 15)], [], 8)
    ][i];
  },
  serious_strength(ctx, i) {
    const k = ctx.info.kind, s = ctx.info.pct < 0.8 ? 4 : 5;
    if (k === "test" && i === 3) return testLift(ctx, "Squat & Deadlift Test", [["squat", "squatBar"], ["dead", "deadlift"]]);
    if (k === "test" && i === 4) return testLift(ctx, "Bench Test", [["bench", "benchBar"]], [A("row", 2, 8, 10)]);
    const c = k === "test" ? { ...ctx, info: { ...ctx.info, kind: "deload", pct: 0.6 } } : ctx;
    const out = [
      () => lift(c, "Lower Body Muscle", "Moderate squats and hinges for size.", [M("squat", "frontSquat", 4, 0.72, { reps: 8, rest: 120 }), M("dead", "hinge", 4, 0.62, { reps: 8, rest: 120 }), A("single", 3, 8, 12), A("ham", 3, 10, 15), A("calf", 3, 10, 15, 2), X("plank", 3, 30, 45)], [], 8),
      () => lift(c, "Upper Body Muscle", "Moderate pressing and rowing for size.", [M("bench", "benchBar", 4, 0.82, { reps: 8, rest: 120 }), A("rowBar", 4, 8, 10, 0), A("ohp", 3, 8, 12), A("pulldown", 3, 8, 12), A("tri", 3, 10, 15, 2), A("curl", 3, 10, 15, 2)], [], 8),
      () => lift(c, "Power & Bench Skill", "Fast, crisp reps. Nothing should grind.", [M("squat", "squatBar", 5, 0.78, { reps: 2, rest: 120 }), M("bench", "benchPause", 4, 0.85, { reps: 3 }), M("dead", "deadlift", 4, 0.78, { reps: 1, rest: 90 }), A("pullup", 3, 5, 8, 1), X("rear", 3, 12, 15)], [], 8),
      () => lift(c, "Heavy Lower Body", "Your heaviest squats and deadlifts.", [M("squat", "squatBar", s), M("dead", "deadlift", 3, 0.97), A("ham", 3, 8, 12), A("plank", 3, 30, 45, 2)], [], 8),
      () => lift(c, "Heavy Upper Body", "Your heaviest bench and rows.", [M("bench", "benchBar", s), A("ohpBar", 3, 5, 8, 0, { rest: 120 }), A("rowBar", 4, 6, 8, 0), A("triAlt", 3, 8, 12, 2), X("curlAlt", 3, 8, 12)], [], 8)
    ][i]();
    return k === "test" ? { ...out, title: "Easy " + out.title.replace("Heavy ", ""), summary: "Light and quick, to stay fresh for test day." } : out;
  },
  meet_prep(ctx, i) {
    const d = clamp(ctx.c.days, 3, 5), k = ctx.info.kind, last = i === d - 1;
    const singles = ctx.info.pct >= 0.84 && k === "build";
    const s = ctx.info.pct < 0.82 ? 4 : 5;
    if (k === "test") {
      if (last) return testLift(ctx, "Meet Day", [["squat", "squatBar"], ["bench", "benchBar"], ["dead", "deadlift"]]);
      const c = { ...ctx, info: { ...ctx.info, kind: "taper", pct: i === 0 ? 0.85 : 0.55 } };
      return i === 0 ? lift(c, "Last Heavy Bench", "One crisp bench session, then you're done with heavy work.", [M("bench", "benchPause", 4, 1, { reps: 1 }), M("squat", "squatBar", 3, 0.65, { reps: 2 }), A("row", 3, 8, 10)], [], 8) : lift(c, "Easy Practice", "Very light. Only to stay loose.", [M("squat", "squatBar", 3, 1, { reps: 2 }), M("bench", "benchBar", 3, 1, { reps: 2 }), A("plank", 3, 20, 30)], [], 8);
    }
    if (k === "taper") {
      if (i === 0) return lift(ctx, "Last Heavy Deadlift", "The last heavy pull, about two weeks out.", [M("dead", "deadlift", 4, 1.14, { reps: 1, rest: 180 }), M("bench", "benchBar", 5, 1, { reps: 3 }), A("row", 4, 8, 10)], [], 10);
      if (last) return lift(ctx, "Last Heavy Squat", "Your opener, done once and done well.", [M("squat", "squatBar", 4, 1.14, { reps: 1, rest: 180 }), M("bench", "benchPause", 4, 1.05, { reps: 2 }), A("plank", 3, 30, 45)], [], 10);
      return lift(ctx, "Bench Practice", "Paused reps at a moderate weight.", [M("bench", "benchPause", 5, 1, { reps: 2 }), A("pulldown", 4, 8, 10), A("plank", 3, 30, 45)], [], 8);
    }
    const top = singles ? " Work up to one clean single first." : "";
    const D = {
      sqHeavy: () => lift(ctx, "Heavy Squat", `Your heaviest squats, plus bench practice.${top}`, [M("squat", "squatBar", s, 1, { rest: 180 }), M("bench", "benchBar", 3, 0.82, { reps: 5 }), A("quad", 3, 8, 12), A("plank", 3, 30, 45, 2), X("row", 3, 8, 12)], [], 9),
      benHeavy: () => lift(ctx, "Heavy Bench", `Paused bench, the way you'll do it on the day.${top}`, [M("bench", "benchPause", s, 0.97, { rest: 180 }), A("rowBar", 4, 6, 10, 0), A("closeGrip", 3, 6, 10), A("rear", 3, 12, 15, 2)], [], 9),
      deadHeavy: () => lift(ctx, "Heavy Deadlift", `Your heaviest pulls, plus light bench.${top}`, [M("dead", "deadlift", Math.min(s, 4), 1, { rest: 180 }), M("bench", "benchBar", 3, 0.75, { reps: 5 }), A("ham", 3, 8, 12), A("carry", 3, 30, 40, 2), X("sidePlank", 2, 25, 40)], [], 9),
      volume: () => lift(ctx, "Squat & Bench Volume", "Lighter squats and bench for practice.", [M("squat", "squatPause", 4, 0.78, { reps: 4 }), M("bench", "benchBar", 4, 0.86), M("dead", "hinge", 3, 0.62, { reps: 6 }), A("pulldown", 3, 8, 12), X("tri", 3, 10, 15)], [], 9),
      benLight: () => lift(ctx, "Bench & Upper Back", "Bench practice and the muscles that support it.", [M("bench", "benchBar", 4, 0.8, { reps: 5 }), A("pullup", 4, 6, 10, 0), A("ohp", 3, 8, 10), A("curl", 3, 10, 15, 2)], [], 9)
    };
    if (d === 3) return [
      D.sqHeavy,
      () => lift(ctx, "Heavy Bench & Deadlift Practice", "Paused bench, then lighter pulls.", [M("bench", "benchPause", s, 0.97, { rest: 180 }), M("dead", "deadlift", 3, 0.78, { reps: 3 }), A("rowBar", 4, 6, 10, 0), A("plank", 2, 30, 45, 2)], [], 9),
      () => lift(ctx, "Heavy Deadlift & Light Squat", `Your heaviest pulls, with lighter squats and bench.${top}`, [M("dead", "deadlift", Math.min(s, 4), 1, { rest: 180 }), M("squat", "squatBar", 3, 0.78, { reps: 4 }), M("bench", "benchBar", 3, 0.8, { reps: 5 }), A("pulldown", 3, 8, 12, 2)], [], 9)
    ][i]();
    return (d === 4 ? [D.sqHeavy, D.benHeavy, D.deadHeavy, D.volume] : [D.sqHeavy, D.benHeavy, D.deadHeavy, D.benLight, D.volume])[i]();
  },
  first_5k(ctx, i) {
    const strides = ctx.w >= 6 && i === 1 && !ctx.gentle && ctx.info.kind === "build";
    const last = ctx.w === ctx.c.weeks && i === 2 && ctx.info.kind !== "between";
    return [
      run("Easy Run-Walk", "Short and relaxed.", [runWalk(ctx, 0.8, false)], "5 min brisk walk"),
      run("Easy Run-Walk", strides ? "Relaxed, with a few quick steps at the end." : "Short and relaxed.", [runWalk(ctx, 0.75, strides)], "5 min brisk walk"),
      run(last ? "Your First 5K" : "Longer Run-Walk", last ? "Cover 3.1 miles at any speed. Walk whenever you like." : "The longest one this week. Go slower than you think.", [runWalk(ctx, 1, false)], "5 min brisk walk")
    ][i];
  },
  faster_5k(ctx, i) {
    const d = clamp(ctx.c.days, 3, 5), k = ctx.info.kind;
    const order = d === 3 ? ["q", "e", "l"] : d === 4 ? ["q", "s", "e", "l"] : ["q", "s", "e", "e2", "l"];
    const t = order[i];
    if (t === "l" && k === "test") return run("5K Time Trial", "Run 5K as fast as you can hold evenly.", [{ eid: "fivek_test", sets: 1, reps: Math.round(ctx.inp.zones.threshold * 3.1 / 60), target: 0, unit: "min", restSec: 0, runType: "benchmark", isBenchmark: true, miles: 3.1, reason: "3.1 miles. Start steady and finish hard. Log your time to update your paces." }], "10 min easy jog \u2192 4 short pick-ups");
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
    const q = () => low ? { title: "Hard Cardio", summary: "Bike, row or a steep walk, with short hard efforts.", warmup: "5 min easy", warm: 5, exs: [lowCardio(ctx, Math.min(30, ctx.c.minutes - 10), ctx.info.kind === "build" && !ctx.gentle)] } : quality(ctx);
    const l = () => low ? { title: "Long Easy Cardio", summary: "Steady and easy, to build your engine.", warmup: "3 min easy", warm: 3, exs: [lowCardio(ctx, Math.min(60, ctx.c.minutes - 5))] } : run("Long Run", "Your longest run of the week, at an easy pace.", [longEx(ctx)]);
    const e = () => low ? { title: "Easy Cardio", summary: "Short and easy.", warmup: "3 min easy", warm: 3, exs: [lowCardio(ctx, 30)] } : run("Easy Run", "Short and easy, to recover.", [easyRun(ctx, 0.6)]);
    const a = () => lift(ctx, "Full Body A", "Squats and bench, with rows and hamstrings.", [M("squat", "squatBar", 4), M("bench", "benchBar", 4), A("row", 3, 8, 12, 0), A("ham", 2, 10, 12, 2), A("plank", 2, 30, 45, 2), X("curl", 3, 10, 15)], [], 8);
    const b = () => lift(ctx, "Full Body B", "Deadlifts and shoulders, with pull-ups and single-leg work.", [M("dead", "deadlift", 3), A("ohp", 3, 6, 10, 0), A("pullup", 3, 6, 10, 0), A("stepUp", 2, 8, 12, 2), A("pressDb", 2, 8, 12, 2), A("sidePlank", 2, 25, 40, 2)], [], 8);
    if (d === 3) return [ctx.w % 2 === 0 ? q : l, a, b][i]();
    return (d === 4 ? [q, a, l, b] : [q, a, e, b, l])[i]();
  },
  fitness_test(ctx, i) {
    const d = clamp(ctx.c.days, 4, 5), fire = ctx.c.test === "fire", k = ctx.info.kind;
    const order = k === "test" ? d === 5 ? ["hard", "sA", "easy", "sB", "task"] : ["hard", "sA", "sB", "task"] : d === 5 ? ["hard", "sA", "easy", "task", "sB"] : ["hard", "task", "sA", "sB"];
    const mock = !ctx.gentle && (k === "test" || k === "build" && mockTestWeeks(ctx.c.weeks).includes(ctx.w));
    const t = order[i], lightWeek = k === "test";
    const c = lightWeek ? { ...ctx, info: { ...ctx.info, kind: "deload", pct: 0.62 } } : ctx;
    if (t === "sA") return lift(c, "Strength A", "Squats, pressing and pulling.", [M("squat", "squatBar", 4), M("bench", "benchBar", 4), A("pullup", 3, 5, 10, 0), A("plank", 3, 40, 75, 1), X("ham", 3, 10, 12)], [], 8);
    if (t === "sB") return lift(c, "Strength B", "Deadlifts, shoulders and rows.", [M("dead", "deadlift", 3), A("ohp", 3, 6, 10, 0), A("row", 3, 8, 12, 0), A("stepUp", 3, 8, 12, 1), A("carry", 3, 30, 45, 1)], [], 8);
    if (t === "easy") return fire ? { title: "Easy Cardio", summary: "Low impact, to recover.", warmup: "3 min easy", warm: 3, exs: [lowCardio(c, 35)] } : run("Easy Run", "Easy miles that build your engine.", [longEx(c)]);
    const min = (eid, sets, m, rest, why) => ({ eid, sets, reps: m, target: 0, unit: "min", restSec: rest, reason: why });
    const load = (eid, sets, sec, rest, why) => {
      const h = ctx.inp.history ? ctx.inp.history(eid) : null;
      const start = Math.max(10, r5(ctx.inp.max[START[eid][0] === "d" ? "dead" : "squat"] * START[eid][1]));
      return { eid, sets, reps: sec, target: h && h.weight > 0 ? h.weight + (h.hard ? 0 : 5) : start, unit: "sec", restSec: rest, reason: why };
    };
    const bw = (eid, sets, share, why) => {
      const h = ctx.inp.history ? ctx.inp.history(eid) : null;
      return { eid, sets, reps: Math.max(5, Math.round((h ? h.minReps + 1 : 10) * share)), target: 0, unit: "BW", restSec: 90, reason: why };
    };
    if (t === "hard") {
      if (!fire) return quality(c);
      const n = clamp(3 + Math.floor(ctx.w / 3), 3, 6);
      return { title: "Loaded Stairs", summary: "Climbing with weight, the hardest part of the fire test.", warmup: "5 min easy steps with no weight", warm: 5, exs: [{ ...min("stair_climb", lightWeek ? 2 : n, 3, 90, "Steady pace with a vest or pack. Start light and add weight slowly."), target: Math.max(10, r5(ctx.inp.max.dead * 0.08)), unit: "min" }, lowCardio(c, 10)] };
    }
    const all = "As many as you can with good form, in the time your test allows.";
    const hardRun = (mi, name) => ({ eid: "test_run", sets: 1, reps: Math.max(1, Math.round(ctx.inp.zones.tempo * mi / 60)), target: 0, unit: "min", restSec: 0, runType: "benchmark", miles: mi, reason: `${name}. Pace it evenly and write down your time.` });
    const title = mock ? k === "test" ? "Test Day" : "Practice Test" : "Test Skills";
    const tasks = {
      military: mock ? [bw("pushup", 1, 1.5, all), { ...bw("plank", 1, 1, "Hold as long as you can."), reps: 90, unit: "sec" }, hardRun(2, "2-mile timed run")] : [bw("pushup", 5, 0.7, "Stop each set with 2 reps left."), { ...bw("plank", 3, 1, "Straight line from head to heels."), reps: 45, unit: "sec" }, bw("pullup", 3, 0.6, "Clean reps only."), easyRun(ctx, 0.5)],
      fire: mock ? [{ ...min("stair_climb", 1, 3, 60, "Three minutes at test pace with your test weight."), target: 25 }, load("sandbag_carry", 2, 60, 60, "Carry without stopping."), load("drag", 2, 40, 60, "Stay low and keep moving.")] : [load("sandbag_carry", 4, 45, 75, "Hug it tight and walk tall."), load("drag", 4, 30, 90, "Stay low and take short steps."), { ...min("stair_climb", 3, 2, 60, "Add a little weight each week."), target: 20 }, { ...bw("plank", 3, 1, "Brace like you're carrying gear."), reps: 45, unit: "sec" }],
      police_job: mock ? [{ ...min("shuttle_run", 1, 3, 90, "Your obstacle course, or fast shuttles with turns."), runType: "benchmark" }, load("drag", 1, 40, 60, "Drag a dummy or sled at test weight."), bw("pushup", 1, 1.3, all)] : [{ ...min("shuttle_run", 4, 1, 90, "Sprint, turn, sprint back."), runType: ctx.gentle || ctx.w <= 2 ? "easy" : "intervals" }, load("drag", 4, 30, 90, "Stay low and take short steps."), bw("pushup", 4, 0.7, "Stop each set with 2 reps left."), { ...bw("plank", 3, 1, "Straight line from head to heels."), reps: 45, unit: "sec" }],
      police_norms: mock ? [bw("pushup", 1, 1.5, all), bw("situp", 1, 1.5, "As many as you can in 1 minute."), hardRun(1.5, "1.5-mile timed run")] : [bw("pushup", 5, 0.7, "Stop each set with 2 reps left."), bw("situp", 4, 0.8, "Smooth and quick."), bw("pullup", 3, 0.6, "Clean reps only."), easyRun(ctx, 0.5)]
    };
    const tk = tasks[ctx.c.test].map((x) => k === "deload" ? { ...x, sets: Math.max(1, Math.round(x.sets * 0.6)) } : x).filter((x) => canDo(x.eid, ctx.equip));
    return { title, summary: mock ? "Do every event in order and write down your scores." : "Practice at the events you'll be scored on.", warmup: "8 min easy jog or bike \u2192 10 squats \u2192 5 push-ups", warm: 8, exs: tk };
  }
};
var LIFTING = ["three_day_muscle", "muscle_45", "glutes_back", "strength_34", "serious_strength", "meet_prep", "thirty_minute"];
function matchProfile(a) {
  const list = (WANTS.find((w) => w.id === a.want) || WANTS[0]).profiles;
  const notes = [];
  const longest = Number(a.longestRun) || 0;
  let id = a.pick && profileById(a.pick) ? a.pick : list[0];
  const picked = id;
  const name = (x) => profileById(x).name;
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
  const down = { serious_strength: "strength_34", muscle_45: "three_day_muscle", half_marathon: "faster_5k", fitness_test: "lift_run" };
  const need = profileById(id).days[0];
  if (a.days < need && down[id]) {
    notes.push(`${name(id)} needs ${need} days a week. This is the closest plan for ${a.days}.`);
    id = down[id];
  }
  const p = profileById(id);
  if (a.days > p.days[1]) notes.push(`This plan uses ${p.days[1]} days. Keep the others for rest or easy walks.`);
  if (a.minutes < p.minutes[0]) notes.push(`We trimmed sessions to about ${a.minutes} minutes. ${p.minutes[0]} works better.`);
  const near = [picked, ...list, ...p.next].filter((x, i, arr) => x !== id && arr.indexOf(x) === i);
  const wantText = { start: "you're getting started", lose_fat: "you want to lose fat", muscle: "you want to build muscle", strength: "you want to get stronger", run: "you want to run", lift_run: "you want to lift and run", test: "you have a test to pass" };
  const exp = a.want === "run" ? longest > 0 ? `your longest recent run is ${longest} ${longest === 1 ? "mile" : "miles"}` : "you're new to running" : a.experience === "never" ? "you're new to lifting" : a.experience === "some" ? "you've lifted a little" : "you already lift";
  return { id, why: `Because ${wantText[a.want]}, ${exp} and have ${a.days} days a week.`, notes, alternatives: near.slice(0, 2) };
}
var daysApart = (a, b) => {
  const t = (s) => {
    const [y, m, d] = s.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((t(b) - t(a)) / 864e5);
};
function planWeeks(id, o = {}) {
  const p = profileById(id), [lo, hi] = p.weekRange;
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
function defaultConfig(id) {
  const p = profileById(id);
  return { id, days: p.days[0], minutes: p.minutes[1] > 100 ? 60 : Math.round((p.minutes[0] + p.minutes[1]) / 2), weeks: p.weeks, focus: "none", longestRun: id === "half_marathon" ? 6 : id === "first_5k" ? 1 : 3, cardio: "run", test: "military", eventDate: "", gentle: false };
}
function normalizeConfig(raw) {
  const p = profileById(raw && raw.id);
  if (!p) return null;
  const d = defaultConfig(p.id);
  const num = (v, def, lo, hi) => Number.isFinite(Number(v)) && v !== "" && v != null ? clamp(Number(v), lo, hi) : def;
  return {
    id: p.id,
    days: Math.round(num(raw.days, d.days, p.days[0], p.days[1])),
    minutes: Math.round(num(raw.minutes, d.minutes, Math.min(25, p.minutes[0]), Math.max(p.minutes[1], p.id === "half_marathon" ? 120 : 0))),
    weeks: Math.round(num(raw.weeks, d.weeks, p.weekRange[0], p.weekRange[1])),
    focus: FOCUS_OPTIONS.some((f) => f.id === raw.focus) ? raw.focus : "none",
    longestRun: num(raw.longestRun, d.longestRun, 0, 30),
    cardio: raw.cardio === "low" ? "low" : "run",
    test: TEST_TYPES.some((t) => t.id === raw.test) ? raw.test : "military",
    eventDate: /^\d{4}-\d{2}-\d{2}$/.test(String(raw.eventDate || "")) ? String(raw.eventDate) : "",
    gentle: !!raw.gentle
  };
}
function profileForLegacyPlan(planId) {
  const n = planId + 1, sc = (planId >> 1 & 1) === 1, adv = (planId & 1) === 1;
  const band = Math.floor((n - 1) / 16), k = (n - 1) % 16;
  const days = k < 4 ? 3 : k < 8 ? band === 3 ? 3 : 4 : 5;
  const out = (id, focus = "none", cardio = "run") => {
    const p = profileById(id);
    return { id, focus, cardio, days: clamp(days, p.days[0], p.days[1]) };
  };
  const g = sc ? "glutes" : "none";
  switch (band) {
    case 0:
      if (sc) return n === 7 || n === 8 ? out("strength_34", "back") : out("glutes_back");
      return out(n === 2 ? "thirty_minute" : n === 9 || n === 10 || n === 14 ? "serious_strength" : "strength_34");
    case 1:
      if (sc) return [19, 20, 27, 28].includes(n) ? out("glutes_back") : out("lift_run", "none", "low");
      return out(n === 29 ? "fitness_test" : "lift_run");
    case 2:
      return out(adv ? "lean_strong" : "healthy_start", g);
    case 3:
      if (n === 49) return out("first_steps");
      if (n === 50) return out("thirty_minute");
      if (n === 53 || n === 54) return out("three_day_muscle");
      if ([51, 52, 55, 56].includes(n)) return out("glutes_back");
      return out("muscle_45", g);
    case 4:
      return out("first_steps");
    case 5:
      return out(adv ? "meet_prep" : days === 5 ? "serious_strength" : "strength_34");
    case 6:
      return out(n === 97 || n === 99 ? "first_5k" : "faster_5k");
    default:
      return out(adv || n === 125 ? "half_marathon" : "faster_5k");
  }
}
function spacedDays(days, n) {
  const order = (d) => (d + 6) % 7;
  const all = [...new Set(days)].filter((d) => d >= 0 && d <= 6).sort((a, b) => order(a) - order(b));
  if (all.length <= n) return all;
  let best = all.slice(0, n), bestScore = -Infinity;
  const walk = (start, cur) => {
    if (cur.length === n) {
      const pos = cur.map(order), gaps = pos.map((p, i) => i + 1 < n ? pos[i + 1] - p : pos[0] + 7 - p);
      let run2 = 1, longest = 1;
      for (let i = 0; i < n - 1; i++) {
        run2 = gaps[i] === 1 ? run2 + 1 : 1;
        longest = Math.max(longest, run2);
      }
      const score = Math.min(...gaps) * 1e3 - longest * 100 - Math.max(...gaps);
      if (score > bestScore) {
        bestScore = score;
        best = cur;
      }
      return;
    }
    for (let i = start; i < all.length; i++) walk(i + 1, [...cur, all[i]]);
  };
  walk(0, []);
  return best;
}
var DEFAULT_DAYS = { 3: [1, 3, 5], 4: [1, 2, 4, 6], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6] };

// src/core/sync.ts
var SPECIAL = /* @__PURE__ */ new Set(["events", "logs", "_ts"]);
var fingerprint = (key, v) => {
  if (key === "program" && v && typeof v === "object") return JSON.stringify({ ...v, week: void 0 });
  return JSON.stringify(v) ?? "undefined";
};
function fieldPrints(s) {
  const out = {};
  for (const k of Object.keys(s)) if (!SPECIAL.has(k)) out[k] = fingerprint(k, s[k]);
  return out;
}
function stampChanges(s, before, now) {
  const after = fieldPrints(s);
  const ts = s._ts = { ...s._ts || {} };
  for (const k of Object.keys(after)) if (after[k] !== before[k]) ts[k] = Math.max(now, (ts[k] || 0) + 1);
  return after;
}
var eventsOf = (s) => s && Array.isArray(s.events) && s.events.length ? s.events : fromLegacyLogs(s && s.logs || []);
function mergeStates(local, remote, o) {
  const lt = local._ts || {}, rt = remote._ts || {};
  const out = { ...local }, ts = { ...lt };
  for (const k of Object.keys(remote)) {
    if (SPECIAL.has(k)) continue;
    const r = rt[k] ?? (o.remoteAt || 0), l = o.trustLocal ? lt[k] || 0 : -1;
    if (r >= l) {
      out[k] = remote[k];
      ts[k] = r;
    }
  }
  out._ts = ts;
  out.events = mergeEvents(eventsOf(local), eventsOf(remote));
  return out;
}
function eventsByMonth(events, known) {
  const out = {};
  for (const e of events || []) {
    if (!e || !e.id || known.has(e.id)) continue;
    const d = new Date(e.ts), m = Number.isNaN(d.getTime()) || !e.ts ? "undated" : `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    (out[m] || (out[m] = [])).push(e);
  }
  return out;
}
function cloudSettings(s) {
  const out = { ...s };
  delete out.logs;
  delete out.events;
  return JSON.parse(JSON.stringify(out));
}

// src/core/run-steps.ts
var EASY = "Easy. You can speak in full sentences.";
var HARD = "Fast. You can only say a word or two.";
var MID = "Steady. You can say a short sentence.";
var WALK = "Walk and get your breath back.";
var clean = (steps) => steps.map((s) => ({ ...s, sec: s.sec == null ? null : Math.max(1, Math.round(s.sec)) }));
function runPlanFor(rx, z) {
  const sets = Math.max(1, rx.sets || 1), rest = Math.max(0, rx.restSec ?? 90), miles = Math.max(0, rx.miles || 0);
  const plan = (steps, o = {}) => ({ steps: clean(steps), miles, needsDistance: rx.isRun, ...o });
  if (rx.eid === "cooper_test") return plan([
    { kind: "warmup", label: "Warm up", sec: 600, pace: z.easy, cue: EASY },
    { kind: "work", label: "Run as far as you can", sec: 720, cue: "Hard but even. Don't sprint the first minute." },
    { kind: "cooldown", label: "Cool down", sec: 300, cue: WALK }
  ], { testMinutes: 12 });
  if (["mile_test", "fivek_test", "test_run"].includes(rx.eid)) {
    const d = rx.eid === "mile_test" ? 1 : rx.eid === "fivek_test" ? 3.107 : miles || 1.5;
    return plan([
      { kind: "warmup", label: "Warm up", sec: 600, pace: z.easy, cue: EASY },
      { kind: "work", label: `${d === 3.107 ? "5K" : d === 1 ? "1 mile" : `${d} miles`} timed`, sec: null, miles: d, cue: "Hard but even. Press End when you finish the distance." },
      { kind: "cooldown", label: "Cool down", sec: 300, cue: WALK }
    ], { miles: d, testMiles: d });
  }
  if (rx.eid === "run_walk") {
    const total2 = Math.max(1, rx.reps) * 60, m = /Run (\d+) minutes?, walk (\d+)/.exec(rx.reason || "");
    if (!m) return plan([{ kind: "steady", label: "Easy run", sec: total2, cue: "Run if you can still talk. Walk whenever you need to." }]);
    const run2 = Number(m[1]) * 60, walk = Number(m[2]) * 60, steps = [{ kind: "warmup", label: "Walk", sec: Math.min(300, total2 / 4), cue: "Walk to warm up." }];
    let left = total2 - steps[0].sec;
    while (left > 20) {
      const r = Math.min(run2, left);
      steps.push({ kind: "work", label: "Run", sec: r, cue: "Easy pace. You should be able to talk." });
      left -= r;
      const w = Math.min(walk, left);
      if (w > 20) {
        steps.push({ kind: "recover", label: "Walk", sec: w, cue: WALK });
        left -= w;
      }
    }
    return plan(steps);
  }
  if (rx.eid === "intervals" || rx.runType === "intervals" && sets > 1) {
    const distance = rx.eid === "intervals", rep = distance ? rx.target / z.interval >= 0.4 ? 0.5 : 0.25 : 0;
    const work = distance ? rx.target : Math.max(1, rx.reps) * 60;
    const warmMi = distance && miles > sets * rep ? (miles - sets * rep) / 2 : 0;
    const warm = !distance ? 0 : warmMi ? warmMi * z.easy : 600, steps = [];
    if (warm) steps.push({ kind: "warmup", label: "Warm up", sec: warm, miles: warmMi || void 0, pace: z.easy, cue: EASY });
    for (let i = 0; i < sets; i++) {
      steps.push({ kind: "work", label: `${distance ? `${rep === 0.5 ? 800 : 400} m` : "Hard"} \xB7 ${i + 1} of ${sets}`, sec: work, miles: rep || void 0, pace: distance ? z.interval : void 0, cue: HARD });
      if (i < sets - 1 && rest) steps.push({ kind: "recover", label: distance ? "Easy jog" : "Rest", sec: rest, pace: distance ? z.recovery : void 0, cue: "Slow right down before the next one." });
    }
    if (warm) steps.push({ kind: "cooldown", label: "Cool down", sec: warm, miles: warmMi || void 0, pace: z.easy, cue: EASY });
    return plan(steps, distance ? { miles: miles || Math.round((sets * rep + 2 * warm / z.easy) * 10) / 10 } : {});
  }
  const total = Math.max(1, rx.reps) * 60;
  if (rx.runType === "progression") return plan([
    { kind: "steady", label: "Easy start", sec: total * 2 / 3, pace: z.steady, cue: EASY },
    { kind: "work", label: "Finish fast", sec: total / 3, pace: z.tempo, cue: MID }
  ]);
  if (rx.runType === "fartlek") {
    const steps = [];
    for (let left = total; left > 30; left -= 270) {
      steps.push({ kind: "steady", label: "Easy running", sec: Math.min(240, left), pace: z.steady, cue: EASY });
      if (left > 270) steps.push({ kind: "work", label: "Pick it up", sec: 30, pace: z.interval, cue: HARD });
    }
    return plan(steps);
  }
  const by = rx.isRun ? EASY : "Easy to moderate. You can still talk.";
  if (!rx.isRun && sets > 1) {
    const steps = [];
    for (let i = 0; i < sets; i++) {
      steps.push({ kind: "work", label: `Round ${i + 1} of ${sets}`, sec: total, cue: MID });
      if (i < sets - 1 && rest) steps.push({ kind: "recover", label: "Rest", sec: rest, cue: WALK });
    }
    return plan(steps);
  }
  return plan([{ kind: "steady", label: rx.isRun ? "Easy pace" : "Keep moving", sec: total, pace: rx.isRun ? rx.target || void 0 : void 0, cue: by }]);
}
function runOutline(p, pro) {
  const t = (s) => s.sec == null ? "" : s.sec >= 60 && s.sec % 60 === 0 ? `${s.sec / 60} min` : fmtPace(s.sec), out = [];
  const at = (s) => pro && s.pace ? ` at ${fmtPace(s.pace)}/mi` : "";
  const work = p.steps.filter((s) => s.kind === "work"), rec = p.steps.filter((s) => s.kind === "recover");
  let folded = false;
  for (const s of p.steps) {
    if (work.length > 1 && (s.kind === "work" || s.kind === "recover")) {
      if (folded) continue;
      folded = true;
      const w = work[0], name = w.label.replace(/ · \d+ of \d+$/, "").replace(/^Round \d+ of \d+$/, "Round");
      out.push(`${work.length} \xD7 ${name}, ${t(w)}${at(w)}${rec.length ? `, with ${t(rec[0])} ${rec[0].label.toLowerCase()} between` : ""}`);
    } else if (!(folded && s.kind === "steady")) out.push(`${s.label}${t(s) ? `, ${t(s)}` : ""}${at(s)}`);
  }
  return out;
}
var startClock = (now) => ({ step: 0, stepStart: now, pausedAt: null, spent: [] });
var isRunOver = (p, c) => c.step >= p.steps.length;
function advanceClock(p, c, now) {
  if (c.pausedAt != null) return c;
  let { step, stepStart } = c;
  const spent = c.spent.slice();
  while (step < p.steps.length) {
    const sec = p.steps[step].sec;
    if (sec == null || now - stepStart < sec * 1e3) break;
    spent.push(sec);
    stepStart += sec * 1e3;
    step++;
  }
  return step === c.step ? c : { ...c, step, stepStart, spent };
}
function endStep(p, c, now) {
  if (isRunOver(p, c)) return c;
  const at = c.pausedAt ?? now;
  return { step: c.step + 1, stepStart: now, pausedAt: null, spent: [...c.spent, Math.max(0, (at - c.stepStart) / 1e3)] };
}
var pauseClock = (c, now) => c.pausedAt == null ? { ...c, pausedAt: now } : c;
var resumeClock = (c, now) => c.pausedAt == null ? c : { ...c, stepStart: c.stepStart + (now - c.pausedAt), pausedAt: null };
function stopClock(p, c, now) {
  return isRunOver(p, c) ? c : { ...endStep(p, c, now), step: p.steps.length };
}
function clockReading(p, c, now) {
  const at = c.pausedAt ?? now, s = p.steps[c.step], done = c.spent.reduce((t, x) => t + x, 0);
  const inStep = s ? Math.max(0, (at - c.stepStart) / 1e3) : 0;
  return { inStep, left: s && s.sec != null ? Math.max(0, s.sec - inStep) : null, total: done + inStep };
}
function runResult(p, c) {
  const seconds = Math.round(c.spent.reduce((t, x) => t + x, 0));
  const planned = p.steps.reduce((t, s, i) => t + (s.sec ?? c.spent[i] ?? 0), 0);
  let workDone = 0, testSeconds = 0;
  p.steps.forEach((s, i) => {
    if (s.kind === "work" && (c.spent[i] || 0) > 0) {
      if (s.sec == null || c.spent[i] >= s.sec * 0.8) workDone++;
      if (s.sec == null) testSeconds = Math.round(c.spent[i]);
    }
  });
  const share = planned > 0 ? Math.min(1, seconds / planned) : 1;
  const miles = p.testMinutes ? 0 : p.testMiles ? p.testMiles : Math.round(p.miles * share * 100) / 100;
  const forPace = p.testMiles ? testSeconds : seconds;
  return { seconds, miles, pace: miles > 0 && forPace > 0 ? Math.round(forPace / miles) : 0, workDone, testSeconds };
}
var plausiblePace = (secPerMile) => secPerMile >= 210 && secPerMile <= 2400;

// src/core/progress.ts
var r1 = (n) => Math.round(n * 10) / 10;
function liftTrend(logs, names) {
  const by = {};
  for (const l of logs) {
    if (!names.includes(String(l.exercise))) continue;
    const w = Number(l.aW) || 0, r = Number(l.aR) || 0;
    if (w > 0 && r > 0) by[String(l.date)] = Math.max(by[String(l.date)] || 0, epley(w, r));
  }
  return Object.keys(by).sort().map((date) => ({ date, value: by[date] }));
}
function trendOf(points, today) {
  if (!points.length) return { now: 0, perWeek: null, pct: null, weeks: 0, need: 3 };
  const last = points[points.length - 1];
  const recent = points.filter((p) => daysBetween(p.date, last.date) <= 28);
  const now = Math.max(...recent.map((p) => p.value));
  const win = points.filter((p) => daysBetween(p.date, today) <= 56);
  const span = win.length ? daysBetween(win[0].date, win[win.length - 1].date) : 0;
  if (win.length < 3 || span < 13) return { now, perWeek: null, pct: null, weeks: 0, need: Math.max(1, 3 - win.length) };
  const xs = win.map((p) => daysBetween(win[0].date, p.date) / 7), mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = win.reduce((a, p) => a + p.value, 0) / win.length;
  const slope = xs.reduce((t, x, i) => t + (x - mx) * (win[i].value - my), 0) / xs.reduce((t, x) => t + (x - mx) ** 2, 0);
  const start = my + slope * (0 - mx), end = my + slope * (span / 7 - mx);
  return { now, perWeek: slope, pct: start > 0 ? Math.round((end - start) / start * 100) : null, weeks: Math.max(1, Math.round(span / 7)), need: 0 };
}
function forecast(t, target, today, lowerIsBetter = false) {
  if (!(target > 0) || !(t.now > 0)) return { state: "unknown" };
  const gap = target - t.now;
  if (lowerIsBetter ? gap >= 0 : gap <= 0) return { state: "reached" };
  if (t.perWeek == null) return { state: "unknown" };
  if (Math.abs(t.perWeek) < t.now * 1e-3) return { state: "flat" };
  if (Math.sign(t.perWeek) !== Math.sign(gap)) return { state: "away" };
  const weeks = Math.ceil(gap / t.perWeek);
  if (weeks > 52) return { state: "far" };
  return { state: "date", weeks, date: addDaysIso(today, weeks * 7) };
}
function runWeeks(logs, isRun, milesOf, today, count = 8) {
  const from = addDaysIso(weekStart(today, 1), -(count - 1) * 7), out = [], sum = {};
  for (const l of logs) {
    const d = String(l.date);
    if (d < from || d > today || !isRun(String(l.exercise))) continue;
    const mi = milesOf(l), k = weekStart(d, 1), s = sum[k] = sum[k] || [0, 0, 0];
    s[0] += mi;
    const kind = String(l.runType || "workout"), pace = Number(l.aW) || 0;
    if (kind === "workout" && mi > 0 && plausiblePace(pace)) {
      s[1] += mi;
      s[2] += mi * pace;
    }
  }
  for (let i = 0; i < count; i++) {
    const week = addDaysIso(from, i * 7), s = sum[week] || [0, 0, 0];
    out.push({ week, miles: r1(s[0]), pace: s[1] ? Math.round(s[2] / s[1]) : 0 });
  }
  return out;
}
function trainingWeeks(logs, today, count = 8) {
  const from = addDaysIso(weekStart(today, 1), -(count - 1) * 7), by = {};
  for (const l of logs) {
    const d = String(l.date);
    if (d >= from && d <= today) (by[weekStart(d, 1)] = by[weekStart(d, 1)] || /* @__PURE__ */ new Set()).add(d);
  }
  return Array.from({ length: count }, (_, i) => {
    const week = addDaysIso(from, i * 7);
    return { week, days: by[week] ? by[week].size : 0 };
  });
}
function longestWeekRun(logs) {
  const weeks = [...new Set(logs.map((l) => weekStart(String(l.date), 1)))].sort();
  let best = 0, run2 = 0;
  weeks.forEach((w, i) => {
    run2 = i && daysBetween(weeks[i - 1], w) === 7 ? run2 + 1 : 1;
    best = Math.max(best, run2);
  });
  return best;
}
function progressAnswer(subjects, sessions) {
  const gain = (s) => (s.trend.pct || 0) * (s.lowerIsBetter ? -1 : 1);
  const known = subjects.filter((s) => s.trend.pct != null);
  const say = (s) => {
    const p = Math.abs(s.trend.pct || 0);
    return s.lowerIsBetter ? `${s.name} is ${p}% ${gain(s) > 0 ? "faster" : "slower"}` : `${s.name} is ${gain(s) > 0 ? "up" : "down"} ${p}%`;
  };
  if (!known.length) {
    const need = subjects.length ? Math.min(...subjects.map((s) => s.trend.need)) : 3;
    if (!sessions) return { tone: "wait", text: "Your progress starts with one workout.", detail: "Log a few and this page will tell you if you're improving." };
    return { tone: "wait", text: "Too early to say.", detail: need > 0 ? `${need} more session${need === 1 ? "" : "s"} of the same lift or run will show a trend.` : "Keep going for two weeks to see a trend." };
  }
  const best = known.slice().sort((a, b) => gain(b) - gain(a))[0], lead = gain(known[0]) >= 1 ? known[0] : best, down = known.filter((s) => gain(s) <= -3);
  const inWeeks = (s) => ` in ${s.trend.weeks} week${s.trend.weeks === 1 ? "" : "s"}`;
  if (gain(lead) >= 1) return { tone: "up", text: `Yes. ${say(lead)}${inWeeks(lead)}.`, detail: down.length ? `${say(down[0])}.` : "" };
  if (down.length) return { tone: "down", text: `Not right now. ${say(down[0])}${inWeeks(down[0])}.`, detail: "Lighter weeks, poor sleep and missed sessions can all do this." };
  return { tone: "flat", text: `Holding steady over ${known[0].trend.weeks} weeks.`, detail: "Nothing has moved much either way." };
}

// src/core/repairs.ts
var REP_MILES = { "Interval Run": 0.25, "800m Repeats": 0.5 };
var localDay = (ms) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
var savedOn = (id) => {
  const m = /^log_(\d{13})_/.exec(id);
  return m ? localDay(Number(m[1])) : "";
};
function findRepairs(logs, today, kept = []) {
  const keep = new Set(kept), out = {};
  for (const l of logs) {
    const id = String(l.id || ""), date = String(l.date || ""), ex = String(l.exercise), w = Number(l.aW) || 0;
    if (!id || !date || keep.has(id)) continue;
    const saved = savedOn(id), ahead = date > today || saved && date > saved;
    if (ahead) {
      const to = saved && saved <= today && saved < date ? saved : today, key = `date:${date}:${to}`;
      const r = out[key] || (out[key] = { kind: "date", key, date, ids: [], to });
      r.ids.push(id);
      continue;
    }
    const rep = REP_MILES[ex], fixed = Math.round(w / (rep || 1));
    if (rep && w >= 40 && w < 210 && !(Number(l.aDist) > 0) && fixed >= 210 && fixed <= 1200) {
      const key = `pace:${date}:${ex}`, r = out[key] || (out[key] = { kind: "pace", key, date, exercise: ex, ids: [], from: [], to: [], repMiles: rep });
      if (r.kind === "pace") {
        r.ids.push(id);
        r.from.push(w);
        r.to.push(fixed);
      }
    }
  }
  return Object.values(out).sort((a, b) => a.date < b.date ? 1 : -1);
}
var repairedRep = (secPerRep, repMiles) => ({ aW: Math.round(secPerRep / repMiles), aR: Math.round(secPerRep / 60 * 100) / 100, aDist: repMiles });

// src/core/health.ts
var MIN = 6e4;
function readDate(raw) {
  const s = raw.trim().replace(/[\u202f\u00a0]/g, " ");
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return Date.parse(s.replace(/([+-]\d{2})(\d{2})$/, "$1:$2"));
  return Date.parse(s.replace(/ at /i, " ").replace(/^(\w+day), /i, ""));
}
function readNumber(raw) {
  const m = raw.replace(/[\u202f\u00a0’']/g, "").match(/-?\d[\d.,]*/);
  if (!m) return NaN;
  let n = m[0];
  const dot = n.lastIndexOf("."), comma = n.lastIndexOf(",");
  if (dot >= 0 && comma >= 0) n = dot > comma ? n.replace(/,/g, "") : n.replace(/\./g, "").replace(",", ".");
  else if (comma >= 0) n = /^-?\d{1,3}(,\d{3})+$/.test(n) ? n.replace(/,/g, "") : n.replace(",", ".");
  return Number(n);
}
function readHealth(text) {
  const lines = String(text || "").split(/\r?\n/);
  if (!/^\s*HYBRID HEALTH 1\s*$/.test(lines[0] || "")) return null;
  const part = {};
  let key = "";
  for (const l of lines.slice(1)) {
    const h = l.match(/^#([a-z]+(?:\.[a-z]+)?)\s*$/);
    if (h) part[key = h[1]] = [];
    else if (key && l.trim()) part[key].push(l.trim());
  }
  const col = (k) => part[k] || [], missing = [];
  const now = readDate(col("now")[0] || "");
  const amounts = (k) => {
    const s = col(`${k}.start`), e = col(`${k}.end`), v2 = col(`${k}.value`), src = col(`${k}.source`), unit = col(`${k}.unit`);
    if (!s.length || s.length !== v2.length || s.length !== e.length) {
      missing.push(k);
      return [];
    }
    return s.map((x, i) => ({
      s: readDate(x),
      e: readDate(e[i]),
      src: src.length === s.length ? src[i] : "",
      v: readNumber(v2[i]) * (/^kj$/i.test((unit.length === s.length ? unit[i] : unit[0]) || "") ? 1 / 4.184 : 1)
    })).filter((r) => r.e >= r.s && r.v >= 0);
  };
  const t = col("hr.start"), v = col("hr.value");
  let hr = [];
  if (!t.length || t.length !== v.length) missing.push("hr");
  else {
    hr = t.map((x, i) => ({ t: readDate(x), v: readNumber(v[i]) })).filter((p) => p.t > 0 && p.v > 0);
    if (hr.length && hr.every((p) => p.v < 5)) hr = hr.map((p) => ({ t: p.t, v: p.v * 60 }));
    hr = hr.filter((p) => p.v >= 25 && p.v <= 250).sort((a, b) => a.t - b.t);
  }
  return { now: now > 0 ? now : Date.now(), hr, cal: withoutDoubles(amounts("cal")), steps: withoutDoubles(amounts("steps")), missing };
}
function withoutDoubles(rows) {
  const by = /* @__PURE__ */ new Map();
  for (const r of rows) {
    const l = by.get(r.src);
    if (l) l.push(r);
    else by.set(r.src, [r]);
  }
  const rank = (src) => /watch/i.test(src) ? 0 : /iphone|ipad/i.test(src) ? 2 : 1, sum = (l) => l.reduce((t, r) => t + r.v, 0);
  const layers = [...by].sort((a, b) => rank(a[0]) - rank(b[0]) || sum(b[1]) - sum(a[1])).map(([, l]) => l);
  const out = [];
  let taken = [];
  for (const mine of layers) {
    const free = mine.filter((r) => {
      let lo = 0, hi = taken.length;
      while (lo < hi) {
        const m = lo + hi >> 1;
        if (taken[m][1] > r.s) hi = m;
        else lo = m + 1;
      }
      return !(lo < taken.length && taken[lo][0] < Math.max(r.e, r.s + 1));
    });
    out.push(...free);
    const all = [...taken, ...free.map((r) => [r.s, r.e])].sort((a, b) => a[0] - b[0]);
    taken = [];
    for (const [s, e] of all) {
      const l = taken[taken.length - 1];
      if (l && s <= l[1]) l[1] = Math.max(l[1], e);
      else taken.push([s, e]);
    }
  }
  return out.sort((a, b) => a.s - b.s);
}
function sumBetween(rows, from, to) {
  return rows.reduce((t, r) => {
    if (r.e === r.s) return t + (r.s >= from && r.s < to ? r.v : 0);
    const inside = Math.min(r.e, to) - Math.max(r.s, from);
    return inside > 0 ? t + r.v * inside / (r.e - r.s) : t;
  }, 0);
}
function pulseStats(p) {
  let sum = 0, w = 0;
  p.forEach((x, i) => {
    const d = i + 1 < p.length ? Math.min(MIN, Math.max(1, p[i + 1].t - x.t)) : 5e3;
    sum += x.v * d;
    w += d;
  });
  return { avg: Math.round(sum / w), max: Math.round(Math.max(...p.map((x) => x.v))) };
}
function findWorkouts(h, dateOf, logged = {}) {
  const make = (p, start, end, rough) => ({ date: dateOf(start), start, end, min: Math.max(1, Math.round((end - start) / MIN)), ...pulseStats(p), cal: Math.round(sumBetween(h.cal, start, end)), ...rough ? { rough } : {} });
  const runs = [];
  for (const p of h.hr) {
    const r = runs[runs.length - 1];
    if (r && p.t - r[r.length - 1].t <= MIN) r.push(p);
    else runs.push([p]);
  }
  const dense = runs.filter((r) => {
    const span = r[r.length - 1].t - r[0].t;
    return span >= 9e4 && span / (r.length - 1) <= 2e4;
  });
  const whole = [];
  for (const r of dense) {
    const l = whole[whole.length - 1];
    if (l && r[0].t - l[l.length - 1].t <= 4 * MIN) l.push(...r);
    else whole.push([...r]);
  }
  const out = whole.filter((r) => r[r.length - 1].t - r[0].t >= 5 * MIN).map((r) => make(r, r[0].t, r[r.length - 1].t));
  for (const [date, times] of Object.entries(logged)) {
    const at = times.filter((x) => x > 0).sort((a, b) => a - b);
    if (at.length < 2 || out.some((w) => w.date === date)) continue;
    const s = at[0], e = at[at.length - 1], p = h.hr.filter((x) => x.t >= s && x.t <= e);
    if (e - s >= 5 * MIN && e - s <= 240 * MIN && p.length >= 3) out.push({ ...make(p, s, e, true), date });
  }
  return out.sort((a, b) => a.start - b.start);
}
function mergeWorkouts(saved, fresh) {
  let out = [...saved];
  for (const w of fresh) {
    const same = out.filter((x) => x.start < w.end && w.start < x.end);
    if (same.some((x) => !x.rough && (w.rough || x.min > w.min))) continue;
    out = out.filter((x) => !same.includes(x)).concat(w);
  }
  return out.sort((a, b) => a.start - b.start);
}

// src/core/watch.ts
function watchView(plan, logs, today) {
  if (!plan || !plan.days) return { state: "none" };
  const day = plan.days[today];
  if (!day) return { state: "stale" };
  if (!day.exs.length) return { state: "rest" };
  const rows = day.exs.map((x) => {
    const mine = logs.filter((l2) => l2.date === today && l2.exercise === x.name), l = mine[mine.length - 1];
    return { ...x, done: mine.reduce((t, r) => t + (Number(r.aS) || 1), 0), last: l ? { reps: Number(l.aR) || 0, lb: Number(l.aW) || 0 } : null, ids: mine.map((r) => String(r.id)) };
  });
  return { state: "day", title: day.title, rows, next: rows.findIndex((r) => !r.phone && r.done < r.sets) };
}
function watchLog(x, week, date, id, reps, lb, feel) {
  return { id, date, week, exercise: x.name, tS: x.sets, tR: x.reps, tW: x.lb, aS: 1, aR: reps, aW: lb, liftFeel: feel, outcome: feel, score: 1 };
}

// src/core/plates.ts
var KG_TO_LB = 2.2046226;
var simpler = (a, b) => {
  if (a.count !== b.count) return a.count < b.count;
  for (let i = 0; i < a.n.length; i++) if (a.n[i] !== b.n[i]) return a.n[i] > b.n[i];
  return false;
};
function stacks(s) {
  const own = s.plates.map((p) => ({ u: Math.round(Number(p.w) * 100) || 0, pairs: Math.max(0, Math.floor(Number(p.pairs) || 0)) })).filter((p) => p.u > 0 && p.pairs > 0).sort((a, b) => b.u - a.u);
  const best = /* @__PURE__ */ new Map([[0, { count: 0, n: own.map(() => 0) }]]);
  own.forEach((p, i) => {
    for (const [sum, st] of [...best]) {
      for (let k = 1; k <= p.pairs; k++) {
        const n = st.n.slice();
        n[i] = k;
        const next = { count: st.count + k, n }, cur = best.get(sum + k * p.u);
        if (!cur || simpler(next, cur)) best.set(sum + k * p.u, next);
      }
    }
  });
  return { sizes: own.map((p) => p.u / 100), best };
}
var barOf = (s) => Number(s.barLb) || 45;
var totalOf = (s, side) => barOf(s) + 2 * (side / 100) * (s.plateUnit === "kg" ? KG_TO_LB : 1);
var fits = (s, total) => !(Number(s.capLb) > 0) || total <= Number(s.capLb) + 1e-6;
var tenth = (x) => Math.round(x * 10) / 10;
function loadBar(targetLb, s) {
  const { sizes, best } = stacks(s);
  let pick = 0, off = Infinity;
  for (const side of [...best.keys()].sort((a, b) => a - b)) {
    const t = totalOf(s, side), d = Math.abs(t - targetLb);
    if (fits(s, t) && d < off - 1e-6) {
      off = d;
      pick = side;
    }
  }
  const n = best.get(pick).n, totalLb = tenth(totalOf(s, pick));
  return { plates: sizes.map((w, i) => ({ w, n: n[i] })).filter((p) => p.n > 0), unit: s.plateUnit, barLb: barOf(s), totalLb, exact: Math.abs(totalLb - targetLb) <= 0.35 };
}
function barLadder(s) {
  return [...stacks(s).best.keys()].sort((a, b) => a - b).map((side) => totalOf(s, side)).filter((t) => fits(s, t)).map(tenth);
}
var GYM_BAR = {
  lb: { barLb: 45, plateUnit: "lb", plates: [{ w: 45, pairs: 9 }, { w: 35, pairs: 1 }, { w: 25, pairs: 1 }, { w: 10, pairs: 2 }, { w: 5, pairs: 1 }, { w: 2.5, pairs: 1 }] },
  kg: { barLb: 20 * KG_TO_LB, plateUnit: "kg", plates: [{ w: 25, pairs: 8 }, { w: 20, pairs: 1 }, { w: 15, pairs: 1 }, { w: 10, pairs: 1 }, { w: 5, pairs: 1 }, { w: 2.5, pairs: 1 }, { w: 1.25, pairs: 1 }] }
};
export {
  AB_TEMPLATES,
  ALL_EQUIPMENT,
  ALL_GOALS,
  BASE_GOALS,
  DEFAULT_CODE_TTL_MS,
  DEFAULT_DAYS,
  DOW_LABELS,
  FOCUS_OPTIONS,
  GYM_BAR,
  JOIN_CODE_ALPHABET,
  KG_TO_LB,
  PARTNER_COMPOUNDS,
  PATTERN,
  PRIMARY,
  PROFILES,
  TEST_TYPES,
  VIBE_SCHEMES,
  WANTS,
  abTemplateById,
  accessoriesFor,
  accessoryReps,
  accessoryRx,
  addDaysIso,
  addGymBuddy,
  advanceClock,
  advanceTurn,
  allReady,
  barLadder,
  benchmarkWorkout,
  bestPlanId,
  boardStatus,
  buildAbFinisher,
  buildJointPlan,
  buildSession,
  buildSharedLiftPlan,
  calendarBlockWeek,
  calibrationToMax,
  canDo,
  canPerform,
  canTransition,
  capLoad,
  clockReading,
  cloudSettings,
  codeRecord,
  cooperVo2max,
  createInMemoryBackend,
  daysBetween,
  defaultConfig,
  defaultPlacement,
  deloadWeeks,
  detectPlateau,
  doubleProgression,
  dowOf,
  e1rmSeries,
  editedLogEvent,
  endStep,
  epley,
  equipmentSet,
  estimateMaxFromBodyweight,
  eventToLog,
  eventsByMonth,
  eventsOf,
  exerciseGear,
  exerciseMinutes,
  exerciseNeeds,
  fartlek,
  fieldPrints,
  findRepairs,
  findWorkouts,
  firstFiveK,
  fitEid,
  fitScore,
  fmtPace,
  forecast,
  fromLegacyLogs,
  fsMerge,
  goalFromFocus,
  hasGymBuddy,
  heartbeat,
  hiitSession,
  hostCreateSession,
  intervalSession,
  isCodeExpired,
  isDeloadWeek,
  isHardRun,
  isHeavyLegs,
  isOnline,
  isRunOver,
  isValidJoinCode,
  joinByCode,
  joinHash,
  jointLiftsFromMap,
  latestBenchmark,
  liftKeyForName,
  liftTrend,
  loadBar,
  logSharedSet,
  longRun,
  longRunMiles,
  longestWeekRun,
  makeInvite,
  makeJoinCode,
  matchProfile,
  mergeEvents,
  mergeLogSets,
  mergeSession,
  mergeStates,
  mergeWorkouts,
  mindfulRun,
  mockTestWeeks,
  needsCalibration,
  newPartnerSession,
  normalizeConfig,
  normalizeJoinCode,
  overridesFromBoard,
  paceZonesFromBenchmark,
  parseJoinHash,
  parseSlot,
  participantCount,
  participantFromUser,
  pauseClock,
  peakIsMaxTest,
  phaseLabel,
  phaseRepsFor,
  phaseSetsFor,
  planWeeks,
  plausiblePace,
  profileById,
  profileForLegacyPlan,
  progressAnswer,
  progressionRun,
  progressiveDistance,
  projectLogs,
  projectWeeksToGoal,
  publishJointRx,
  qrMatrix,
  qrSvg,
  rankPlans,
  readDate,
  readHealth,
  readNumber,
  recentBestE1RM,
  recoveryRun,
  reedSolomon,
  removeGymBuddy,
  repairedRep,
  resolveAbRx,
  resolveJointRx,
  resolveMax,
  resumeClock,
  roundToIncrement,
  runOutline,
  runPlanFor,
  runResult,
  runWeeks,
  scaleLoad,
  scorePlan,
  selectAbTemplate,
  sessionMinutes,
  setDeletedEvent,
  setLoggedFromLog,
  setReady,
  setReadyRemote,
  setSharedBlock,
  slotKey,
  spacedDays,
  stampChanges,
  startClock,
  steadyRun,
  stopClock,
  substituteEid,
  suggestSharedLifts,
  sumBetween,
  swapLoad,
  taperWeeks,
  thresholdPaceFromBenchmark,
  toEmbedUrl,
  toggleJointLift,
  touchPresence,
  trainingWeeks,
  transition,
  trendOf,
  warmupSets,
  warmupText,
  watchLog,
  watchView,
  weekDates,
  weekFromAnchor,
  weekInfo,
  weekSlots,
  weekStart,
  whyPlan,
  withParticipant,
  withoutDoubles,
  wkFactorFor,
  workingMax
};
