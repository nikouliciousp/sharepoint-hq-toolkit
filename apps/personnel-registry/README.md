# 👥 Personnel Registry & Phone Directory

🏛️ `SharePoint` · ⚡ `vanilla JS` · 🚫 `no build step` · 📦 `0 dependencies` · 📄 `7 pages` · 🗄️ `1 list` · 👁️ `4 derived views` · ⚖️ `MIT`

**Part of:** [HQ Web Tools](../../README.md) — low-footprint applications for a military headquarters portal
**Environment:** SharePoint Server / SharePoint Online · no server, no build system, no framework
**Roles:** Every member of staff · IKM officer · All staff
**Size:** The largest application here — 5,075 lines across 7 fragments
**Status:** Used in a real headquarters; revised from user feedback

---

## 📋 Description

A headquarters needs a phone directory, a set of distribution lists, a list of functional
mailboxes, and security-group memberships. Traditionally these are four documents,
maintained by four different people, from the same underlying facts — and within weeks
they disagree with each other.

This application keeps **one list**. Each person registers their own details once; an IKM
officer checks and approves them; and the four documents become **four filtered views of
that one list**. Nobody maintains them separately, so they cannot drift apart.

That is the whole point of the application, and the reason it was worth building: it
replaced four documents with one list and a set of views.

## 🇬🇷 Σύνοψη

Μητρώο προσωπικού από το οποίο παράγονται αυτόματα τέσσερις όψεις. Κάθε στέλεχος καταχωρεί
μόνο του τα στοιχεία του — ονοματεπώνυμο, βαθμό, τμήμα, θέση, πρόσθετα καθήκοντα, χώρο
εργασίας — και η εφαρμογή του δείχνει, πριν την αποθήκευση, το διεύθυνση ηλεκτρονικού
ταχυδρομείου και το όνομα λογαριασμού που θα του αποδοθούν, ώστε να εντοπίσει μόνο του
τυχόν λάθη. Ο υπεύθυνος IKM ελέγχει κάθε εγγραφή, συμπληρώνει τα στοιχεία λογαριασμού και
την εγκρίνει· από εκείνη τη στιγμή η εγγραφή εμφανίζεται στον τηλεφωνικό κατάλογο, στις
λίστες διανομής, στα λειτουργικά γραμματοκιβώτια και στις ομάδες ασφαλείας — **τέσσερις
όψεις της ίδιας λίστας, χωρίς καμία διπλοκαταχώριση**. Αντικατέστησε τέσσερα έγγραφα που
συντηρούνταν χωριστά και αναπόφευκτα απέκλιναν μεταξύ τους.

---

## 📑 Contents

