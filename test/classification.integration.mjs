// Exercise-classification regression test.
//
// Guards the bug class David hit: "Cable Crunch" was typed as a RUN because
// "crunch" contains the substring "run", so the player asked for a pace
// instead of reps and the move vanished from volume/PR/e1RM math. Any
// classifier that guesses from name substrings can regress the same way
// (Lateral Raise -> "lat" -> back, Leg Curl -> "curl" -> arms, ...), so these
// assertions are driven off the catalog's own tags.
//
// Run: node test/classification.integration.mjs

const store = new Map();
store.set("hw5", JSON.stringify({ v: 7, profile: { onboarded: true, prefs: {} }, logs: [] }));
const localStorageShim = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
};
function stubEl() {
  return {
    style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    children: [], attributes: {},
    appendChild() {}, removeChild() {}, replaceChildren() {}, append() {}, remove() {},
    setAttribute() {}, getAttribute() { return null; }, removeAttribute() {},
    addEventListener() {}, removeEventListener() {}, querySelector() { return null; },
    querySelectorAll() { return []; }, closest() { return null; }, focus() {}, scrollIntoView() {},
    insertAdjacentHTML() {}, getContext() { return null; }, getBoundingClientRect() { return { top: 0, left: 0, width: 0, height: 0 }; },
    set innerHTML(v) {}, get innerHTML() { return ""; }, set textContent(v) {}, get textContent() { return ""; }
  };
}
const documentShim = {
  readyState: "complete",
  body: stubEl(), head: stubEl(), documentElement: stubEl(),
  getElementById: () => stubEl(), querySelector: () => stubEl(), querySelectorAll: () => [],
  createElement: () => stubEl(), createDocumentFragment: () => stubEl(),
  addEventListener() {}, removeEventListener() {}
};
const windowShim = {
  matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  addEventListener() {}, removeEventListener() {}, location: { hash: "", href: "http://localhost/", origin: "http://localhost" },
  requestAnimationFrame: (f) => setTimeout(f, 0), cancelAnimationFrame: () => {}, setTimeout, clearTimeout, setInterval: () => 0, clearInterval: () => {}
};
globalThis.localStorage = localStorageShim;
globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.document = documentShim;
globalThis.window = Object.assign(windowShim, { localStorage: localStorageShim, document: documentShim });
function forceGlobal(name, val) { try { globalThis[name] = val; } catch { Object.defineProperty(globalThis, name, { value: val, configurable: true, writable: true }); } }
forceGlobal("navigator", { vibrate() {}, userAgent: "node", onLine: true });
if (!globalThis.crypto) forceGlobal("crypto", { randomUUID: () => "id-" + Math.random().toString(36).slice(2) });
globalThis.matchMedia = windowShim.matchMedia;
globalThis.requestAnimationFrame = windowShim.requestAnimationFrame;

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; console.log("✓ " + msg); } else { fail++; console.log("✗ " + msg); } }

const ui = await import("../js/ui.js");
const { EX, inferType, isRunExerciseName, libGroupOf } = ui;

ok(Array.isArray(EX) && EX.length > 50, `catalog loaded (${EX.length} exercises)`);

// ── 1. Only catalog-tagged runs are paced ────────────────────────────────
const tagged = EX.filter((e) => (e.tags || []).includes("running")).map((e) => e.name);
const classifiedRun = EX.filter((e) => isRunExerciseName(e.name)).map((e) => e.name);
const extra = classifiedRun.filter((n) => !tagged.includes(n));
const missing = tagged.filter((n) => !classifiedRun.includes(n));
ok(extra.length === 0, `no non-running move is treated as a run${extra.length ? " — got: " + extra.join(", ") : ""}`);
ok(missing.length === 0, `every running move is treated as a run${missing.length ? " — missed: " + missing.join(", ") : ""}`);

// The exact regression David reported.
ok(inferType("Cable Crunch") === "acc", 'Cable Crunch classifies as "acc" (reps + load), not a run');
ok(!isRunExerciseName("Cable Crunch"), "Cable Crunch is not paced");
// Same trap, names that don't exist in the catalog yet.
for (const n of ["Reverse Crunch", "Bicycle Crunch", "Weighted Crunch", "Crunch"]) {
  ok(!isRunExerciseName(n), `unknown name "${n}" is not mistaken for a run`);
}
ok(isRunExerciseName("Tempo Run"), "Tempo Run is still paced");
ok(isRunExerciseName("Recovery Jog"), "Recovery Jog is still paced");
ok(isRunExerciseName("5K Time Trial"), "5K Time Trial is still paced");

// ── 2. Big-three bucketing is unchanged (drives 1RM trend + adaptation) ──
const buckets = { bench: "Barbell Bench Press", squat: "Back Squat", dead: "Conventional Deadlift" };
for (const [want, name] of Object.entries(buckets)) ok(inferType(name) === want, `${name} → ${want}`);
ok(inferType("Romanian Deadlift") === "dead", "Romanian Deadlift → dead");
ok(inferType("Bulgarian Split Squat") === "squat", "Bulgarian Split Squat → squat");
ok(inferType("Incline DB Press") === "bench", "Incline DB Press → bench");
ok(inferType("Close-Grip Bench") === "bench", "Close-Grip Bench → bench");
ok(inferType("Dip") === "bench", "Dip → bench");
ok(inferType("Air Squat") === "acc", "Air Squat stays out of the squat 1RM bucket");

