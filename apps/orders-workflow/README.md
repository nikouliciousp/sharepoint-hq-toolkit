# 📋 Orders Workflow — Submission, Review & Publication

🏛️ `SharePoint` · ⚡ `vanilla JS` · 🚫 `no build step` · 📦 `0 dependencies` · 📄 `4 pages` · 🗄️ `3 lists` · ⚖️ `MIT`

**Part of:** [HQ Web Tools](../../README.md) — low-footprint applications for a military headquarters portal
**Environment:** SharePoint Server / SharePoint Online · no server, no build system, no framework
**Roles:** Drafter · Order Manager · All staff
**Status:** Used in a real headquarters; revised from user feedback

---

## 📋 Description

An order is a document that must be drafted, checked by an authority, then made available
to everyone who needs it. On paper that is a folder passed between desks, and the two
recurring questions are *where is it now* and *what number did it get*.

This application is that folder, with the state visible to everyone who has a stake in it
and the numbering allocated automatically. A staff officer uploads an order and fills in
its metadata; the order manager approves or rejects it with remarks; rejected orders
return to their drafter for correction and keep their original number; approved orders
appear in a published register.

## 🇬🇷 Σύνοψη

Ροή υποβολής, ελέγχου και δημοσίευσης διαταγών. Ο συντάκτης ανεβάζει το έγγραφο και
συμπληρώνει τα στοιχεία του (τύπος, κατεύθυνση, παραλήπτης, διαβάθμιση)· η εφαρμογή
αποθηκεύει το αρχείο σε βιβλιοθήκη εγγράφων και αποδίδει αυτόματα αύξοντα αριθμό από
μετρητή που τηρείται στο SharePoint. Ο υπεύθυνος διαταγών βλέπει τις εκκρεμείς υποβολές
και τις εγκρίνει ή τις απορρίπτει με παρατηρήσεις· οι απορριφθείσες επιστρέφουν στον
συντάκτη, διατηρώντας την ίδια εγγραφή και τον ίδιο αριθμό, ώστε να διορθωθούν και να
υποβληθούν εκ νέου· οι εγκεκριμένες δημοσιεύονται σε κοινόχρηστο μητρώο με αναζήτηση.
Τέσσερις σελίδες, τρεις ρόλοι, τρία SharePoint lists, καμία εξάρτηση και κανένας server.

---

## 📑 Contents