| Section | What you will find |
|---|---|
| [🎯 Who is this for](#-who-is-this-for) | The three roles, seven pages |
| [🔄 Information flow](#-information-flow) | One list, six views |
| [⚙️ How it works](#️-how-it-works) | Generated values, rank ordering, multi-value fields |
| [🚀 Installation](#-installation) | Five steps, starting with the sub-site |
| [🗄️ List and columns](#️-list-and-columns) | Every column with its type |
| [🖼️ Logos, images and links](#️-logos-images-and-links) | Where assets live |
| [🔧 Configuration](#-configuration) | Every constant you must change |
| [📦 Which version to deploy](#-which-version-to-deploy) | `src/` vs `legacy-per-person/` |
| [🚫 Duplicates, deletion and reset](#-duplicates-deletion-and-reset) | How the registry stays one row per person |
| [🔐 Permissions](#-permissions) | Personal data — read this one properly |
| [⚠️ Known limitations](#️-known-limitations) | Documented, not hidden |

---

## 🎯 Who is this for

| Role | Page | What they can do |
|---|---|---|
| **Every member of staff** | `Register.aspx` | Register their own details, see what account name they will get, edit their entry later |
| **IKM officer** <br><sub>the approving authority</sub> | `Approval.aspx` | Review each registration, complete account fields, approve, and bulk-import augmentees |
| **All staff** | `Directory.aspx`, plus the three membership pages | Search the directory; see who is on which distribution list, mailbox and security group |

### The seven pages

| Page | Fragment | Purpose |
|---|---|---|
| Landing | `00-landing-navigation.html` | Navigation to the pages below |
| Register | `01-self-registration.html` | Self-service entry and edit |
| Approval | `02-approval-panel.html` | IKM review, completion, augmentee import |
| Directory | `03-phone-directory.html` | Searchable directory, printable |
| Distribution lists | `04-distribution-lists.html` | Membership per list |
| Functional mailboxes | `05-functional-mailboxes.html` | Membership per mailbox |
| Security groups | `06-security-groups.html` | Membership per group |

---

## 🔄 Information flow

### One list, six views

```mermaid
flowchart TD
    REG["<b>Register.aspx</b><br/>staff enter their own details"] --> L[("<b>Personnel Registry</b><br/>one list, one row per person")]
    L --> APP{"<b>Approval.aspx</b><br/>IKM officer checks"}
    APP -->|"IsCurrent = true"| L

    L -.->|"IsActive eq 1<br/>sorted by RankOrder"| V1["📞 Phone Directory"]
    L -.->|"grouped by<br/>DistributionLists"| V2["📧 Distribution Lists"]
    L -.->|"grouped by<br/>FunctionalMailboxes"| V3["📬 Functional Mailboxes"]
    L -.->|"grouped by<br/>SecurityGroups"| V4["🔐 Security Groups"]

    style L fill:#dbeafe,stroke:#1e40af,color:#1e40af
    style V1 fill:#dcfce7,stroke:#166534,color:#166534
    style V2 fill:#dcfce7,stroke:#166534,color:#166534
    style V3 fill:#dcfce7,stroke:#166534,color:#166534
    style V4 fill:#dcfce7,stroke:#166534,color:#166534
```

> ℹ️ **`IsActive` is the approval gate.** Views 03–06 show only `IsActive eq 1`. A
> registration is visible to its owner and to the IKM officer from the moment it is
> created, but enters the directory only once approved.

### Registration journey

```mermaid
flowchart LR
    S["Staff member<br/>fills the form"] --> G["<b>Generated values shown</b><br/>email + account name"]
    G --> C{"Looks right?"}
    C -->|"no — fix a spelling"| S
    C -->|yes| SAVE(["Saved · IsActive = false"])
    SAVE --> IKM{"<b>IKM officer</b><br/>reviews"}
    IKM -->|approve| ACT(["IsActive = true"])
    ACT --> DIR["Appears in all four views"]

    style SAVE fill:#fef3c7,stroke:#92400e,color:#92400e
    style ACT fill:#dcfce7,stroke:#166534,color:#166534
    style DIR fill:#dbeafe,stroke:#1e40af,color:#1e40af
```

**Showing the generated values before saving is what removed most of the back-and-forth.**
People see their own account name and catch spelling errors themselves, instead of the IKM
officer discovering them later.

### How the membership views invert the data

```mermaid
flowchart LR
    subgraph P["Stored per person"]
        direction TB
        P1["Smith → list A, list C"]
        P2["Jones → list A, list B"]
    end
    subgraph V["Rendered per list"]
        direction TB
        V1["list A → Smith, Jones"]
        V2["list B → Jones"]
        V3["list C → Smith"]
    end
    P ==>|"read all, split, group"| V

    style P fill:#f8fafc,stroke:#1d3557
    style V fill:#dcfce7,stroke:#166534
```

`DistributionLists`, `FunctionalMailboxes` and `SecurityGroups` each hold several values
per person. Views 04–06 read every person, split the field, and group by value — turning a
per-person record into a per-list membership roll.

---

## ⚙️ How it works

### Generated values

On registration the form derives two values from the name and rank and **displays them
before saving**:

| Value | Built from |
|---|---|
| `ExerciseEmail` | The name parts plus `EMAIL_DOMAIN` |
| `AccountDisplayName` | A formatted display name following the naming convention |

### Rank ordering

`RankCode` holds the NATO code (`OF-3`, `OR-7`); `RankOrder` holds a **numeric sort key**.
The directory sorts by `RankOrder`, because alphabetical rank codes sort wrongly — `OF-10`
would come before `OF-2`.

### Identity and scoping

The registrant is identified from `/_api/web/currentuser`, and their email scopes the
"your registration" view. Nobody can register as someone else by typing a different name.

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
| `src/00-landing-navigation.html` | Navigation cards | 235 | 0 |
| `src/01-self-registration.html` | Self-service registration and edit | 1171 | 6 |
| `src/02-approval-panel.html` | **Largest fragment in the repository** — review, completion, augmentee import | 1700 | 5 |
| `src/03-phone-directory.html` | Searchable, printable directory | 462 | 1 |
| `src/04-distribution-lists.html` | Membership per distribution list | 710 | 1 |
| `src/05-functional-mailboxes.html` | Membership per functional mailbox | 711 | 1 |
| `src/06-security-groups.html` | Membership per security group | 710 | 1 |

Plus `legacy-per-person/` — an earlier iteration, kept for reference. See
[Which version to deploy](#-which-version-to-deploy).

---

## 🚀 Installation

> ⚠️ **Before anything else:** read
> [`docs/SHAREPOINT-SETUP.md`](../../docs/SHAREPOINT-SETUP.md) § 0. Custom script must be
> enabled, or nothing here will run.

### Step 1 — Create the sub-site

One list, seven pages, **all in the same sub-site**. Every fragment reads
`Personnel Registry` through `/_api/web/lists/getbytitle(...)`, which resolves to the
page's own site.

```mermaid
flowchart TD
    SS["<b>/your-site/personnel/</b><br/>sub-site"]
    SS --> L["Personnel Registry<br/><i>the single list behind all six views</i>"]
    SS --> PG["SitePages/"]
    PG --> P0["Home.aspx"]
    PG --> P1["Register.aspx"]
    PG --> P2["Approval.aspx"]
    PG --> P3["Directory.aspx"]
    PG --> P4["DistLists.aspx"]
    PG --> P5["Mailboxes.aspx"]
    PG --> P6["SecGroups.aspx"]

    style SS fill:#dbeafe,stroke:#1e40af,color:#1e40af
    style L fill:#dcfce7,stroke:#166534,color:#166534
```

> ⚠️ **This application is the clearest case for the rule.** Its entire value is that six
> views read one list. Split the pages across sites and you lose exactly the property that
> makes it worth deploying.
>
> ❌ **A common temptation to resist:** putting the phone directory on the main portal home
> page, which usually belongs to a different site. The fragment cannot read across webs —
> **link to `Directory.aspx` instead.**

### Step 2 — Create the list

See [List and columns](#️-list-and-columns). No seeding required.

### Step 3 — Add the web parts

One fragment per page, as in the table under [Who is this for](#-who-is-this-for). Modern
page → **Embed** web part; classic page → **Script Editor**.

> ℹ️ **Each fragment now has its own wrapper id**, so two of them *can* share a page if you
> want to — for example the three membership views (`04`, `05`, `06`) side by side or behind
> tabs. They previously all used `hqp-access-views-webpart`, which meant the second fragment
> on a page would find the first one's container and inherit its styles. One per page is
> still the simplest layout; it is no longer a requirement.

### Step 4 — Change the configuration

⚠️ **Set `EXERCISE_PREFIX` before anyone registers** — see
[Configuration](#-configuration). Changing it later leaves existing records inconsistent.

### Step 5 — Test in this order

```mermaid
flowchart LR
    T1["1️⃣ Register<br/>as yourself"] --> T2["2️⃣ Check the<br/>generated values"]
    T2 --> T3["3️⃣ Approve as<br/>IKM officer"]
    T3 --> T4["4️⃣ Check all four<br/>views show you"]
    T4 --> T5["5️⃣ Print the<br/>directory"]
```

---

## 🗄️ List and columns

> ⚠️ **Internal names matter.** Create each column with the exact internal name below — no
> spaces — then rename the display label afterwards.
>
> ```
> /_api/web/lists/getbytitle('Personnel Registry')/fields
>   ?$select=InternalName,TypeAsString&$filter=Hidden eq false
> ```

### 🗄️ `Personnel Registry` — custom list

<details>
<summary><b>Name</b> — 5 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `Title` | Single line of text | Built in |
| `FirstName` | Single line of text | |
| `MiddleName` | Single line of text | Optional |
| `LastName` | Single line of text | |
| `SecondLastName` | Single line of text | Optional — some nations use two |

</details>

<details>
<summary><b>Post</b> — 6 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `RankCode` | Choice | `OR-5`…`OR-9`, `OF-1`…`OF-6` |
| `RankOrder` | Number | **Numeric sort key** — set one per rank |
| `Division` | Choice | 9 values |
| `Branch` | Choice | Your branch codes |
| `PrimaryDutyShort` | Single line of text | Short duty description |
| `ExtraDuties` | Multiple lines of text | `IKM SO`, `COI Manager`, `TASO`, `BDCO`, `BSO`, `OPT B` |

</details>

<details>
<summary><b>Location</b> — 2 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `Tent` | Choice | Workspace / accommodation |
| `TentNumber` | Single line of text | |

</details>

<details>
<summary><b>Access — multi-value</b> — 3 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `DistributionLists` | Multiple lines of text | Delimited; drives view 04 |
| `FunctionalMailboxes` | Multiple lines of text | Delimited; drives view 05 |
| `SecurityGroups` | Multiple lines of text | Delimited; drives view 06 |

</details>

<details>
<summary><b>Contact and duty detail</b> — 4 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `PrimaryDutyFull` | Multiple lines of text | The full description; `PrimaryDutyShort` is what the directory shows |
| `PhoneUnclassified` | Single line of text | Extension on the unclassified network |
| `PhoneClassified` | Single line of text | Extension on the classified network |
| `Remarks` | Multiple lines of text | Free text from the registrant |

</details>

<details>
<summary><b>Generated and state</b> — 4 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `ExerciseEmail` | Single line of text | Generated at registration |
| `AccountDisplayName` | Single line of text | Generated at registration |
| `UniqueKey` | Single line of text | The lowercased `ExerciseEmail`. **The duplicate check reads this column** — without it, the same person can register twice |
| `IsActive` | Yes/No | **The approval gate** — drives views 03–06 |

</details>

<details>
<summary><b>Workflow and audit</b> — 7 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `SubmissionStatus` | Single line of text | `Pending` or `Approved` — **title case, unlike the other workflow applications here**, which use upper case. An OData `eq` comparison is case-sensitive |
| `SubmittedByName` | Single line of text | Display name of whoever submitted the entry |
| `SubmittedByEmail` | Single line of text | Their address; also how the registrant finds their own row back |
| `SubmittedOn` | Date and Time | ISO 8601, written by the page |
| `ApprovedBy` | Single line of text | Empty until the IKM officer decides |
| `ApprovedOn` | Date and Time | Empty until approval; left null on rejection |
| `ApprovalNotes` | Multiple lines of text | The officer's remarks back to the registrant |

</details>

> ⚠️ **All of these must exist before the page is used.** The registration page writes every
> one of them in a single payload, so one missing column fails the whole write with
> `400 Bad Request` naming the field. The verification query at the top of this section is
> the quickest way to confirm the list matches.

---

## 🖼️ Logos, images and links

### Where images are stored

Upload to the site's **`SiteAssets`** library and reference them **site-relative**:

```javascript
// ✅ survives a site rename or a move to another environment
var leftLogo = "/your-site/personnel/SiteAssets/left-logo.png";

// ❌ breaks on every environment but one
var leftLogo = "https://sharepoint.example.org/your-site/personnel/SiteAssets/left-logo.png";
```

| Practical point | Why |
|---|---|
| Use **PNG with transparency** | A white-background JPEG shows a box against the navy header |
| Keep height around **78 px** | The CSS caps it; larger loads slowly for no gain |
| **Avoid spaces** in filenames | They become `%20` in the path |
| A wrong path **fails silently** | Missing image, no error — check the console |

> ℹ️ **The printed directory is separate.** `03-phone-directory.html` opens a print window
> with its own stylesheet, which does **not** include your logos. If the printed directory
> should carry a letterhead, add it to that stylesheet (search for `<title>` and the
> `body{font-family:Arial…}` rule beneath it).

### How to set the links

`00-landing-navigation.html` holds the navigation cards — **six of them, one per page**,
ordered to follow the workflow:

```javascript
var portalLinks = [
  { title: "Personnel Submission",  url: "/your-site/personnel_registry/SitePages/Personnel%20Submission.aspx" },
  { title: "IKM SO Approval",       url: "/your-site/personnel_registry/SitePages/IKM%20SO%20Approval.aspx" },
  { title: "Phone Directory",       url: "/your-site/personnel_registry/SitePages/Phone%20Directory.aspx" },
  { title: "Distribution Lists",    url: "/your-site/personnel_registry/SitePages/Distribution%20Lists.aspx" },
  { title: "Functional Mailboxes",  url: "/your-site/personnel_registry/SitePages/Functional%20Mailboxes.aspx" },
  { title: "Security Groups",       url: "/your-site/personnel_registry/SitePages/Security%20Groups.aspx" }
];
```

> ℹ️ **Register → approve → directory, then the three membership views.** The cards
> previously ran in the opposite order and listed only three of the six pages, which put the
> finished directory ahead of the page that feeds it and left half the application
> unreachable from the landing page.

Update the `url` of each card. To link here from a portal page on another site, use a
navigation card or the [`ikm-dashboard`](../ikm-dashboard) — a card is a plain link and
crosses sites freely; only the REST calls cannot.

---

## 🔧 Configuration

### `src/01-self-registration.html` and `src/02-approval-panel.html`

```javascript
var LIST_TITLE      = "Personnel Registry";
var EXERCISE_PREFIX = "EXERCISE MISSION-NET";   // ⚠️ REPLACE — prefixes every generated name
var EMAIL_DOMAIN    = "example-net.local";      // ⚠️ REPLACE — your mail domain
```

> ⚠️ **Set `EXERCISE_PREFIX` before anyone registers.** It is prepended to every
> distribution-list and mailbox name, so it appears throughout the generated values.
> Changing it later leaves existing records inconsistent with new ones.

### Option arrays

| Array | Shipped | Replace with |
|---|---|---|
| `ranks` | 26 NATO rank codes paired with titles | Your rank structure |
| `divisions` | 9 divisions | Your organisation's |
| `tents` / `realTents` | 7 / 8 workspace labels | Your locations |
| `extraDuties` | `IKM SO`, `COI Manager`, `TASO`, `BDCO`, `BSO`, `OPT B` | Your appointments |
| `distributionLists` | 41 entries, `<PREFIX> DIST LIST <branch>` | ⚠️ Must match your mail system |
| `functionalMailboxes` | 47 entries, `<PREFIX> MAILBOX <branch>` | ⚠️ Must match your mail system |

> ⚠️ **The distribution-list and mailbox names must exist in your mail system.** If they do
> not, the generated memberships reference nothing and the views become decorative.

### `src/03` – `src/06`

```javascript
var LIST_TITLE = "Personnel Registry";
```

---

## 📦 Which version to deploy

**Deploy `src/`.** `legacy-per-person/` is an earlier iteration, kept because it documents
how the design changed.

| | `src/` | `legacy-per-person/` |
|---|---|---|
| Display-name column | **`AccountDisplayName`** | `DisplayName` |
| Approval panel | 1438 lines — includes **augmentee bulk import** | 999 lines |
| Self-registration | 1066 lines | 974 lines |
| Views 04–06 | identical but for the column name | — |

> ⚠️ **Never deploy both against the same list.** They expect different column names
> (`AccountDisplayName` vs `DisplayName`) and will each write a field the other does not
> read. `legacy-per-person/` is reference material, not a fallback.

The substantive difference is the **approval panel**: the current version is 439 lines
longer, and that growth is almost entirely the augmentee import — the path for registering
people who arrive in batches rather than individually. The other five fragments differ by
only ten lines each, which is the column rename.

---

## 🚫 Duplicates, deletion and reset

### One person, one row

The same person can reach this registry two ways, and until now nothing stopped both from
happening:

```mermaid
flowchart TD
    A["Person needs a registry entry"] --> B["They register themselves<br/><i>01-self-registration</i>"]
    A --> C["IKM SO imports them<br/>as an augmentee<br/><i>02-approval-panel</i>"]
    B --> D{"UniqueKey<br/>already present?"}
    C --> D
    D -->|"No"| E["Row written"]
    D -->|"Yes"| F["Dialog: already registered<br/>nothing written"]

    style E fill:#dcfce7,stroke:#15803d,color:#14532d
    style F fill:#fef3c7,stroke:#b45309,color:#78350f
```

Both paths derive the same `UniqueKey` — the lowercased exercise e-mail, built from the
first and last name — and both now **read it back before writing**. The column already
existed and already held the right value; it was simply never checked.

Why it mattered: a person with two rows has two phone numbers, two tent allocations, and
**two entries in every distribution list, security group and functional mailbox** generated
from this registry. The duplicate is not a cosmetic problem — it propagates into everything
built on top of the registry.

> ℹ️ **The dialog is part of the application, not a browser alert.** It names who is already
> registered, where they are posted and what state their entry is in, so the person reading
> it can tell whether this is their own earlier submission or someone else's.

> ⚠️ **Matching is on name, not on identity.** Two genuinely different people with the same
> first and last name produce the same exercise e-mail and will collide. The dialog says so;
> the second person's e-mail has to be made unique by hand.

### Deleting one person

**Delete**, beside Approve and Reject on each entry, removes the row outright — with the
person's distribution lists, security groups and mailboxes, which are columns on that same
row. Lists generated from the registry simply stop including them.

> ℹ️ **Reject and Delete are different outcomes.** Rejection refuses a submission and keeps
> the record, with notes, so the person can correct and resubmit. Deletion ends it.

> ℹ️ **No numbering to adjust.** People are identified by their exercise e-mail, not by a
> running number, so there is nothing to step back after a deletion — unlike
> [`orders-workflow`](../orders-workflow).

### Resetting for a new exercise

**Reset Registry**, in the toolbar, deletes **every** entry — pending, approved and rejected
— not only the ones the current filter shows. It asks twice: a confirmation naming the
count, then typing `RESET`. Deletions run one at a time; a few hundred parallel `DELETE`
calls get throttled.

> ⚠️ **Reset deletes, it does not archive.** Use *Export Approved Accounts* first if you
> need the record of the previous exercise. Nothing is recoverable afterwards, and this is
> personal data — see [Permissions](#-permissions).

---

## 🔐 Permissions

> ⚠️ **This application holds personal data about every member of staff.** It deserves more
> care than anything else in this repository, and the code enforces none of it.

| Role | `Personnel Registry` |
|---|---|
| **Individual** | Contribute + item-level *create and edit own items only* |
| **IKM officer** | Contribute / Edit on all items |
| **All staff** | Read — for the directory and membership views |

**Item-level permissions matter more here than anywhere else.** List Settings → Advanced
Settings → *Create items and edit items that were created by the user*. Without them, any
user can edit anyone's personal details, and the approval panel can be opened by anyone who
knows its URL.

Three decisions worth making deliberately rather than by default:

| Question | Why it matters |
|---|---|
| **Who may read the directory?** | It is a consolidated list of personal contact details. "All authenticated users" is a choice, not a given |
| **What happens when someone leaves?** | Setting `IsActive = false` removes them from the views but keeps the record. Agree a deletion point |
| **How long is the record kept?** | Especially where the registry was created for a temporary activity |

---

## ⚠️ Known limitations
| # | Limitation | Impact | Note |
|---|---|---|---|
| 1 | **Authorisation is UI-only** | The approval panel does not check who is viewing it | SharePoint list permissions |
| 2 | **Multi-value fields are delimited text, not lookups** | Renaming a distribution list means editing every affected record; no referential integrity | — |
| 3 | **Generated values are not re-derived** | Correcting a name after approval leaves `ExerciseEmail` and `AccountDisplayName` at their original values | Edit them by hand |
| 4 | **Duplicate matching is name-based** | Two genuinely different people with the same first and last name collide on the same exercise e-mail | The dialog says so; the second person's e-mail has to be made unique by hand |
| 5 | **Two versions with incompatible schemas** share this folder | Deploying both corrupts the list | Deploy `src/` only |
| 6 | **Personal data with broad read access** | By design — it is a directory — but it needs an explicit decision and a retention rule | See [Permissions](#-permissions) |
| 7 | **Multi-value fields cannot be reported on across people** | Answering "who is on list X" means reading every row and splitting the text | What `04`–`06` exist to do |
| 8 | **Reset deletes, it does not archive** | Clearing the registry for a new exercise is permanent | Export the approved accounts first |
| 9 | **IE11 incompatible** | Template literals used throughout | None — modern browsers only |
| 10 | **No automated tests** | Correctness established by use | — |

---

## 📄 License

MIT — see [`LICENSE`](../../LICENSE). The licence covers the code only and carries no
endorsement by, or affiliation with, any organisation.

---

<sub>Part of [HQ Web Tools](../../README.md) · Shared patterns:
[`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md) · Deployment:
[`docs/SHAREPOINT-SETUP.md`](../../docs/SHAREPOINT-SETUP.md)</sub>
