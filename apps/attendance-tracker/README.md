# 🗓️ Attendance Tracker

🏛️ `SharePoint` · ⚡ `vanilla JS` · 🚫 `no build step` · 🔒 `role-aware` · 📋 `5 lists`

Daily attendance for a headquarters, branch by branch. Each branch officer records their own
people and submits the day; G1 reads across every branch and is the only role that can change
a day once it is submitted.

---

## 📋 Description

Every branch has a sheet for the week. The officer marks who is absent and why, submits the
day before the report time, and the day locks. G1 sees the whole headquarters: manning
against the table of organisation, absence by branch and by day, the categories for the COS
slide, who reported on time, and where what happened differed from what was planned.

The counting rules are the part that matters and the part that is easy to get wrong, so they
live in **one file** that every page loads — not copied into each one.

## 🇬🇷 Σύνοψη

Ημερήσια παρουσία προσωπικού ανά τμήμα. Κάθε αξιωματικός τμήματος καταχωρεί τους δικούς του
και υποβάλλει την ημέρα· μετά την υποβολή η ημέρα κλειδώνει. Το G1 βλέπει όλα τα τμήματα και
είναι ο μόνος ρόλος που μπορεί να αλλάξει υποβληθείσα ή προηγούμενη ημέρα.

---

## 📑 Contents