| Section | What you will find |
|---|---|
| [🎯 Who is this for](#-who-is-this-for) | The three roles and what each one does |
| [🔄 Information flow](#-information-flow) | How an order travels, and who sees what |
| [⚙️ How it works](#️-how-it-works) | REST mechanics, numbering, identity |
| [🚀 Installation](#-installation) | Five steps, starting with the sub-site |
| [🗄️ Lists and columns](#️-lists-and-columns) | Every column with its type |
| [🗑️ Removing an order](#️-removing-an-order) | Delete, cancel, and resetting the counter |
| [🖼️ Logos, images and links](#️-logos-images-and-links) | Where assets live and how to reference them |
| [🔧 Configuration](#-configuration) | Every constant you must change |
| [🔐 Permissions](#-permissions) | What the code does *not* enforce |
| [⚠️ Known limitations](#️-known-limitations) | Documented, not hidden |

---

## 🎯 Who is this for

Three roles, three pages. **The separation is by page, not by code** — see
[Permissions](#-permissions).

| Role | Page | What they can do |
|---|---|---|
| **Drafter** <br><sub>any staff officer</sub> | `Submit.aspx` | Upload an order, fill its metadata, see their own rejected orders, correct and resubmit |
| **Order manager** <br><sub>the approving authority</sub> | `Review.aspx` | See every pending order, open it, approve or reject with remarks |
| **All staff** | `Approved.aspx` | Search and open published orders |

A fourth page, `Home.aspx`, carries navigation plus a diagram of the procedure — useful
for people meeting the process for the first time.

### What it does

| Capability | Detail |
|---|---|
| 📎 **Document upload** | The order itself is a file, stored in a document library |
| 🏷️ **Structured metadata** | Type, direction, drafter, receiver, classification, date |
| 🔢 **Automatic numbering** | Sequential order numbers from a counter held in SharePoint |
| ✅ **Review with remarks** | The manager approves or rejects, and says why |
| 🔁 **Resubmission** | A rejected order returns to its drafter, keeps its number, and can be corrected |
| 📖 **Published register** | Approved orders in one searchable list |

> ℹ️ **What it deliberately does not do:** send email on its own, enforce who may approve,
> or keep a version history of the document. Each of these is covered under
> [Known limitations](#️-known-limitations).

---

## 🔄 Information flow

### The order's journey

```mermaid
flowchart LR
    D["<b>Drafter</b> submits<br/>form + document"] --> P(["PENDING"])
    P --> M{"<b>Manager</b><br/>reviews"}
    M -->|approve| A(["APPROVED"])
    A --> V["<b>Published register</b><br/>visible to everyone"]
    M -->|"reject<br/>+ remarks"| R(["REJECTED"])
    R -->|"drafter corrects —<br/>same item, same number"| P
    M -->|"remove"| C(["CANCELLED<br/><i>or deleted outright,<br/>if it is the last one</i>"])

    style P fill:#fef3c7,stroke:#92400e,color:#92400e
    style A fill:#dcfce7,stroke:#166534,color:#166534
    style R fill:#fee2e2,stroke:#b91c1c,color:#b91c1c
    style V fill:#dbeafe,stroke:#1e40af,color:#1e40af
    style C fill:#e5e7eb,stroke:#4b5563,color:#1f2937
```

> ℹ️ **Rejection does not create a new order.** The same list item returns to `PENDING`, so
> the order number, the submission date and the whole remark history survive the loop. An
> order rejected twice is still one order.

> ℹ️ **Rejection and removal are different outcomes.** Rejection sends the order back to the
> drafter and expects it to return. Removal ends it: either the row is kept as `CANCELLED`
> for the record, or — if it is the most recent order — deleted and its number released.
> See [Removing an order](#️-removing-an-order).

### Who sees what

```mermaid
flowchart TD
    subgraph LIST["Orders Register &mdash; one list"]
        direction LR
        I1["PENDING"]
        I2["APPROVED"]
        I3["REJECTED"]
    end

    S["<b>Submit.aspx</b><br/>Drafter"] -.->|"own items only<br/>filtered by email"| I1
    S -.-> I3
    RV["<b>Review.aspx</b><br/>Manager"] -.->|"status = PENDING"| I1
    AP["<b>Approved.aspx</b><br/>Everyone"] -.->|"status = APPROVED"| I2

    style LIST fill:#f8fafc,stroke:#1d3557
    style I1 fill:#fef3c7,stroke:#92400e,color:#92400e
    style I2 fill:#dcfce7,stroke:#166534,color:#166534
    style I3 fill:#fee2e2,stroke:#b91c1c,color:#b91c1c
```

All three pages read the **same list**, filtered differently in the query string. This is
the core design — and the reason real permissions matter, because the filter is a
convenience, not a boundary.

### Where the data lives

```mermaid
flowchart LR
    F["The order document"] --> L["<b>Orders Library</b><br/>holds the file"]
    F --> R["<b>Orders Register</b><br/>holds metadata + state"]
    R -->|"LibraryItemId<br/>FileUrl"| L
    S["<b>Orders Sequence Control</b><br/>one row, the counter"] -.->|"issues<br/>OrderNumber"| R
    D["<b>Orders Reference Data</b><br/>one row per dropdown value"] -.->|"fills the<br/>form"| R

    style L fill:#dbeafe,stroke:#1e40af,color:#1e40af
    style R fill:#dcfce7,stroke:#166534,color:#166534
    style S fill:#fef3c7,stroke:#b45309,color:#78350f
    style D fill:#f3e8ff,stroke:#7e22ce,color:#581c87
```

The file lives in a library; the workflow state lives in a list that points at it.
Workflow state on a library item is awkward to filter; on a plain list it is
straightforward.

Two small control lists sit behind them. **Sequence Control** issues order numbers —
one row, read and written under `IF-MATCH`. **Reference Data** supplies every dropdown
value, so the form's vocabulary is maintained in the list rather than in the code. Neither
holds orders; both shape how orders are created.

---

## ⚙️ How it works

### The write sequence

SharePoint requires two things before any write — a form digest and the list's entity type
name — so every save makes three calls in order:

```mermaid
sequenceDiagram
    participant P as Page
    participant SP as SharePoint REST

    P->>SP: POST /_api/contextinfo
    SP-->>P: FormDigestValue
    P->>SP: GET .../lists/getbytitle('Orders Register')<br/>?$select=ListItemEntityTypeFullName
    SP-->>P: SP.Data.OrdersRegisterListItem
    P->>SP: POST .../items<br/>X-RequestDigest + __metadata.type
    SP-->>P: 201 Created
```

Updates reuse the digest and are sent as `POST` with `X-HTTP-Method: MERGE` and
`IF-MATCH: *`.

### Order numbering

```mermaid
flowchart LR
    A["Read the active row of<br/>Orders Sequence Control<br/><i>and its ETag</i>"] --> B["LastNumber + 1"]
    B --> C["MERGE with<br/>IF-MATCH: ETag"]
    C -->|"200"| D["Use prefix + number"]
    C -->|"412 — changed<br/>underneath us"| A

    style C fill:#dcfce7,stroke:#15803d,color:#14532d
```

SharePoint has no sequence primitive, so a one-row list stands in for one.

The number is not simply read and written back. The row's `ETag` is captured on read and
sent as `IF-MATCH` on the write, so if another submission moved the counter in the
meantime SharePoint rejects the write with **HTTP 412** instead of overwriting it. The
page then re-reads and retries, up to five times. Two people submitting in the same second
get two different numbers, not one number twice.

### Identity

The drafter is never taken from a form field. It comes from
`/_api/web/currentuser?$select=LoginName,Email,Title`, and that email scopes the
"my rejected orders" view. A user cannot submit as someone else by typing a different name.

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
| `src/00-landing-navigation.html` | Navigation cards | 216 | 0 |
| `src/01-submit-order.html` | Drafter: form, upload, numbering, rejected items | 1399 | 13 |
| `src/02-manager-review.html` | Manager: pending queue, decision | 658 | 3 |
| `src/03-approved-orders.html` | Published register | 255 | 1 |
| `src/04-workflow-diagram.html` | Procedure diagram | 453 | 0 |

> ℹ️ `01-submit-order.html` is large because **a web part cannot import modules**: the form,
> validation, upload, numbering and rejected-items view all live in one file, each with its
> own copy of `escapeHtml()` and `getDigest()`.

---

## 🚀 Installation

> ⚠️ **Before anything else:** read
> [`docs/SHAREPOINT-SETUP.md`](../../docs/SHAREPOINT-SETUP.md) § 0. Custom script must be
> enabled on your SharePoint, or nothing here will run.

### Step 1 — Create the sub-site

**This single decision determines whether the application works at all.** The fragments
read data through `/_api/web/lists/getbytitle(...)`, which means *the list on the site this
page belongs to*. There is no cross-site lookup.

So the three lists and all four pages must live in **one sub-site**:

```mermaid
flowchart TD
    SS["<b>/your-site/orders/</b><br/>sub-site"]
    SS --> L1["Orders Library"]
    SS --> L2["Orders Register"]
    SS --> L3["Orders Sequence Control"]
    SS --> PG["SitePages/"]
    PG --> P1["Home.aspx"]
    PG --> P2["Submit.aspx"]
    PG --> P3["Review.aspx"]
    PG --> P4["Approved.aspx"]

    style SS fill:#dbeafe,stroke:#1e40af,color:#1e40af
```

Site Contents → New → Subsite. Then create the lists **inside it**, then add the pages
**inside it** (Site Contents → Site Pages → New).

> ⚠️ **Two mistakes that look like something else:**
>
> ❌ Putting the review page on a different site from the lists → `404` on
> `Orders Register`, which reads like a typo in `LIST_TITLE` but is not.
>
> ❌ Pasting `03-approved-orders.html` onto a portal home page belonging to another site →
> it cannot read the list. **Link to `Approved.aspx` instead.**

### Step 2 — Create the lists

Create all four — the library, the register, and the two control lists. See
[Lists and columns](#️-lists-and-columns) for every column.

**Seed `Orders Sequence Control` with exactly one row:**

| `Title` | `SequencePrefix` | `LastNumber` | `IsActive` |
|---|---|---:|---|
| `Orders` | *your prefix* | `0` | Yes |

> ⚠️ **`SubmissionStatus` must accept `CANCELLED`.** If you created the column before this
> version, add `CANCELLED` to its choices — otherwise cancelling an order fails with a
> rejected value and the entry stays `PENDING`.

**Seed `Orders Reference Data` with your own dropdown values**, one row per value:

| `Title` | `Category` | `Value` | `SortOrder` | `IsActive` |
|---|---|---|---:|---|
| Outgoing | `Direction` | `OUTGOING` | 1 | Yes |
| Incoming | `Direction` | `INCOMING` | 2 | Yes |
| Unclassified | `Classification` | `UNCLASSIFIED` | 1 | Yes |
| *(your order types)* | `OrderType` | … | … | Yes |
| *(your branches)* | `DrafterOut` | … | … | Yes |
| *(your subordinate units)* | `DrafterIn` | … | … | Yes |
| *(your receivers)* | `Receiver` | … | … | Yes |

> ℹ️ Leave `DrafterOut`, `DrafterIn` and `Receiver` empty and the form shows empty
> dropdowns — no error, just nothing to pick. Populate them before go-live.

### Step 3 — Add the web parts

| Page | Web parts, in order |
|---|---|
| `Home.aspx` | `00-landing-navigation.html`, then `04-workflow-diagram.html` |
| `Submit.aspx` | `01-submit-order.html` |
| `Review.aspx` | `02-manager-review.html` |
| `Approved.aspx` | `03-approved-orders.html` |

Modern page → **Embed** web part. Classic page → **Script Editor** web part. Paste the
`<div>` and the `<script>` together; the fragment is one unit.

### Step 4 — Change the configuration

See [Configuration](#-configuration).

### Step 5 — Test in this order

```mermaid
flowchart LR
    T1["1️⃣ Open as<br/>plain user"] --> T2["2️⃣ Check browser<br/>console"]
    T2 --> T3["3️⃣ Submit a<br/>test order"]
    T3 --> T4["4️⃣ Review as<br/>manager"]
    T4 --> T5["5️⃣ Approve →<br/>check published"]
    T5 --> T6["6️⃣ Reject →<br/>check resubmit"]
```

The page should render even when the list is empty. A missing column appears in the console
as a REST error that names the field.

---

## 🗄️ Lists and columns

> ⚠️ **Internal names matter.** A column created as `Order Number` is stored internally as
> `Order_x0020_Number`, and REST uses the internal name. Create it as **`OrderNumber`**,
> then rename the display label afterwards if you want a friendlier heading.
>
> Verify what SharePoint actually created:
> ```
> /_api/web/lists/getbytitle('Orders Register')/fields
>   ?$select=InternalName,TypeAsString&$filter=Hidden eq false
> ```

### 📚 `Orders Library` — document library

Plain library, no custom columns. The register carries the metadata.

### 🗄️ `Orders Register` — custom list

<details>
<summary><b>Identity and content</b> — 8 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `Title` | Single line of text | Built in; holds the order subject |
| `SubmissionId` | Single line of text | Internal correlation id |
| `OrderNumber` | Single line of text | Allocated from the sequence list |
| `OrderSubject` | Single line of text | |
| `OrderType` | Choice | 10 values — see [Configuration](#-configuration) |
| `Direction` | Choice | `OUTGOING`, `INCOMING` |
| `Receiver` | Choice | `HICON`, `SIDECON`, `LOCON` |
| `SecurityClassification` | Choice | ⚠️ placeholder values — replace |

</details>

<details>
<summary><b>Drafter</b> — 6 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `Drafter` | Choice | Branch or unit; options depend on direction |
| `DrafterFullName` | Single line of text | From `currentuser` |
| `DrafterFirstName` | Single line of text | Split from the display name at submission |
| `DrafterLastName` | Single line of text | Split from the display name at submission |
| `DrafterEmail` | Single line of text | From `currentuser` — scopes the drafter's own view |
| `SubmittedByLogin` | Single line of text | SharePoint login name |

</details>

> ℹ️ **`DrafterFirstName` and `DrafterLastName` are written but never read back.** No view
> in this application queries them — `DrafterFullName` is what the pages display. They still
> have to exist: the submission writes all six fields in one payload, and a missing column
> fails the whole write with `400 Bad Request`. They are useful if you report on the list
> outside these pages, where sorting by surname is easier than parsing a full name.

<details>
<summary><b>Document link</b> — 3 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `FileName` | Single line of text | |
| `FileUrl` | Single line of text | Server-relative URL in the library |
| `LibraryItemId` | Number | Id of the item in `Orders Library` |

</details>

<details>
<summary><b>Workflow state</b> — 9 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `SubmissionStatus` | Choice | `PENDING`, `APPROVED`, `REJECTED`, `CANCELLED` |
| `OrderDate` | Date and Time | |
| `SubmittedAt` | Date and Time | |
| `DrafterRemarks` | Multiple lines of text | Plain text |
| `ManagerRemarks` | Multiple lines of text | Plain text |
| `DecisionBy` | Single line of text | |
| `DecisionDate` | Date and Time | |
| `ManagerNotificationSent` | Yes/No | Guards duplicate mail prompts |
| `DecisionNotificationSent` | Yes/No | Guards duplicate mail prompts |

</details>

### 🔢 `Orders Sequence Control` — custom list, exactly one row

| Column | Type | Notes |
|---|---|---|
| `Title` | Single line of text | Any label |
| `SequencePrefix` | Single line of text | Prefix for generated numbers |
| `LastNumber` | Number | **Initialise to `0`** |
| `IsActive` | Yes/No | Yes on the active row |

### 🗂️ `Orders Reference Data` — custom list, one row per dropdown value

Every dropdown on the submission form is filled from this list, so adding a branch or
retiring an order type is a list edit, not a code edit.

| Column | Type | Notes |
|---|---|---|
| `Title` | Single line of text | Any label — not read by the page |
| `Category` | Choice | `OrderType`, `Direction`, `DrafterOut`, `DrafterIn`, `Receiver`, `Classification` |
| `Value` | Single line of text | The text shown in the dropdown and written to the register |
| `SortOrder` | Number | Order within the category; ties fall back to list order |
| `IsActive` | Yes/No | `No` hides a value from new submissions without deleting past records |

The page reads it with one call, filtered to `IsActive eq 1` and sorted by
`Category,SortOrder`, capped at 500 rows.

> ℹ️ **Retire, don't delete.** Setting `IsActive` to `No` removes a value from the form but
> leaves orders that already carry it intact. Deleting the row does the same for the form,
> but you lose the record of what the value meant.

> ⚠️ **If this list is missing or unreadable, the form still loads** — with a visible
> warning and only a minimal fallback set (`OTHER`, `OUTGOING`/`INCOMING`,
> `UNCLASSIFIED`). The drafter lists come back empty. Treat the warning banner as a
> deployment error, not a normal state.

---

## 🗑️ Removing an order

Two things can go wrong after an order is registered: it was entered by mistake, or the
whole sequence needs to start again. The **Remove** button on the review page handles the
first; **Reset counter** handles the second. Both are on
`02-manager-review.html`, so only whoever can open the review page can use them.

### What Remove does depends on which order it is

```mermaid
flowchart TD
    A["Remove pressed on order N"] --> B{"Is N the highest<br/>number issued?"}
    B -->|"Yes — the last one"| C["Register row deleted<br/>Document deleted<br/>LastNumber steps back to N-1"]
    B -->|"No — an earlier one"| D["Row kept, marked CANCELLED<br/>Document kept<br/>Number N stays unused"]
    C --> E["Next submission reuses N"]
    D --> F["Number N is a permanent gap"]

    style C fill:#fee2e2,stroke:#b91c1c,color:#7f1d1d
    style D fill:#fef3c7,stroke:#b45309,color:#78350f
```

| | Last order in the sequence | Any earlier order |
|---|---|---|
| **Register row** | Deleted outright | Kept, `SubmissionStatus = CANCELLED` |
| **Document in the library** | Deleted | Kept |
| **Counter** | Steps back by one | Untouched |
| **The number** | Reused by the next submission | Stays unused — a gap |
| **Reversible?** | No | Yes — the row is still there |

The reason for the split: deleting an order from the middle would either leave a hole you
cannot explain, or force a renumbering that invalidates every reference to the orders
after it. Cancelling records *why* the number is missing, which is what an audit asks.

Both the register delete and the counter step-back go through the same `IF-MATCH`
protection as number allocation. If another submission lands in the same moment, the
step-back is skipped rather than applied to the wrong value, and the page tells you the
number stayed consumed. **A gap is always preferred to a duplicate.**

> ⚠️ **Deleting the last order deletes its document too, and neither comes back.**
> The confirmation names the order number before anything happens.

### Resetting the counter

**Reset counter**, next to the result count on the review page, sets `LastNumber` back to
`0`, so the next order submitted is number 1. It asks twice: a confirmation dialog, then
typing `RESET`.

> ⚠️ **Reset at the start of a new exercise or year, not mid-run.** It does not touch
> existing orders. If orders with low numbers are still in the register, resetting will
> produce duplicate numbers — the counter has no way to know they exist.

A safer alternative to resetting: change `SequencePrefix` instead (to the new year, or the
new exercise name) and leave `LastNumber` alone. Numbers keep climbing but the prefix
separates the runs, and nothing can collide.

---

## 🖼️ Logos, images and links

### Where images are stored

SharePoint creates a library called **`SiteAssets`** with every site. That is where page
images belong:

```
/your-site/orders/SiteAssets/
├── left-logo.png
└── right-logo.png
```

Site Contents → Site Assets → Upload. Then take the **site-relative path**, not the full
URL.

### How to reference them

```javascript
// ✅ site-relative — survives a site rename or a move to another environment
var leftLogo = "/your-site/orders/SiteAssets/left-logo.png";

// ❌ absolute — breaks on every environment but one
var leftLogo = "https://sharepoint.example.org/your-site/orders/SiteAssets/left-logo.png";
```

This application's own fragments carry no logo. Headers live in
[`shared-ui`](../shared-ui), whose `header-*.html` files declare `leftLogo` and `rightLogo`
near the top. **An empty string renders no logo**, so a one-logo or no-logo header needs no
markup change.

| Practical point | Why |
|---|---|
| Use **PNG with transparency** | A white-background JPEG shows a box against the navy header |
| Keep height around **78 px** | The CSS caps it; a larger image loads slowly for no gain |
| **Avoid spaces** in filenames | They become `%20` in the path |
| A wrong path **fails silently** | Missing image, no error — check the browser console |

### How to set the links

`00-landing-navigation.html` holds the navigation cards as an array:

```javascript
var portalLinks = [
  {
    title: "Submit an Order",
    desc:  "Upload an order document and fill in its details.",
    url:   "/your-site/orders/SitePages/Submit.aspx"   // ← site-relative
  }
];
```

Change `url` on each card to your own pages and keep them site-relative. Cards open in a
new tab (`target="_blank"`).

> ℹ️ **For links to another site** — a portal home page pointing at this application — use
> these same cards or the [`ikm-dashboard`](../ikm-dashboard). That is the only way to reach
> across sites: an application fragment pasted on a foreign site cannot read its lists.

---

## 🔧 Configuration

### `src/01-submit-order.html`

```javascript
var LIBRARY_TITLE       = "Orders Library";                  // your library
var REGISTER_LIST_TITLE = "Orders Register";                 // your register list
var SEQUENCE_LIST_TITLE = "Orders Sequence Control";         // your sequence list
var MANAGER_EMAIL       = "manager@cis.example-net.local";   // ⚠️ REPLACE
```

**The dropdown values are not in this file.** They are rows in the
`Orders Reference Data` list, so whoever owns the section maintains them without touching
code or re-pasting a web part. Add a row, set its `Category`, and it appears in the form.

The only values still in the file are the fallback used when that list cannot be read:

```javascript
var FALLBACK_OPTIONS = {
  OrderType:      ["OTHER"],
  Direction:      ["OUTGOING", "INCOMING"],
  DrafterOut:     [],
  DrafterIn:      [],
  Receiver:       [],
  Classification: ["UNCLASSIFIED"]
};
```

These are deliberately minimal. They keep the form usable long enough to show the warning
banner and get the list fixed — they are not a working configuration.

> ⚠️ **Decide your classification markings before go-live.** The fallback ships only
> `UNCLASSIFIED`. Put your organisation's real marking scheme into
> `Orders Reference Data` under `Category = Classification`, and confirm the handling
> rules behind those markings are approved before anyone submits a real document.

> ℹ️ If `SecurityClassification`, `OrderType`, `Direction` or `Receiver` are `Choice`
> columns in the register, each must accept **exactly** the values you put in the
> reference list, or saving writes a value the column rejects. Making them
> *Single line of text* instead avoids the dependency entirely — the reference list
> becomes the single place values are defined.

### `src/02-manager-review.html` · `src/03-approved-orders.html`

```javascript
var LIST_TITLE = "Orders Register";   // must match the register list
```

### `src/00-landing-navigation.html`

Card URLs — see [Logos, images and links](#️-logos-images-and-links).

---

## 🔐 Permissions

> ⚠️ **The code performs no authorisation whatsoever.** `Review.aspx` simply queries for
> pending items. Any authenticated user who opens it sees the queue; anyone who opens the
> list directly sees everything in it.

| Role | 📚 Library | 🗄️ Register | 🔢 Sequence |
|---|---|---|---|
| **Drafter** | Contribute | Contribute + item-level *own only* | Contribute |
| **Order manager** | Read | Contribute / Edit | Read |
| **All staff** | Read | Read | — |

**Item-level permissions on the register are what actually separate drafters.**
List Settings → Advanced Settings → *Create items and edit items that were created by the
user*. Without this, any drafter can edit anyone's submission.

> ⚠️ **An unavoidable weakness.** Drafters need write access to `Orders Sequence Control` to
> allocate a number, so a determined user can alter the counter. There is no way around this
> without server-side code, which the environment does not allow.

---

## ⚠️ Known limitations
| # | Limitation | Impact | Note |
|---|---|---|---|
| 1 | **Authorisation is UI-only** | Any user can open the review page | Enforce with SharePoint list permissions |
| 2 | **Notification is a `mailto:` prompt**, not server-sent mail | The `*NotificationSent` flags record the prompt opened, not mail delivered | Tell users a mail client must be configured |
| 3 | **Deleting the last order is two writes, not one transaction** | If the register delete succeeds and the counter write then fails, the number stays consumed | Leaves a gap, never a duplicate — the page says so when it happens |
| 4 | **A cancelled order leaves its number unused** | Numbering has gaps | Deliberate: the audit trail keeps the record, so the number cannot be reissued |
| 5 | **No document version history** | A resubmitted file overwrites the previous one | Enable versioning on `Orders Library` |
| 6 | **No duplicate detection** | The same order can be submitted twice | The reviewer is the only check |
| 7 | **IE11 incompatible** | Template literals used throughout | None — modern browsers only |
| 8 | **No automated tests** | Correctness established by use | — |

---

## 📄 License

MIT — see [`LICENSE`](../../LICENSE). The licence covers the code only and carries no
endorsement by, or affiliation with, any organisation.

---

<sub>Part of [HQ Web Tools](../../README.md) · Shared patterns:
[`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md) · Deployment:
[`docs/SHAREPOINT-SETUP.md`](../../docs/SHAREPOINT-SETUP.md)</sub>
