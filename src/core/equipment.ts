import type { Equipment, EquipmentInput } from "./types";

export const ALL_EQUIPMENT: Equipment[] = [
  "barbell",
  "dumbbell",
  "kettlebell",
  "machine",
  "bands",
  "pullup_bar",
  "bench",
  "rack", "cable", "treadmill", "bike", "rower", "dip_bars", "box", "jump_rope", "medball",
  "bodyweight",
];

/** Lists saved before racks, cables and cardio machines were asked about. */
const IMPLIED: Record<string, Equipment[]> = {
  barbell: ["rack"],
  machine: ["cable", "treadmill", "bike", "rower", "dip_bars", "box", "jump_rope", "medball"],
};

/** Normalize a stored equipment value (inventory or legacy string) → Set. */
export function equipmentSet(equip: EquipmentInput): Set<string> {
  if (Array.isArray(equip)) {
    const s = new Set<string>(equip);
    s.add("bodyweight"); // always available
    if (!s.delete("exact")) for (const k of [...s]) for (const i of IMPLIED[k] || []) s.add(i);
    return s;
  }
  if (equip === "home") return new Set(["dumbbell", "bands", "bodyweight"]);
  if (equip === "minimal" || equip === "none") return new Set(["bodyweight"]);
  // "gym" / unknown → full access
  return new Set(ALL_EQUIPMENT);
}

/** What to do instead, best match first. Options without the gear are skipped,
 *  and each one's own list is tried next, so every chain ends on the floor. */
const INSTEAD: Record<string, string> = {
  // push
  bench: "db_bench machine_chest_press floor_press db_floor_press pushup",
  paused_bench: "db_bench machine_chest_press floor_press db_floor_press pushup",
  db_bench: "db_floor_press machine_chest_press pushup",
  machine_chest_press: "db_bench db_floor_press pushup",
  floor_press: "db_floor_press pushup", db_floor_press: "pushup",
  incline_db: "db_floor_press machine_chest_press decline_pushup",
  cgbench: "floor_press tricep_pushdown db_floor_press band_pressdown diamond_pushup",
  cable_fly: "pec_deck decline_pushup", pec_deck: "cable_fly decline_pushup",
  dip: "tricep_pushdown band_pressdown diamond_pushup",
  ohp: "bb_ohp pike_pushup", bb_ohp: "ohp pike_pushup", arnold_press: "ohp bb_ohp pike_pushup",
  pushup: "decline_pushup", decline_pushup: "pushup diamond_pushup", diamond_pushup: "pushup", pike_pushup: "decline_pushup",
  // shoulders and arms
  lat_raise: "band_lat_raise floor_y_raise", band_lat_raise: "floor_y_raise", champagne: "lat_raise floor_y_raise",
  rear_delt_fly: "face_pull floor_y_raise", face_pull: "rear_delt_fly floor_y_raise", cross_press: "band_row floor_y_raise",
  floor_y_raise: "prone_pulldown",
  db_curl: "bb_curl cable_curl band_curl backpack_curl", hammer_curl: "bb_curl cable_curl band_curl backpack_curl",
  bb_curl: "db_curl cable_curl band_curl backpack_curl", cable_curl: "db_curl bb_curl band_curl backpack_curl", band_curl: "backpack_curl",
  tricep_pushdown: "overhead_ext band_pressdown diamond_pushup", overhead_ext: "tricep_pushdown band_pressdown diamond_pushup",
  skullcrusher: "overhead_ext tricep_pushdown band_pressdown diamond_pushup", band_pressdown: "diamond_pushup",
  // squat and lunge
  squat: "leg_press goblet_squat split_squat air_squat", paused_squat: "front_squat goblet_squat leg_press split_squat",
  front_squat: "goblet_squat leg_press split_squat", goblet_squat: "split_squat air_squat",
  leg_press: "goblet_squat bss split_squat", hack_squat: "leg_press goblet_squat split_squat", leg_ext: "step_up split_squat air_squat",
  bss: "split_squat", lunge: "split_squat", step_up: "split_squat", split_squat: "air_squat", air_squat: "split_squat",
  wall_ball: "goblet_squat air_squat", box_jump: "air_squat",
  // hinge, glutes and calves
  deadlift: "db_rdl kb_swing single_leg_bridge", rdl: "db_rdl kb_swing single_leg_bridge", db_rdl: "kb_swing single_leg_bridge",
  kb_swing: "db_rdl single_leg_bridge", back_extension: "db_rdl single_leg_bridge", leg_curl: "db_rdl single_leg_bridge",
  bb_hip_thrust: "hip_thrust single_leg_bridge", hip_thrust: "single_leg_bridge",
  single_leg_bridge: "glute_bridge", glute_bridge: "single_leg_bridge donkey_kick",
  hip_abduction: "clamshell side_leg_raise", clamshell: "side_leg_raise", side_leg_raise: "fire_hydrant", calf_raise: "bw_calf_raise",
  // pull
  row: "db_row seated_cable_row band_row inverted_row backpack_row", seated_cable_row: "db_row row band_row inverted_row backpack_row",
  chest_supported_row: "db_row seated_cable_row band_row inverted_row backpack_row", db_row: "band_row row inverted_row backpack_row",
  band_row: "inverted_row backpack_row", inverted_row: "band_row backpack_row", backpack_row: "prone_pulldown",
  pullup: "lat_pulldown chinup band_pulldown prone_pulldown", chinup: "pullup lat_pulldown band_pulldown prone_pulldown",
  lat_pulldown: "band_pulldown pullup prone_pulldown", band_pulldown: "prone_pulldown", prone_pulldown: "floor_y_raise", shrug: "farmer backpack_row",
  // core and carries
  hanging_leg_raise: "toe_tap", cable_crunch: "situp", db_leg_raise: "toe_tap", kb_around: "russian_twist",
  farmer: "suitcase side_plank", suitcase: "farmer side_plank", sandbag_carry: "farmer side_plank", drag: "sandbag_carry side_plank",
  toe_tap: "plank", side_plank: "plank", russian_twist: "situp", situp: "toe_tap",
  // cardio
  row_erg: "bike_erg incline_walk brisk_walk", bike_erg: "row_erg incline_walk brisk_walk",
  incline_walk: "easy_bike brisk_walk", easy_bike: "incline_walk brisk_walk", jump_rope: "mountain_climber", medball_circuit: "mountain_climber",
};

