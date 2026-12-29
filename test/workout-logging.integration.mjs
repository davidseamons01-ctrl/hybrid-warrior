// Workout-logging regression test (docs/repair-plan.md items 1, 2, 6, 11, 12).
//
// Boots the real ui.js with browser shims, a fixed clock and a cloud whose
// writes never finish (what Firestore's set() does with no signal), then
// drives the session player's own data functions.
//
// Run: node test/workout-logging.integration.mjs

// Wednesday 2026-01-14: a scheduled day with sessions on both sides.
const RealDate = Date, T0 = new RealDate("2026-01-14T10:00:00").getTime(), started = RealDate.now();
globalThis.Date = class extends RealDate {
  constructor(...a) { if (a.length) super(...a); else super(T0 + (RealDate.now() - started)); }
  static now() { return T0 + (RealDate.now() - started); }
};
const TODAY = "2026-01-14", MISSED = "2026-01-13", FUTURE = "2026-01-15";

const store = new Map();
store.set("hw5", JSON.stringify({
  v: 7,
  profile: { sex: "male", weight: 185, bench1RM: 250, squat1RM: 350, dead1RM: 420, run4mi: 2100, onboarded: true, prefs: { equipment: "gym", units: "imperial", experienceMonths: 36 } },
  goals: { focusAreas: ["Bench Press"] },
  schedule: { days: [1, 2, 3, 4, 5], sessionMin: 60 },
  program: { week: 2, start: "2026-01-05", weekAnchor: { iso: "2026-01-05", week: 1 } },
  planId: 13, logs: []
}));
// The app's own page, in happy-dom (scripts stripped: we import ui.js ourselves).
const { Window } = await import("happy-dom");
const { readFileSync } = await import("node:fs");
const win = new Window({ url: "http://app.example/#train" });
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
win.document.body.innerHTML = html.slice(html.indexOf("<body"), html.indexOf("</body>")).replace(/^<body[^>]*>/, "").replace(/<script[\s\S]*?<\/script>/g, "");
const localStorageShim = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const setGlobal = (k, v) => Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
for (const k of ["document", "location", "history", "navigator", "sessionStorage", "HTMLElement", "Element", "Node", "Event", "MutationObserver", "DOMParser", "XMLSerializer"]) setGlobal(k, win[k]);
for (const k of ["getComputedStyle", "matchMedia"]) setGlobal(k, win[k].bind(win));
setGlobal("requestAnimationFrame", (f) => setTimeout(f, 0));
setGlobal("cancelAnimationFrame", clearTimeout);
setGlobal("scrollTo", () => {});
setGlobal("localStorage", localStorageShim);
setGlobal("fetch", () => new Promise(() => {})); // muscle-map art etc. never loads here
setGlobal("window", globalThis);
setGlobal("addEventListener", win.addEventListener.bind(win));
setGlobal("removeEventListener", win.removeEventListener.bind(win));

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; console.log("✓ " + msg); } else { fail++; console.log("✗ " + msg); } }


const flush = () => new Promise((r) => setTimeout(r, 10));
const settles = (p, ms = 500) => Promise.race([Promise.resolve(p).then((v) => ({ v })), new Promise((r) => setTimeout(() => r(null), ms))]);

let cloudWrites = 0;
const docRef = { get: async () => ({ exists: false }), onSnapshot: () => () => {}, collection: () => ({ doc: () => docRef, get: async () => [], onSnapshot: () => () => {} }) };
const auth = { setPersistence: async () => {}, onAuthStateChanged: (cb) => cb({ uid: "u1" }) };
const authFn = () => auth; authFn.Auth = { Persistence: { LOCAL: "local" } };
globalThis.firebase = { app() {}, apps: [], initializeApp: () => ({}), auth: authFn, firestore: () => ({ runTransaction: () => { cloudWrites++; return new Promise(() => {}); }, enablePersistence: async () => {}, collection: () => ({ doc: () => docRef }) }) };
globalThis.__HYBRID_FIREBASE_CONFIG__ = { apiKey: "k", authDomain: "d", projectId: "p", appId: "a", messagingSenderId: "m" };

const ui = await import("../js/ui.js");
await ui.bootstrapApp();
await new Promise((r) => setTimeout(r, 100));
const { S } = ui; // signing in loads the account's own copy
ok(!!ui.currentUser, "signed in against the stub cloud");

const clone = (x) => JSON.parse(JSON.stringify(x));
const base = clone(S);
function reset(over = {}) {
  for (const k of Object.keys(S)) delete S[k];
  Object.assign(S, clone(base), clone(over));
}
const slotOn = (d) => ui.rollingPlanForDate(d).slot;
const placed = (slot, blockWeek) => ({ scheduleOverrides: { [TODAY]: { slot, blockWeek } } });
const player = () => ui.buildSessionPlayerProps();
const find = (eid) => player().exercises.find((e) => e.eid === eid);

