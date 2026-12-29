// Home workouts: nothing in any plan may need gear the person doesn't have.
// Profiles inside the real app (docs/program-review.md): every profile, week and
// setup through ui.js, plus what happens to people still on an old plan.
// Run: node test/profiles.integration.mjs
const RealDate = Date; let T0 = new RealDate("2026-01-05T10:00:00").getTime(); // a Monday
globalThis.Date = class extends RealDate {
  constructor(...a) { if (a.length) super(...a); else super(T0); }
  static now() { return T0; }
};
const setDay = (isoDay) => { T0 = new RealDate(isoDay + "T10:00:00").getTime(); };
const addDays = (isoDay, n) => { const d = new RealDate(isoDay + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const store = new Map();
const { Window } = await import("happy-dom");
const { readFileSync } = await import("node:fs");
const win = new Window({ url: "http://app.example/#train" });
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
win.document.body.innerHTML = html.slice(html.indexOf("<body"), html.indexOf("</body>")).replace(/^<body[^>]*>/, "").replace(/<script[\s\S]*?<\/script>/g, "");
const setGlobal = (k, v) => Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
for (const k of ["document", "location", "history", "navigator", "sessionStorage", "HTMLElement", "Element", "Node", "Event", "MutationObserver", "DOMParser", "XMLSerializer"]) setGlobal(k, win[k]);
for (const k of ["getComputedStyle", "matchMedia"]) setGlobal(k, win[k].bind(win));
setGlobal("requestAnimationFrame", (f) => setTimeout(f, 0)); setGlobal("cancelAnimationFrame", clearTimeout); setGlobal("scrollTo", () => {});
setGlobal("localStorage", { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) });
setGlobal("fetch", () => new Promise(() => {})); setGlobal("window", globalThis);
setGlobal("addEventListener", win.addEventListener.bind(win)); setGlobal("removeEventListener", win.removeEventListener.bind(win));
globalThis.firebase = { app() {}, apps: [], initializeApp: () => ({}), auth: () => ({ onAuthStateChanged() {} }), firestore: () => ({}) };

const ui = await import("../js/ui.js");
const core = await import("../js/programming.js");
const { S } = ui;
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log("✓ " + m); } else { fail++; console.log("✗ " + m); } };
const isRun = (eid) => ((ui.exById(eid) || {}).tags || []).includes("running");

Object.assign(S.profile, { weight: 180, bench1RM: 150, squat1RM: 200, dead1RM: 260, run4mi: 2400, onboarded: true, sex: "male" });
S.profile.prefs = { equipment: "gym", experienceMonths: 12, units: "imperial", uiMode: "pro", lifeStage: "general" };
S.planId = 13;

const START = "2026-01-05", TODAY = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const KITS = {
  "nothing": [], "dumbbells": ["dumbbell"], "dumbbells and bench": ["dumbbell", "bench"], "kettlebell": ["kettlebell"], "bands": ["bands"],
  "bar only": ["barbell"], "bar and rack": ["barbell", "rack"], "full home gym": ["barbell", "rack", "bench", "dumbbell", "bands", "pullup_bar"],
  "pull-up bar": ["pullup_bar"], "cardio": ["bike", "treadmill", "rower"], "cable": ["cable", "bench"], "dips and box": ["dip_bars", "box", "jump_rope"],
};
const prefs = () => S.profile.prefs;
const useKit = (have, db = 0, kb = 0) => { prefs().trainPlace = { home: true }; prefs().homeKit = { have, db, kb }; S.homeSessionByDate = {}; };
const check = (pl, have, tag, bad) => {
  const set = core.equipmentSet(["exact", ...have]);
  if (!pl.exs.length) bad.push(`${tag}: empty`);
  for (const x of pl.exs) {
    if (!ui.exById(x.eid)) bad.push(`${tag}: unknown ${x.eid}`);
    if (!core.canDo(x.eid, set)) bad.push(`${tag}: ${x.eid} can't be done`);
    if (/undefined|NaN/.test(JSON.stringify(x)) || !(x.sets > 0) || !(x.reps > 0)) bad.push(`${tag}: ${JSON.stringify(x)}`);
  }
};
const report = (bad) => (bad.length ? `\n   ${[...new Set(bad)].slice(0, 15).join("\n   ")}\n   (${bad.length} problems)` : "");