/** Equipment an exercise needs (anything not listed is bodyweight). */
const EX_EQUIP: Record<string, Equipment> = {
  bench: "barbell", cgbench: "barbell", squat: "barbell", deadlift: "barbell",
  rdl: "barbell", row: "barbell", ohp: "dumbbell", incline_db: "dumbbell",
  dip: "bodyweight", farmer: "dumbbell", lunge: "dumbbell", bss: "dumbbell",
  lat_raise: "dumbbell", pullup: "pullup_bar", face_pull: "bands",
  // Wave 2 catalog
  front_squat: "barbell", goblet_squat: "dumbbell", leg_press: "machine", hack_squat: "machine",
  leg_ext: "machine", leg_curl: "machine", calf_raise: "machine", step_up: "dumbbell",
  glute_bridge: "bodyweight", bb_hip_thrust: "barbell", kb_swing: "kettlebell",
  lat_pulldown: "machine", seated_cable_row: "machine", chest_supported_row: "dumbbell",
  inverted_row: "bodyweight", chinup: "pullup_bar", shrug: "dumbbell",
  machine_chest_press: "machine", cable_fly: "machine", pec_deck: "machine",
  pike_pushup: "bodyweight", decline_pushup: "bodyweight", diamond_pushup: "bodyweight",
  bb_ohp: "barbell", arnold_press: "dumbbell", rear_delt_fly: "dumbbell",
  bb_curl: "barbell", db_curl: "dumbbell", hammer_curl: "dumbbell", cable_curl: "machine",
  tricep_pushdown: "machine", skullcrusher: "barbell", overhead_ext: "dumbbell",
  hanging_leg_raise: "pullup_bar", cable_crunch: "machine", russian_twist: "bodyweight",
  side_plank: "bodyweight", mountain_climber: "bodyweight",
  row_erg: "machine", bike_erg: "machine", jump_rope: "bodyweight", box_jump: "bodyweight", wall_ball: "machine",
  // Sculpt / 28-day catalog. These need an implement but were never mapped, so
  // exerciseNeeds() read them as bodyweight — they survived an "I don't have
  // dumbbells" filter and skipped load tracking. SUBS already treats champagne
  // as the bands option for ohp and hip_thrust as the dumbbell option for rdl.
  db_leg_raise: "dumbbell", cross_press: "dumbbell", suitcase: "dumbbell",
  kb_around: "kettlebell", hip_thrust: "dumbbell",
  clamshell: "bands", champagne: "bands",
  // Training-profile catalog
  paused_bench: "barbell", paused_squat: "barbell", db_bench: "dumbbell", db_rdl: "dumbbell", db_row: "dumbbell",
  hip_abduction: "machine", back_extension: "machine", band_row: "bands", band_pulldown: "bands",
  floor_press: "barbell", db_floor_press: "dumbbell",
  band_curl: "bands", band_lat_raise: "bands", band_pressdown: "bands",
  incline_walk: "machine", easy_bike: "machine", sandbag_carry: "dumbbell", drag: "machine",
};

