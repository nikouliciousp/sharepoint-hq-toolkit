# 🏛️ HQ Web Tools

🏛️ `SharePoint` · ⚡ `vanilla JS` · 🚫 `no build step` · 📦 `0 dependencies` · 🌐 `no CDN` · 📱 `17 applications` · 📄 `73 files` · ⚖️ `MIT`

**Seventeen web applications built for a military headquarters, in an environment that
allowed no server, no framework and no build system.**

**Built by:** the headquarters IKM section, over one year
**Published and maintained by:** Perikles Nikoules — Electrical & Computer Engineer
**Environment:** SharePoint Server / SharePoint Online · no server, no framework, no build step
**Status:** Used in a real headquarters; revised from the feedback of the people using them
**Sanitized:** every host name, identifier, marking and personal record replaced — see [`docs/SANITIZATION.md`](docs/SANITIZATION.md)

---

## 📋 Description

Seventeen SharePoint-hosted applications covering the processes a headquarters actually
runs on: orders, periodic reports, report templates, a personnel registry, daily
attendance, alert state, event administration, site-wide alerts, and the navigation that
holds them together.

None of them uses a framework, a package manager, a bundler or a CDN — not as a stylistic
choice, but because none of those was available. What existed was a SharePoint site and
the ability to paste HTML and JavaScript into a web part. Every architectural decision in
this repository follows from that.

Each application has its own README with the full picture: **what it does, who uses it,
how the information flows, how it works internally, how to install it in your own
SharePoint** — every list with every column, which fragment goes on which page, which
constants to change, how to set logos and links — **and what its limitations are**.

### What this repository is, and is not

It is a record of **how** this kind of problem can be solved inside SharePoint when nothing
else is available: the web part fragment pattern, REST over XMLHttpRequest, ETag
concurrency, sequence reservation, and the trade-offs each of those carries. Read it as a
set of techniques, with working code to show that they hold up in use.

It is **not** the system that runs in the headquarters these applications were written for.
Every host name, identifier, marking, path and personnel record has been replaced, and the
deployed version holds configuration and data that are not here and will not be. What
remains is the method, which is the part worth sharing.

## 🇬🇷 Σύνοψη

Δεκαεπτά εφαρμογές που κατασκεύασε το τμήμα IKM ενός στρατιωτικού στρατηγείου μέσα σε
έναν χρόνο, για το πορτάλ του, σε περιβάλλον που δεν επέτρεπε ούτε server, ούτε
framework, ούτε κανένα εργαλείο μεταγλώττισης. Το μόνο διαθέσιμο ήταν ένα site
SharePoint και η δυνατότητα επικόλλησης HTML και JavaScript μέσα σε ένα web part — και
κάθε αρχιτεκτονική απόφαση αυτού του repository απορρέει από αυτόν τον περιορισμό.

Οι εφαρμογές καλύπτουν πραγματικές διαδικασίες επιτελείου: υποβολή και έγκριση διαταγών,
περιοδικές αναφορές και τα πρότυπά τους, μητρώο προσωπικού με τέσσερις παραγόμενες όψεις,
κατάσταση συναγερμού, διαχείριση εκδηλώσεων με έκδοση πάσων, ημερήσιο παρουσιολόγιο ανά
διεύθυνση, ειδοποιήσεις σε όλες τις σελίδες, και την πλοήγηση που τις συνδέει.

Κάθε εφαρμογή έχει δικό της README με πλήρη εικόνα: τι κάνει, ποιοι τη χρησιμοποιούν, πώς
ρέει η πληροφορία, πώς λειτουργεί εσωτερικά, **πώς εγκαθίσταται σε δικό σας SharePoint** —
κάθε λίστα με κάθε στήλη, ποιο κομμάτι σε ποια σελίδα, ποιες σταθερές αλλάζουν, πού
αποθηκεύονται τα λογότυπα και πώς ορίζονται οι σύνδεσμοι — καθώς και τους περιορισμούς
της.

### Τι είναι και τι δεν είναι αυτό το repository