// ── 1. Sets open at today's prescription ────────────────────────────────
reset({ ...placed("HL", 4), lastLiftByEid: { squat: 315 } });
let sq = find("squat");
ok(!!sq && sq.target > 0 && sq.target < 315, `deload squat is prescribed below the last lift (${sq && sq.target})`);
ok(sq.weightLb === sq.target, `opens at the prescription, not the last lift (${sq.weightLb})`);
ok(sq.lastLb === 315, "last lift is offered as a hint");
ok(player().platesFor(225, sq).plates.map((p) => `${p.n}×${p.w}`).join() === "2×45", "plates are worked out from the load on screen (225)");
ok(player().platesFor(135, sq).plates.map((p) => `${p.n}×${p.w}`).join() === "1×45", "plates follow the load when it changes (135)");
reset({ ...placed("HL", 4), lastLiftByEid: { squat: 315 }, sessionReadinessByDate: { [TODAY]: "fatigued" } });
ok(find("squat").weightLb < sq.weightLb, "an eased (fatigued) day opens lighter");
reset({ ...placed("CT", 3), lastLiftByEid: { squat: 315, bench: 225, deadlift: 365 } });
ok(player().exercises.every((e) => !(e.target > 0) || e.weightLb === e.target), "every circuit exercise opens at its prescription");
reset({ ...placed("HL", 2) });
sq = find("squat");
await ui.playerLogSet(sq, { reps: 5, weightLb: sq.target + 20, outcome: "ok" });
ok(find("squat").weightLb === sq.target + 20 && find("squat").doneSets === 1, "resuming mid-exercise keeps today's working load");

// ── 2. Logging never waits for the cloud ────────────────────────────────
reset(placed("HL", 2));
const writes = cloudWrites;
const done = await settles(ui.playerLogSet(find("squat"), { reps: 5, weightLb: 225, outcome: "ok" }));
ok(done && done.v.ok, "a set logs while the cloud write is still pending");
ok(cloudWrites > 0 && cloudWrites >= writes && store.get("hw5-unsynced:u1") === "1", "the cloud write was started, and the set is marked unsynced until it lands");
ok(ui.load("u1").logs.length === 1, "the set is saved on the device");

// ── 6. Effort ratings change future loads ───────────────────────────────
async function session(outcome, blockWeek = 2) {
  reset(placed("HL", blockWeek));
  const ex = find("squat");
  for (let i = 0; i < ex.sets; i++) await ui.playerLogSet(ex, { reps: ex.tReps, weightLb: ex.target, outcome });
  ui.applyDayAdaptation(TODAY);
  return { adapt: S.adapt.squat, next: ui.mkDay("HL", 3).exs.find((e) => e.eid === "squat").target };
}
const easy = await session("easy"), right = await session("ok"), hard = await session("hard");
ok(easy.next > right.next && right.next > hard.next, `next squat: easy ${easy.next} > right ${right.next} > hard ${hard.next}`);
ok(right.next - hard.next <= 0.06 * right.next && easy.next - right.next <= 0.06 * right.next, "one session moves the load by a few percent at most");
const once = (await session("hard")).adapt;
ui.applyDayAdaptation(TODAY);
ok(Math.abs(S.adapt.squat - once) < 1e-9, "finishing the same session twice doesn't count effort twice");
ok((await session("easy", 4)).adapt <= (await session("ok", 4)).adapt, "an easy deload doesn't raise the load");

// ── 11. The record of a day: one set at a time ──────────────────────────
reset(placed("HL", 2));
ok(ui.recordFor(TODAY).exs.length > 0 && ui.recordFor(TODAY).exs.every((e) => !e.logged.length), "nothing logged → the record shows the plan, with no sets in it");
sq = find("squat");
await ui.playerLogSet(sq, { reps: 5, weightLb: 225, outcome: "hard" });
await ui.playerLogSet(sq, { reps: 4, weightLb: 235, outcome: "hard" });
let row = ui.recordFor(TODAY).exs.find((e) => e.eid === "squat");
ok(row.logged.length === 2, "each set has its own row");
await ui.playerEditSet(row, row.logged[1].id, { reps: 5, weightLb: 230, outcome: "ok" });
ok(S.logs.length === 2 && S.logs.some((l) => l.aW === 225 && l.aR === 5) && S.logs.some((l) => l.aW === 230 && l.aR === 5 && l.liftFeel === "ok"), "fixing one set leaves the other alone");
await ui.playerRemoveSet(row.logged[0].id);
ok(S.logs.length === 1 && S.logs[0].aW === 230, "deleting one set keeps the rest");
ok(find("squat").doneSets === 1, "the player offers the deleted set again");

