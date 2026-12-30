/* Unit tests for hq-attendance-core.js
 *
 * Run:  node tests/test-core.js        (from the attendance-tracker folder)
 *
 * No test framework and no dependencies — Node's own `vm` module loads the core
 * file into a stub context that provides just enough of a browser for it to
 * evaluate, and each assertion compares a returned value against an expected one.
 *
 * These are the rules worth testing: ISO week arithmetic, the posting window, the
 * planned/actual resolution order, the strength counting rules, the week-row
 * round trip, and the edit lock. A wrong answer in any of them is a wrong figure
 * on a briefing slide, which is why this one file exists.
 */
const fs = require("fs"), vm = require("vm"), path = require("path");

const CORE = path.join(__dirname, "..", "assets", "hq-attendance-core.js");
const src = fs.readFileSync(CORE, "utf8");

const ctx = {
  window: {}, document: { getElementById: () => null },
  location: { origin: "https://example.org" }, XMLHttpRequest: function () {},
  Promise, console, Intl, Date, JSON, String, Number, Math, RegExp, Object, Array,
  encodeURIComponent, isNaN, parseInt, parseFloat
};
ctx.window = ctx;
vm.createContext(ctx);
new vm.Script(src).runInContext(ctx);
const H = ctx.window.HQA;

let pass = 0, fail = 0;
function t(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  ok ? pass++ : fail++;
  console.log((ok ? "  ✓ " : "  ✗ ") + name +
    (ok ? "" : "\n      got : " + JSON.stringify(got) +
               "\n      want: " + JSON.stringify(want)));
}

// --- ISO weeks ---
t("isoWeekString 2026-06-15 (Mon)", H.isoWeekString(new Date(2026, 5, 15)), "2026-W25");
t("weekDates length", H.weekDates("2026-W25").length, 7);
t("weekDates starts Monday", H.weekDates("2026-W25")[0].iso, "2026-06-15");
t("weekDates ends Sunday", H.weekDates("2026-W25")[6].iso, "2026-06-21");
t("shiftWeek +1", H.shiftWeek("2026-W25", 1), "2026-W26");
t("shiftWeek -1", H.shiftWeek("2026-W25", -1), "2026-W24");
t("week 1 of 2026 starts in 2025", H.weekDates("2026-W01")[0].iso, "2025-12-29");

// --- posting window ---
t("window: no limits", H.withinWindow("", "", "2026-06-15"), true);
t("window: before effFrom", H.withinWindow("2026-07-01", "", "2026-06-15"), false);
t("window: after effTo", H.withinWindow("", "2026-06-10", "2026-06-15"), false);
t("window: inside", H.withinWindow("2026-06-01", "2026-06-30", "2026-06-15"), true);

// --- resolveCell: actual beats planned, window beats both ---
const p = { effFrom: "", effTo: "", peStatus: "POSTED" };
t("resolve: empty -> PRESENT", H.resolveCell(null, p, "2026-06-15"), "PRESENT");
t("resolve: planned only", H.resolveCell({ planned: "ON DUTY" }, p, "2026-06-15"), "ON DUTY");
t("resolve: actual wins", H.resolveCell({ planned: "ON DUTY", actual: "SICK LEAVE" }, p, "2026-06-15"), "SICK LEAVE");
t("resolve: outside window", H.resolveCell({ actual: "X" }, { effFrom: "2026-07-01", effTo: "" }, "2026-06-15"), "N/A");

// --- deviation ---
t("deviation: differs", H.isDeviation({ planned: "ON DUTY", actual: "SICK LEAVE" }), true);
t("deviation: same", H.isDeviation({ planned: "ON DUTY", actual: "ON DUTY" }), false);
t("deviation: no plan", H.isDeviation({ actual: "SICK LEAVE" }), false);

// --- strength counting rules ---
const roster = [{ peStatus: "POSTED" }, { peStatus: "POSTED" }, { peStatus: "ATTACHED" },
                { peStatus: "AUGMENTEE" }, { peStatus: "POSTING OUT" }, { peStatus: "DETACHED" }];
const s = H.strength(roster, 10);
t("strength.posted", s.posted, 2);
t("strength.attached", s.attached, 1);
t("strength.augmentee", s.augmentee, 1);
t("strength.outOfTop", s.outOfTop, 2);
t("strength.currentPE", s.currentPE, 3);
t("strength.currentAll", s.currentAll, 4);
t("isCurrent POSTED", H.isCurrent({ peStatus: "POSTED" }), true);
t("isCurrent DETACHED", H.isCurrent({ peStatus: "DETACHED" }), false);

// --- week row round-trip: cells -> 7 day columns -> cells ---
const cells = {
  "2026-06-15": { planned: "ON DUTY", actual: "SICK LEAVE", remarks: "r", from: "08:00", to: "16:00" },
  "2026-06-16": { planned: "PRESENT", actual: "", remarks: "", from: "", to: "" }
};
const row = H.cellsToRow(cells, "2026-W25");
t("cellsToRow D1Planned", row.D1Planned, "ON DUTY");
t("cellsToRow D1Actual", row.D1Actual, "SICK LEAVE");
t("cellsToRow D7 empty", row.D7Planned, "");
const back = H.rowToCells(row, "2026-W25");
t("round-trip D1 planned", back["2026-06-15"].planned, "ON DUTY");
t("round-trip D1 actual", back["2026-06-15"].actual, "SICK LEAVE");
t("round-trip D1 from", back["2026-06-15"].from, "08:00");
t("round-trip 7 days", Object.keys(back).length, 7);

// --- the edit lock ---
const today = H.toISO(new Date());
const yest = H.toISO(new Date(Date.now() - 86400000));
const tom = H.toISO(new Date(Date.now() + 86400000));
t("lock: G1 may change a past day", H.canEdit("G1_MANAGER", yest, "SUBMITTED").ok, true);
t("lock: BSO today open", H.canEdit("BSO", today, "OPEN").ok, true);
t("lock: BSO today submitted", H.canEdit("BSO", today, "SUBMITTED").ok, false);
t("lock: BSO past", H.canEdit("BSO", yest, "OPEN").ok, false);
t("lock: BSO future plan", H.canEdit("BSO", tom, "OPEN").ok, true);
t("lock: unknown role", H.canEdit(null, today, "OPEN").ok, false);

console.log("\n  " + pass + " pass, " + fail + " fail");
process.exit(fail ? 1 : 0);