Είναι καταγραφή του τρόπου με τον οποίο λύνονται τέτοια προβλήματα μέσα στο SharePoint όταν
δεν υπάρχει τίποτε άλλο διαθέσιμο. Το μοτίβο του web part fragment, οι κλήσεις REST μέσω
XMLHttpRequest, ο έλεγχος ταυτόχρονης εγγραφής με ETag, η δέσμευση αριθμού πρωτοκόλλου πριν
την εγγραφή, και το τι κοστίζει καθεμιά από αυτές τις επιλογές. Διαβάζεται ως σύνολο
τεχνικών, με κώδικα που λειτουργεί ώστε να φαίνεται ότι οι τεχνικές αυτές αντέχουν στη
χρήση.

Δεν είναι το σύστημα που λειτουργεί στο στρατηγείο για το οποίο γράφτηκαν οι εφαρμογές.
Κάθε όνομα υπολογιστή, κάθε αναγνωριστικό, κάθε σήμανση, κάθε διαδρομή και κάθε εγγραφή
προσωπικού έχει αντικατασταθεί. Η εγκατεστημένη έκδοση περιέχει παραμετροποίηση και
δεδομένα που δεν βρίσκονται εδώ και δεν πρόκειται να βρεθούν. Αυτό που μένει είναι η
μέθοδος, και αυτή είναι που αξίζει να μοιραστεί.

---

## 📑 Contents

