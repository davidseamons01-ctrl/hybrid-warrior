// Builds the "Hybrid Health" Apple Shortcut: it copies the last day of heart
// rate, active calories and steps as text, and the app reads that text
// (src/core/health.ts). Run on a Mac: node scripts/build-shortcut.mjs
//
// --test builds a twin that swaps the two health actions, which only exist on
// iPhone, for sample readings. Everything after them is identical, so a Mac can run it.
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const TEST = process.argv.includes("--test"), outArg = process.argv.find((a) => a.startsWith("--out="));
const OUT = outArg ? outArg.slice(6) : "shortcuts/Hybrid Health.shortcut";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const xml = (v) => typeof v === "boolean" ? `<${v}/>` : typeof v === "number" ? `<integer>${v}</integer>`
  : Array.isArray(v) ? `<array>${v.map(xml).join("")}</array>`
  : v && typeof v === "object" ? `<dict>${Object.entries(v).map(([k, x]) => `<key>${esc(k)}</key>${xml(x)}`).join("")}</dict>` : `<string>${esc(v)}</string>`;

let n = 0;
const uuid = () => `4B1D0000-0000-4000-8000-${String(++n).padStart(12, "0")}`;
const actions = [];
/** Add an action and return a reference to its output. */
const act = (id, params, output) => {
  const UUID = uuid();
  actions.push({ WFWorkflowActionIdentifier: `is.workflow.actions.${id}`, WFWorkflowActionParameters: { UUID, ...params } });
  return { Type: "ActionOutput", OutputUUID: UUID, OutputName: output };
};
const attach = (ref) => ({ Value: ref, WFSerializationType: "WFTextTokenAttachment" });
const iso = (ref) => ({ ...ref, Aggrandizements: [{ Type: "WFDateFormatVariableAggrandizement", WFDateFormatStyle: "ISO 8601", WFISO8601IncludeTime: true }] });
/** Text with variables in it: strings and references, in order. */
const text = (...parts) => {
  let string = ""; const attachmentsByRange = {};
  for (const p of parts) { if (typeof p === "string") string += p; else { attachmentsByRange[`{${string.length}, 1}`] = p; string += "\uFFFC"; } }
  return { Value: { string, attachmentsByRange }, WFSerializationType: "WFTextTokenString" };
};

const SAMPLE = {
  "Heart Rate": { "Start Date": ["2026-12-28 18:00:05", "2026-12-28 18:00:10", "2026-12-28 18:00:15"], Value: ["118", "121.5", "125"] },
  "Active Calories": { "Start Date": ["2026-12-28 18:00:00", "2026-12-28 18:01:00"], "End Date": ["2026-12-28 18:01:00", "2026-12-28 18:02:00"], Value: ["7.25", "1,008.1"], Unit: ["kcal", "kcal"], Source: ["Test’s Apple Watch", "Test’s Apple Watch"] },
  Steps: { "Start Date": ["2026-12-28 09:00:00"], "End Date": ["2026-12-28 09:05:00"], Value: ["412"], Source: ["iPhone"] },
};
const find = (type) => TEST ? type : act("filter.health.quantity", {
  WFContentItemLimitEnabled: false,
  WFContentItemFilter: {
    WFSerializationType: "WFContentPredicateTableTemplate",
    Value: {
      WFActionParameterFilterPrefix: 1, WFContentPredicateBoundedDate: false,
      WFActionParameterFilterTemplates: [
        { Bounded: true, Operator: 4, Property: "Type", Removable: false, Values: { Enumeration: { Value: type, WFSerializationType: "WFStringSubstitutableState" } } },
        { Bounded: true, Operator: 1001, Property: "Start Date", Removable: false, Values: { Number: "1", Unit: 16 } },
      ],
    },
  },
}, "Health Samples");
const detail = (from, prop) => {
  if (!TEST) return act("properties.health.quantity", { WFContentItemPropertyName: prop, WFInput: attach(from) }, prop);
  const t = act("gettext", { WFTextActionText: SAMPLE[from][prop].join("\n") }, "Text");
  return /Date/.test(prop) ? act("detect.date", { WFInput: attach(t) }, "Dates") : act("text.split", { text: attach(t), WFTextSeparator: "New Lines" }, "Split Text");
};

act("comment", { WFCommentActionText: "Copies your last 24 hours of heart rate, active calories and steps, for the Hybrid training app. Nothing is sent anywhere: it only goes on your clipboard.\n\nRun it after a workout, then open Hybrid and tap Add from Apple Health." });
let so = act("gettext", { WFTextActionText: text("HYBRID HEALTH 1\n#now\n", iso({ Type: "CurrentDate" })) }, "Text");
// Copied after every type: a type with no readings stops the Shortcut, and what came before should survive that.
for (const [type, key, props] of [["Heart Rate", "hr", ["Start Date", "Value"]], ["Active Calories", "cal", ["Start Date", "End Date", "Value", "Unit", "Source"]], ["Steps", "steps", ["Start Date", "End Date", "Value", "Source"]]]) {
  const found = find(type), parts = [so];
  for (const prop of props) { const d = detail(found, prop); parts.push(`\n#${key}.${prop.replace(" Date", "").toLowerCase()}\n`, /Date/.test(prop) ? iso(d) : d); }
  so = act("gettext", { WFTextActionText: text(...parts) }, "Text");
  if (!TEST) act("setclipboard", { WFInput: attach(so) }, "Clipboard");
}
if (TEST) act("output", { WFOutput: text(so) }, "Output");
else act("notification", { WFNotificationActionTitle: "Copied from Apple Health", WFNotificationActionBody: "Open Hybrid and tap Add from Apple Health.", WFNotificationActionSound: false });

const plist = `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">${xml({
  WFWorkflowMinimumClientVersion: 900, WFWorkflowMinimumClientVersionString: "900", WFWorkflowClientVersion: "2607.0.2",
  WFWorkflowIcon: { WFWorkflowIconStartColor: 4282601983, WFWorkflowIconGlyphNumber: 59446 },
  WFWorkflowTypes: [], WFWorkflowInputContentItemClasses: [], WFWorkflowOutputContentItemClasses: [], WFWorkflowImportQuestions: [], WFWorkflowHasOutputFallback: false, WFWorkflowHasShortcutInputVariables: false,
  WFWorkflowActions: actions,
})}</plist>\n`;
const raw = join(tmpdir(), `hybrid-health-${process.pid}.shortcut`);
writeFileSync(raw, plist);
try {
  execFileSync("plutil", ["-lint", raw]);
  if (process.argv.includes("--print")) console.log(plist);
  else {
    execFileSync("plutil", ["-convert", "binary1", raw]);
    if (OUT.includes("/")) mkdirSync(OUT.replace(/\/[^/]*$/, ""), { recursive: true });
    // Apple signs it, so an iPhone will accept it from outside the App Store. The file holds no personal data.
    execFileSync("shortcuts", ["sign", "--mode", "anyone", "--input", raw, "--output", OUT], { stdio: ["ignore", "inherit", "pipe"] });
    console.log(`${OUT}: ${actions.length} actions`);
  }
} finally { rmSync(raw, { force: true }); }
