# Architecture

One architecture explains all seventeen applications: every `.html` file is a fragment
pasted into a SharePoint web part, and SharePoint Lists are the data layer. A second one —
an application that ran with no server at all — was replaced, and is kept at the end as an
appendix because the constraint it solved is a real one.

---

## 🇬🇷 Σύνοψη

Μία αρχιτεκτονική εξηγεί και τις δεκαεπτά εφαρμογές: κάθε αρχείο HTML δεν είναι σελίδα αλλά
**απόσπασμα που επικολλάται σε ένα web part του SharePoint**, τυλιγμένο σε αυτόκλητη
συνάρτηση με όλο το CSS περιορισμένο κάτω από ένα μοναδικό αναγνωριστικό — ώστε πολλά
ανεξάρτητα κομμάτια να συνυπάρχουν στην ίδια σελίδα χωρίς συγκρούσεις. Η πρόσβαση στα
δεδομένα γίνεται αποκλειστικά μέσω του REST API με απλό XMLHttpRequest. **Κρίσιμο σημείο:**
οι λίστες ανήκουν στο site όπου δημιουργήθηκαν και δεν είναι ορατές από σελίδες άλλου site —
αυτό καθορίζει ολόκληρη τη διάταξη της εγκατάστασης. Στο τέλος υπάρχει παράρτημα για μια
εφαρμογή που έτρεχε χωρίς server και αντικαταστάθηκε: τα δεδομένα της ήταν εκτελέσιμος
κώδικας JavaScript, γιατί μια σελίδα που ανοίγει με διπλό κλικ δεν μπορεί να διαβάσει τοπικό
αρχείο με άλλον τρόπο.

---

## ⚠️ The constraint that decides your whole site layout

**This is the single most important thing to understand before deploying anything here,
and the one that is easiest to get wrong.**

### Lists and libraries are scoped to one site

A SharePoint list or library belongs to the site (or sub-site) where it was created. The
REST endpoint these applications call is:

```
/_api/web/lists/getbytitle('Orders Register')/items
```

`/_api/web` means *this web* — the site the current page belongs to. There is no
traversal. A page on site A calling `getbytitle('Orders Register')` will get a `404`
even when a list of exactly that name exists on site B.

So content created in one sub-site's library **is not visible** to pages in another site.
That is not a bug in these applications; it is how SharePoint scopes data.

### What follows from it

Create a sub-site, create your lists and libraries inside it, then use **Add a page**
inside that same sub-site for every page of the application. All those pages share the
sub-site's lists, and every fragment on them resolves `/_api/web/...` to the same place.

```
  /your-site/                          <- site collection
  └── /orders/                         <- SUB-SITE: one application lives here
      ├── Lists & libraries            <- Orders Library, Orders Register,
      │                                   Orders Sequence Control,
      │                                   Orders Reference Data
      └── SitePages/
          ├── Home.aspx                <- landing navigation
          ├── Submit.aspx              <- 01-submit-order.html
          ├── Review.aspx              <- 02-manager-review.html
          └── Approved.aspx            <- 03-approved-orders.html
                                          all four read the same lists  ✓
```

And what does **not** work:

```
  /your-site/
  ├── /orders/                         <- lists created here
  │   └── Lists: Orders Register
  └── /review-area/                    <- DIFFERENT sub-site
      └── SitePages/Review.aspx        <- 02-manager-review.html
                                          404: cannot see Orders Register  ✗
```

**Rule:** one application = one site or sub-site = its lists plus all of its pages. Split
an application's pages across sites and it stops working, with a `404` that names the
list and looks like a typo.

This is why the applications in this repository worked in their original deployment: each
was placed, with its lists, inside one sub-site, and every page was added inside that same
sub-site.

### Why the code uses relative paths

Every fragment that can do so builds its URLs from the page's own context rather than
from a hardcoded host:

```javascript
var SITE = (window._spPageContextInfo && window._spPageContextInfo.webAbsoluteUrl)
           || location.origin;
```

and references assets and pages as site-relative paths (`/your-site/orders/SitePages/...`)
rather than absolute ones (`https://host/your-site/orders/SitePages/...`).

Two reasons, both practical:

