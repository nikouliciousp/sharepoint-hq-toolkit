# 📊 Reports & Returns — Periodic Staff Reporting

🏛️ `SharePoint` · ⚡ `vanilla JS` · 🚫 `no build step` · 📦 `0 dependencies` · 📄 `3 pages` · 🗄️ `2 lists` · ⚖️ `MIT`

**Part of:** [HQ Web Tools](../../README.md) — low-footprint applications for a military headquarters portal
**Environment:** SharePoint Server / SharePoint Online · no server, no build system, no framework
**Roles:** Drafter · R&R Manager · All staff
**Sibling:** [`reports-returns-templates`](../reports-returns-templates) — the templates these reports are written from
**Status:** Used in a real headquarters; revised from user feedback

---

## 📋 Description

Headquarters run on recurring reports. Each branch owes a daily situation report, a weekly
summary, something on order, or an immediate report when an event occurs — and the staff
officer collecting them spends their time chasing which branch has sent what.

This application makes that visible. A branch submits its report as a document with its
type and originating branch recorded; a manager reviews and decides; approved reports
collect in one searchable register that answers *who has reported and who has not* without
anyone having to ask.

It is the same approval pattern as [`orders-workflow`](../orders-workflow), **minus the
sequence numbering** — a report is identified by its branch, its type and its date, not by
an allocated number.

## 🇬🇷 Σύνοψη

Υποβολή και έγκριση των περιοδικών αναφορών του επιτελείου. Κάθε branch ή κέντρο
επιχειρήσεων ανεβάζει την αναφορά του δηλώνοντας τον τύπο της (ημερήσια, εβδομαδιαία,
κατόπιν διαταγής, ή άμεση σε περίπτωση συμβάντος) και τη μονάδα προέλευσης· ο υπεύθυνος
ελέγχει τις εκκρεμείς υποβολές και τις εγκρίνει ή τις απορρίπτει με παρατηρήσεις· οι
απορριφθείσες επιστρέφουν στον συντάκτη για διόρθωση διατηρώντας την ίδια εγγραφή· οι
εγκεκριμένες συγκεντρώνονται σε ένα μητρώο με αναζήτηση, από το οποίο φαίνεται άμεσα ποιος
έχει αναφέρει και ποιος όχι. Αρχιτεκτονικά ταυτίζεται με τη
[ροή των διαταγών](../orders-workflow), χωρίς όμως την αυτόματη αρίθμηση: η αναφορά
ταυτοποιείται από τον συνδυασμό branch, τύπου και ημερομηνίας.

---

## 📑 Contents

