# 🚨 Alert Status & Dress Code

🏛️ `SharePoint` · ⚡ `vanilla JS` · 🚫 `no build step` · 📦 `0 dependencies` · 📄 `2 pages supplied` · 🗄️ `2 lists` · 🔁 `field-mapped` · ⚖️ `MIT`

**Part of:** [HQ Web Tools](../../README.md) — low-footprint applications for a military headquarters portal
**Environment:** SharePoint Server / SharePoint Online · no server, no build system, no framework
**Roles:** Duty officer · All staff
**Status:** Used in a real headquarters; revised from user feedback

---

## 📋 Description

Two questions get asked constantly in a headquarters, and both have exactly one correct
answer at any moment: **what alert state are we in**, and **what dress is in force**. When
the answer lives in somebody's memory or in a signal from three hours ago, people guess —
and guessing wrong about alert state is not a small error.

This application puts the answer in one place. A duty officer sets the state per area from
an edit page; everyone else sees a read-only display.

A third page — what each level actually means — is **yours to write**. This repository
ships the entry button that links to it and the reference list behind the dress codes, but
not the page itself: the meaning of an alert level is an organisation's own policy and a
placeholder would be worse than a blank page.

Small application, high stakes: the risk here is not that it breaks, but that it shows
something confidently and that something is out of date.

## 🇬🇷 Σύνοψη

Εμφάνιση και ενημέρωση της ισχύουσας κατάστασης συναγερμού και της στολής ανά περιοχή. Ο
αξιωματικός υπηρεσίας ενημερώνει τις τιμές από ξεχωριστή σελίδα επεξεργασίας· όλοι οι
υπόλοιποι βλέπουν σελίδα μόνο ανάγνωσης· μια τρίτη σελίδα τεκμηριώνει τι σημαίνει κάθε
επίπεδο, ώστε να μπορεί κανείς να ενεργήσει χωρίς να ρωτήσει. Δύο λίστες: η μία κρατά την
τρέχουσα κατάσταση ανά περιοχή και ενημερώνεται, η άλλη είναι στατικός πίνακας αναφοράς
των στολών και μόνο διαβάζεται. Η εφαρμογή είναι μικρή αλλά κρίσιμη: ο κίνδυνος δεν είναι
να χαλάσει, αλλά να δείχνει με βεβαιότητα κάτι που έχει πάψει να ισχύει.

---

## 📑 Contents

