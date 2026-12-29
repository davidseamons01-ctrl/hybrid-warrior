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

// 1. Every profile, day count, equipment, life stage and week builds through the app.
const START = "2026-01-05", bad = [];
let sessions = 0;
for (const p of core.PROFILES) for (let n = p.days[0]; n <= p.days[1]; n++) for (const equip of ["gym", "home", ["bodyweight"]]) for (const life of ["general", "pregnancy", "postpartum"]) {
  setDay(START);
  S.logs = []; S.profile.prefs.lifeStage = life;
  S.profile.prefs.equipment = equip === "gym" ? "gym" : "home"; S.profile.prefs.equipmentInv = Array.isArray(equip) ? equip : null;
  ui.applyProfile({ id: p.id, days: n }, { days: core.DEFAULT_DAYS[n] });
  const weeks = ui.programWeeks(), tag = `${p.id} ${n}d ${equip} ${life}`;
  for (let w = 1; w <= weeks; w++) {
    const dates = ui.trainingDatesInBlockWeek(w);
    if (dates.length !== n) bad.push(`${tag} w${w}: ${dates.length} dates`);
    for (const d of dates) {
      const pl = ui.rollingPlanForDate(d); sessions++;
      if (!pl.exs.length || !pl.focus) bad.push(`${tag} ${d}: empty`);
      if (pl.blockWeek !== w) bad.push(`${tag} ${d}: week ${pl.blockWeek} not ${w}`);
      for (const x of pl.exs) {
        const e = ui.exById(x.eid);
        if (!e) bad.push(`${tag} ${d}: unknown exercise ${x.eid}`);
        if (/undefined|NaN/.test(JSON.stringify(x) + pl.focus + pl.summary) || !(x.sets > 0) || !(x.reps > 0)) bad.push(`${tag} ${d}: ${JSON.stringify(x)}`);
        if (!core.canDo(x.eid, core.equipmentSet(equip))) bad.push(`${tag} ${d}: needs gear for ${x.eid}`);
      }
      if (new Set(pl.exs.map((x) => x.eid)).size !== pl.exs.length) bad.push(`${tag} ${d}: repeated exercise`);
      if (!(ui.estimateDayMinutes(pl) > 0 && ui.estimateDayMinutes(pl) <= 215)) bad.push(`${tag} ${d}: ${ui.estimateDayMinutes(pl)} min`);
    }
  }
}
ok(!bad.length, `${sessions} sessions build for every profile, day count, equipment and life stage${bad.length ? "\n   " + [...new Set(bad)].slice(0, 15).join("\n   ") + `\n   (${bad.length} problems)` : ""}`);
Object.assign(S.profile.prefs, { lifeStage: "general", equipment: "gym", equipmentInv: null });