| Section | What you will find |
|---|---|
| [🎯 Who is this for](#-who-is-this-for) | Two roles, four pages |
| [🔄 Information flow](#-information-flow) | A day, from entry to the COS slide |
| [⚙️ How it works](#️-how-it-works) | The counting rules, the week row, the lock |
| [🚀 Installation](#-installation) | Six steps, starting with the shared script |
| [🗄️ Lists and columns](#️-lists-and-columns) | All five lists |
| [🔧 Configuration](#-configuration) | The little that is in the code, and the lot that is not |
| [🔐 Permissions](#-permissions) | ⚠️ The lock is not security on its own |
| [⚠️ Known limitations](#️-known-limitations) | Documented, not hidden |

---

## 🎯 Who is this for

| Role | Page | What they can do |
|---|---|---|
| **Branch officer (BSO)** <br><sub>two per branch</sub> | `Branch Attendance.aspx` | Record their own branch's week, submit the day, prepare next week's plan |
| **Branch officer** | `Roster.aspx` | Add and maintain their own branch's people |
| **G1 manager** | `G1 Dashboard.aspx` | Read every branch, declare holidays, reopen a submitted day, correct anything |
| **G1 manager** | all pages | Edit any branch, any day, at any time |

### The four pages

| Page | Fragment | Purpose |
|---|---|---|
| Landing | `00-landing-navigation.html` | Cards, filtered by the signed-in user's role |
| Branch entry | `01-branch-entry.html` | The weekly sheet — the page officers use daily |
| G1 dashboard | `02-g1-dashboard.html` | Manning, absence, COS slide, readiness, deviations, holidays |
| Roster | `03-roster.html` | Who is in the branch |

> ℹ️ **Two officers per branch share one sheet.** Both see and edit the same data. If they
> save at the same moment the second one is told that someone else changed it and the page
> reloads, rather than one silently overwriting the other — see
> [Concurrent edits](#concurrent-edits).

---

## 🔄 Information flow

```mermaid
flowchart TD
    R["<b>Roster</b><br/>who is in the branch"] --> W
    W["<b>Branch officer</b><br/>marks absences for the week"] --> S{"Submit the day?"}
    S -->|"before report time"| ON["Submission recorded<br/><i>ON TIME</i>"]
    S -->|"after report time"| LT["Submission recorded<br/><i>LATE</i>"]
    ON --> L["🔒 Day locks for the branch"]
    LT --> L
    L --> G["<b>G1 dashboard</b><br/>manning · absence · COS · readiness"]
    L -.->|"G1 reopens, with a reason"| W

    style L fill:#fef3c7,stroke:#b45309,color:#78350f
    style G fill:#dbeafe,stroke:#1e40af,color:#1e40af
    style ON fill:#dcfce7,stroke:#166534,color:#166534
```

### Where the data sits

```mermaid
flowchart LR
    RO["<b>Attendance Roster</b><br/>one row per person"] --> WK
    WK["<b>Attendance Week</b><br/>one row per person per week"]
    SU["<b>Attendance Submission</b><br/>one row per branch per day"] -.->|"locks"| WK
    OF["<b>Attendance Officers</b><br/>who is BSO where"] -.->|"scopes every query"| WK
    RF["<b>Attendance Reference</b><br/>branches · statuses · holidays"] -.->|"fills the form"| WK

    style WK fill:#dcfce7,stroke:#166534,color:#166534
    style SU fill:#fef3c7,stroke:#b45309,color:#78350f
    style OF fill:#f3e8ff,stroke:#7e22ce,color:#581c87
```

---

## ⚙️ How it works

### One row per person per week

This is the decision everything else follows from.

A row per person per **day** would be the obvious shape, and it does not work: 400 people
over a year is **146,000 items**, and SharePoint refuses any query returning more than 5,000.
A row per person per **week**, with the seven days as columns, is 20,800 items a year — and a
branch officer's query returns **6 rows**, the G1's returns 400.

| | Items/year, 199 people | Items/year, 400 people |
|---|---:|---:|
| One row per person per day | 72,635 | 146,000 |
| **One row per person per week** | **10,348** | **20,800** |

It also matches the page: `resolveCell()` needs all seven days of a row at once to draw it,
and one item means one save when an officer changes three cells.

`rowToCells()` and `cellsToRow()` in the shared core are the only two functions that know
about `D1Planned`…`D7Actual`. Everything else works on `attendance{personId}{date}`.

### What counts as present

```mermaid
flowchart LR
    A["A cell"] --> B{"Inside the person's<br/>posting window?"}
    B -->|"No"| NA["N/A — not counted"]
    B -->|"Yes"| C{"Declared holiday?"}
    C -->|"Yes"| HO["HOLIDAY — not counted"]
    C -->|"No"| D{"An actual value?"}
    D -->|"Yes"| AC["Use it"]
    D -->|"No"| E{"A planned value?"}
    E -->|"Yes"| PL["Use it"]
    E -->|"No"| PR["PRESENT"]

    style PR fill:#dcfce7,stroke:#166534,color:#166534
    style NA fill:#f1f5f9,stroke:#64748b,color:#475569
    style HO fill:#fff7ed,stroke:#9a3412,color:#9a3412
```

> ℹ️ **An untouched day counts as present.** That is deliberate: in a headquarters most people
> are present most days, so recording only the exceptions is what makes the sheet usable. It
> is also why **submission matters** — without it there is no way to tell "everyone present"
> from "nobody looked at it".

### Who is in the strength

Only **POSTED**, **ATTACHED** and **AUGMENTEE** count. Every other PE status — DETACHED,
POSTING OUT, TRANSFERRED, END OF TOUR, RETIREMENT, MEDICAL BOARD, OTHER — removes the person
from every count and lists them by kind in the ToP remarks.

| Figure | What it means |
|---|---|
| `currentPE` | POSTED + ATTACHED — the organic strength |
| `currentAll` | plus AUGMENTEE — includes exercise augmentees |
| `outOfTop` | everyone else on the roster, excluded from both |

### Plan and actual

A branch prepares **next week's plan** — the leaves and TDY it expects. When the week
arrives, the officer records what **actually** happened. Where the two differ the cell carries
a dot, and the G1 **Deviations** view lists every one. This is what the two sets of columns
are for.

### The lock

```
A branch officer may write a day when:
    the day is today or later        — past days are closed
  AND the branch has not submitted it — submitted days are closed

G1 may always write.
```

| | Today, before submit | Today, after submit | A past day | Next week's plan |
|---|---|---|---|---|
| **Branch officer** | ✅ writes | 🔒 locked | 🔒 locked | ✅ writes the plan |
| **G1** | ✅ | ✅ | ✅ | ✅ |

A locked cell is disabled and carries the reason as its tooltip, so the officer sees *why*
rather than just a grey box.

**Reopening.** The only route back into a submitted day is G1 pressing **Reopen** on the
Readiness view. It asks for a reason and records who reopened it, when, and why — because
"only the manager changes a submitted day" has to be demonstrable afterwards, not just true.

### Concurrent edits

Two officers share a branch, so two people can open the same week. Writes go out under
`IF-MATCH`, so if the row moved since it was read SharePoint rejects the write with **HTTP
412** and the page says *"someone else changed this week while you were editing"* and
reloads. Nobody's work is silently overwritten.

### 📁 Files

| File | Purpose | Lines |
|---|---|---|
| `assets/hq-attendance-core.js` | **Shared core** — REST, reference data, counting rules, the week row, the lock | 379 |
| `src/00-landing-navigation.html` | Cards filtered by role | 92 |
| `src/01-branch-entry.html` | The weekly sheet | 411 |
| `src/02-g1-dashboard.html` | Six G1 views | 429 |
| `src/03-roster.html` | Branch roster | 319 |

> ℹ️ **Why a shared file, when no other application here has one.** Web parts cannot share a
> JavaScript module, so every other application in this repository repeats its helpers in each
> fragment. These rules are too long for that, and worse, a copy that drifted would make the
> entry page and the dashboard give **two different answers to "how many are present"**. The
> core is uploaded once to `SiteAssets` and loaded with a `<script src="…">`. It is a file on
> the same site, not an external dependency.

---

## 🚀 Installation

### Step 1 — Create the sub-site

One sub-site holds the five lists and the four pages. Lists do not cross webs: a page on
another site cannot read them, so everything lives together.

```
/your-site/attendance/
├── Lists:  Attendance Roster · Attendance Week · Attendance Submission
│           Attendance Officers · Attendance Reference
├── SiteAssets:  hq-attendance-core.js
└── SitePages:   Home · Branch Attendance · Roster · G1 Dashboard
```

### Step 2 — Upload the shared core

Upload `assets/hq-attendance-core.js` to **SiteAssets** on that sub-site. Then correct the
path in the `<script src>` tag that each fragment opens with — it sits just below the header
comment, before the fragment's own `<div>`:

```html
<script src="/your-site/SiteAssets/hq-attendance-core.js"></script>
```

> ⚠️ **Nothing works until this is right.** Each page checks for it and says so plainly rather
> than failing silently.

### Step 3 — Create the five lists

See [Lists and columns](#️-lists-and-columns). **Index these columns** — without them the
queries break once the lists grow:

| List | Index |
|---|---|
| `Attendance Roster` | `Branch` |
| `Attendance Week` | `Branch`, `WeekISO`, `PersonId` |
| `Attendance Submission` | `Branch`, `ReportDate` |
| `Attendance Officers` | `Email` |
| `Attendance Reference` | `Category` |

### Step 4 — Fill the reference list

Nothing renders without it. One row per value:

| `Category` | `Code` | `Label` | `Attr1` | `Attr2` | `Attr3` |
|---|---|---|---|---|---|
| `Branch` | `G1` | `G1 Personnel` | pillar | `NO` to exclude from ToP | — |
| `Status` | `ORDINARY LEAVE` | — | `ABSENT` | `Leaves` | `#3a7d44` |
| `Status` | `NATO TDY` | `REMARKS` | `ABSENT` | `NATO Exerc-Courses TDY` | `#b5701a` |
| `Rank` | `OF-3` | `Major` | — | — | — |
| `Nation` | `GRC` | `Greece` | — | — | — |
| `Holiday` | `2026-12-25` | `Christmas` | — | — | — |
| `Setting` | `report_time` | `09:00` | — | — | — |

> ℹ️ **`Attr1` is presence, `Attr2` is the COS category, `Attr3` is the colour.** Put the word
> `REMARKS` in a status's `Label` to make remarks mandatory for it — TDY, courses and missions
> need a location, and the page asks as soon as the status is picked rather than at submit.

> ℹ️ **Holidays are rows here too**, with the date in `Code`. G1 declares them from the
> dashboard, which writes these rows — nobody edits the list by hand.

### Step 5 — Register the officers

Two per branch, plus G1. Until someone is in this list, every page tells them they are not
registered and shows nothing — which is the right answer, not a bug.

| `Title` | `Email` | `Branch` | `Role` | `IsActive` |
|---|---|---|---|---|
| *name* | *their account e-mail* | `G1` | `BSO` | Yes |
| *name* | *their account e-mail* | `G1` | `BSO` | Yes |
| *name* | *their account e-mail* | *(empty)* | `G1_MANAGER` | Yes |

### Step 6 — Add the web parts

One fragment per page. Modern page → **Embed**; classic → **Script Editor**.

| Page | Fragment |
|---|---|
| `Home.aspx` | `00-landing-navigation.html` |
| `Branch Attendance.aspx` | `01-branch-entry.html` |
| `Roster.aspx` | `03-roster.html` |
| `G1 Dashboard.aspx` | `02-g1-dashboard.html` |

Then replace `/your-site/` in the landing page's `PAGES` array with your own path.

### Step 7 — Test in this order

```mermaid
flowchart LR
    A["Sign in as a BSO<br/>→ landing shows 2 cards"] --> B["Roster: add a person"]
    B --> C["Branch entry: mark an absence<br/>→ Save"]
    C --> D["Submit today<br/>→ cells go grey"]
    D --> E["Sign in as G1<br/>→ 3 cards, dashboard loads"]
    E --> F["Readiness: Reopen<br/>→ BSO can edit again"]
```

---

## 🗄️ Lists and columns

### 👤 `Attendance Roster` — custom list

| Column | Type | Notes |
|---|---|---|
| `Title` | Single line of text | `<BRANCH>-<n>`, e.g. `G1-1`. Referenced by `Attendance Week` |
| `Branch` | Choice | **indexed** |
| `Rank` · `Nation` | Choice | From the reference list |
| `FirstName` · `Surname` | Single line of text | |
| `Telephone` | Single line of text | |
| `PeStatus` | Choice | `POSTED`, `ATTACHED`, `AUGMENTEE`, `DETACHED`, `POSTING OUT`, `TRANSFERRED`, `END OF TOUR`, `RETIREMENT`, `MEDICAL BOARD`, `OTHER` |
| `EffFrom` · `EffTo` | Date | The posting window. Empty = no limit |
| `ChangeReason` | Single line of text | For out-of-ToP kinds |
| `IsActive` | Yes/No | Removing a person sets this to `No` — the row and their history stay |

### 📅 `Attendance Week` — custom list

| Column | Type | Notes |
|---|---|---|
| `Title` | Single line of text | `<person-id>:<week>` |
| `PersonId` | Single line of text | **indexed** — matches `Attendance Roster.Title` |
| `Branch` | Choice | **indexed** — copied from the roster so filtering needs no join |
| `WeekISO` | Single line of text | `2026-W25` — **indexed** |
| `D1Planned` … `D7Planned` | Choice | Monday to Sunday |
| `D1Actual` … `D7Actual` | Choice | |
| `D1Remarks` … `D7Remarks` | Single line of text | Required for statuses marked `REMARKS` |
| `D1From`/`D1To` … `D7From`/`D7To` | Single line of text | Times, where they apply |

> ⚠️ **28 of these 35 columns are the seven days repeated.** It reads badly in list settings
> and well in practice — see [One row per person per week](#one-row-per-person-per-week).

### 🔒 `Attendance Submission` — custom list

| Column | Type | Notes |
|---|---|---|
| `Title` | Single line of text | `<BRANCH>:<date>` |
| `Branch` | Choice | **indexed** |
| `ReportDate` | Date | **indexed** |
| `Status` | Choice | `OPEN`, `SUBMITTED`, `REOPENED` |
| `SubmittedBy` | Single line of text | Taken from `/_api/web/currentuser`, never typed |
| `SubmittedAt` | Date and Time | Compared with `report_time` for Readiness |
| `ReopenedBy` · `ReopenedAt` · `ReopenReason` | Text / DateTime / Text | Written when G1 reopens a day |

### 👮 `Attendance Officers` — custom list

| Column | Type | Notes |
|---|---|---|
| `Title` | Single line of text | Name |
| `Email` | Single line of text | **indexed** — must match the account e-mail |
| `Branch` | Choice | Their branch; empty for G1 |
| `Role` | Choice | `BSO` or `G1_MANAGER` |
| `IsActive` | Yes/No | |

### 🗂️ `Attendance Reference` — custom list

| Column | Type | Notes |
|---|---|---|
| `Title` | Single line of text | Any label |
| `Category` | Choice | `Branch`, `Status`, `Rank`, `Nation`, `Holiday`, `Setting` — **indexed** |
| `Code` · `Label` | Single line of text | For `Holiday`, `Code` is the date |
| `Attr1` · `Attr2` · `Attr3` | Single line of text | See [Step 4](#step-4--fill-the-reference-list) |
| `SortOrder` | Number | |
| `IsActive` | Yes/No | `No` retires a value without touching past records |

---

## 🔧 Configuration

Unlike every other application here, almost nothing is configured **in** the code. The branch
list, the status codes, the ranks, the nations, the holidays and the report time are all rows
in `Attendance Reference`, and who may do what is rows in `Attendance Officers`. That is
deliberate: a headquarters changes its branch list more often than anyone wants to re-paste a
web part.

What is left in the files:

### Every fragment — the path to the shared core

```html
<script src="/your-site/SiteAssets/hq-attendance-core.js"></script>
```

⚠️ The one line that must be right in all four fragments, or nothing loads. Each page
checks for `window.HQA` and reports the missing file rather than failing silently.

### `assets/hq-attendance-core.js` — the list names

```javascript
var LISTS = {
  roster:     "Attendance Roster",
  week:       "Attendance Week",
  submission: "Attendance Submission",
  officers:   "Attendance Officers",
  reference:  "Attendance Reference"
};
```

Change these only if your lists are named differently. One place, not five.

### `src/00-landing-navigation.html` — the page links

```javascript
var PAGES = [
  { key: "entry",     url: "/your-site/attendance/SitePages/Branch%20Attendance.aspx", … },
  { key: "roster",    url: "/your-site/attendance/SitePages/Roster.aspx",              … },
  { key: "dashboard", url: "/your-site/attendance/SitePages/G1%20Dashboard.aspx",      … }
];
```

⚠️ Replace `/your-site/` with your own path. The `roles` array on each card is what hides the
G1 dashboard from branch officers — leave it alone unless you are adding a page.

### What is **not** in the code

| Setting | Where it lives | Who changes it |
|---|---|---|
| Branch list, pillars, what counts in the ToP | `Attendance Reference`, `Category = Branch` | G1, in the list |
| Status codes, presence, COS category, colour | `Attendance Reference`, `Category = Status` | G1, in the list |
| Ranks, nations | `Attendance Reference` | G1, in the list |
| Holidays | `Attendance Reference`, `Category = Holiday` | **G1, from the dashboard** |
| Report time for Readiness | `Attendance Reference`, `Setting / report_time` | G1, in the list |
| Who is BSO where, who is G1 | `Attendance Officers` | G1, in the list |

---

## 🔐 Permissions

> ⚠️ **The lock in the page is not security.** It disables cells and hides buttons. It does
> not stop anyone writing to the lists from the SharePoint UI, a view, or any other page.

What actually enforces it:

| List | Branch officers | G1 |
|---|---|---|
| `Attendance Roster` | Contribute | Full Control |
| `Attendance Week` | Contribute | Full Control |
| `Attendance Submission` | **Contribute, item-level: create and edit own only** | Full Control |
| `Attendance Officers` | **Read** | Full Control |
| `Attendance Reference` | **Read** | Full Control |

The two that matter are `Attendance Officers` — read-only, or an officer could reassign
themselves to another branch — and `Attendance Reference`, read-only, or anyone could declare
a holiday and remove a day from the counts.

> ⚠️ **SharePoint item-level permissions do not stop a branch officer editing another
> branch's row in `Attendance Week`.** The page never shows it, and the officer list scopes
> every query, but Contribute is Contribute. If that matters, split the list per branch or
> put a flow in front of the writes. This is an honest limit, not a solved problem.

> ℹ️ **Personal data.** Name, rank, nation, telephone and a daily record of absences with
> reasons — including medical ones. This needs the same decision and retention rule as the
> [personnel registry](../personnel-registry): who may read it, and for how long it is kept.

---

## ⚠️ Known limitations

| # | Limitation | Impact | Note |
|---|---|---|---|
| 1 | **The lock is a UI gate** | A determined user with Contribute can write a locked day from elsewhere | Enforce with list permissions — see [Permissions](#-permissions) |
| 2 | **A branch officer can technically edit another branch's week row** | The page never offers it; SharePoint allows it | Split per branch if it matters |
| 3 | **An untouched day counts as present** | A branch that never opens the page looks fully present | Readiness is the check — it shows who never submitted |
| 4 | **Yearly reporting needs care** | 20,800 rows a year at 400 people; a query without `WeekISO` will hit the 5,000 limit | Report week by week — `WeekISO` is indexed for exactly this |
| 5 | **No Excel export** | Figures have to be read off the dashboard or queried in SharePoint | Every number is on the dashboard; a CSV export like the one in [`reports-returns-templates`](../reports-returns-templates) would be the next addition |
| 6 | **Remarks are one line per day** | A long explanation gets truncated | Single line of text, by choice — the COS slide needs it short |
| 7 | **No audit of ordinary edits** | Who changed a cell before submission is not recorded | SharePoint version history on `Attendance Week` covers it if enabled |
| 8 | **No automated tests in the pages** | The shared core is tested; the pages are not | `tests/test-core.js` — 39 tests over the counting rules, week conversion and the lock; run `node tests/test-core.js` |

---

## 📄 License

MIT — see [LICENSE](../../LICENSE).