| Section | What you will find |
|---|---|
| [🧱 Why it is built this way](#-why-it-is-built-this-way) | The constraints, and what each one forced |
| [📱 The applications](#-the-applications) | All seventeen, grouped by what they do |
| [⚙️ SharePoint essentials](#️-sharepoint-essentials--read-this-first) | Three things that decide whether any of it works |
| [🏗️ Architecture](#️-architecture) | The pattern every fragment follows |
| [🚀 Deploying in your own SharePoint](#-deploying-in-your-own-sharepoint) | Where to start |
| [⚠️ Honest limitations](#️-honest-limitations) | What this is not |

---

## 🧱 Why it is built this way

The environment imposed every architectural decision here:

| Constraint | What it forced |
|---|---|
| 🚫 No server, no hosting, no deployment pipeline | Each application is HTML + JS pasted into a SharePoint web part |
| 📦 No npm, no bundler, no transpiler | Hand-written vanilla JavaScript, no third-party code at all |
| 🗄️ No database server | SharePoint Lists act as the data layer |
| ⚙️ No SPFx, PnPJS or React available | Raw `XMLHttpRequest` against the SharePoint REST API |
| 🧩 Multiple web parts share one page | Every fragment is an IIFE with all CSS scoped under one root `id` |

This is not a showcase of modern tooling. It is a record of what can be delivered inside a
locked-down environment where the usual tooling is unavailable and the work still has to
get done.

---

## 📱 The applications

### 🔄 Workflow applications — submission → review → publication

| Application | What it does | Data |
|---|---|---|
| 📋 [`orders-workflow`](apps/orders-workflow) | Staff submit orders as documents; a manager approves, rejects with remarks, or removes them; rejected orders return and keep their number; approved orders are published. Sequential numbering allocated under `IF-MATCH`, dropdown values maintained in a list rather than in code. | 1 library + 3 lists |
| 📊 [`reports-returns-exercise`](apps/reports-returns-exercise) | The same pattern for periodic staff reports, keyed by branch and reporting cycle. | 1 library + 1 list |
| 📑 [`reports-returns-templates`](apps/reports-returns-templates) | The report templates themselves: 19 metadata fields each, approval workflow, and version tracking with a current-version flag. | 1 library |
| 👥 [`personnel-registry`](apps/personnel-registry) | Self-registration, IKM approval, and **four derived read-only views** — phone directory, distribution lists, functional mailboxes, security groups — all from one list. | 1 list |
| 🎟️ [`events-management`](apps/events-management) | Event registration with participants, pass and receipt numbering allocated under `IF-MATCH`, meal accounting that recalculates when the rate changes, and clearance uploads. | 2 lists + 1 library |
| 🗓️ [`attendance-tracker`](apps/attendance-tracker) | Daily attendance by branch: officers record their own people and submit the day, which locks it; G1 reads across every branch — manning, absence, COS categories, readiness against the report time, plan-versus-actual deviations, and holidays declared from the page. | 5 lists |

### 🛠️ Operational tools

| Application | What it does | Data |
|---|---|---|
| 🚨 [`alert-status`](apps/alert-status) | Current alert state and dress code per area, with an edit panel for the duty officer and a read-only display for everyone else. | 2 lists |
| 📢 [`global-alert-popup`](apps/global-alert-popup) | A full-screen, acknowledgeable alert raised on every page that carries it, driven by one list and polled every 30 seconds. | 1 list |
| 🗓️ [`milestones-tracker`](apps/milestones-tracker) | Timeline and milestone images with click-to-zoom. | Static |
| 🧭 [`ikm-dashboard`](apps/ikm-dashboard) | Link dashboard with light/dark theme and **built-in instructions for its own maintenance**. | Static |
| 🔀 [`incident-workflow`](apps/incident-workflow) | Interactive reference diagram of incident-handling responsibilities. | Static |
| 🧭 [`coordinate-converter`](apps/coordinate-converter) | Converts between MGRS, UTM, DMS and decimal degrees. Pure client-side computation. | None |
| ✉️ [`email-to-manager`](apps/email-to-manager) | Floating button that opens a pre-filled mail draft. 91 lines. | None |
| 🔍 [`working-groups-navigator`](apps/working-groups-navigator) | Card grid with live search, for when a plain grid has too many entries. | Static |
| 📂 [`document-shortcuts`](apps/document-shortcuts) | Collapsible menus of direct links into library folders. Four configured variants. | Static |

### 🧩 Shared building blocks

| Folder | Contents |
|---|---|
| 🗂️ [`navigation-components`](apps/navigation-components) | Card grids, link lists, contact tables, process diagrams |
| 🧩 [`shared-ui`](apps/shared-ui) | Page headers, world clocks, entry buttons, style overrides, auto-refresh |

---

## ⚙️ SharePoint essentials — read this first

Three things decide whether any of this works in your environment.

### 1️⃣ Custom script must be allowed

Everything is delivered by pasting HTML and JavaScript into an **Embed** web part (modern
pages) or a **Script Editor** web part (classic pages). On SharePoint Online custom script
is disabled by default and a tenant administrator must enable it. Where an organisation
forbids custom script — a defensible policy — none of this can be deployed.

### 2️⃣ Lists are scoped to one site — this decides your whole layout

The fragments read data through:

```
/_api/web/lists/getbytitle('Orders Register')/items
```

`/_api/web` means *the site this page belongs to*. **There is no cross-site lookup.** A
list created in one sub-site is invisible to a page on another site, which returns `404`
and looks like a typo in the list name.

**So: one application = one sub-site = its lists plus all of its pages.**

```mermaid
flowchart TD
    SS["<b>/your-site/orders/</b><br/>sub-site"]
    SS --> L["Orders Library · Orders Register<br/>Orders Sequence Control<br/>Orders Reference Data"]
    SS --> PG["SitePages/"]
    PG --> P1["Submit.aspx"]
    PG --> P2["Review.aspx"]
    PG --> P3["Approved.aspx"]
    L -.->|"all three pages read<br/>the same lists ✓"| PG

    style SS fill:#dbeafe,stroke:#1e40af,color:#1e40af
    style L fill:#dcfce7,stroke:#166534,color:#166534
```

To surface an application from a central portal page on a **different** site, link to it —
use [`navigation-components`](apps/navigation-components) or
[`ikm-dashboard`](apps/ikm-dashboard). Pasting an application's own fragment onto a foreign
page cannot work.

### 3️⃣ The scripts use relative paths deliberately

Fragments build URLs from the page's own context:

```javascript
var SITE = (window._spPageContextInfo && window._spPageContextInfo.webAbsoluteUrl)
           || location.origin;
```

Assets and pages are referenced site-relative (`/your-site/orders/SitePages/Submit.aspx`),
never absolute. A fragment therefore works as soon as it is pasted into the right sub-site,
and survives a site rename or a move to another environment.

> ℹ️ One exception remains: three fragments in
> [`reports-returns-templates`](apps/reports-returns-templates) hardcode `SITE_URL` and must
> be edited. Its README flags it.

---

## 🏗️ Architecture

One architecture, documented in full in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

### The SharePoint web part fragment

Each `.html` file is **not a page** — it is a fragment pasted into one web part:

```html
<div id="unique-webpart-id"></div>
<script>
(function () {
  var container = document.getElementById("unique-webpart-id");
  if (!container) return;
  var LIST_TITLE = "Your List";          // configuration at the top
  container.innerHTML = `<style>#unique-webpart-id .cls { ... }</style> ...`;
  // event binding, REST calls
})();
</script>
```

The wrapper `id`, the IIFE, and CSS scoped under that `id` are what allow several
independent applications to coexist on one page without colliding.

> ℹ️ **Every fragment here has a distinct `id`, with one deliberate exception.** Ten page
> headers share `hqp-root-header-webpart` — the seven in [`shared-ui`](apps/shared-ui) plus
> the `00-page-header.html` of [`coordinate-converter`](apps/coordinate-converter),
> [`events-management`](apps/events-management) and
> [`working-groups-navigator`](apps/working-groups-navigator). They are variants of one
> header and a page has one header, so they never meet. **Put two of them on the same page
> and the second renders into the first** — rename one if you ever need that. See
> [ARCHITECTURE](docs/ARCHITECTURE.md#-the-sharepoint-web-part-fragment) for why uniqueness
> has to hold across the whole repository and not only within a file.

### One shared file, where it earns its place

Fragments cannot import a module, so helpers are normally duplicated. One application does
not accept that: [`attendance-tracker`](apps/attendance-tracker) keeps its counting rules in
a single file uploaded to `SiteAssets` and loaded with `<script src="…">`, because two copies
of a counting rule that drifted apart would give two different answers to "how many are
present". The test is whether disagreeing copies would produce different **numbers** — if so,
share the file; if it is formatting, duplicate it.

---

## 🚀 Deploying in your own SharePoint

Start with [`docs/SHAREPOINT-SETUP.md`](docs/SHAREPOINT-SETUP.md) for the general
procedure, then follow the README inside the application you want.

Every application README contains:

| | |
|---|---|
| 📋 **What it does** | in English and in Greek |
| ⚙️ **How it works** | the mechanisms, with diagrams |
| 🚀 **Installation** | step by step, lists first |
| 🔧 **Constants to change** | file by file |
| ⚠️ **Known limitations** | documented, not hidden |

The seven applications with their own lists, roles and multiple pages add:

| | |
|---|---|
| 📑 **Contents** | a table of sections, because they are long |
| 🎯 **Who is this for** | the roles, and which page each one uses |
| 🔄 **Information flow** | who sees what, and when |
| 🗄️ **Lists and columns** | every column and its type |
| 🔐 **Permissions** | and what the code does *not* enforce |

> ℹ️ **Two shapes, on purpose.** A fragment of 80 lines that holds a button and a link does
> not need a table of contents or a roles table; an application with five lists and a lock
> does. The split is by what the application actually is, not by how much was written.
> [`document-shortcuts`](apps/document-shortcuts) sits between the two: no lists, but four
> configured variants worth a contents table and a roles section.

> ⚠️ Nothing works by copying a file alone: each application needs its SharePoint lists
> created first, with exactly the column names the code expects.

---

## ⚠️ Honest limitations

These are working tools, not production-grade software:

- **Tests exist in one place only.** The counting rules in
  [`attendance-tracker`](apps/attendance-tracker) are covered by 39 tests
  (`apps/attendance-tracker/tests/test-core.js`, run with `node tests/test-core.js` — no
  framework, no dependencies), because a wrong answer there is a wrong strength figure on a
  briefing slide.
  [`coordinate-converter`](apps/coordinate-converter) is pure functions too and is where
  tests would pay for themselves next.
- **No build or lint step.** Code style is consistent by discipline, not by tooling.
- **Client-side authorisation only.** Role gates are UI gates. Real access control must
  come from SharePoint list permissions.
- **Hardcoded configuration.** Site paths, list titles and option arrays are constants at
  the top of each fragment.
- **Duplicated helpers.** `escapeHtml()` appears in 39 of the 71 fragments and
  `getDigest()` in 8, each a separate copy, because web parts cannot share a module.
  [`attendance-tracker`](apps/attendance-tracker) is the one application that does share a
  file, and the Architecture section explains the test it had to meet.
- **IE11 incompatible.** Template literals throughout.
- **One deliberately kept duplicate.** `personnel-registry/legacy-per-person/` is an earlier
  version kept for reference; its README explains the difference.

---

## 📄 License

MIT — see [`LICENSE`](LICENSE). The licence covers the code only. It carries no endorsement
by, or affiliation with, any organisation.
