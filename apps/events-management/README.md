# 🎟️ Events Management

🏛️ `SharePoint` · ⚡ `vanilla JS` · 🚫 `no build step` · 📦 `0 dependencies` · 📄 `2 pages` · 🗄️ `2 lists + 1 library` · 🖨️ `printable passes` · ⚖️ `MIT`

**Part of:** [HQ Web Tools](../../README.md) — low-footprint applications for a military headquarters portal
**Environment:** SharePoint Server / SharePoint Online · no server, no build system, no framework
**Roles:** Participant · Event organiser
**Size:** 1,982 lines across 2 functional fragments
**Status:** Used in a real headquarters; revised from user feedback

---

## 📋 Description

Hosting people at a headquarters generates an administrative trail that has nothing to do
with the event itself: who is coming, when they arrive and leave, how they travel, what
vehicle they bring, where they stay, whether they eat, what that costs, and whether their
security clearance has been received.

Traditionally this is a spreadsheet emailed back and forth, plus a second spreadsheet for
the meal account, plus a folder of clearance documents, plus somebody typing pass numbers
by hand. This application replaces all four: participants register themselves, the
organiser approves and the system issues sequential pass and receipt numbers, meal costs
are computed from the event's rate, and clearance documents are uploaded against the
participant record.

**It is the most data-heavy application in this repository**, and the one holding the most
sensitive personal data — see [Permissions](#-permissions) before deploying it.

## 🇬🇷 Σύνοψη

Διαχείριση εκδηλώσεων και συμμετεχόντων, από την εγγραφή μέχρι την έκδοση πάσου και
απόδειξης. Ο συμμετέχων καταχωρεί ο ίδιος τα στοιχεία του — ταυτότητα, εθνικότητα, βαθμό,
ημερομηνίες άφιξης και αναχώρησης, μέσο μεταφοράς, πτήση ή τρένο, αεροδρόμιο, όχημα και
πινακίδα, κατάλυμα, φορητό υπολογιστή και σειριακό αριθμό, καθώς και τις ημέρες που θα
σιτιστεί — και ανεβάζει το έγγραφο πιστοποίησης ασφαλείας. Ο διοργανωτής ελέγχει, εγκρίνει
και το σύστημα αποδίδει αύξοντα αριθμό πάσου και απόδειξης ανά εκδήλωση, υπολογίζοντας
παράλληλα το κόστος σίτισης από την ημερήσια τιμή. Αντικαθιστά ένα υπολογιστικό φύλλο που
πηγαινοερχόταν με email, ένα δεύτερο για τη σίτιση, έναν φάκελο με πιστοποιητικά και τη
χειροκίνητη αρίθμηση πάσων. Είναι η εφαρμογή με τα περισσότερα και τα πιο ευαίσθητα
προσωπικά δεδομένα — διαβάστε την ενότητα δικαιωμάτων πριν την εγκαταστήσετε.

---

## 📑 Contents

| Section | What you will find |
|---|---|
| [🎯 Who is this for](#-who-is-this-for) | Two roles |
| [🔄 Information flow](#-information-flow) | Registration to pass issue |
| [⚙️ How it works](#️-how-it-works) | Counters, meal accounting, printing |
| [🚀 Installation](#-installation) | Five steps |
| [🗄️ Lists and columns](#️-lists-and-columns) | All 33 columns |
| [🖼️ Logos, images and links](#️-logos-images-and-links) | Including the printed pass |
| [🔧 Configuration](#-configuration) | Every constant you must change |
| [🗑️ Deleting things](#️-deleting-things) | What is blocked, and what is left behind |
| [🔐 Permissions](#-permissions) | ⚠️ Read this one properly |
| [⚠️ Known limitations](#️-known-limitations) | Documented, not hidden |

---

## 🎯 Who is this for

| Role | Page | What they can do |
|---|---|---|
| **Participant** <br><sub>anyone attending</sub> | `Register.aspx` | Register their details, select meal days, upload their clearance document |
| **Event organiser** <br><sub>the hosting staff</sub> | `Manage.aspx` | Review registrations, approve or reject with a reason, issue pass and receipt numbers, print passes and receipts, reconcile the meal account |

---

## 🔄 Information flow

```mermaid
flowchart LR
    P["<b>Participant</b><br/>registers + uploads clearance"] --> R(["Registered"])
    R --> M{"<b>Organiser</b><br/>reviews"}
    M -->|approve| N["Pass number +<br/>receipt number issued"]
    N --> PR["🖨️ Printed pass<br/>+ receipt"]
    M -->|"reject<br/>+ reason"| REJ(["Rejected"])

    style R fill:#fef3c7,stroke:#92400e,color:#92400e
    style N fill:#dcfce7,stroke:#166534,color:#166534
    style REJ fill:#fee2e2,stroke:#b91c1c,color:#b91c1c
    style PR fill:#dbeafe,stroke:#1e40af,color:#1e40af
```

### Where the data sits

```mermaid
flowchart TD
    EV[("<b>HQ_Events</b><br/>one row per event<br/><i>holds the counters</i>")]
    PT[("<b>HQ_Participants</b><br/>one row per registration<br/><i>33 columns</i>")]
    CL[("<b>HQ_SecurityClearances</b><br/>uploaded documents")]

    PT -->|"EventID"| EV
    PT -->|"SecurityClearanceURL"| CL
    EV -->|"PassCounter<br/>ReceiptCounter<br/>MealPricePerDay"| PT

    style EV fill:#dbeafe,stroke:#1e40af,color:#1e40af
    style PT fill:#dcfce7,stroke:#166534,color:#166534
    style CL fill:#fee2e2,stroke:#b91c1c,color:#b91c1c
```

> ℹ️ **The event row is more than a label.** It carries the two counters and the meal rate,
> so each event numbers independently from 1 and prices its own meals.

---

## ⚙️ How it works

### Per-event counters

Unlike [`orders-workflow`](../orders-workflow), which uses a dedicated sequence list, the
counters live **on the event row itself** — `PassCounter` for passes, `ReceiptCounter` for
receipts. Each event numbers its own.

```mermaid
flowchart LR
    A["Read the event row<br/><i>and its ETag</i>"] --> B["counter + 1"]
    B --> C["MERGE with<br/>IF-MATCH: ETag"]
    C -->|"204"| D["Number is reserved"]
    C -->|"412 — changed<br/>underneath us"| A
    D --> E["Write the record<br/>that uses it"]

    style C fill:#dcfce7,stroke:#15803d,color:#14532d
```

Allocation is handled by one function, `allocateCounter(eventId, field)`. It captures the
event row's `ETag` on read and sends it as `IF-MATCH` on the write, so SharePoint refuses
the write with **HTTP 412** if anything moved the counter meanwhile; the page re-reads and
retries, up to five times.

> ℹ️ **Reserve first, then write.** The number is committed before the record that uses it
> is created. A failed allocation therefore leaves nothing behind, and a record can never
> hold a number that was not reserved. The reverse order — write the record, then bump the
> counter — is what allows duplicates, and it is what this application used to do.

> ⚠️ **Never read a counter from the page's in-memory cache.** The manager page is often
> left open for hours. Taking `PassCounter` from the loaded `events[]` array meant the
> import could reuse a number already issued and push the counter *backwards*. Allocation
> always goes against the live row.

### Meal accounting

```mermaid
flowchart LR
    A["Event: HasMeal = yes<br/>MealPricePerDay = rate"] --> B["Participant selects<br/>MealDays"]
    B --> C["MealTotalAmount =<br/>days × rate"]
    C --> D["Stored on the<br/>participant row"]

    style D fill:#fef3c7,stroke:#92400e,color:#92400e
```

**The total is stored on purpose.** A receipt is a financial document: it has to show what
was actually charged, not what the current rate happens to be. Recomputing it on display
would quietly rewrite history.

What does happen: when the organiser changes `MealPricePerDay` on an existing event, every
meal participant of that event is recalculated in one pass, against the **live** participant
rows rather than the page's cache — so someone who registered while the page was open is
included rather than silently left at the old rate.

### Two email addresses by design

`NSEmail` and `NUEmail` are separate columns because participants routinely hold addresses
on two different networks, and the organiser needs both — one for the formal traffic, one
for anything reaching an ordinary inbox. This is not redundancy; removing it breaks the
organiser's ability to make contact.

### Printing

`02-event-manager.html` generates **printed passes and receipts** in a print window with
its own stylesheet — millimetre dimensions, page-break control and `Arial` rather than the
screen font. These are physical documents handed to people at a gate, so the print CSS is
deliberate and should not be "tidied" to match the screen styles.

**Receipt numbering.** A receipt carries a number in its `Nr` field, taken from the event's
`ReceiptCounter`. It is allocated **once**, the first time that participant's receipt is
printed, and then stored on the participant row — so reprinting the same receipt shows the
same number, which is what a document issued as proof of payment has to do. Printing all
receipts for an event allocates them one at a time, in list order, so the numbers come out
sequential rather than in whatever order parallel requests happen to finish.

> ℹ️ **Receipts are numbered per event.** Two events each start at `Nr 01`. That is fine if
> receipts are filed per event; if your accounting needs one continuous series across all
> events, move `ReceiptCounter` to a single dedicated row the way
> [`orders-workflow`](../orders-workflow) does with `Orders Sequence Control`.

### Messages stay inside the page

Both pages raise every message — errors, warnings and confirmations — through their own
modal rather than the browser's `alert()`. One function, `notify(text, type)`, with four
types that colour the header: `info`, `success`, `warn`, `error`. It closes on the button,
the ✕, or **Escape**, and it is marked `role="alertdialog"` so a screen reader announces it.

The reason is not decoration. A browser alert is unstyled, blocks the page, cannot be read
properly by assistive technology, and in a kiosk or wall-display context can be suppressed
by the browser entirely — which means a failed save would show nothing at all.

> ℹ️ **`confirm()` is still the browser's.** Four destructive actions ask for confirmation
> through `window.confirm`, because a yes/no answer needs a blocking call and replacing it
> means restructuring those handlers around a callback. They are listed under
> [Known limitations](#️-known-limitations).

### 📁 Files

| File | Role | Lines | REST calls |
|---|---|---:|---:|
| `src/00-page-header.html` | Page header | 163 | 0 |
| `src/01-event-registration.html` | Participant self-registration, meal selection, clearance upload | 890 | 11 |
| `src/02-event-manager.html` | **Second-largest fragment here** — review, numbering, meal reconciliation, pass and receipt printing | 1424 | 16 |

---

## 🚀 Installation

> ⚠️ **Before anything else:** read
> [`docs/SHAREPOINT-SETUP.md`](../../docs/SHAREPOINT-SETUP.md) § 0.

### Step 1 — Create the sub-site

Two lists, one library, both pages — **one sub-site**.

```mermaid
flowchart TD
    SS["<b>/your-site/events/</b><br/>sub-site"]
    SS --> L1["HQ_Events"]
    SS --> L2["HQ_Participants"]
    SS --> L3["HQ_SecurityClearances/"]
    L3 --> F["Clearances/"]
    SS --> PG["SitePages/"]
    PG --> P1["Register.aspx"]
    PG --> P2["Manage.aspx"]

    style SS fill:#dbeafe,stroke:#1e40af,color:#1e40af
```

> ℹ️ **Put this on a permanent site, not a temporary one.** In the original deployment this
> application lived on the standing intranet rather than an activity site, because events
> are a continuing function while an exercise portal is temporary. Copy that: long-lived
> applications belong on long-lived sites. It shares no data with the other applications,
> so nothing is lost by separating it.

### Step 2 — Create the lists, library and first event

Create both lists and the library with a `Clearances` folder, then **add your first event
row** with `PassCounter = 0`, `ReceiptCounter = 0` and `IsActive = Yes`. Registration will
not work without an active event.

### Step 3 — Add the web parts

| Page | Web parts, in order |
|---|---|
| `Register.aspx` | `00-page-header.html`, then `01-event-registration.html` |
| `Manage.aspx` | `00-page-header.html`, then `02-event-manager.html` |

### Step 4 — Change the configuration

Set the six `ORG_*` letterhead constants in `02-event-manager.html` — they print on every
receipt. `SITE_URL` needs no change: the fragments resolve their own site. See
[Configuration](#-configuration).

### Step 5 — Test in this order

```mermaid
flowchart LR
    T1["1️⃣ Register a<br/>test participant"] --> T2["2️⃣ Upload a test<br/>clearance file"]
    T2 --> T3["3️⃣ Approve as<br/>organiser"]
    T3 --> T4["4️⃣ Check pass +<br/>receipt numbers"]
    T4 --> T5["5️⃣ Print a pass —<br/>check it fits"]
    T5 --> T6["6️⃣ Verify a participant<br/>cannot see others"]
```

> ⚠️ **Step 6 is not optional here.** If item-level permissions are wrong, every registrant
> can read every other participant's passport number.

---

## 🗄️ Lists and columns

> ⚠️ **Internal names matter** — create them without spaces, then rename the display label.

### 📅 `HQ_Events` — custom list

| Column | Type | Notes |
|---|---|---|
| `Title` | Single line of text | Built in |
| `EventName` | Single line of text | |
| `StartDate` · `EndDate` | Date and Time | |
| `HasMeal` | Yes/No | Whether meals are offered |
| `MealPricePerDay` | Number / Currency | Drives the computed total |
| `IsActive` | Yes/No | Only active events accept registrations |
| `PassCounter` | Number | **Initialise to `0`** |
| `ReceiptCounter` | Number | **Initialise to `0`** |

### 👤 `HQ_Participants` — custom list, 33 columns

<details>
<summary><b>Identity</b> — 6 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `Title` | Single line of text | Built in |
| `FirstName` · `LastName` · `MiddleInitials` | Single line of text | |
| `Nationality` | Single line of text | |
| `NATORank` | Single line of text | Rank code |
| `Organization` | Single line of text | |
| `PassportNumber` | Single line of text | ⚠️ **See the warning below** |

</details>

<details>
<summary><b>Contact</b> — 4 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `CommercialPhone` | Single line of text | |
| `NSEmail` · `NUEmail` | Single line of text | Two networks — both needed |
| `IVSN` | Single line of text | Internal voice number |
| `ContactRemarks` | Multiple lines of text | |

</details>

<details>
<summary><b>Travel</b> — 9 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `ArrivalDate` · `DepartureDate` | Date and Time | |
| `ArrivalTime` · `DepartureTime` | Single line of text | |
| `MilCom` | Single line of text | Transport category |
| `TrainFlightIn` · `TrainFlightOut` | Single line of text | |
| `AirfieldIn` · `AirfieldOut` | Single line of text | |

</details>

<details>
<summary><b>Logistics</b> — 6 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `CarModelColor` · `LicensePlate` | Single line of text | |
| `HotelName` | Single line of text | |
| `HasLaptop` | Yes/No | |
| `LaptopBrand` · `LaptopSerial` | Single line of text | For equipment admission |

</details>

<details>
<summary><b>Meals, documents and state</b> — 8 columns</summary>

| Column | Type | Notes |
|---|---|---|
| `WantsMeal` | Yes/No | |
| `MealDays` | Multiple lines of text | Selected days |
| `MealTotalAmount` | Number / Currency | Computed at registration |
| `SecurityClearanceURL` | Single line of text | Link into the library |
| `EventID` | Number | Links to `HQ_Events` |
| `EventName` | Single line of text | Denormalised for display |
| `PassNumber` | Number | Allocated **on registration**, not on approval — a pending participant already has a number |
| `ReceiptNumber` | Number | Allocated **the first time a receipt is printed**; blank until then |
| `RegistrationDate` | Date and Time | |
| `ParticipantStatus` | Choice | Registration state |
| `RejectReason` | Multiple lines of text | |

</details>

### 📎 `HQ_SecurityClearances` — document library

Create a folder named `Clearances` inside it.

> ⚠️ **Personal data warning.** This list holds passport numbers, personal phone numbers,
> vehicle registrations, hotel bookings, laptop serial numbers and uploaded clearance
> documents for named individuals. **It is the most sensitive data store in this
> repository by a wide margin.**
>
> Before deploying, confirm four things:
> 1. You are **permitted to collect each field** — and specifically, whether
>    `PassportNumber` is genuinely required. Much of the time the pass number alone is
>    enough, and dropping the column removes the problem entirely.
> 2. Read access is restricted to the **organising staff only** — not "all authenticated
>    users".
> 3. **Versioning and auditing** are on.
> 4. A **retention period** is agreed, with a date on which the records are deleted.

---

## 🖼️ Logos, images and links

### Where images are stored

Upload to the site's **`SiteAssets`** library and reference them **site-relative**:

```javascript
// ✅ survives a site rename or a move to another environment
var leftLogo = "/your-site/events/SiteAssets/left-logo.png";

// ❌ breaks on every environment but one
var leftLogo = "https://sharepoint.example.org/your-site/events/SiteAssets/left-logo.png";
```

| Practical point | Why |
|---|---|
| Use **PNG with transparency** | A white-background JPEG shows a box against the navy header |
| Keep height around **78 px** on screen | The CSS caps it |
| **Avoid spaces** in filenames | They become `%20` in the path |
| A wrong path **fails silently** | Missing image, no error — check the console |

### 🖨️ The printed pass is different

The pass and receipt are generated in a **separate print window with its own stylesheet**,
measured in millimetres. A logo there needs its own treatment:

- Add it inside the print stylesheet in `02-event-manager.html` — search for
  `font-family:Arial` and the `mm` dimensions around it. The screen header's logo
  variables do **not** apply.
- Size it in **mm**, not px, or it prints at the wrong scale.
- Prefer a **high-contrast monochrome** version: a pass printed on an office laser printer
  loses subtle colour, and the pass has to be legible at a gate.
- **Print one and look at it** before an event. The layout is fixed-dimension, so a logo
  that is slightly too large pushes the fields off the page — and you will only discover
  that with paper in your hand.

### How to set the links

The header fragment carries the page title and logo paths. There are no navigation cards in
this application — reach it from the [`ikm-dashboard`](../ikm-dashboard) or a
[`navigation-components`](../navigation-components) card, both of which link across sites
freely.

---

## 🔧 Configuration

### Both functional fragments

```javascript
var SITE_URL  = "";                   // leave empty — the page resolves its own site
var EV_LIST   = "HQ_Events";
var PT_LIST   = "HQ_Participants";
var CL_LIB    = "HQ_SecurityClearances";
var CL_FOLDER = "Clearances";
```

`web()` resolves the site from `_spPageContextInfo.webAbsoluteUrl`, like every other
application here, so the fragments work on any site without editing. `SITE_URL` is only a
fallback for a page served outside SharePoint context — leave it empty unless you have a
reason to pin one site.

### The printed receipt — `src/02-event-manager.html`

```javascript
var ORG_NAME    = "YOUR ORGANISATION";           // ⚠️ REPLACE — headline on the receipt
var ORG_SITE    = "Your site or building";       // ⚠️ REPLACE
var ORG_CITY    = "Your city, Country";          // ⚠️ REPLACE
var ORG_WEB     = "http://intranet.example.org"; // ⚠️ REPLACE
var ORG_SECTION = "Support section";             // ⚠️ REPLACE — who collects the fees
var ORG_UNIT    = "HQ / Support section";        // ⚠️ REPLACE — signature block fallback
```

> ⚠️ **These six print on a document handed to a participant as proof of payment.** Set
> them before anyone prints a real receipt. They were originally written into the receipt
> markup; moving them here is what makes this application reusable at all.

---

## 🗑️ Deleting things

### Deleting an event is refused while it still has participants

```mermaid
flowchart TD
    A["Delete event pressed"] --> B{"Any participant rows<br/>for this event?"}
    B -->|"Yes"| C["Refused — the count is shown"]
    C --> D["Manager deletes the<br/>participants first"]
    D --> A
    B -->|"No"| E["Confirm, then delete"]

    style C fill:#fee2e2,stroke:#b91c1c,color:#7f1d1d
    style E fill:#dcfce7,stroke:#15803d,color:#14532d
```

Participants live in a different list from events, so deleting the event does not touch
them. Left to itself, that would strand every participant row — **passport numbers, phone
numbers, e-mail addresses** — in a list where nothing displays them, because every view
filters by event. Their clearance PDFs would stay in the library as well.

So the count is checked against the live list and the delete is refused while any remain.
The manager removes the people deliberately, not as an invisible side effect of removing
the event.

> ⚠️ **Deleting a participant does not delete their clearance PDF.** The file stays in
> `HQ_SecurityClearances`. If you are removing someone for data-protection reasons, clear
> the library too — the row and the document are separate objects.

---

## 🔐 Permissions

| Role | 📅 `HQ_Events` | 👤 `HQ_Participants` | 📎 `HQ_SecurityClearances` |
|---|---|---|---|
| **Participant** | Read | Contribute + item-level *own only* | Contribute (upload only) |
| **Organiser** | Contribute | Contribute / Edit | Contribute |
| **Everyone else** | Read | **No access** | **No access** |

> ⚠️ **Item-level permissions on `HQ_Participants` are not optional.** List Settings →
> Advanced Settings → *Create items and edit items that were created by the user*. Without
> them, every registrant can read every other participant's passport number, hotel and
> vehicle registration.
>
> The clearance library needs the same treatment: participants must be able to **upload**
> but not to **browse**.

---

## ⚠️ Known limitations
| # | Limitation | Impact | Note |
|---|---|---|---|
| 1 | **`confirm()` is still the browser's dialog** | Four destructive actions use it; it looks unstyled next to the rest of the page | A yes/no answer needs a blocking call — replacing it means restructuring those handlers around a callback |
| 2 | **Deleting an event is blocked while participants remain** | The manager must remove the people first | Deliberate: the alternative silently orphans passport numbers and clearance files |
| 3 | **Clearance PDFs are not deleted with the participant** | Deleting a participant leaves their document in the library | Clear the library separately |
| 4 | **`EventName` is denormalised** onto each participant | Renaming an event does not update existing rows | Rename before registrations open |
| 5 | **No cancellation flow** | A withdrawal is a status change; the allocated pass number stays consumed | Acceptable — numbers are cheap |
| 6 | **Clearance documents have no expiry tracking** | The file is stored; whether it is still valid is not checked | — |
| 7 | **Authorisation is UI-only** | Any user can open the manager page | Enforce with list permissions |
| 8 | **Receipt numbering is per event, not global** | Two events each have their own `Nr 01` | Fine if receipts are filed per event; not if your accounting needs one series |
| 9 | **IE11 incompatible** · **No automated tests** | | — |

---

## 📄 License

MIT — see [`LICENSE`](../../LICENSE). The licence covers the code only and carries no
endorsement by, or affiliation with, any organisation.

---

<sub>Part of [HQ Web Tools](../../README.md) · Shared patterns:
[`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md) · Deployment:
[`docs/SHAREPOINT-SETUP.md`](../../docs/SHAREPOINT-SETUP.md)</sub>