| Section | What you will find |
|---|---|
| [🎯 Who is this for](#-who-is-this-for) | The three roles |
| [🔄 Information flow](#-information-flow) | How a report travels |
| [⚙️ How it works](#️-how-it-works) | What differs from the orders workflow |
| [🚀 Installation](#-installation) | Five steps, starting with the sub-site |
| [🗄️ Lists and columns](#️-lists-and-columns) | Every column with its type |
| [🖼️ Logos, images and links](#️-logos-images-and-links) | Where assets live |
| [🗑️ Deleting and resetting](#️-deleting-and-resetting) | What the manager can remove |
| [🔧 Configuration](#-configuration) | Every constant you must change |
| [🔐 Permissions](#-permissions) | What the code does *not* enforce |
| [⚠️ Known limitations](#️-known-limitations) | Documented, not hidden |

---

## 🎯 Who is this for

| Role | Page | What they can do |
|---|---|---|
| **Drafter** <br><sub>a branch or control centre</sub> | `Submit.aspx` | Upload a report, record its type and branch, see their own rejected reports, correct and resubmit |
| **R&R manager** <br><sub>the collecting authority</sub> | `Review.aspx` | See every pending report, open it, approve or reject with remarks |
| **All staff** | `Approved.aspx` | Search approved reports by branch and type |

> ℹ️ **This application has no landing page of its own.** Navigation for both reporting
> applications lives in
> [`reports-returns-templates/src/00-landing-navigation.html`](../reports-returns-templates/src/00-landing-navigation.html),
> which links to the submission, review and approved pages of **both**. Deploy that one
> page once and it serves the pair.

### What it does

| Capability | Detail |
|---|---|
| 📎 **Document upload** | The report itself is a file, stored in a document library |
| 🏷️ **Type and origin** | Report type and originating branch recorded on every submission |
| ✅ **Review with remarks** | The manager approves or rejects, and says why |
| 🔁 **Resubmission** | A rejected report returns to its drafter and keeps its record |
| 📖 **Searchable register** | Approved reports filterable by branch and type |

---

## 🔄 Information flow

```mermaid
flowchart LR
    D["<b>Branch</b> submits<br/>report + document"] --> P(["PENDING"])
    P --> M{"<b>R&R manager</b><br/>reviews"}
    M -->|approve| A(["APPROVED"])
    A --> V["<b>Register</b><br/>who reported, who didn't"]
    M -->|"reject<br/>+ remarks"| R(["REJECTED"])
    R -->|"branch corrects —<br/>same record"| P

    style P fill:#fef3c7,stroke:#92400e,color:#92400e
    style A fill:#dcfce7,stroke:#166534,color:#166534
    style R fill:#fee2e2,stroke:#b91c1c,color:#b91c1c
    style V fill:#dbeafe,stroke:#1e40af,color:#1e40af
```

Three pages read the **same list**, filtered three ways:

```mermaid
flowchart TD
    subgraph LIST["R2 Submission Register &mdash; one list"]
        direction LR
        I1["PENDING"]
        I2["APPROVED"]
        I3["REJECTED"]
    end

    S["<b>Submit.aspx</b><br/>Branch"] -.->|"own items only<br/>filtered by email"| I1
    S -.-> I3
    RV["<b>Review.aspx</b><br/>Manager"] -.->|"status = PENDING"| I1
    AP["<b>Approved.aspx</b><br/>Everyone"] -.->|"status = APPROVED"| I2

    style LIST fill:#f8fafc,stroke:#1d3557
    style I1 fill:#fef3c7,stroke:#92400e,color:#92400e
    style I2 fill:#dcfce7,stroke:#166534,color:#166534
    style I3 fill:#fee2e2,stroke:#b91c1c,color:#b91c1c
```

> ℹ️ The filter is applied in the query string, client-side. It is a convenience, not a
> security boundary — see [Permissions](#-permissions).

---

## ⚙️ How it works

The REST mechanics are identical to the orders workflow and are documented once, in
[`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md): the three-call write sequence
(`contextinfo` → entity type → `POST`), `MERGE` for updates, and identity taken from
`/_api/web/currentuser` rather than from a form field.

### What differs from `orders-workflow`

| | `orders-workflow` | **this application** |
|---|---|---|
| Sequence numbering | `Orders Sequence Control`, one row, allocated under `IF-MATCH` | **none** — no counter at all |
| Drafter name | `DrafterFullName` only | **split**: `DrafterFirstName` + `DrafterLastName` + `DrafterFullName` |
| Originating unit | `Drafter` + `Receiver` (two fields) | **`BranchOrControlCenter`** (one field) |
| Lists needed | 3 | **2** |
| Landing page | its own | **shared** with `reports-returns-templates` |

> ℹ️ **No counter at all.** There is nothing to allocate and nothing to contend over —
> reports are identified by branch, type and date, which the submitter supplies. The
> sequence list and its concurrency handling in `orders-workflow` have no counterpart
> here.

### Messages stay inside the page

Every message — errors, warnings, confirmations — goes through the page's own modal rather
than the browser's `alert()`. One function, `notify(text, type)`, with four types that
colour the header: `info`, `success`, `warn`, `error`. It is built from DOM nodes with
inline styles, so it needs no stylesheet and cannot collide with anything else on the page.
It is marked `role="alertdialog"` and closes on the button or **Escape**.

A browser alert is unstyled, blocks the page, is announced poorly by assistive technology,
and on a kiosk or wall display can be suppressed by the browser entirely — which would mean
a failed save showing nothing at all.

### 📁 Files

| File | Role | Lines | REST calls |
|---|---|---:|---:|
| `src/01-submit-report.html` | Drafter: form, upload, rejected items | 1080 | 10 |
| `src/02-manager-review.html` | Manager: pending queue, decision | 566 | 3 |
| `src/03-approved-reports.html` | Published register | 232 | 1 |

---

## 🚀 Installation

> ⚠️ **Before anything else:** read
> [`docs/SHAREPOINT-SETUP.md`](../../docs/SHAREPOINT-SETUP.md) § 0. Custom script must be
> enabled, or nothing here will run.

### Step 1 — Create the sub-site

The library, the register and all pages must live in **one sub-site**, because the
fragments call `/_api/web/lists/getbytitle(...)` — *the list on the site this page belongs
to*. There is no cross-site lookup.

```mermaid
flowchart TD
    SS["<b>/your-site/reports/</b><br/>sub-site"]
    SS --> L1["R2 Submission Library"]
    SS --> L2["R2 Submission Register"]
    SS --> PG["SitePages/"]
    PG --> P2["Submit.aspx"]
    PG --> P3["Review.aspx"]
    PG --> P4["Approved.aspx"]

    style SS fill:#dbeafe,stroke:#1e40af,color:#1e40af
```

Site Contents → New → Subsite. Create the lists **inside it**, then add the pages
**inside it**.

> ℹ️ **Deploying this alongside `reports-returns-templates`?** Give each its own sub-site.
> They share no data, and separate sub-sites keep their permissions independent. The shared
> landing page can then live on either one, or on a parent page, since it only holds links.

> ⚠️ **Do not** put the review page on a different site from the lists. It returns `404` on
> the register, which reads like a typo in `LIST_TITLE` but is not.

### Step 2 — Create the lists

See [Lists and columns](#️-lists-and-columns). No seeding is required — unlike the orders
workflow, there is no counter row to initialise.

### Step 3 — Add the web parts

| Page | Web part |
|---|---|
| `Submit.aspx` | `01-submit-report.html` |
| `Review.aspx` | `02-manager-review.html` |
| `Approved.aspx` | `03-approved-reports.html` |

Modern page → **Embed** web part. Classic page → **Script Editor** web part. Paste the
`<div>` and the `<script>` together.

### Step 4 — Change the configuration

See [Configuration](#-configuration).

### Step 5 — Test in this order

```mermaid
flowchart LR
    T1["1️⃣ Open as<br/>plain user"] --> T2["2️⃣ Check browser<br/>console"]
    T2 --> T3["3️⃣ Submit a<br/>test report"]
    T3 --> T4["4️⃣ Review as<br/>manager"]
    T4 --> T5["5️⃣ Approve →<br/>check register"]
    T5 --> T6["6️⃣ Reject →<br/>check resubmit"]
```

---

## 🗄️ Lists and columns

> ⚠️ **Internal names matter.** A column created as `Report Type` is stored internally as
> `Report_x0020_Type`, and REST uses the internal name. Create it as **`ReportType`**, then
> rename the display label afterwards.
>
> Verify what SharePoint created:
> ```
> /_api/web/lists/getbytitle('R2 Submission Register')/fields
>   ?$select=InternalName,TypeAsString&$filter=Hidden eq false
> ```

### 📚 `R2 Submission Library` — document library

Plain library, no custom columns.

### 🗄️ `R2 Submission Register` — custom list

<details>
<summary><b>Report identity</b> — 5 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `Title` | Single line of text | Built in |
| `SubmissionId` | Single line of text | Internal correlation id |
| `ReportType` | Choice | `ROUTINE`, `EVENT DRIVEN ASAP`, `DAILY`, `WEEKLY`, `ON ORDER` |
| `BranchOrControlCenter` | Choice | Your branch and control-centre codes |
| `SecurityClassification` | Choice | ⚠️ placeholder values — replace |

</details>

<details>
<summary><b>Drafter</b> — 5 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `DrafterFirstName` | Single line of text | Split from the full name |
| `DrafterLastName` | Single line of text | Split from the full name |
| `DrafterFullName` | Single line of text | From `currentuser` |
| `DrafterEmail` | Single line of text | From `currentuser` — scopes the drafter's own view |
| `SubmittedByLogin` | Single line of text | SharePoint login name |

</details>

<details>
<summary><b>Document link</b> — 3 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `FileName` | Single line of text | |
| `FileUrl` | Single line of text | Server-relative URL in the library |
| `LibraryItemId` | Number | Id of the item in the library |

</details>

<details>
<summary><b>Workflow state</b> — 8 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `SubmissionStatus` | Choice | `PENDING`, `APPROVED`, `REJECTED` |
| `ReportDate` | Date and Time | The period the report covers |
| `SubmittedAt` | Date and Time | |
| `DrafterRemarks` | Multiple lines of text | |
| `ManagerRemarks` | Multiple lines of text | |
| `DecisionBy` | Single line of text | |
| `DecisionDate` | Date and Time | |
| `ManagerNotificationSent` | Yes/No | Guards duplicate mail prompts |
| `DecisionNotificationSent` | Yes/No | Guards duplicate mail prompts |

</details>

---

## 🖼️ Logos, images and links

### Where images are stored

SharePoint creates a **`SiteAssets`** library with every site. Upload logos there and
reference them **site-relative**:

```javascript
// ✅ survives a site rename or a move to another environment
var leftLogo = "/your-site/reports/SiteAssets/left-logo.png";

// ❌ breaks on every environment but one
var leftLogo = "https://sharepoint.example.org/your-site/reports/SiteAssets/left-logo.png";
```

| Practical point | Why |
|---|---|
| Use **PNG with transparency** | A white-background JPEG shows a box against the navy header |
| Keep height around **78 px** | The CSS caps it; larger loads slowly for no gain |
| **Avoid spaces** in filenames | They become `%20` in the path |
| A wrong path **fails silently** | Missing image, no error — check the console |

This application's fragments carry no logo; headers live in [`shared-ui`](../shared-ui).

### How to set the links

The navigation cards for this application are in the **shared** landing page,
[`reports-returns-templates/src/00-landing-navigation.html`](../reports-returns-templates/src/00-landing-navigation.html).
Change the `url` of each card there to your own pages, keeping them site-relative:

```javascript
{ title: "R&Rs Submit/Resubmit",
  url:   "/your-site/reports/SitePages/Submit.aspx" }
```

> ℹ️ **To link here from a portal page on another site**, use a navigation card or the
> [`ikm-dashboard`](../ikm-dashboard). An application fragment pasted on a foreign site
> cannot read this application's lists.

---

## 🗑️ Deleting and resetting

Both are on `02-manager-review.html`, so only whoever can open the review page can use them.

### Delete one report

**Remove** on a row deletes the register entry **and** the uploaded document. Unlike the
template application, the register and the library are separate objects here, so the file is
deleted explicitly — deleting the row alone would leave the document stranded in the library
with nothing pointing at it.

> ℹ️ **Reject and Remove are different outcomes.** Rejection sends the report back to the
> drafter and expects it to return. Removal ends it.

> ℹ️ **No counter to adjust.** Reports are identified by branch, type and date, not by a
> running number, so a deletion leaves no gap to account for and nothing to step back —
> unlike [`orders-workflow`](../orders-workflow), where removing the last order moves the
> counter.

### Reset the register for a new exercise

**Reset register**, next to the result count, deletes **every** report — pending, approved
and rejected — not only the pending ones this page lists, along with every document. It asks
twice: a confirmation naming the count, then typing `RESET`. Deletions run one at a time; a
few hundred parallel `DELETE` calls get throttled.

> ⚠️ **Reset deletes, it does not archive.** Export from the approved view first if you need
> the record of the previous exercise.

---

## 🔧 Configuration

### `src/01-submit-report.html`

```javascript
var LIBRARY_TITLE       = "R2 Submission Library";           // your library
var REGISTER_LIST_TITLE = "R2 Submission Register";          // your register list
var MANAGER_EMAIL       = "manager@cis.example-net.local";   // ⚠️ REPLACE
```

Option arrays in the same file:

| Array | Values shipped | Replace with |
|---|---|---|
| `reportTypes` | `ROUTINE`, `EVENT DRIVEN ASAP`, `DAILY`, `WEEKLY`, `ON ORDER` | Your reporting cycles |
| `securityClassifications` | `UNCLASSIFIED`, `RESTRICTED RELEASABLE TO PARTNERS`, … | ⚠️ Your own marking scheme |
| branch list | Your branch and control-centre codes | Your organisation's |

> ⚠️ **The classification values are placeholders.** Replace them with the marking scheme
> your organisation actually uses, and confirm the handling rules behind them are approved
> before anyone submits a real document.

> ℹ️ Each `Choice` column must contain **exactly** the values in its array, or saving writes
> a value the column rejects.

### `src/02-manager-review.html` · `src/03-approved-reports.html`

```javascript
var LIST_TITLE = "R2 Submission Register";   // must match the register list
```

---

## 🔐 Permissions

> ⚠️ **The code performs no authorisation.** `Review.aspx` simply queries for pending
> items. Any authenticated user who opens it sees the queue; anyone who opens the list
> directly sees everything in it.

| Role | 📚 Library | 🗄️ Register |
|---|---|---|
| **Drafter (branch)** | Contribute | Contribute + item-level *own only* |
| **R&R manager** | Read | Contribute / Edit |
| **All staff** | Read | Read |

**Item-level permissions on the register are what actually separate branches.**
List Settings → Advanced Settings → *Create items and edit items that were created by the
user*.

> ℹ️ Consider deliberately whether branches should see each other's submissions. For
> reporting this is often desirable — a branch can see it is the last one outstanding — but
> it should be a decision, not a default.

---

## ⚠️ Known limitations
| # | Limitation | Impact | Note |
|---|---|---|---|
| 1 | **Authorisation is UI-only** | Any user can open the review page | SharePoint list permissions |
| 2 | **Notification is a `mailto:` prompt**, not server-sent mail | The `*NotificationSent` flags record the prompt opened, not mail delivered | Tell users a mail client must be configured |
| 3 | **No duplicate detection** | The same branch can submit twice for the same period | The reviewer is the only check |
| 4 | **No "who has not reported" view** | The register shows what arrived, not what is missing | — |
| 5 | **Deleting a report is two writes, not one transaction** | If the register row goes and the file delete then fails, the document is orphaned in the library | The row is gone either way; clear the library if it matters |
| 6 | **Reset deletes, it does not archive** | Clearing the register for a new exercise is permanent | Export from the approved view first if you need the record |
| 7 | **Option arrays are hardcoded** | Adding a branch means editing the file and re-pasting | — |
| 8 | **No document version history** | A resubmitted file overwrites the previous one | Enable versioning on the library |
| 9 | **IE11 incompatible** | Template literals used throughout | None — modern browsers only |
| 10 | **No automated tests** | Correctness established by use | — |

---

## 📄 License

MIT — see [`LICENSE`](../../LICENSE). The licence covers the code only and carries no
endorsement by, or affiliation with, any organisation.

---

<sub>Part of [HQ Web Tools](../../README.md) · Sibling:
[`reports-returns-templates`](../reports-returns-templates) · Shared patterns:
[`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md)</sub>