1. **The fragment works wherever it is pasted.** Move the sub-site, rename the site
   collection, or deploy the same application to a second environment, and the script
   still resolves correctly — because it asks the page where it is instead of being told.
2. **No host to get wrong.** A hardcoded host breaks on every environment but one, and
   breaks silently when a site is migrated.

Three fragments in `reports-returns-templates` are the exception: they hardcode
`SITE_URL`. That is a known inconsistency, flagged in that application's README, and it
means those three must be edited for your environment rather than simply pasted.

### Deciding scope before you start

| Your situation | Suggested layout |
|---|---|
| One application, few users | One sub-site holding its lists and pages |
| Several applications, same audience | One sub-site per application; a parent page links to them |
| Several applications sharing data | They must share the sub-site, because they must share the lists |
| Read-only view needed on a portal home page elsewhere | Not possible directly — link to the page in the owning sub-site instead |
| One fragment wanted on **many** pages | Only where it reads a list on the same site as each page — see below |

That last row has exactly one case in this repository.
[`global-alert-popup`](../apps/global-alert-popup) is designed to sit on every page of a
site rather than on one page of its own: it polls a single list and raises an alert
wherever the user happens to be. It still obeys the same rule — the list must live on the
site whose pages carry it — so a portal spanning several sub-sites needs one list per
sub-site, not one list shared across them.

The read-only row catches people out. A published view cannot be surfaced on a different
site's home page by pasting the fragment there, because the fragment would resolve to the
wrong web. Link to it instead, or duplicate the data, which is worse.

---

## 🧩 The SharePoint web part fragment

### The constraint that produced it

A SharePoint site offers an "Embed" web part (modern pages) or a "Script Editor" web part
(classic pages). Both accept a block of HTML with inline `<script>`. That is the entire
deployment mechanism available: no file upload to a server, no app registration, no
package to install.

Several such web parts typically sit on the same page. They share one DOM and one global
JavaScript scope. Two fragments written naively will collide — identical CSS class names
will restyle each other, identical variable names will overwrite each other.

### The pattern

Every fragment in this repository follows the same shape — with one exception noted at the
end of this section:

```html
<div id="hqp-orders-submit-webpart"></div>

<script>
(function () {
  var container = document.getElementById("hqp-orders-submit-webpart");
  if (!container) return;

  /* ---- configuration ---- */
  var LIBRARY_TITLE       = "Orders Library";
  var REGISTER_LIST_TITLE = "Orders Register";
  var MANAGER_EMAIL       = "manager@example.org";

  /* ---- helpers ---- */
  function escapeHtml(str) { /* ... */ }
  function getDigest(cb)   { /* ... */ }

  /* ---- render ---- */
  container.innerHTML = `
    <style>
      #hqp-orders-submit-webpart .card { ... }
    </style>
    <div class="card"> ... </div>
  `;

  /* ---- behaviour ---- */
  container.querySelector("#submit-btn").addEventListener("click", ...);
})();
</script>
```

Three mechanisms make this safe:

**1. The root `id`.** A unique element id per fragment. Everything the fragment renders
goes inside it.

> ⚠️ **"Unique" has to be true across the whole repository, not just within a file.** When
> this repository was assembled, **20 fragments across 7 applications** shared an id with
> another fragment, in 9 separate collisions — the three membership views in
> `personnel-registry` all used
> `hqp-access-views-webpart`, four unrelated card grids all used
> `hqp-common-services-webpart`, and so on. Each one looks correct in isolation: the
> `<div>`, the `getElementById` and every CSS selector agree. The failure only appears when
> two of them land on the same page, and then it is silent — `getElementById` returns the
> *first* matching element, so the second fragment renders into the first one's container
> and inherits its styles. They were given distinct ids. The page headers are the deliberate
> exception: they are variants of one header, and a page has one.

**2. The IIFE.** An immediately-invoked function expression. Every variable and helper is
function-scoped, so nothing reaches the global object. Two fragments can both declare
`var LIST_TITLE` with no interference.

**3. CSS scoped under the root id.** Every selector is written as
`#root-id .class`, never as `.class`. A fragment therefore cannot restyle anything
outside its own subtree, and SharePoint's own styles cannot be damaged.

