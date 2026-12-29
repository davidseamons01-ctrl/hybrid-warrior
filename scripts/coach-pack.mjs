// Writes docs/coach-review.md: what every plan actually prescribes, straight
// from the plan engine, for a coach or clinician to mark up.
// Run: node scripts/coach-pack.mjs
import { writeFileSync } from "node:fs";
import * as core from "../js/programming.js";
import { exById } from "../js/exercises.js";

const max = { bench: 135, squat: 185, dead: 225 }, zones = core.paceZonesFromBenchmark({ kind: "fivek", value: 1800, date: "2026-01-01" });
const mine = new Set(["lean_strong", "muscle_45", "strength_34", "faster_5k", "lift_run"]);
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
const name = (x) => (exById(x.eid) || { name: x.eid }).name;
const rx = (x) => {
  const u = String(x.unit || ""), n = x.sets > 1 ? `${x.sets} × ` : "";
  if (u.includes("/mi")) return `${n}${x.miles ? `${x.miles} mi` : `${x.reps} min`} at ${mmss(x.target)}/mi`;
  if (u === "min") return `${n}${x.reps} min`;
  if (u.startsWith("sec")) return u.includes("(") ? `${n}${mmss(x.target)} fast` : `${n}${x.reps} sec`;
  return `${n}${x.reps}${/^lb/.test(u) && x.target > 0 ? ` at ${x.target} ${u}` : ""}`;
};
const build = (c, i, w, o = {}) => core.buildSession(c, i, w, { equip: "gym", max, zones, lifeStage: "general", recentRun: null, ...o });
const week = (c, w, o) => core.weekSlots(c).map((_, i) => build(c, i, w, o));
const show = (ss) => ss.map((s, i) => `${i + 1}. **${s.focus}** (${s.minutes} min): ${s.exs.map((x) => `${name(x)} ${rx(x)}`).join("; ")}`).join("\n");
const cfg = (p, o = {}) => ({ ...core.defaultConfig(p.id), ...o });
const out = [];
const p = (...x) => out.push(...x, "");

p("# Plan review for a coach or clinician");
p("Hybrid Warrior is a workout app that gives people a weekly plan. This file shows what its 15 plans actually prescribe, produced directly from the app. Please mark anything unsafe, unsuitable or poorly ordered. **No coach or clinician has reviewed these plans yet.**");
p("## Where your time helps most", "", "1. The safety rules just below.", "2. The five plans marked **no direct research**: they were designed for the app from general principles.", "3. Meet Prep, Half Marathon and Fitness Test, which are the hardest on the body.", "4. The pregnancy and after-birth changes.");
p("## Safety rules in the app now");
p("- Before a plan is set, people are asked about a heart condition, diabetes or kidney disease, chest pain, fainting or unusual breathlessness, and injuries. For the first three, unless a doctor has cleared them, the plan leaves out hard efforts, percentage-based barbell work and tests. An injury alone changes nothing except that painful exercises can be swapped.",
  "- Pregnancy and the period after birth use that same gentler plan, and replace running and jumping with low-impact cardio. **Exercises done lying on the back are not removed.**",
  "- With no history, loads start light. Accessory weights go up only after every set reaches the top of its rep range.",
  "- After two sessions in a row marked too hard, the next one is about 10% lighter.",
  "- The longest run never goes more than 10% past the longest of the previous four weeks.",
  `- These plans have no lighter week at all: ${core.PROFILES.filter((x) => !core.deloadWeeks(x.id, x.weeks).length).map((x) => x.name).join(", ")}. The others have one every four to eight weeks.`,
  "- At home, exercises that need missing equipment are replaced, down to bodyweight. When the weights at home are too light, reps go up, to 25 at most.");
p("Questions to answer:", "", "- [ ] Are the right health problems asked about, and is \"leave out hard efforts\" enough for each?", "- [ ] Is anything here unsuitable during pregnancy or in the first months after birth, including work lying on the back?", "- [ ] Should an injury change the plan by itself?", "- [ ] Are the lighter weeks often enough, and does age need its own rule? The app has none.", "- [ ] Are bodyweight sets of up to 20 and light-weight sets of up to 25 sensible?");
p("## How to read the plans");
p(`The example person has a one-rep max of ${max.bench} lb bench, ${max.squat} lb squat and ${max.dead} lb deadlift, and runs 5K in 30:00. Real loads follow the user's own numbers. "3 × 8" is 3 sets of 8. Weights in the hardest week assume no logged history, so accessory loads stay at their starting point; in real use they rise with the log.`);
for (const pr of core.PROFILES) {
  const c = cfg(pr), W = c.weeks, info = Array.from({ length: W }, (_, i) => core.weekInfo(c, i + 1)), last = info.filter((x) => x.kind === "build").pop().week;
  p(`## ${pr.name}${mine.has(pr.id) ? " (no direct research)" : ""}`);
  p(`For someone who says: "${pr.me}". ${c.days} days a week, ${W} weeks.`);
  p(`Weeks: ${info.map((x) => `${x.week} ${x.phase}`).reduce((a, x) => { const [n, ...r] = x.split(" "), ph = r.join(" "), l = a[a.length - 1]; if (l && l.ph === ph) l.to = n; else a.push({ ph, from: n, to: n }); return a; }, []).map((x) => `${x.from === x.to ? x.from : `${x.from} to ${x.to}`} ${x.ph}`).join("; ")}.`);
  p("**Week 1**", "", show(week(c, 1)));
  p(`**Hardest week (week ${last})**`, "", show(week(c, last)));
  const end = info[W - 1]; if (end.kind === "test") p(`**Last week (week ${W}, ${end.phase})**`, "", show(week(c, W)));
  p("- [ ] Suitable for this person", "- [ ] Changes needed:");
}
p("## The same plan at home");
{ const c = cfg(core.profileById("three_day_muscle")); p("Three-Day Muscle, week 1.", "", "**Dumbbells and a bench**", "", show(week(c, 1, { equip: ["exact", "dumbbell", "bench"] })), "", "**No equipment**", "", show(week(c, 1, { equip: ["exact"] }))); }
p("## Pregnancy and after birth", "", "First Steps, week 1.");
{ const c = cfg(core.profileById("first_steps")); for (const l of ["pregnancy", "postpartum"]) p(`**${l === "pregnancy" ? "Pregnancy" : "After birth"}**`, "", show(week(c, 1, { lifeStage: l }))); }
p("## Sign-off", "", "Reviewer, qualification and date:", "", "Plans approved as they are:", "", "Plans to hold back until changed:");
const text = out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
if (/undefined|NaN/.test(text)) throw new Error("bad value: " + text.match(/.*(undefined|NaN).*/)[0].slice(0, 300));
writeFileSync(new URL("../docs/coach-review.md", import.meta.url), text);
console.log(`docs/coach-review.md: ${text.split("\n").length} lines`);