// ── 3. Library filing matches each move's own primary tag ───────────────
const TAG_GROUP = {
  running: "cardio", cardio: "cardio", conditioning: "cardio",
  core: "core", abs: "core", obliques: "core", "lower abs": "core",
  glutes: "glutes",
  legs: "legs", quads: "legs", hamstrings: "legs", calves: "legs", lower: "legs",
  back: "back", posterior: "back", lats: "back", traps: "back",
  chest: "chest", shoulders: "shoulders", delts: "shoulders",
  biceps: "arms", triceps: "arms", arms: "arms", forearms: "arms",
};
const mismatched = [];
for (const e of EX) {
  let want = null;
  for (const t of e.tags || []) { const g = TAG_GROUP[String(t).toLowerCase()]; if (g) { want = g; break; } }
  if (!want) continue; // no group-bearing tag — falls through to name patterns by design
  const got = libGroupOf(e);
  if (got !== want) mismatched.push(`${e.name}: tag says ${want}, filed under ${got}`);
}
ok(mismatched.length === 0, `every tagged move files under its own primary tag${mismatched.length ? "\n    " + mismatched.join("\n    ") : ""}`);

// Specific names that the old substring rules got wrong.
const expected = {
  "Cable Crunch": "core", "Lateral Raise": "shoulders", "Band Face Pull": "shoulders",
  "Leg Extension": "legs", "Lying Leg Curl": "legs", "Chest-Supported DB Row": "back",
  "Pike Push-Up": "shoulders", "Rear Delt Fly": "shoulders", "DB Overhead Triceps Ext": "arms",
  "Diamond Push-Up": "arms", "Barbell Row": "back", "Barbell Bench Press": "chest",
};
for (const [name, want] of Object.entries(expected)) {
  const rec = EX.find((e) => e.name === name);
  if (!rec) { console.log(`… skipped (not in catalog): ${name}`); continue; }
  ok(libGroupOf(rec) === want, `${name} files under ${want} (was ${want === "core" ? "cardio" : "wrong"} before)`);
}

// ── 4. Prescriptions respect what `unit` actually means ─────────────────
// `unit` does three different jobs: it names the LOAD unit, names what REPS
// counts (a hold is seconds), or carries a run PACE. Treating all three as a
// load produced "3x45 @ BW" for a 45-second plank and "1x30 @ 547 9:07/mi"
// for a half-hour fartlek.
const { formatPrescribedRx, unitRole } = ui;
ok(unitRole("lb") === "load", 'unitRole("lb") = load');
ok(unitRole("lb/hand") === "load", 'unitRole("lb/hand") = load');
ok(unitRole("sec") === "duration", 'unitRole("sec") = duration');
ok(unitRole("sec/side") === "duration", 'unitRole("sec/side") = duration');
ok(unitRole("min") === "duration", 'unitRole("min") = duration');
ok(unitRole("9:07/mi") === "pace", 'unitRole("9:07/mi") = pace');
ok(unitRole("sec (7:47/mi)") === "pace", 'unitRole("sec (7:47/mi)") = pace');

const rx = [
  ["45s plank hold",  { sets: 3, reps: 45, target: 0,   unit: "sec" },           "3\u00d745s"],
  ["weighted carry",  { sets: 3, reps: 35, target: 12,  unit: "sec/side" },      "3\u00d735s/side @ 12 lb"],
  ["12-min test",     { sets: 1, reps: 12, target: 0,   unit: "min" },           "12 min"],
  ["continuous run",  { sets: 1, reps: 30, target: 547, unit: "9:07/mi" },       "30 min @ 9:07/mi"],
  ["interval run",    { sets: 6, reps: 1,  target: 117, unit: "sec (7:47/mi)" }, "6\u00d71:57 @ 7:47/mi"],
  ["loaded barbell",  { sets: 3, reps: 8,  target: 225, unit: "lb" },            "3\u00d78 @ 225 lb"],
  ["uncalibrated",    { sets: 3, reps: 8,  target: 0,   unit: "lb" },            "3\u00d78 @ BW"],
  ["per-hand load",   { sets: 3, reps: 12, target: 35,  unit: "lb/hand" },       "3\u00d712 @ 35 lb/hand"],
  ["band, no load",   { sets: 3, reps: 22, target: 0,   unit: "band" },          "3\u00d722 @ band"],
  ["bodyweight+band", { sets: 3, reps: 22, target: 0,   unit: "BW/band" },       "3\u00d722 @ BW/band"],
  ["cable crunch",    { sets: 3, reps: 15, target: 70,  unit: "lb" },            "3\u00d715 @ 70 lb"],
];
for (const [label, ex, want] of rx) {
  const got = formatPrescribedRx(ex);
  ok(got === want, `${label}: "${got}"` + (got === want ? "" : ` (expected "${want}")`));
}
// A hold must never be described with a load unit glued to its duration.
ok(!formatPrescribedRx({ sets: 3, reps: 35, target: 12, unit: "sec/side" }).includes("@ 12 sec"),
   "weighted carry never renders its load as a time unit");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