| Section | What you will find |
|---|---|
| [🎯 Who is this for](#-who-is-this-for) | Two roles, three pages |
| [🔄 Information flow](#-information-flow) | One writer, many readers |
| [⚙️ How it works](#️-how-it-works) | The field map — the best pattern here |
| [🚀 Installation](#-installation) | Five steps |
| [🗄️ Lists and columns](#️-lists-and-columns) | Every column with its type |
| [🖼️ Logos, images and links](#️-logos-images-and-links) | Where assets live |
| [🔧 Configuration](#-configuration) | Every constant you must change |
| [🔐 Permissions](#-permissions) | Why write access matters more here |
| [⚠️ Known limitations](#️-known-limitations) | Documented, not hidden |

---

## 🎯 Who is this for

| Role | Page | What they can do |
|---|---|---|
| **Duty officer** <br><sub>authorised staff only</sub> | `Edit.aspx` | Set alert state and dress code per area, add notes |
| **All staff** | `Status.aspx` | See the current state — read-only |
| **All staff** | `System.aspx` | Read what each level and dress code means — **page content not supplied, see Installation** |

Two small **entry buttons** are also provided. They contain nothing but a link, so they can
be pasted on pages **anywhere**, including other sites — which is the correct way to
surface this application from an operations portal.

---

## 🔄 Information flow

```mermaid
flowchart LR
    DO["<b>Duty officer</b><br/>Edit.aspx"] -->|"MERGE on<br/>existing row"| L[("<b>AreaStatus</b><br/>one row per area")]
    L --> V["<b>Status.aspx</b><br/>read-only display"]
    REF[("<b>DressCodeReference</b><br/>static lookup")] -.->|"read only"| V
    REF -.-> SYS["<b>System.aspx</b><br/><i>your own content</i>"]
    V --> ALL["All staff"]
    SYS --> ALL

    style L fill:#fee2e2,stroke:#b91c1c,color:#b91c1c
    style REF fill:#f1f5f9,stroke:#64748b,color:#475569
    style V fill:#dbeafe,stroke:#1e40af,color:#1e40af
```

**One writer, many readers.** `AreaStatus` is the only thing that changes;
`DressCodeReference` is reference data that is populated once and then only read.

> ⚠️ **Rows are updated, never created.** The edit page issues a `MERGE` against an
> existing row. Areas must be created by hand in the list first — adding a new area is a
> list operation, not something the application can do.

---

## ⚙️ How it works

### The field map — the best pattern in this repository

Unlike most applications here, this one does **not** inline column names into its queries.
Every column is a named constant at the top of the fragment:

```javascript
var AREA_LIST          = "AreaStatus";
var DRESS_LIST         = "DressCodeReference";

var FIELD_AREA         = "AreaCode";
var FIELD_STATUS       = "AlertStatus";
var FIELD_DRESS        = "DressCode";
var FIELD_NOTES        = "Notes";
var FIELD_DETAILS      = "Details";
var FIELD_DRESS_LEVEL  = "DressCodeLevel";
var FIELD_CONTEXT      = "Context";
var FIELD_CATEGORY     = "Category";
var FIELD_INSTRUCTION  = "Instruction";
```

> ℹ️ **Why this matters to you.** If you already have a list holding alert state under
> different column names, you can point this application at it by editing nine constants —
> no need to touch a single query. Only this application and
> [`reports-returns-templates`](../reports-returns-templates) do this; everywhere else the
> column names are scattered through the REST calls.

### Writes

Reads are plain `GET`s. Writes follow the standard sequence — digest from
`/_api/contextinfo`, entity type, then `POST` with `X-HTTP-Method: MERGE` and `IF-MATCH: *`.
Documented once in [`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md).

### 📁 Files

| File | Role | Lines | REST calls |
|---|---|---:|---:|
| `src/01-status-view.html` | Read-only display of current state | 515 | 2 |
| `src/02-status-edit.html` | Duty officer's edit panel | 529 | 3 |
| `src/entry-button-status.html` | Link button for other pages | 40 | 0 |
| `src/entry-button-system.html` | Link button for other pages | 40 | 0 |

---

## 🚀 Installation

> ⚠️ **Before anything else:** read
> [`docs/SHAREPOINT-SETUP.md`](../../docs/SHAREPOINT-SETUP.md) § 0. Custom script must be
> enabled, or nothing here will run.

### Step 1 — Create the sub-site

Both lists and all three pages in **one sub-site**. The entry buttons are the exception —
they hold only a link and belong on *other* pages.

```mermaid
flowchart TD
    SS["<b>/your-site/alert/</b><br/>sub-site"]
    SS --> L1["AreaStatus<br/><i>live state, one row per area</i>"]
    SS --> L2["DressCodeReference<br/><i>static lookup</i>"]
    SS --> PG["SitePages/"]
    PG --> P1["Status.aspx — everyone"]
    PG --> P2["Edit.aspx — duty officer"]
    PG --> P3["System.aspx — everyone<br/><i>content you write</i>"]
    OTHER["Any other page,<br/>any site"] -.->|"entry buttons<br/>(links only)"| P1

    style SS fill:#dbeafe,stroke:#1e40af,color:#1e40af
    style OTHER fill:#f1f5f9,stroke:#64748b,color:#475569
```

> ℹ️ **Keep `Edit.aspx` as a separate page.** Not for code reasons — the fragments would
> work on one page — but because the two need **different permissions**, and in SharePoint
> permissions are easiest to manage per page and per list.

### Step 2 — Create the lists and populate them

Create both lists, then:

1. **Add one row to `AreaStatus` per area.** The application updates rows; it cannot create
   them.
2. **Populate `DressCodeReference` fully.** This is your organisation's dress policy — it
   is reference content, not sample data.

### Step 3 — Add the web parts

| Page | Web part |
|---|---|
| `Status.aspx` | `01-status-view.html` |
| `Edit.aspx` | `02-status-edit.html` |
| `System.aspx` | *(nothing from this repository — write the page yourself)* |
| Any other page | `entry-button-status.html` / `entry-button-system.html` |

> ℹ️ **Consider adding [`shared-ui/auto-refresh.html`](../shared-ui) to `Status.aspx`.** The
> display shows the state as at page load. On a wall screen or a page left open all day,
> that is exactly where a stale alert state goes unnoticed. The auto-refresh fragment is
> five lines and solves it. Do **not** add it to `Edit.aspx` — a reload mid-entry discards
> what the duty officer has typed.

### Step 4 — Change the configuration

See [Configuration](#-configuration).

### Step 5 — Test in this order

```mermaid
flowchart LR
    T1["1️⃣ Open Status<br/>as plain user"] --> T2["2️⃣ Change state<br/>on Edit"]
    T2 --> T3["3️⃣ Reload Status —<br/>does it show?"]
    T3 --> T4["4️⃣ Check System<br/>explains the level"]
    T4 --> T5["5️⃣ Confirm a plain user<br/>cannot write"]
```

Step 5 is the one people skip. Open `Edit.aspx` as an unprivileged account and confirm the
save fails — the code will not stop them, only list permissions will.

---

## 🗄️ Lists and columns

> ⚠️ **Internal names matter** — create them without spaces, then rename the display label.
> If your columns are named differently, change the `FIELD_*` constants instead of the
> columns.

### 🚨 `AreaStatus` — custom list, one row per area

| Column | Type | Notes |
|---|---|---|
| `Title` | Single line of text | Built in |
| `AreaCode` | Single line of text | Area identifier — one row per value |
| `AlertStatus` | Choice | `ALPHA / LOW`, `BRAVO / MEDIUM`, `CHARLIE / SIGNIFICANT`, `DELTA / HIGH` |
| `DressCode` | Choice | `0`, `1`, `2`, `3` |
| `Notes` | Multiple lines of text | Shown with the status |
| `Details` | Multiple lines of text | Longer detail |

### 👔 `DressCodeReference` — custom list, static

| Column | Type | Notes |
|---|---|---|
| `Title` | Single line of text | Built in |
| `DressCodeLevel` | Single line of text | Matches the `DressCode` values |
| `Context` | Single line of text | When this level applies |
| `Category` | Single line of text | Grouping |
| `Instruction` | Multiple lines of text | What to wear or do |

> ⚠️ **`Instruction` is the column users actually act on.** Everything else is
> presentation. Make sure what you put there matches your standing orders, and that
> somebody owns keeping it current.

---

## 🖼️ Logos, images and links

### Where images are stored

Upload to the site's **`SiteAssets`** library and reference them **site-relative**:

```javascript
// ✅ survives a site rename or a move to another environment
var leftLogo = "/your-site/alert/SiteAssets/left-logo.png";

// ❌ breaks on every environment but one
var leftLogo = "https://sharepoint.example.org/your-site/alert/SiteAssets/left-logo.png";
```

| Practical point | Why |
|---|---|
| Use **PNG with transparency** | A white-background JPEG shows a box against the navy header |
| Keep height around **78 px** | The CSS caps it; larger loads slowly for no gain |
| **Avoid spaces** in filenames | They become `%20` in the path |
| A wrong path **fails silently** | Missing image, no error — check the console |

Headers for these pages come from [`shared-ui`](../shared-ui).

### How to set the links

Both entry buttons hold a hardcoded target URL near the top. Point them at your own pages:

```javascript
var TARGET_URL = "/your-site/alert/SitePages/Status.aspx";   // site-relative
```

Because they are plain links, they work **across sites** — paste one on an operations
portal home page that lives elsewhere and it will still reach the status page.

---

## 🔧 Configuration

### `src/01-status-view.html` · `src/02-status-edit.html`

```javascript
var AREA_LIST  = "AreaStatus";
var DRESS_LIST = "DressCodeReference";
// plus the nine FIELD_* constants, if your columns are named differently
```

### Option arrays — `src/02-status-edit.html`

```javascript
var STATUS_OPTIONS = ["ALPHA / LOW","BRAVO / MEDIUM","CHARLIE / SIGNIFICANT","DELTA / HIGH"];
var DRESS_OPTIONS  = ["0","1","2","3"];
```

> ⚠️ These must match the `Choice` column values **exactly**, or saving writes a value the
> column rejects.

> ⚠️ **Replace the alert levels with your own scheme, and fill `DressCodeReference`
> yourself.** The levels shipped here are placeholders. The meanings behind them are yours
> to define, and `System.aspx` — the page that states them — is the one people will act on,
> which is exactly why this repository does not guess at its content.

---

## 🔐 Permissions

| Role | 🚨 `AreaStatus` | 👔 `DressCodeReference` |
|---|---|---|
| **Duty officer** | Contribute / Edit | Read |
| **All staff** | Read | Read |

> ⚠️ **Write access matters more in this application than in any other here.** The edit
> page performs no role check — it is a form that issues a `MERGE`. An incorrect alert
> level, displayed authoritatively to the whole headquarters, is worse than no display at
> all.
>
> Break inheritance on `AreaStatus` and grant Contribute to a named duty-officer group
> only. Everyone else gets Read.

> ℹ️ **Turn on list versioning for `AreaStatus`.** The application keeps no history of its
> own (see [Known limitations](#️-known-limitations)), and SharePoint's built-in versioning
> is the only way to answer "when did this change, and who changed it".

---

## ⚠️ Known limitations
| # | Limitation | Impact | Note |
|---|---|---|---|
| 1 | **No history** — updating a row overwrites the previous state | No record of when the level changed or who changed it | **Enable list versioning** |
| 2 | **No refresh** — the page shows state as at load | A page left open shows a stale alert level with no indication | Add [`shared-ui/auto-refresh.html`](../shared-ui) |
| 3 | **Authorisation is UI-only** | Any user can open the edit page | List permissions |
| 4 | **Rows must be pre-created** | Adding an area is a manual list operation | Acceptable — areas change rarely |
| 5 | **No "last updated" shown** | A reader cannot tell whether the display is current | — |
| 6 | **IE11 incompatible** | Template literals used throughout | None — modern browsers only |
| 7 | **No automated tests** | Correctness established by use | — |

---

## 📄 License

MIT — see [`LICENSE`](../../LICENSE). The licence covers the code only and carries no
endorsement by, or affiliation with, any organisation.

---

<sub>Part of [HQ Web Tools](../../README.md) · Shared patterns:
[`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md) · Deployment:
[`docs/SHAREPOINT-SETUP.md`](../../docs/SHAREPOINT-SETUP.md)</sub>