// ── Runs: tests set paces, deleting a test takes them back ──────────────
reset(placed("SR", 2));
const runEx = { eid: "steady_run", name: "Steady Run", isRun: true, sets: 1, tReps: 12 }, zone = () => ui.buildProgressProps();
const interval = await ui.playerLogRun({ ...runEx, runType: "intervals" }, { seconds: 1800, miles: 3, outcome: "ok" });
ok(interval.ok && S.logs[0].aW === 600 && S.logs[0].aDist === 3, "a run is stored as distance, time and a real pace");
ok(/3 mi · 30 min/.test(ui.formatLogPerfSummary(S.logs[0])), "and reads as miles and minutes: " + ui.formatLogPerfSummary(S.logs[0]));
const sum = ui.buildSessionSummaryProps(TODAY);
ok(sum.volume === "3 mi" && !JSON.stringify(sum.stats).includes("Streak"), "the summary of a run shows distance, not 0 lb");
reset(placed("SR", 2));
ui.logBenchmark("mile", 420);
const easyAt = (p) => p.run && p.run.zones[0].pace, fast = easyAt(zone());
reset(placed("SR", 2));
ok(easyAt(zone()) !== fast, "a mile test changes the training paces");
const test = await ui.playerLogRun({ ...runEx, eid: "mile_test", name: ui.exById("mile_test").name }, { seconds: 420, miles: 1, outcome: "hard" });
ok(easyAt(zone()) === fast && S.running.benchmarks.length === 1, "logging the test workout does the same");
await ui.playerRemoveSet(test.id);
ok(easyAt(zone()) !== fast && S.running.benchmarks.length === 0, "deleting it puts the old paces back");

// ── Progress and history, through the real screens ──────────────────────
const $ = (sel) => document.querySelector(sel);
const old = (date, aW) => ({ id: "h" + date, date, week: 1, exercise: ui.exById("squat").name, aS: 1, aR: 5, aW, outcome: "ok", score: 1 });
reset({ goals: { ...base.goals, squat: 400 } });
for (const [d, w] of [["2025-12-10", 200], ["2025-12-17", 210], ["2025-12-24", 220], ["2025-12-31", 230]]) ui.recordLoggedSet(old(d, w));
const pp = ui.buildProgressProps();
ok(/^Yes\. .*is up \d+% in 3 weeks\.$/.test(pp.answer.text), pp.answer.text);
ok(pp.goal && /around/.test(pp.goal.line), "one forecast: " + pp.goal.line);
location.hash = "#progress"; await flush();
ok($(".pg-answer h2") && $(".pg-answer h2").textContent === pp.answer.text, "the answer is the first thing on Progress");
ok(document.querySelectorAll("#prog-history .pg-row").length === 4, "every workout is listed in history");
$("#prog-history .pg-row").click(); await flush();
ok($(".rec-list") && document.querySelectorAll(".rec-set").length >= 1, "tapping a day opens its sets");
document.querySelectorAll(".sp-host").forEach((h) => h.remove());

// ── Gym or home is asked once ───────────────────────────────────────────
reset({ ...placed("HL", 2) });
S.profile.prefs.trainPlace = { home: false, lacks: [] };
ui.rememberPlace(TODAY);
ok(S.homeSessionByDate[TODAY] === false, "last time's answer is used without asking");

// ── 12. Workouts are saved to the day they're done ──────────────────────
reset();
const wasToday = slotOn(TODAY), wasFuture = slotOn(FUTURE);
ok(wasToday && wasFuture && wasToday !== wasFuture, `today is ${wasToday}, tomorrow is ${wasFuture}`);
ok(await ui.moveSessionToToday(FUTURE), "a future session can be done today");
ok(slotOn(TODAY) === wasFuture && slotOn(FUTURE) === wasToday, "the two days trade places, so no session is lost");
const ex0 = player().exercises[0];
await ui.playerLogSet(ex0, { reps: ex0.tReps || 5, weightLb: ex0.weightLb || 45, outcome: "ok" });
ok(S.logs.length === 1 && S.logs[0].date === TODAY, "its sets are dated today");
ok(player().exercises[0].doneSets === 1, "the player still counts the set as done");
ok(!(await ui.moveSessionToToday(FUTURE)) && slotOn(TODAY) === wasFuture, "a session isn't swapped out once today has sets");

// Missed Tuesday, made up on a rest-day Wednesday.
reset({ scheduleOverrides: { [TODAY]: { slot: null } } });
const missedPlan = ui.rollingPlanForDate(MISSED);
ok(await ui.moveSessionToToday(MISSED), "a missed session can be made up today");
ok(slotOn(TODAY) === missedPlan.slot && ui.rollingPlanForDate(TODAY).blockWeek === missedPlan.blockWeek, "today holds the missed session, at the week it was written for");
ok(!!S.scheduleAdjust.missChoices[MISSED], "the missed day stops being asked about");
const ex1 = player().exercises[0];
await ui.playerLogSet(ex1, { reps: 5, weightLb: 100, outcome: "ok" });
ok(S.logs[0].date === TODAY, "made-up sets are dated today, not the missed day");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
