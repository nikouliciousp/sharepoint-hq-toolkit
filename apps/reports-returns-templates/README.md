# 📑 Reports & Returns — Template Register

🏛️ `SharePoint` · ⚡ `vanilla JS` · 🚫 `no build step` · 📦 `0 dependencies` · 📄 `4 pages` · 🗄️ `1 library` · 🏷️ `19 metadata fields` · ⚖️ `MIT`

**Part of:** [HQ Web Tools](../../README.md) — low-footprint applications for a military headquarters portal
**Environment:** SharePoint Server / SharePoint Online · no server, no build system, no framework
**Roles:** Template owner · Template manager · All staff
**Sibling:** [`reports-returns-exercise`](../reports-returns-exercise) — the reports written from these templates
**Status:** Used in a real headquarters; revised from user feedback

---

## 📋 Description

Before a branch can submit a report, somebody has to decide what that report contains, who
drafts it, who receives it, by when, through which channel, and who approves it. In most
headquarters that information lives in a matrix in somebody's spreadsheet, and the
spreadsheet goes out of date.

This application makes the template itself the record. Each branch registers the templates
it owns, together with **nineteen metadata fields** that answer those questions; a manager
approves them; approved templates become the reference set everyone draws from. When a
template is revised, the new version supersedes the old one and the old one is marked as
no longer current — so the register always shows what is in force.

It is the **definition layer** beneath [`reports-returns-exercise`](../reports-returns-exercise):
that application collects the reports, this one says what the reports are.

## 🇬🇷 Σύνοψη

Μητρώο των προτύπων (templates) αναφορών. Πριν υποβληθεί οποιαδήποτε αναφορά, πρέπει να
έχει οριστεί τι περιέχει, ποιος τη συντάσσει, ποιος την παραλαμβάνει, μέχρι πότε, με ποιο
μέσο και ποια αρχή την εγκρίνει. Η εφαρμογή καταγράφει ακριβώς αυτά: κάθε branch δηλώνει τα
πρότυπα ευθύνης του μαζί με **δεκαεννέα πεδία μεταδεδομένων** — ονομασία, συντομογραφία,
τύπος, παραπομπή, κατεύθυνση, συντάκτης, παραλήπτης, προθεσμία σύνταξης, προθεσμία
προώθησης, μέσο αποστολής, περιοχή, διαβάθμιση και αρχή έγκρισης. Ο υπεύθυνος εγκρίνει ή
απορρίπτει· τα εγκεκριμένα αποτελούν το σύνολο αναφοράς. Κάθε πρότυπο φέρει **αριθμό
έκδοσης** και σήμανση τρέχουσας έκδοσης, ώστε μια αναθεώρηση να αντικαθιστά την προηγούμενη
χωρίς να χάνεται το ιστορικό. Αποτελεί το επίπεδο ορισμού κάτω από τη
[ροή των αναφορών](../reports-returns-exercise).

---

## 📑 Contents