The guard `if (!container) return;` matters: SharePoint sometimes evaluates web part
script before the DOM node exists, or evaluates it twice. The guard turns that into a
silent no-op rather than a thrown error that would break the other web parts on the page.

> ⚠️ **One file is not a fragment.** `ikm-dashboard/src/dashboard.html` is a complete HTML
> page — `<!DOCTYPE html>`, its own `<head>`, and CSS custom properties on `:root` rather
> than scoped under a root id. It is served as a page rather than pasted into a web part,
> and [its README](../apps/ikm-dashboard#-installation) gives both routes. Five other files
> contain `<!DOCTYPE html>` inside a string: those build a print window at runtime and are
> ordinary fragments.

### Data access

All data access is the SharePoint REST API over raw `XMLHttpRequest`. No fetch wrapper,
no SPFx, no PnPJS, no framework.

| Purpose | Endpoint |
|---|---|
| Read items | `/_api/web/lists/getbytitle('<List>')/items?$select=...&$filter=...&$top=...` |
| Request digest (required before any write) | `/_api/contextinfo` (POST) |
| Entity type name (required in write payloads) | `/_api/web/lists/getbytitle('<List>')?$select=ListItemEntityTypeFullName` |
| Current user | `/_api/web/currentuser?$select=LoginName,Email,Title` |
| Upload a file | `/_api/web/GetFolderByServerRelativeUrl('<path>')/Files/add(url='<name>',overwrite=true)` |
| Read a folder | `/_api/web/GetFolderByServerRelativeUrl('<path>')/Files` |

Writes follow a fixed three-step sequence, because SharePoint requires both a form digest
and the list's entity type name:

```
1. POST /_api/contextinfo                      -> FormDigestValue
2. GET  .../lists/getbytitle('X')              -> ListItemEntityTypeFullName
3. POST .../lists/getbytitle('X')/items        with headers:
      X-RequestDigest: <digest>
      Content-Type:    application/json;odata=verbose
      Accept:          application/json;odata=verbose
   body: { "__metadata": { "type": "<entity type>" }, ...fields }
```

Updates and deletes use the same digest, sent as `POST` with an override header:

```
X-HTTP-Method: MERGE     (update)
X-HTTP-Method: DELETE    (delete)
IF-MATCH: *
```

`window._spPageContextInfo` supplies the site context (`webAbsoluteUrl`,
`webServerRelativeUrl`, `userId`). Fragments fall back to `location.origin` when it is
absent, so loading a fragment outside SharePoint fails gracefully instead of throwing.

### The submission workflow state machine

Five applications implement the same approval workflow **in shape**. The state lives in a
single list column — but the column's name and the casing of its values differ between them,
so read this table before copying a filter from one application into another:

| Application | Column | Values |
|---|---|---|
| [`orders-workflow`](../apps/orders-workflow) | `SubmissionStatus` | `PENDING` · `APPROVED` · `REJECTED` · `CANCELLED` |
| [`reports-returns-exercise`](../apps/reports-returns-exercise) | `SubmissionStatus` | `PENDING` · `APPROVED` · `REJECTED` |
| [`personnel-registry`](../apps/personnel-registry) | `SubmissionStatus` | `Pending` · `Approved` — **title case, not upper** |
| [`reports-returns-templates`](../apps/reports-returns-templates) | `TemplateStatus` | `PENDING` · `APPROVED` · `REJECTED` |
| [`events-management`](../apps/events-management) | `ParticipantStatus` | `PENDING` · `APPROVED` · `REJECTED` · `CANCELLED` |

> ⚠️ **The casing difference is real and it matters.** A SharePoint OData `eq` comparison on
> a text column is case-sensitive, so `SubmissionStatus eq 'APPROVED'` returns nothing
> against `personnel-registry`'s data, and vice versa. It was not worth rewriting live data
> to unify it; it is worth knowing before you reuse a query.

The shape, which all five share:

```
                  submit
    (none) ───────────────────> PENDING
                                   │
                    manager decides │
                   ┌───────────────┴───────────────┐
                   ▼                               ▼
               APPROVED                        REJECTED
                                                   │
                                      drafter resubmits (same item)
                                                   │
                                                   └──> PENDING
```

Three views read the same list, each filtered differently:

- **Submission page** — the drafter sees their own items. Rejected items are listed
  separately with the manager's remarks, and can be corrected and resubmitted. Scoping is
  by the current user's email, obtained from `/_api/web/currentuser`.
- **Review page** — the manager sees the pending items and writes a decision plus
  remarks. The filter is `SubmissionStatus eq 'PENDING'` in `orders-workflow`; in the
  others it uses that application's own column and casing from the table above.
- **Published page** — everyone sees the approved items, filtered the same way.

Two columns carry the dialogue between the roles: `DrafterRemarks` and `ManagerRemarks`.
Two more record the decision: `DecisionBy` and `DecisionDate`.

**Important:** these three views are separate web parts on separate pages, and the filter
is applied client-side in the query string. A user who knows the list URL can read the
whole list directly. The separation is organisational, not a security boundary — see
*Permissions* in each application README.

### Document-backed submissions

Where a submission carries a file, two SharePoint objects are used together:

- a **document library** holds the uploaded file
- a **register list** holds the metadata and the workflow state

The register item stores `LibraryItemId` and `FileUrl` pointing at the uploaded file.
This split exists because workflow state on a library item is awkward to query and filter,
while a plain list is straightforward.

### Sequence numbering

Some applications need numbers that increment. SharePoint has no sequence primitive, so a
dedicated single-row list (`Orders Sequence Control`) holds `SequencePrefix` and
`LastNumber`. Allocating a number means reading that row, incrementing it with a `MERGE`,
and using the result.

A plain read-then-write here is not atomic: two submissions in the same second read the
same `LastNumber` and both write the same number back. The two applications that number
things handle this differently, and the difference matters:

| | Before | Now, in both applications |
|---|---|---|
| Read | row only | row **and its `ETag`** |
| Write | `MERGE` with `IF-MATCH: *` | `MERGE` with `IF-MATCH: <ETag>` |
| If it changed underneath | overwritten silently | **HTTP 412 → re-read and retry, up to 5 times** |
| Order of operations | record first, counter after | **counter first, record after** |
| Worst case | **two records share a number** | a number is skipped |

The `ETag` makes the write conditional: SharePoint refuses it if the row moved since it was
read, and the page starts over. A gap in the numbering is preferred to a duplicate, which
is the right trade for anything that functions as a register.

Both applications now do this. `orders-workflow` allocates from a dedicated one-row
sequence list; `events-management` allocates from counters on the event row itself, so each
event numbers its own passes and receipts — the mechanism is the same, the storage differs.

Two details that matter as much as the `ETag`:

1. **Reserve before you write.** The number is committed before the record that uses it is
   created. A failed allocation then leaves nothing behind, and a record can never hold a
   number that was never reserved. The reverse order is what lets duplicates through.
2. **Never allocate from a cached row.** `events-management` originally read `PassCounter`
   from the page's loaded `events[]` array. A manager page left open for hours would reuse
   a number already issued and push the counter *backwards* — a wider window than the
   same-instant race, and a more likely one. Allocation always reads the live row.

> ℹ️ **The pattern, in short.** `IF-MATCH` with a real `ETag` turns a blind write into a
> conditional one. It is the only concurrency control the SharePoint REST API gives a
> page like this, and it costs one extra `GET`.

---

## 💾 Appendix — the file-based application that was replaced

For a while one application here had no server at all. `offline-attendance-tracker` recorded
daily attendance for 32 branches from a shared LAN folder: double-click an HTML file, no
SharePoint, no network call of any kind. It has been replaced by
[`attendance-tracker`](../apps/attendance-tracker), which keeps the same counting rules on
SharePoint lists. The reasoning is kept here because the constraint it solved is a real one
and may come back.

### The constraint

Attendance had to be recorded on machines with no reachable server, from a shared folder,
with an aggregated view for the coordinating cell.

A page opened over `file://` cannot `fetch()` a local file — browsers block it as a
cross-origin request. But it *can* load a local `.js` file through a `<script>` tag.

### The consequence

So the data **was** JavaScript. Each branch's file was a statement, not a document:

```javascript
(window.__BRANCH_DB = window.__BRANCH_DB || {})["G1"] = { branch_code: "G1", roster: [ … ] };
```

Including one `<script>` loaded one branch. Including all 32 gave the dashboard every branch,
with no server, no fetch and no parsing step. Saving meant serialising the state into a
replacement file and downloading it, which the user dropped back into `data/` by hand.

### Why it was replaced

The mechanism worked, and three things about it did not:

| | The file model | SharePoint lists |
|---|---|---|
| Two officers editing one branch | The second download overwrites the first | Each writes under `IF-MATCH`; a clash is reported |
| "Who changed this, and when" | A hand-written `updated_by` field | Version history, from the platform |
| Getting a change to the G1 | Copy a file into a shared folder, by hand | It is already there |

The first is the one that decided it. Two branch officers per branch is the normal
arrangement, and a model where the later save silently discards the earlier one is not
usable for a record that a briefing is read from.

### What was kept

The counting rules moved across unchanged — `resolveCell`, `dayTally`, `strength`, the
POSTED/ATTACHED/AUGMENTEE semantics, the ISO-week helpers. They were pure functions over a
roster array and an attendance map, so changing where the data came from did not touch them.
They now live in one shared file that every page loads, rather than being duplicated per
fragment, because two copies of a counting rule can drift into two different answers.

> ℹ️ **If an air-gapped requirement comes back**, the pattern above is the answer, and it is
> worth knowing that it was not abandoned for being wrong.


## 🔗 Conventions every application follows

- Configuration sits at the top of a file as named constants, never inline
- `escapeHtml()` is applied to every value interpolated into markup
- The site is resolved from `_spPageContextInfo`, never hardcoded
- Paths are site-relative, so a fragment survives a host change or a site rename
- Every fragment has a root `id` unique across the whole repository — see
  [the web part pattern](#-the-sharepoint-web-part-fragment)
- No CDN references anywhere, no telemetry, no outbound call of any kind
- Messages to the user go through the page's own modal, never `alert()` — see below

### Messages never use `alert()`

Every message a user sees — a validation warning, a failed save, a confirmation — is shown
in a modal the page builds itself. Five applications carry the same function:

```javascript
notify(text, type)   // type: "info" | "success" | "warn" | "error"
```

It creates its nodes with inline styles, so it needs no stylesheet, cannot collide with
anything else on the page, and works in a fragment that has no CSS of its own. The header
takes a colour per type, the dialog is marked `role="alertdialog"`, the OK button receives
focus, and **Escape** closes it.

The browser's own `alert()` is avoided for four reasons that all matter on a SharePoint
portal: it cannot be styled, it blocks the page thread, assistive technology announces it
poorly, and a browser in kiosk or wall-display mode may suppress it entirely — which turns
a failed save into silence.

> ℹ️ **`confirm()` is still the browser's**, in nine places across two applications. A
> yes/no answer needs a blocking call, and replacing it means restructuring those handlers
> around a callback. Each application's README lists this under its limitations.

### Shared code, and when it is worth it

A web part cannot import a module, so helpers are duplicated across fragments. That is a cost
of the deployment mechanism, not an oversight — and for `escapeHtml()` or a digest fetch it is
a cheap one.

[`attendance-tracker`](../apps/attendance-tracker) is the one application that does not accept
it. Its counting rules are long, and a copy that drifted would let the entry page and the
dashboard give **two different answers to "how many are present"**. So they live in one file
uploaded to `SiteAssets` and loaded with `<script src="…">`:

```html
<script src="/your-site/SiteAssets/hq-attendance-core.js"></script>
```

> ℹ️ **This is not a CDN.** The file is on the same site as the lists, served by the same
> SharePoint, subject to the same permissions. The rule against external dependencies is
> about reaching outside the environment, not about having more than one file.

The test for whether a helper should be shared this way: **would two copies that disagreed
produce two different numbers?** If yes, share it. If it is formatting or escaping, duplicate
it and move on.

`notify()` is the other side of that test. It is duplicated in five applications rather than
shared, because two copies that drifted would differ in padding or wording — never in a
figure anyone acts on. Uploading a second file to `SiteAssets` and remembering to reference
it from every page would cost more than the duplication saves.