export function exerciseNeeds(eid: string): Equipment {
  return EX_EQUIP[eid] || "bodyweight";
}

/** Everything an exercise takes, when that is more or other than exerciseNeeds()
 *  says. "a|b" means either will do. */
const GEAR: Record<string, string[]> = {
  bench: ["barbell", "bench", "rack"], paused_bench: ["barbell", "bench", "rack"], cgbench: ["barbell", "bench", "rack"],
  squat: ["barbell", "rack"], paused_squat: ["barbell", "rack"], front_squat: ["barbell", "rack"], bb_hip_thrust: ["barbell", "bench"],
  incline_db: ["dumbbell", "bench"], db_bench: ["dumbbell", "bench"], chest_supported_row: ["dumbbell", "bench"],
  db_floor_press: ["dumbbell|kettlebell"], goblet_squat: ["dumbbell|kettlebell"], db_row: ["dumbbell|kettlebell"], hip_thrust: ["dumbbell|kettlebell"],
  bss: ["dumbbell|kettlebell"], lunge: ["dumbbell|kettlebell"], step_up: ["dumbbell|kettlebell"],
  farmer: ["dumbbell|kettlebell"], suitcase: ["dumbbell|kettlebell"], shrug: ["dumbbell|kettlebell"], sandbag_carry: ["dumbbell|kettlebell"],
  lat_pulldown: ["cable"], seated_cable_row: ["cable"], cable_fly: ["cable"], cable_curl: ["cable"], tricep_pushdown: ["cable"], cable_crunch: ["cable"],
  row_erg: ["rower"], bike_erg: ["bike"], easy_bike: ["bike"], incline_walk: ["treadmill"], wall_ball: ["medball"],
  dip: ["dip_bars"], inverted_row: ["rack"], box_jump: ["box"], jump_rope: ["jump_rope"], medball_circuit: ["medball"],
};

export function exerciseGear(eid: string): string[] {
  const n = exerciseNeeds(eid);
  return GEAR[eid] || (n === "bodyweight" ? [] : [n]);
}

/** Can this be done with exactly this equipment? */
export const canDo = (eid: string, have: Set<string>): boolean =>
  exerciseGear(eid).every((g) => g.split("|").some((x) => have.has(x)));

/** The exercise itself if the equipment is there, else the closest one that can
 *  be done and isn't already in the session. Null only when nothing is left. */
export function fitEid(eid: string, have: Set<string>, used: Set<string> = new Set()): string | null {
  const queue = [eid], seen = new Set(queue);
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i];
    if (canDo(id, have) && !used.has(id)) return id;
    for (const n of (INSTEAD[id] || "").split(" ")) if (n && !seen.has(n)) { seen.add(n); queue.push(n); }
  }
  return null;
}

/** Return an eid the user can actually perform with their equipment. */
export function substituteEid(eid: string, equip: EquipmentInput): string {
  return fitEid(eid, equipmentSet(equip)) || eid;
}

/** When the heaviest thing at home is lighter than planned, do more reps at that
 *  weight: about the same effort, and one more rep than last time. */
export function capLoad(weight: number, reps: number, cap: number, last?: { weight: number; reps: number } | null): { weight: number; reps: number } {
  if (!(cap > 0) || !(weight > cap)) return { weight, reps };
  const even = Math.round(30 * ((weight * (1 + reps / 30)) / cap - 1));
  const next = last && last.weight >= cap * 0.98 ? last.reps + 1 : 0;
  return { weight: cap, reps: Math.max(reps, Math.min(25, Math.max(even, next))) };
}