{ let n = 0; const bad = [];
  S.logs = [];
  for (const p of core.PROFILES) for (const [name, have] of Object.entries(KITS)) for (const life of ["general", "pregnancy", "postpartum"]) {
    setDay(START); prefs().lifeStage = life; useKit(have);
    ui.applyProfile({ id: p.id, days: p.days[1] }, { days: core.DEFAULT_DAYS[p.days[1]] });
    for (let w = 1; w <= ui.programWeeks(); w++) for (const d of ui.trainingDatesInBlockWeek(w)) { n++; check(ui.rollingPlanForDate(d), have, `${p.id} ${name} ${life} ${d}`, bad); }
  }
  ok(!bad.length, `${n} sessions fit 12 home setups across all 15 profiles${report(bad)}`);
}
{ let n = 0; const bad = [];
  S.profileCfg = null; prefs().experienceMonths = 24;
  for (const life of ["general", "pregnancy", "postpartum"]) for (const [name, have] of Object.entries(KITS)) for (const slot of ["HP", "HPL", "HL", "GL", "FB", "FBC", "HYP", "HYL", "HYG", "CT", "PW", "HB", "SR", "TR", "LR", "MB"]) for (let w = 1; w <= 13; w++) {
    prefs().lifeStage = life; useKit(have); n++;
    check(ui.withDayGear(TODAY(), () => ui.mkDay(slot, w)), have, `${slot} ${name} ${life} w${w}`, bad);
  }
  prefs().lifeStage = "general";
  ok(!bad.length, `${n} sessions from the old programs fit too${report(bad)}`);
}
{ // a real day in the player
  setDay(START); S.logs = []; S.events = [];
  prefs().trainPlace = { home: false };
  ui.applyProfile({ id: "strength_34", days: 3 }, { days: [1, 3, 5] });
  setDay(ui.trainingDatesInBlockWeek(1)[0]);
  const gym = ui.todayPlanFiltered().exs.map((x) => x.eid);
  ok(gym.includes("squat"), "at the gym the plan is unchanged");
  useKit(["dumbbell"], 100);
  const home = ui.todayPlanFiltered().exs;
  ok(!home.some((x) => x.eid === "squat") && home.some((x) => x.eid === "goblet_squat"), `with dumbbells only: ${home.map((x) => x.eid).join(", ")}`);
  ok(home.every((x) => x.unit.indexOf("lb") !== 0 || x.target <= 100), "nothing is heavier than the heaviest dumbbell");
  S.profile.squat1RM = 400; S.profile.dead1RM = 450;
  const g = ui.todayPlanFiltered().exs.find((x) => x.eid === "goblet_squat");
  ok(g.target === 100 && g.reps >= 8, `the heaviest dumbbell is the limit (${g.reps} × ${g.target} lb)`);
  useKit(["dumbbell"], 40);
  const one = ui.todayPlanFiltered().exs;
  ok(one.some((x) => x.eid === "bss" && x.target === 40 && x.reps === 10) && !one.some((x) => x.eid === "goblet_squat"), "a light dumbbell and a strong squatter: one leg at a time");
  useKit(["dumbbell"], 40);
  ok(ui.buildSessionPlayerProps().exercises.every((x) => !x.ladder || !x.ladder.length), "no bar plates are shown without a barbell");
  for (const reason of ["taken", "missing", "hurts"]) for (const x of ui.buildSessionPlayerProps().exercises) {
    const alts = await ui.playerGetAlternatives(x, reason);
    if (alts.some((a) => !core.canDo(a.eid, core.equipmentSet(["exact", "dumbbell"])))) ok(false, `swap (${reason}) for ${x.eid} offers ${alts.map((a) => a.eid)}`);
  }
  ok(["squat", "dead"].every((gone) => core.swapLoad("kb_swing", { bench: 135, squat: 185, dead: 225, [gone]: 0 }).start > 0), "a missing max still gives a swapped lift a weight");
  ok(true, "swaps only offer what can be done at home");
  {
    const { exById } = await import("../js/exercises.js"), drill = (id) => exById(id).tags.some((t) => /^(cardio|running)$/.test(t) || (t === "conditioning" && !core.PATTERN[id]));
    const bad = [], none = [];
    for (const x of ui.buildSessionPlayerProps().exercises.filter((e) => !drill(e.eid))) for (const r of ["taken", "missing", "hurts"]) {
      const alts = await ui.playerGetAlternatives(x, r);
      bad.push(...alts.filter((a) => drill(a.eid)).map((a) => `${x.eid}→${a.eid}`)); if (!alts.length) none.push(`${x.eid}/${r}`);
    }
    ok(!bad.length, `a lift is never swapped for a run or drill ${bad}`);
    ok(!none.length, `every lift still has a swap to offer ${none}`);
  }
  S.homeSessionByDate = { [TODAY()]: false };
  ok(ui.todayPlanFiltered().exs.some((x) => x.eid === "squat"), "one gym day brings the full plan back");
  const next = ui.trainingDatesInBlockWeek(1)[1];
  ok(ui.rollingPlanForDate(next).exs.every((x) => core.canDo(x.eid, core.equipmentSet(["exact", "dumbbell"]))), "and the next day is still a home day");
  const before = JSON.stringify([S.profile.prefs, S.homeSessionByDate, S.scheduleOverrides]);
  const pv = ui.previewKit({ have: ["bands"], db: 0, kb: 0 }, ui.barSetup());
  ok(pv.items.length > 0 && JSON.stringify([S.profile.prefs, S.homeSessionByDate, S.scheduleOverrides]) === before, `trying a list out changes nothing: ${pv.title}`);
  useKit(["barbell", "rack", "bench"]); prefs().homeGym = { enabled: true, barLb: 45, plateUnit: "lb", plates: [{ w: 25, pairs: 1 }, { w: 10, pairs: 1 }], capLb: 0 };
  S.homeSessionByDate = {};
  const sq = ui.buildSessionPlayerProps().exercises.find((x) => x.eid === "squat");
  ok(sq.weightLb === 115 && sq.reps > 6, `a small plate set tops out at 115 lb and adds reps (${sq.reps})`);
}
{ // old entries saved wrongly, and weeks in a row
  setDay("2026-03-11"); S.events = []; S.logs = []; S.profile.prefs.keptLogs = [];
  const add = (id, date, exercise, aW, aR = 1) => ui.recordLoggedSet({ id, date, exercise, aW, aR, aS: 1, tS: 1, tR: 1, tW: aW });
  add("r1", "2026-03-02", "Interval Run", 125); add("r2", "2026-03-02", "Interval Run", 122); add("f1", "2026-03-20", "Back Squat", 200, 5); add("w", "2026-02-24", "Back Squat", 200, 5);
  let list = ui.repairList();
  ok(list.length === 2 && list.every((x) => !/undefined|NaN/.test(JSON.stringify(x))), `two entries look wrong: ${list.map((x) => x.text).join(" ")}`);
  await ui.applyRepair(list.find((x) => /pace/.test(x.key)).key, false);
  const r = S.logs.find((l) => l.id === "r1"); ok(r.aW === 500 && r.aDist === 0.25, "fixing puts the interval at 8:20 a mile over 400 m");
  await ui.applyRepair(ui.repairList()[0].key, false);
  ok(S.logs.find((l) => l.id === "f1").date === "2026-03-11" && ui.repairList().length === 0, "the future set moves to today, and nothing is left to check");
  ok(ui.weeksInARow() === 3, `three weeks in a row (${ui.weeksInARow()})`);
  setDay("2026-03-17"); ok(ui.weeksInARow() === 3, "a new week doesn't break the run before you've trained");
  setDay("2026-03-24"); ok(ui.weeksInARow() === 0, "a missed week does");
}
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
