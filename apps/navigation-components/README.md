# 🗂️ Navigation Components

🏛️ `SharePoint` · ⚡ `vanilla JS` · 🚫 `no build step` · 📦 `0 dependencies` · 🔌 `no REST calls` · 🧱 `8 components` · ⚖️ `MIT`

**Part of:** [HQ Web Tools](../../README.md) — low-footprint applications for a military headquarters portal
**Environment:** SharePoint Server / SharePoint Online · no server, no build system, no framework
**Roles:** All staff — read only
**Status:** Used in a real headquarters

---

## 📋 Description

Not applications — **building blocks**. Card grids, link lists, contact tables and a
process diagram. Each renders one piece of a page from a hardcoded array. None makes a
REST call; none needs a list.

They are collected here because they are the parts you will reuse most: almost any portal
page is a header, a card grid, and one functional fragment.

> ℹ️ **These are also how you link across sites.** An application's own fragment cannot be
> pasted outside the sub-site holding its lists — it would resolve `/_api/web/` to the
> wrong site. A card pointing at that application's page works from anywhere. Build your
> cross-site navigation here. See
> [`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md#️-the-constraint-that-decides-your-whole-site-layout).

## 🇬🇷 Σύνοψη

Δεν πρόκειται για εφαρμογές αλλά για **δομικά στοιχεία**: πλέγματα καρτών, λίστες
συνδέσμων, πίνακες επαφών και ένα διάγραμμα διαδικασίας. Κάθε ένα αποδίδει ένα κομμάτι
σελίδας από έναν πίνακα γραμμένο μέσα στο αρχείο· κανένα δεν κάνει κλήση δικτύου και
κανένα δεν χρειάζεται λίστα. Συγκεντρώνονται εδώ επειδή είναι τα κομμάτια που
επαναχρησιμοποιούνται περισσότερο — σχεδόν κάθε σελίδα του πορταλ είναι μια επικεφαλίδα,
ένα πλέγμα καρτών και ένα λειτουργικό fragment. Είναι επίσης **ο τρόπος σύνδεσης μεταξύ
διαφορετικών sites**: το fragment μιας εφαρμογής δεν μπορεί να επικολληθεί εκτός του
sub-site με τις λίστες της, ενώ μια κάρτα που δείχνει στη σελίδα της λειτουργεί από
παντού.

---

## 🧱 The components

| File | What it renders | Lines |
|---|---|---:|
| `src/root-portal-cards.html` | Six-card grid for top-level sections | 231 |
| `src/common-services-cards.html` | Larger multi-group card grid | 551 |
| `src/ikm-corner-cards.html` | Card grid for an information-management section | 580 |
| `src/useful-links.html` | Compact list of external links | 177 |
| `src/all-sections.html` | Simple index of a section's pages | 85 |
| `src/points-of-contact-table.html` | Contact table with roles | 140 |
| `src/points-of-contact-compact.html` | Compact contact list | 85 |
| `src/planning-process-diagram.html` | Static process diagram | 141 |

> ℹ️ **Every fragment here now has its own root `id`**, so any combination of them can sit
> on one page. `common-services-cards`, `ikm-corner-cards` and the navigator in
> [`working-groups-navigator`](../working-groups-navigator) previously all used
> `hqp-common-services-webpart`; so did `all-sections` and `points-of-contact-compact`,
> under `hqp-poc-webpart`. In each case the second fragment on a page would have found the
> first one's container and inherited its styles.

---

## ⚙️ How it works

Each defines an array and renders it:

```javascript
var portalLinks = [
  { title: "Planning Portal",
    desc:  "Planning products, milestones and coordination material.",
    url:   "/your-site/planning/SitePages/Home.aspx" }   // ← site-relative
];
```

Every value passes through `escapeHtml()` before being interpolated into markup. URLs are
written **site-relative**, so a fragment survives a site rename or a move to another
environment.

---

## 🚀 Installation

Paste onto any page after the page header. Several can coexist provided their root `id`
values differ.

### Site architecture

**No constraint** — no lists, no REST. Any page, any site.

---

## 🔧 Configuration

Replace every entry array with your own titles, descriptions and URLs.

| Rule | Why |
|---|---|
| **Site-relative** paths for your own pages | Survives a site rename |
| Absolute `https://…` only for genuinely external systems | Those will not move with your site |
| Write **real descriptions** | They are what tells a reader whether the card is the one they want |
| **Remove every `href="#"` you do not fill in** | See the warning below |

### ⚠️ The contact tables need particular attention

`points-of-contact-table.html` and `points-of-contact-compact.html` render **names, roles
and contact details from a hardcoded array**. Two things follow:

1. **Replace the shipped entries with your own.** They are placeholders.
2. **Decide deliberately who may read the page.** A consolidated contact table is personal
   data, even when it is only roles and extensions.

Prefer **functional roles and mailboxes over named individuals**, so the page does not
need editing every time somebody is posted.

### 🖼️ Images

None of these fragments carries an image. Headers and logos live in
[`shared-ui`](../shared-ui) — **and note the broken-header warning there** before setting
a logo path.

---

## ⚠️ Known limitations
| # | Limitation | Impact | Note |
|---|---|---|---|
| 1 | **Four entries have no destination yet** | They render as greyed-out labels marked "No link configured yet", not as links that fail | Fill in the URL or delete the entry |
| 2 | **Everything is hardcoded** | Every change means editing a file and re-pasting | Inherent to the design |
| 3 | **No permission trimming** | All cards show to all users, including links they cannot open | Inherent — no REST call |
| 4 | **Some links point at pages, not at a specific list view** | A link that used to open a filtered view now opens the page | The view ids were removed: they identified one view in one site and 404'd anywhere else |
| 5 | **No dead-link checking** | Stale links accumulate silently | Periodic manual check |
| 6 | **`points-of-contact-compact.html`** was named `…_not_in_page` in the original source | Suggests it was staged but never deployed | Treat as a variant, not a proven component |

---

## 📄 License

MIT — see [`LICENSE`](../../LICENSE). The licence covers the code only and carries no
endorsement by, or affiliation with, any organisation.

---

<sub>Part of [HQ Web Tools](../../README.md) · Shared patterns:
[`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md)</sub>
