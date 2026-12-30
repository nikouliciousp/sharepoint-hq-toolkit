/* ============================================================================
   HQ ATTENDANCE — SHARED CORE
   ----------------------------------------------------------------------------
   Uploaded once to SiteAssets and loaded by every fragment of this application:

     <script src="/your-site/SiteAssets/hq-attendance-core.js"></script>

   Web parts cannot share a JavaScript module, so every other application in this
   repository repeats its helpers in each fragment. This one does not, because the
   attendance rules are long and getting them out of step between the entry page and
   the dashboard would produce two different answers to "how many are present".

   Exposes one global: window.HQA

   WHAT IS IN HERE
     - REST helpers (GET/POST/MERGE/DELETE with the form digest)
     - reference data loaded from the Attendance Reference list, with a fallback
     - the counting rules, unchanged from the offline version:
         resolveCell / dayTally / strength / isCurrent
     - the week <-> row conversion: attendance{personId}{date} <-> D1..D7 columns
     - the write lock: who may edit which day
   ============================================================================ */
(function () {
  "use strict";

  var LISTS = {
    roster:     "Attendance Roster",
    week:       "Attendance Week",
    submission: "Attendance Submission",
    officers:   "Attendance Officers",
    reference:  "Attendance Reference"
  };

  /* ── site resolution ────────────────────────────────────────────────────── */
  function webUrl() {
    return (window._spPageContextInfo && _spPageContextInfo.webAbsoluteUrl) || location.origin;
  }
  function listUrl(key) {
    return webUrl() + "/_api/web/lists/getbytitle('" +
           encodeURIComponent(LISTS[key] || key).replace(/'/g, "%27") + "')";
  }
  function odataStr(v) { return String(v == null ? "" : v).replace(/'/g, "''"); }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  }

  /* ── REST ───────────────────────────────────────────────────────────────── */
  function get(url) {
    return new Promise(function (res, rej) {
      var x = new XMLHttpRequest();
      x.open("GET", url, true);
      x.setRequestHeader("Accept", "application/json;odata=verbose");
      x.onload = function () {
        if (x.status < 200 || x.status >= 300) { rej("HTTP " + x.status + " on " + url); return; }
        try { res(JSON.parse(x.responseText)); } catch (e) { rej("Cannot parse response"); }
      };
      x.onerror = function () { rej("Network error"); };
      x.send();
    });
  }

  /* Reads every page, not just the first 100. A G1 week is ~400 rows and the REST
     default would silently return a quarter of it. */
  function getAll(url) {
    var out = [];
    function page(u) {
      return get(u).then(function (d) {
        var r = (d.d && d.d.results) || [];
        out = out.concat(r);
        var next = d.d && d.d.__next;
        if (next && r.length) return page(next);
        return out;
      });
    }
    return page(url);
  }

  function digest() {
    var el = document.getElementById("__REQUESTDIGEST");
    if (el && el.value) return Promise.resolve(el.value);
    return new Promise(function (res, rej) {
      var x = new XMLHttpRequest();
      x.open("POST", webUrl() + "/_api/contextinfo", true);
      x.setRequestHeader("Accept", "application/json;odata=verbose");
      x.onload = function () {
        try { res(JSON.parse(x.responseText).d.GetContextWebInformation.FormDigestValue); }
        catch (e) { rej("Cannot read form digest"); }
      };
      x.onerror = function () { rej("Network error getting digest"); };
      x.send();
    });
  }

  function itemType(key) {
    return get(listUrl(key) + "?$select=ListItemEntityTypeFullName")
      .then(function (d) { return d.d.ListItemEntityTypeFullName; });
  }

  function write(method, url, payload, type, etag) {
    return digest().then(function (dg) {
      return new Promise(function (res, rej) {
        var x = new XMLHttpRequest();
        x.open("POST", url, true);
        x.setRequestHeader("Accept", "application/json;odata=verbose");
        if (payload) x.setRequestHeader("Content-Type", "application/json;odata=verbose");
        x.setRequestHeader("X-RequestDigest", dg);
        if (method !== "POST") {
          x.setRequestHeader("IF-MATCH", etag || "*");
          x.setRequestHeader("X-HTTP-Method", method);
        }
        x.onload = function () {
          if (x.status === 412) { rej("__conflict__"); return; }
          if ((x.status >= 200 && x.status < 300) || x.status === 204) {
            try { res(x.responseText ? JSON.parse(x.responseText) : null); }
            catch (e) { res(null); }
          } else rej("HTTP " + x.status + ": " + x.responseText);
        };
        x.onerror = function () { rej("Network error"); };
        if (payload) {
          payload.__metadata = { type: type };
          x.send(JSON.stringify(payload));
        } else x.send();
      });
    });
  }

  function create(key, payload) { return itemType(key).then(function (t) { return write("POST", listUrl(key) + "/items", payload, t); }); }
  function update(key, id, payload, etag) { return itemType(key).then(function (t) { return write("MERGE", listUrl(key) + "/items(" + id + ")", payload, t, etag); }); }
  function remove(key, id) { return write("DELETE", listUrl(key) + "/items(" + id + ")", null, null, "*"); }

  /* ── current user ───────────────────────────────────────────────────────── */
  function currentUser() {
    return get(webUrl() + "/_api/web/currentuser?$select=Email,Title,LoginName")
      .then(function (d) { return { email: (d.d.Email || "").toLowerCase(), title: d.d.Title || "", login: d.d.LoginName || "" }; });
  }

  /* Resolves the signed-in user to a branch and a role. Everything the pages show
     depends on this: a BSO sees one branch, the G1 sees all of them. */
  function whoAmI() {
    return currentUser().then(function (u) {
      if (!u.email) return { user: u, role: null, branch: "", reason: "no-email" };
      return getAll(listUrl("officers") + "/items?$select=Id,Title,Email,Branch,Role" +
                    "&$filter=Email eq '" + odataStr(u.email) + "' and IsActive eq 1&$top=20")
        .then(function (rows) {
          if (!rows.length) return { user: u, role: null, branch: "", reason: "not-registered" };
          var g1 = rows.filter(function (r) { return r.Role === "G1_MANAGER"; })[0];
          if (g1) return { user: u, role: "G1_MANAGER", branch: "", officerId: g1.Id };
          return { user: u, role: "BSO", branch: rows[0].Branch || "", officerId: rows[0].Id,
                   allBranches: rows.map(function (r) { return r.Branch; }).filter(Boolean) };
        });
    });
  }

  /* ── reference data ─────────────────────────────────────────────────────── */
  /* Minimal fallback. Enough to render the page and show the warning, not enough
     to run on: the real values live in the Attendance Reference list. */
  var FALLBACK = {
    branches: [],
    statuses: [
      { code: "PRESENT", presence: "PRESENT", category: "Present",  color: "#1f7a4d", remarks: false },
      { code: "ABSENT",  presence: "ABSENT",  category: "Absent",   color: "#8a1f1f", remarks: false }
    ],
    ranks: [], nations: [], holidays: {},
    settings: { report_time: "09:00" }
  };

  var R = null, refFailed = false;

  function loadReference() {
    return getAll(listUrl("reference") + "/items?$select=Category,Code,Label,Attr1,Attr2,Attr3,SortOrder" +
                  "&$filter=IsActive eq 1&$orderby=Category,SortOrder&$top=2000")
      .then(function (rows) {
        var ref = { branches: [], statuses: [], ranks: [], nations: [], holidays: {}, settings: {} };
        rows.forEach(function (r) {
          switch (r.Category) {
            case "Branch":
              ref.branches.push({ code: r.Code, name: r.Label || r.Code, pillar: r.Attr1 || "",
                                  counts_in_top: String(r.Attr2).toUpperCase() !== "NO", sort: r.SortOrder || 0 });
              break;
            case "Status":
              ref.statuses.push({ code: r.Code, presence: (r.Attr1 || "PRESENT").toUpperCase(),
                                  category: r.Attr2 || "Present", color: r.Attr3 || "#64748b",
                                  remarks: String(r.Label).toUpperCase().indexOf("REMARKS") > -1 });
              break;
            case "Rank":    ref.ranks.push({ code: r.Code, label: r.Label || r.Code, order: r.SortOrder || 0 }); break;
            case "Nation":  ref.nations.push({ code: r.Code, label: r.Label || r.Code }); break;
            case "Holiday": ref.holidays[r.Code] = r.Label || "Holiday"; break;   /* Code = YYYY-MM-DD */
            case "Setting": ref.settings[r.Code] = r.Label || ""; break;
          }
        });
        if (!ref.statuses.length) { refFailed = true; ref.statuses = FALLBACK.statuses; }
        if (!ref.settings.report_time) ref.settings.report_time = "09:00";
        R = ref;
        return ref;
      })
      .catch(function () { refFailed = true; R = FALLBACK; return R; });
  }

  function ref() { return R || FALLBACK; }
  function referenceFailed() { return refFailed; }
  function statusByCode(code) {
    var list = ref().statuses;
    for (var i = 0; i < list.length; i++) if (list[i].code === code) return list[i];
    return null;
  }

  /* ── dates and ISO weeks ────────────────────────────────────────────────── */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function toISO(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }

  function isoWeek(d) {
    var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day);
    var y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return { year: t.getUTCFullYear(), week: Math.ceil((((t - y0) / 86400000) + 1) / 7) };
  }
  function isoWeekString(d) { var w = isoWeek(d); return w.year + "-W" + pad(w.week); }
  function currentWeekString() { return isoWeekString(new Date()); }

  /* The seven dates of an ISO week, Monday first. */
  function weekDates(weekStr) {
    var m = /^(\d{4})-W(\d{1,2})$/.exec(weekStr);
    if (!m) return [];
    var year = +m[1], week = +m[2];
    var jan4 = new Date(Date.UTC(year, 0, 4));
    var monday = new Date(jan4);
    monday.setUTCDate(jan4.getUTCDate() - ((jan4.getUTCDay() || 7) - 1) + (week - 1) * 7);
    var out = [];
    for (var i = 0; i < 7; i++) {
      var d = new Date(monday);
      d.setUTCDate(monday.getUTCDate() + i);
      out.push({
        iso: d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()),
        dow: i + 1,
        label: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]
      });
    }
    return out;
  }
  function shiftWeek(weekStr, delta) {
    var ds = weekDates(weekStr);
    if (!ds.length) return weekStr;
    var d = new Date(ds[0].iso + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + delta * 7);
    return isoWeekString(new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  }

  /* ── counting rules — unchanged from the offline version ────────────────── */
  function withinWindow(effFrom, effTo, dateISO) {
    if (effFrom && dateISO < effFrom.slice(0, 10)) return false;
    if (effTo && dateISO > effTo.slice(0, 10)) return false;
    return true;
  }

  /* "N/A" | "HOLIDAY" | a status code.
     Order matters: posting window first, then holiday, then what actually happened,
     then what was planned, then PRESENT. The PRESENT default is why an absence has to
     be recorded and a present day does not. */
  function resolveCell(cell, person, dateISO) {
    if (!withinWindow(person.effFrom, person.effTo, dateISO)) return "N/A";
    if (ref().holidays[dateISO]) return "HOLIDAY";
    if (cell && cell.actual) return cell.actual;
    if (cell && cell.planned) return cell.planned;
    return "PRESENT";
  }
  function presenceOf(code) { var s = statusByCode(code); return s ? s.presence : "PRESENT"; }
  function categoryOf(code) { var s = statusByCode(code); return s ? s.category : "Present"; }
  function isDeviation(cell) { return !!(cell && cell.actual && cell.planned && cell.actual !== cell.planned); }

  /* POSTED / ATTACHED / AUGMENTEE are counted. Every other peStatus (DETACHED,
     POSTING OUT, TRANSFERRED, END OF TOUR, RETIREMENT, MEDICAL BOARD, OTHER) is a
     specific out-of-ToP kind: excluded from every count, listed by kind in remarks. */
  function isCurrent(p) { return p.peStatus === "POSTED" || p.peStatus === "ATTACHED" || p.peStatus === "AUGMENTEE"; }
  function isOutOfTop(p) { return !isCurrent(p); }
  function outOfTopKind(p) { return p.peStatus === "OUT_OF_TOP" ? (p.changeReason || "OUT OF ToP") : p.peStatus; }

  function dayTally(roster, attendance, dateISO) {
    var t = { present: 0, absent: 0 };
    roster.forEach(function (p) {
      if (isOutOfTop(p)) return;
      var r = resolveCell((attendance[p.id] || {})[dateISO], p, dateISO);
      if (r === "N/A" || r === "HOLIDAY") return;
      if (presenceOf(r) === "PRESENT") t.present++; else t.absent++;
    });
    return t;
  }

  function strength(roster, peAuthorised) {
    var posted = 0, attached = 0, augmentee = 0, outOfTop = 0;
    roster.forEach(function (p) {
      if (p.peStatus === "POSTED") posted++;
      else if (p.peStatus === "ATTACHED") attached++;
      else if (p.peStatus === "AUGMENTEE") augmentee++;
      else outOfTop++;
    });
    return {
      peAuthorised: peAuthorised || 0,
      posted: posted, attached: attached, augmentee: augmentee, outOfTop: outOfTop,
      currentPE: posted + attached,
      currentAll: posted + attached + augmentee
    };
  }

  /* ── week row <-> attendance map ────────────────────────────────────────── */
  /* One list item holds a person's whole week: D1Planned..D7Planned,
     D1Actual..D7Actual, D1Remarks.., D1From.., D1To... These two functions are the
     only place that knows it — everything above works on attendance{id}{date}. */
  function rowToCells(row, weekStr) {
    var out = {};
    weekDates(weekStr).forEach(function (d, i) {
      var n = i + 1;
      out[d.iso] = {
        planned: row["D" + n + "Planned"] || "",
        actual:  row["D" + n + "Actual"]  || "",
        remarks: row["D" + n + "Remarks"] || "",
        from:    row["D" + n + "From"]    || "",
        to:      row["D" + n + "To"]      || ""
      };
    });
    return out;
  }

  function cellsToRow(cells, weekStr) {
    var p = {};
    weekDates(weekStr).forEach(function (d, i) {
      var n = i + 1, c = cells[d.iso] || {};
      p["D" + n + "Planned"] = c.planned || "";
      p["D" + n + "Actual"]  = c.actual  || "";
      p["D" + n + "Remarks"] = c.remarks || "";
      p["D" + n + "From"]    = c.from    || "";
      p["D" + n + "To"]      = c.to      || "";
    });
    return p;
  }

  function rosterRowToPerson(r) {
    return {
      itemId: r.Id, id: r.Title, rank: r.Rank || "", name: r.FirstName || "", surname: r.Surname || "",
      nation: r.Nation || "", telephone: r.Telephone || "", peStatus: r.PeStatus || "POSTED",
      effFrom: r.EffFrom ? String(r.EffFrom).slice(0, 10) : "",
      effTo:   r.EffTo   ? String(r.EffTo).slice(0, 10)   : "",
      changeReason: r.ChangeReason || "", branch: r.Branch || ""
    };
  }

  /* ── the write lock ─────────────────────────────────────────────────────── */
  /* A BSO may write a day only while it is today or later AND the branch has not
     submitted it. The G1 may always write. Returns a reason when it refuses, so the
     page can say why rather than just greying a cell out.

     This decides what the page offers. It is not security: list permissions are.  */
  function canEdit(role, dateISO, submissionStatus) {
    if (role === "G1_MANAGER") return { ok: true };
    if (role !== "BSO") return { ok: false, reason: "You are not registered as a branch officer." };
    var today = toISO(new Date());
    if (dateISO < today) return { ok: false, reason: "Past days can only be changed by G1." };
    if (submissionStatus === "SUBMITTED") return { ok: false, reason: "Already submitted — ask G1 to reopen it." };
    return { ok: true };
  }

  window.HQA = {
    LISTS: LISTS,
    webUrl: webUrl, listUrl: listUrl, odataStr: odataStr, esc: esc,
    get: get, getAll: getAll, create: create, update: update, remove: remove, itemType: itemType, write: write,
    currentUser: currentUser, whoAmI: whoAmI,
    loadReference: loadReference, ref: ref, referenceFailed: referenceFailed, statusByCode: statusByCode,
    toISO: toISO, isoWeekString: isoWeekString, currentWeekString: currentWeekString,
    weekDates: weekDates, shiftWeek: shiftWeek,
    withinWindow: withinWindow, resolveCell: resolveCell, presenceOf: presenceOf,
    categoryOf: categoryOf, isDeviation: isDeviation,
    isCurrent: isCurrent, isOutOfTop: isOutOfTop, outOfTopKind: outOfTopKind,
    dayTally: dayTally, strength: strength,
    rowToCells: rowToCells, cellsToRow: cellsToRow, rosterRowToPerson: rosterRowToPerson,
    canEdit: canEdit
  };
})();