| Section | What you will find |
|---|---|
| [🎯 Who is this for](#-who-is-this-for) | The three roles |
| [🔄 Information flow](#-information-flow) | Approval and versioning |
| [⚙️ How it works](#️-how-it-works) | The 19 fields, versioning, what differs |
| [🚀 Installation](#-installation) | Five steps, starting with the sub-site |
| [🗄️ Library and columns](#️-library-and-columns) | Every column with its type |
| [🖼️ Logos, images and links](#️-logos-images-and-links) | Where assets live |
| [🗑️ Deleting and resetting](#️-deleting-and-resetting) | What the manager can remove |
| [🔧 Configuration](#-configuration) | Every constant you must change |
| [🔐 Permissions](#-permissions) | What the code does *not* enforce |
| [⚠️ Known limitations](#️-known-limitations) | Documented, not hidden |

---

## 🎯 Who is this for

| Role | Page | What they can do |
|---|---|---|
| **Template owner** <br><sub>a branch</sub> | `Submit.aspx` | Register a template with its 19 fields, upload the file, see rejected ones, correct and resubmit |
| **Template manager** <br><sub>the approving authority</sub> | `Review.aspx` | Review pending templates field by field, approve or reject with comments |
| **All staff** | `Approved.aspx` | Browse the approved template set, filter it, export or print it |

> ℹ️ **This application hosts the shared landing page** for both reporting applications.
> `00-landing-navigation.html` links to the submission, review and approved pages of **this
> application and [`reports-returns-exercise`](../reports-returns-exercise)**. Deploy it
> once; it serves the pair.

---

## 🔄 Information flow

### Approval

```mermaid
flowchart LR
    D["<b>Branch</b> registers template<br/>19 fields + file"] --> P(["PENDING"])
    P --> M{"<b>Manager</b><br/>reviews"}
    M -->|approve| A(["APPROVED<br/>IsCurrent = true"])
    A --> V["<b>Reference set</b><br/>what is in force"]
    M -->|"reject<br/>+ comments"| R(["REJECTED"])
    R -->|"branch corrects"| P

    style P fill:#fef3c7,stroke:#92400e,color:#92400e
    style A fill:#dcfce7,stroke:#166534,color:#166534
    style R fill:#fee2e2,stroke:#b91c1c,color:#b91c1c
    style V fill:#dbeafe,stroke:#1e40af,color:#1e40af
```

### Versioning — what makes this one different

The two sibling applications have no concept of versions. This one does, because a template
is a standing instrument that gets revised:

```mermaid
flowchart LR
    V1["Template v1.0<br/>IsCurrent = <b>true</b>"] -->|"revision<br/>approved"| V2["Template v2.0<br/>IsCurrent = <b>true</b>"]
    V1 -.->|"automatically"| OLD["v1.0<br/>IsCurrent = <b>false</b>"]

    style V2 fill:#dcfce7,stroke:#166534,color:#166534
    style OLD fill:#f1f5f9,stroke:#94a3b8,color:#475569
```

A new template is written as `TemplateVersion = "1.0"` with `IsCurrent = true`. A
**resubmission advances the number** it is replacing — 1.0 becomes 1.1, 1.9 becomes 2.0 —
so the column reflects how many times the template has actually been corrected. When a
manager approves a revision, the new record becomes current and the superseded one is
flagged `IsCurrent = false`; it stays in the library as history but drops out of the
in-force view.

> ℹ️ **The version is read from the row being replaced, not from a counter.** There is no
> sequence list here: `nextVersion()` takes the previous row's value and adds 0.1. A row
> with no readable version falls back to `1.0` rather than producing `NaN`.

---

## ⚙️ How it works

### The nineteen fields

This is the substance of the application. Each template carries:

| Group | Fields |
|---|---|
| **Identity** | `ReportName`, `Abbreviation`, `TypeOfReport`, `Reference` |
| **Ownership** | `TemplateOwner`, `ReportDirection`, `Drafter`, `Receiver` |
| **Timing** | `DraftersDeadline`, `ReceiversSuspense` |
| **Handling** | `SendReceiveMethod`, `Area`, `SecurityClassification`, `Responses` |
| **Governance** | `ApprovalAuthority`, `TemplateStatus`, `ManagerComments` |
| **Versioning** | `TemplateVersion`, `IsCurrent` |

The code addresses them through a single field map declared at the top of each fragment,
so renaming a SharePoint column means editing one line rather than hunting through
queries:

```javascript
var F = {
  reportName: "ReportName",   abbreviation: "Abbreviation",
  type: "TypeOfReport",       reference: "Reference",
  owner: "TemplateOwner",     direction: "ReportDirection",
  /* … */
  version: "TemplateVersion", isCurrent: "IsCurrent"
};
```

> ℹ️ **This is the best pattern in the repository.** Only this application and
> [`alert-status`](../alert-status) use a field map; everywhere else the column names are
> inlined into the REST queries. If you adapt any application here, copy this approach.

### What differs from the sibling applications

| | `orders-workflow` · `reports-returns-exercise` | **this application** |
|---|---|---|
| Objects | library **+** register list | **library only**, with metadata columns |
| Payload | the document, described briefly | **19 structured fields**, the document is secondary |
| Versioning | none | `TemplateVersion` + `IsCurrent` |
| Column names | inlined in queries | **single `F` field map** |
| Site URL | read from page context | ⚠️ **hardcoded `SITE_URL`** |
| Output | a searchable list | list **plus A3 landscape print/export** |

> ⚠️ **`SITE_URL` is hardcoded** in all three functional fragments, unlike every other
> application here, which reads `_spPageContextInfo`. You must edit it — see
> [Configuration](#-configuration) and the notes below.

### The A3 export

`03-approved-templates.html` can print or export the whole register as an **A3 landscape**
table with forced colour printing (`print-color-adjust: exact`). Nineteen columns do not fit
on A4, and the register is a document the staff physically pin up — so the print stylesheet
is deliberate, not an afterthought. It uses `Arial` rather than the screen font, which is
correct for print.

### The data export is CSV, not Excel

The **Export** button writes a `.csv` file: the thirteen fixed fields, then one column per
unit carrying `D` for drafter and `R` for receiver. It is UTF-8 with a byte-order mark, so
Excel opens Greek text correctly instead of showing it as mojibake.

The code checks for `window.XLSX` first and writes a real `.xlsx` if it finds it. Nothing in
this repository provides that object, so **the CSV path is the one that runs** — the check
exists because the page is also usable on a site that already loads SheetJS for other
reasons, and there the better format costs nothing. If you want `.xlsx` here, upload SheetJS
to `SiteAssets` and add its `<script src="…">` to the page above the fragment; do not pull it
from a CDN, which is blocked in the environment this was built for.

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
| `src/00-landing-navigation.html` | **Shared** navigation for both R&R applications | 534 | 0 |
| `src/01-submit-template.html` | Owner: 19-field form, upload, rejected items | 628 | 5 |
| `src/02-manager-review.html` | Manager: field-by-field review, decision | 496 | 4 |
| `src/03-approved-templates.html` | Reference set, filter, A3 print/export | 601 | 1 |

---

## 🚀 Installation

> ⚠️ **Before anything else:** read
> [`docs/SHAREPOINT-SETUP.md`](../../docs/SHAREPOINT-SETUP.md) § 0. Custom script must be
> enabled, or nothing here will run.

### Step 1 — Create the sub-site

The library and all pages must live in **one sub-site**. The fragments resolve the library
within the page's own web, so a page on a different site cannot read it.

```mermaid
flowchart TD
    SS["<b>/your-site/templates/</b><br/>sub-site"]
    SS --> L1["RRT_Templates<br/><i>library + 19 metadata columns</i>"]
    L1 --> SUB["RRT_Templates/<br/><i>upload subfolder</i>"]
    SS --> PG["SitePages/"]
    PG --> P1["Home.aspx — shared navigation"]
    PG --> P2["Submit.aspx"]
    PG --> P3["Review.aspx"]
    PG --> P4["Approved.aspx"]

    style SS fill:#dbeafe,stroke:#1e40af,color:#1e40af
```

> ℹ️ **The subfolder is only a storage location**, not a state machine. Uploaded files go to
> `RRT_Templates/RRT_Templates/`; approval state lives in the `TemplateStatus` column, not
> in where the file sits.

### Step 2 — Create the library

Create the document library `RRT_Templates`, create a subfolder of the same name inside it,
then add the columns from [Library and columns](#️-library-and-columns).

### Step 3 — Add the web parts

| Page | Web part |
|---|---|
| `Home.aspx` | `00-landing-navigation.html` *(serves both R&R applications)* |
| `Submit.aspx` | `01-submit-template.html` |
| `Review.aspx` | `02-manager-review.html` |
| `Approved.aspx` | `03-approved-templates.html` |

### Step 4 — Change the configuration

⚠️ **`SITE_URL` first** — see [Configuration](#-configuration). Nothing works until it
points at your sub-site.

### Step 5 — Test in this order

```mermaid
flowchart LR
    T1["1️⃣ Open as<br/>plain user"] --> T2["2️⃣ Check browser<br/>console"]
    T2 --> T3["3️⃣ Register a<br/>test template"]
    T3 --> T4["4️⃣ Review as<br/>manager"]
    T4 --> T5["5️⃣ Approve →<br/>check IsCurrent"]
    T5 --> T6["6️⃣ Print →<br/>check A3 layout"]
```

---

## 🗄️ Library and columns

> ⚠️ **Internal names matter.** Create each column with the exact internal name below — no
> spaces — then rename the display label afterwards if you want.
>
> ```
> /_api/web/lists/getbytitle('RRT_Templates')/fields
>   ?$select=InternalName,TypeAsString&$filter=Hidden eq false
> ```

### 📚 `RRT_Templates` — document library

<details>
<summary><b>Identity</b> — 4 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `ReportName` | Single line of text | Full name of the report |
| `Abbreviation` | Single line of text | Short form used in traffic |
| `TypeOfReport` | Choice | `ROUTINE`, `EVENT DRIVEN ASAP`, `DAILY`, `WEEKLY`, `ON ORDER` |
| `Reference` | Single line of text | The directive that mandates it |

</details>

<details>
<summary><b>Ownership and routing</b> — 4 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `TemplateOwner` | Choice | 21 branch codes |
| `ReportDirection` | Choice | `INCOMING`, `OUTGOING` |
| `Drafter` | Multiple lines of text | Who writes it; may be several |
| `Receiver` | Multiple lines of text | Who receives it; may be several |

</details>

<details>
<summary><b>Timing and handling</b> — 6 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `DraftersDeadline` | Single line of text | When the drafter must have it ready |
| `ReceiversSuspense` | Single line of text | When the receiver must have it |
| `SendReceiveMethod` | Choice | `EMAIL SPP`, `SHAREPOINT`, `SIGNAL`, `OTHER` |
| `Area` | Choice | `TOC`, `EMBC`, `JAGIC`, `CECC`, `INTEL-FC`, `LOGOPSEN`, `MAIN`, `REAR`, `EXCON` |
| `Responses` | Choice | `REQUIRED`, `NOT REQUIRED` |
| `SecurityClassification` | Choice | ⚠️ placeholder values — replace |

</details>

<details>
<summary><b>Governance and versioning</b> — 5 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `ApprovalAuthority` | Choice | `COM`, `DCOM`, `COS`, `DCOS`, `ACOS`, `DACOS`, `CHIEF`, `OTHER` |
| `TemplateStatus` | Choice | `PENDING`, `APPROVED`, `REJECTED` — **this is the state** |
| `ManagerComments` | Multiple lines of text | Rejection reason or approval note |
| `TemplateVersion` | Single line of text | `1.0` on a new template; advanced by 0.1 on each resubmission |
| `IsCurrent` | Yes/No | Only one current version per template |

</details>

> ℹ️ **`Area` and `ApprovalAuthority` are specific to a headquarters structure.** Replace
> them with your own, or the form offers choices that mean nothing in your organisation.

---

## 🖼️ Logos, images and links

### Where images are stored

Upload to the site's **`SiteAssets`** library and reference them **site-relative**:

```javascript
// ✅ survives a site rename or a move to another environment
var leftLogo = "/your-site/templates/SiteAssets/left-logo.png";

// ❌ breaks on every environment but one
var leftLogo = "https://sharepoint.example.org/your-site/templates/SiteAssets/left-logo.png";
```

| Practical point | Why |
|---|---|
| Use **PNG with transparency** | A white-background JPEG shows a box against the navy header |
| Keep height around **78 px** | The CSS caps it; larger loads slowly for no gain |
| **Avoid spaces** in filenames | They become `%20` in the path |
| A wrong path **fails silently** | Missing image, no error — check the console |

### How to set the links

`00-landing-navigation.html` is the **shared** navigation for both R&R applications. Its
cards point at pages in **two different sub-sites**, so take care to update both sets:

```javascript
{ title: "R&Rs Templates",         url: "/your-site/templates/SitePages/Submit.aspx" },
{ title: "Approved R&R Templates", url: "/your-site/templates/SitePages/Approved.aspx" },
{ title: "R&Rs Submit/Resubmit",   url: "/your-site/reports/SitePages/Submit.aspx" },
{ title: "R&Rs Managers",          url: "/your-site/reports/SitePages/Review.aspx" }
```

> ℹ️ **Links across sub-sites are fine.** A card is just an `<a href>` — the browser
> resolves it. It is only the REST calls that cannot cross webs.

The card list also contains **"How To" and presentation links** pointing at documents in a
library (`WopiFrame.aspx` / `Lightbox.aspx` URLs). Replace or remove them: they reference
documents that do not exist in your environment.

---

## 🗑️ Deleting and resetting

Both are on `02-manager-review.html`, so only whoever can open the review page can use them.

### Delete one template

```mermaid
flowchart LR
    A["Template needs removing"] --> B{"Should the owner<br/>fix and resubmit?"}
    B -->|"Yes"| C["<b>Reject</b> with comments<br/>row kept, owner notified"]
    B -->|"No — it should not exist"| D["<b>Delete</b><br/>row and file both removed"]

    style C fill:#fef3c7,stroke:#b45309,color:#78350f
    style D fill:#fee2e2,stroke:#b91c1c,color:#7f1d1d
```

**Reject and Delete are different outcomes.** Rejection sends the template back and expects
it to return — the row, its history and its version survive. Deletion ends it.

> ℹ️ **No counter to adjust.** This application has no sequence number: templates are
> identified by branch, type and date. A deletion therefore leaves no gap to account for
> and nothing to step back, unlike [`orders-workflow`](../orders-workflow) where removing
> the last order moves the counter.

> ℹ️ **The file goes with the row.** `RRT_Templates` is a document library, so deleting the
> list item deletes the uploaded document with it. There is no orphaned file to clear
> afterwards.

### Reset the library for a new exercise

**Reset library**, next to the result count, deletes **every** template — pending, approved
and rejected — not only the pending ones this page lists. It asks twice: a confirmation that
names the count, then typing `RESET`. Deletions run one at a time; a few hundred parallel
`DELETE` calls get throttled.

> ⚠️ **Reset deletes, it does not archive.** If you need the record of the previous
> exercise, export it from the approved view first. Nothing is recoverable afterwards.

---

## 🔧 Configuration

### Site and library

```javascript
var SITE_URL = "";                 // leave empty — the page resolves its own site
var LIBRARY  = "RRT_Templates";
var FOLDER   = "RRT_Templates";    // upload subfolder, not a state
```

`web()` resolves the site from `_spPageContextInfo.webAbsoluteUrl`, so the fragments work on
any site without editing. `SITE_URL` is only a fallback outside SharePoint context.

> ℹ️ **Three absolute references were removed, not one.** As well as `SITE_URL`, the file
> links were built from a hardcoded host and the upload folder from a hardcoded
> server-relative path. Fixing only `SITE_URL` would have left the "Open" links pointing at
> the wrong host and uploads failing on a site of any other name. `FileRef` is already
> server-relative, so file links are now returned as-is and the browser resolves them.

### Reference values

`ALL_UNITS` is the structured source — groups of units — and the flat lists are **derived**
from it rather than restated:

```javascript
var ALL_UNITS = [ {group:"Branches", units:[...]}, {group:"Control Centers", units:[...]}, ... ];
function unitsOf(groupName){ ... }
var TEMPLATE_OWNERS = unitsOf("Branches");
var AREAS           = unitsOf("Control Centers").concat(["MAIN","REAR","EXCON"]);
```

Add a branch to `ALL_UNITS` and it appears in the owner dropdown automatically. The values
that are genuinely independent stay as their own arrays:

| Array | Values shipped | Replace with |
|---|---|---|
| `ALL_UNITS` | 7 groups, 62 units | Your organisation — `TEMPLATE_OWNERS` and `AREAS` follow from it |
| `REPORT_TYPES` | `ROUTINE`, `EVENT DRIVEN ASAP`, `DAILY`, `WEEKLY`, `ON ORDER` | Your reporting cycles |
| `RESPONSES` | `REQUIRED`, `NOT REQUIRED` | Usually unchanged |
| `APPROVAL_AUTH` | `COM`, `DCOM`, `COS`, `DCOS`, `ACOS`, `DACOS`, `CHIEF`, `OTHER` | ⚠️ Your command appointments |
| `METHODS` | `EMAIL SPP`, `SHAREPOINT`, `SIGNAL`, `OTHER` | Your channels |
| `SECURITY` | `UNCLASSIFIED`, `RESTRICTED …`, `CONFIDENTIAL …`, `SECRET …` | ⚠️ Your marking scheme |
| `DIRECTIONS` | `INCOMING`, `OUTGOING` | Usually unchanged |

> ⚠️ **The classification values are placeholders.** Replace them with the marking scheme
> your organisation actually uses, and confirm the handling rules behind them are approved.

> ⚠️ **The same values appear in `02` and `03`.** Web parts cannot share a module, so each
> fragment carries its own copy. A value added or renamed in one must be changed in the
> others, or the form will write something the filters can never match — that is how one
> area code silently drifted between the form and both views. Each file now carries a sync
> warning at the top of its reference block.

> ℹ️ Each `Choice` column must contain **exactly** the values in its array.

---

## 🔐 Permissions

> ⚠️ **The code performs no authorisation.** `Review.aspx` queries for pending templates;
> any authenticated user who opens it sees the queue.

| Role | 📚 `RRT_Templates` |
|---|---|
| **Template owner (branch)** | Contribute + item-level *own only* |
| **Template manager** | Contribute / Edit on all items |
| **All staff** | Read |

List Settings → Advanced Settings → *Create items and edit items that were created by the
user* is what separates branches.

> ℹ️ **Enable library versioning** as well. This application tracks logical versions
> (`TemplateVersion` / `IsCurrent`) but SharePoint's own file versioning is what recovers a
> template someone overwrote by mistake. They solve different problems; you want both.

---

## ⚠️ Known limitations
| # | Limitation | Impact | Note |
|---|---|---|---|
| 1 | **Authorisation is UI-only** | Any user can open the review page | Enforce with SharePoint list permissions |
| 2 | **No link between a template and its reports** | Nothing connects a template here to submissions in the sibling application | — |
| 3 | **Reference values are still duplicated across the three fragments** | A new branch must be added in each file that lists it | `ALL_UNITS` is now the single source *within* each file, and the derived lists come from it — but web parts cannot share a module, so the files themselves cannot share one definition. See the sync warning at the top of each |
| 4 | **Reset deletes, it does not archive** | Clearing the library for a new exercise is permanent | Export first from the approved view if you need the record |
| 5 | **Deadlines are free text** | `DraftersDeadline` cannot be sorted or compared | Acceptable while they read "D+1 0900"; limits reporting |
| 6 | **IE11 incompatible** | Template literals used throughout | None — modern browsers only |
| 7 | **No automated tests** | Correctness established by use | — |

---

## 📄 License

MIT — see [`LICENSE`](../../LICENSE). The licence covers the code only and carries no
endorsement by, or affiliation with, any organisation.

---

<sub>Part of [HQ Web Tools](../../README.md) · Sibling:
[`reports-returns-exercise`](../reports-returns-exercise) · Shared patterns:
[`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md)</sub>