// 2. Every screen renders for every profile, in both modes, on day one and mid-plan.
const broken = [];
for (const p of core.PROFILES) for (const mode of ["coached", "pro"]) for (const at of [0, 30, 400]) {
  setDay(START); S.logs = []; S.profile.prefs.uiMode = mode;
  ui.applyProfile({ id: p.id }, {});
  setDay(addDays(START, at));
  try {
    for (const h of [ui.renderToday(), ui.renderPlanTab(), ui.renderProgressTab(), ui.renderSettings()]) if (/undefined|NaN|\[object/.test(h)) broken.push(`${p.id} ${mode} +${at}: ${h.match(/.{40}(undefined|NaN|\[object).{30}/s)?.[0]}`);
    const pr = ui.buildPlanProps(); if (pr.weeks.length !== ui.programWeeks()) broken.push(`${p.id}: ${pr.weeks.length} weeks shown`);
    ui.buildSessionPlayerProps();
  } catch (e) { broken.push(`${p.id} ${mode} +${at}: ${e.stack.split("\n").slice(0, 3).join(" ")}`); }
}
ok(!broken.length, "Today, Plan, Progress, Settings and the player render for all 15 profiles" + (broken.length ? "\n   " + broken.slice(0, 8).join("\n   ") : ""));

// 3. The end of a plan.
setDay(START); S.logs = []; ui.applyProfile({ id: "first_steps" }, { days: [1, 3, 5] });
setDay(addDays(START, 8 * 7 - 1)); ok(!ui.isBlockDone(), "last day of week 8 is still in the plan");
setDay(addDays(START, 8 * 7));
ok(ui.isBlockDone() && /You finished First Steps/.test(ui.planCardHtml()), "the day after, Today says the plan is finished and offers what's next");
ok(/between plans/i.test(ui.rollingPlanForDate(addDays(START, 56)).focus) || ui.rollingPlanForDate(addDays(START, 56)).betweenBlocks === true, "sessions stay light between plans");

// 4. Progress follows the log.
setDay(START); S.logs = []; ui.applyProfile({ id: "first_steps" }, { days: [1, 3, 5] });
const first = ui.rollingPlanForDate(START), lift = first.exs.find((x) => x.target > 0 && !isRun(x.eid));
const name = ui.exById(lift.eid).name, top = lift.repRange[1];
const log = (date, reps, feel, w = lift.target) => { for (let i = 0; i < lift.sets; i++) S.logs.push({ id: date + i, date, week: 1, exercise: name, tS: lift.sets, tR: lift.reps, tW: w, aS: 1, aR: reps, aW: w, liftFeel: feel, outcome: feel, score: 1 }); };
const again = () => { for (let i = 1; i < 14; i++) { const x = ui.rollingPlanForDate(addDays(START, i)).exs.find((y) => y.eid === lift.eid); if (x) return x; } };
log(START, top, "ok");
ok(again().target > lift.target, `top of the range on every set adds weight next time (${lift.target} → ${again().target})`);
S.logs = []; log(START, Math.max(1, lift.reps - 2), "hard");
ok(again().target <= lift.target, "missed reps that felt hard never add weight");

// 5. Running stays within 10% of the longest logged run.
setDay(START); S.logs = []; ui.applyProfile({ id: "faster_5k", days: 3, longestRun: 5 }, { days: [1, 3, 6] });
S.logs.push({ id: "r", date: START, week: 1, exercise: ui.exById("easy_run")?.name || "Easy Run", tS: 1, tR: 20, tW: 600, aS: 1, aR: 20, aW: 600, aDist: 2, liftFeel: "ok", score: 1 });
setDay(addDays(START, 1));
const next = [1, 2, 3, 4, 5, 6].flatMap((i) => ui.rollingPlanForDate(addDays(START, i)).exs).filter((x) => x.miles && x.runType === "long");
ok(next.length && next.every((x) => x.miles <= 2.2 + 1e-9), `after a 2-mile longest run, this week's long run is at most 2.2 miles (${next.map((x) => x.miles)})`);

// 5b. The same through the player, which saves via the event log.
setDay(START); S.logs = []; S.events = []; ui.applyProfile({ id: "first_5k", longestRun: 1 }, { days: [1, 3, 6] });
const rw = ui.buildSessionPlayerProps().exercises[0];
ok(rw.timeOnly && rw.miles > 0, "a run-walk asks for minutes only");
const saved = await ui.playerLogRun(rw, { seconds: rw.reps * 60, miles: rw.miles, outcome: "ok" });
ok(saved.ok && S.logs.length === 1 && S.logs[0].aDist === rw.miles, `its distance is kept in the log (${S.logs[0] && S.logs[0].aDist} mi)`);
S.logs = []; S.events = []; ui.applyProfile({ id: "thirty_minute" }, { days: [1, 3, 5] });
const pl = ui.buildSessionPlayerProps().exercises;
ok(pl[0].pair && pl[0].pair === pl[1].pair, "the 30-minute plan pairs its exercises");
ok(!(await ui.playerLogSet(pl[0], { reps: 6, weightLb: 100, outcome: "ok" })).isPR, "the first time you do a lift is not a record");
S.logs = []; S.events = [];

// 6. Moving, swapping and skipping never lose a session.
setDay(START); S.logs = []; ui.applyProfile({ id: "strength_34", days: 4 }, { days: [1, 2, 4, 6] });
const wk = () => ui.trainingDatesInBlockWeek(1).concat(addDays(START, 2)).map((d) => ui.rollingPlanForDate(d)).filter((x) => x.exs.length).map((x) => x.slot).sort().join();
const before = wk(), D = (i) => ui.rollingPlanForDate(addDays(START, i));
const tue = D(1).slot, thu = D(3).slot;
await ui.moveSessionTo(addDays(START, 1), addDays(START, 3));
ok(D(1).slot === thu && D(3).slot === tue && wk() === before, "moving onto a busy day swaps the two sessions");
await ui.moveSessionTo(addDays(START, 1), addDays(START, 2));
ok(!D(1).exs.length && D(2).slot === thu && wk() === before, "moving onto a free day keeps every session");
await ui.skipSession(addDays(START, 2)); ok(!D(2).exs.length, "skipping clears the day");
// Cloud copies merge in, so old edits must not land on a new plan.
const cloud = JSON.parse(JSON.stringify(S)); cloud.program.pause = { until: addDays(START, 20) };
ui.applyProfile({ id: "three_day_muscle" }, { days: [1, 3, 5] }); await ui.persist();
const { mergeStates } = await import("../js/programming.js");
const synced = mergeStates(cloud, JSON.parse(JSON.stringify(S)), { trustLocal: true });
ok(!Object.values(synced.scheduleOverrides).some(Boolean) && !synced.program.pause, "a new plan does not inherit old moves or breaks after a sync");
ui.applyProfile({ id: "strength_34", days: 4 }, { days: [1, 2, 4, 6] });
setDay(addDays(START, 6)); // Monday's session was missed
ok(ui.moveTargets(START).every((t) => !t.swap), "a missed session is only offered free days");

// 7. People still on an old plan (repair items 13 and 16).
const PLANS = Array.from({ length: 128 }, (_, i) => i);
S.profileCfg = null; S.scheduleOverrides = {}; S.logs = [];
S.program = { week: 1, start: START, weekAnchor: { iso: START, week: 1 } };
const noRuns = [], diff = [], unsafe = [];
for (const id of PLANS) {
  S.planId = id; S.schedule.days = [1, 2, 3, 4, 5, 6].slice(0, Math.max(3, ui.activeProgram().slots.length)); setDay(START);
  const week = (sex, m, w = 1) => { S.profile.sex = sex; S.profile.prefs.experienceMonths = m; return ui.activeProgram().slots.map((sl) => ui.mkDay(sl, w)); };
  const man = week("male", 24), woman = week("female", 24);
  if (JSON.stringify(man.map((d) => d.exs.map((e) => e.eid))) !== JSON.stringify(woman.map((d) => d.exs.map((e) => e.eid)))) diff.push(id + 1);
  if (id >= 96 && !woman.some((d) => d.exs.some((e) => isRun(e.eid)))) noRuns.push(id + 1);
  for (const w of [1, 7, 13]) for (const d of week("male", 0, w)) if (d.exs.some((e) => e.runType === "intervals" || e.runType === "benchmark" || e.eid === "burpee") || /burpee|sprint/i.test(d.finisher || "")) unsafe.push(`${id + 1} w${w} ${d.focus}`);
}
ok(!noRuns.length, "every old running plan still contains runs " + noRuns.slice(0, 20));
ok(!diff.length, "profile type never changes an old plan's exercises " + diff.slice(0, 20));
ok(!unsafe.length, "new runners get no all-out tests, speed work or burpees " + [...new Set(unsafe)].slice(0, 10));
S.planId = 13; S.profile.sex = "male"; S.planOffer = null;
ok(/Your plan is now Serious Strength/.test(ui.planCardHtml()), "an old plan shows the profile that replaces it");
S.planOffer = { choice: "finish", on: START }; ok(ui.planCardHtml() === "", "\"finish my current block\" hides the offer");
setDay(addDays(START, 91)); ok(/end of your old block/.test(ui.planCardHtml()), "and it comes back when the block ends");

// 8. Switching keeps history and clears edits made in the old plan.
S.logs = [{ id: "x", date: START, exercise: "Bench Press", aR: 5, aW: 135 }]; S.scheduleOverrides = { "2026-04-08": { slot: "HP" } };
ui.applyPickerAnswers({ config: core.normalizeConfig({ id: "lift_run", days: 4, longestRun: 3 }), answers: { experience: "some", days: [0, 2, 4, 6], minutes: 60, equip: ["dumbbell"], longestRun: 3, life: "general", health: ["heart"], cleared: "no", weight: 0, name: "" }, gentle: true }, false);
ok(S.logs.length === 1 && !Object.keys(S.scheduleOverrides).length && S.program.week === 1, "switching keeps the log and starts at week 1");
ok(ui.activeProgram().name === "Lift + Run" && S.schedule.days.includes(0), "Sunday can be a training day");
ok(!JSON.stringify(S).includes("\"heart\""), "health answers are not saved");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
