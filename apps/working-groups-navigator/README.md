# 🔍 Working Groups Navigator

🏛️ `SharePoint` · ⚡ `vanilla JS` · 🚫 `no build step` · 📦 `0 dependencies` · 🔌 `no REST calls` · 🔎 `live search` · ⚖️ `MIT`

**Part of:** [HQ Web Tools](../../README.md) — low-footprint applications for a military headquarters portal
**Environment:** SharePoint Server / SharePoint Online · no server, no build system, no framework
**Roles:** All staff — read only
**Status:** Used in a real headquarters

---

## 📋 Description

A headquarters runs a lot of boards and working groups, each with its own page. Past
roughly twenty, a grid of navigation cards stops being navigation — the reader scans,
fails to find, and asks somebody instead.

This fragment is the card grid used elsewhere in this repository **with a live search box
on top**. The user types two or three letters and the grid filters as they type. That is
the entire difference, and it is the difference between a page people use and a page
people give up on.

## 🇬🇷 Σύνοψη

Σελίδα πλοήγησης με ζωντανή αναζήτηση για τα συμβούλια και τις ομάδες εργασίας του
στρατηγείου. Όταν οι κάρτες πλοήγησης ξεπεράσουν περίπου τις είκοσι, το πλέγμα παύει να
λειτουργεί ως πλοήγηση: ο χρήστης ψάχνει, δεν βρίσκει και τελικά ρωτάει κάποιον. Το
fragment προσθέτει πεδίο αναζήτησης που φιλτράρει τις κάρτες καθώς πληκτρολογεί ο χρήστης,
αντιστοιχίζοντας τίτλο και περιγραφή. Αυτή είναι η μόνη διαφορά από τις απλές κάρτες
πλοήγησης — και είναι η διαφορά ανάμεσα σε μια σελίδα που χρησιμοποιείται και σε μια που
την εγκαταλείπουν.

---

## ⚙️ How it works

Cards are an array of entries, each with a title, a description and a URL. The search box
filters the rendered set as the user types, matching against **both** the title and the
description — so searching for a topic finds a group whose name does not contain it.

```mermaid
flowchart LR
    A["Card array<br/><i>title · desc · url</i>"] --> R["Rendered grid"]
    S["🔎 Search box"] -->|"filters on<br/>title + description"| R

    style S fill:#dcfce7,stroke:#166534,color:#166534
```

No REST calls — the card list is configuration inside the file. Search is client-side over
that array; it does **not** search page content.

### 📁 Files

| File | Role | Lines | REST calls |
|---|---|---:|---:|
| `src/navigator-with-search.html` | The grid and its search | 974 | 0 |
| `src/00-page-header.html` | Page header | 162 | 0 |
| `src/entry-button.html` | Link button for other pages | 40 | 0 |

---

## 🚀 Installation

### Step 1 — Paste into a page

| Page | Web parts, in order |
|---|---|
| Boards & working groups page | `00-page-header.html`, then `navigator-with-search.html` |
| Any other page | `entry-button.html` |

**Embed** web part (modern) or **Script Editor** (classic).

### Step 2 — Replace the cards and the button target

See [Configuration](#-configuration).

### Site architecture

**No constraint** — no lists, no REST. The entry button is specifically designed for pages
**elsewhere**, including other sites, because it holds nothing but a link.

> ℹ️ **The two fragments use different root ids** (`hqp-wg-navigator-webpart` and
> `hqp-root-header-webpart`), so they coexist on one page safely — and the navigator no
> longer shares an id with anything in
> [`navigation-components`](../navigation-components), which it previously did.

---

## 🔧 Configuration

### Cards

```javascript
{ title: "Information Management Board",
  desc:  "Monthly. Chairs the IM policy and data standards.",
  url:   "/your-site/boards/SitePages/IMB.aspx" }   // ← site-relative
```

> ℹ️ **Write real descriptions, not restatements of the title.** The search matches the
> description as well, so "Monthly. Chairs IM policy and data standards" makes the board
> findable by somebody searching for *policy* or *standards*. A description that just
> repeats the name adds nothing searchable and wastes the feature.

### Entry button

Holds a hardcoded target URL and a label. Point it at your own page, site-relative.

### 🖼️ Logos and images

> ℹ️ **The header was repaired.** `src/00-page-header.html` declared `leftLogo` and
> `rightLogo` but its markup contained **no `<img>` element at all** — the logos were
> configured and never rendered. It was a copy of the [`shared-ui`](../shared-ui) header
> with the images deleted and the variables left behind. The two `<img>` slots were restored
> and the paths changed from absolute URLs to site-relative ones, like everywhere else here.
> Five other header fragments in the repository had the same defect; all were repaired.

When you do use a working header, upload logos to your own `SiteAssets` and reference them
site-relative:

```javascript
var leftLogo  = "/your-site/boards/SiteAssets/left-logo.png";   // ✅
```

| Practical point | Why |
|---|---|
| **PNG with transparency** | A white-background JPEG shows a box against the navy header |
| Height around **78 px** | The CSS caps it |
| **No spaces** in filenames | They become `%20` |
| An empty string renders **no logo** | A one-logo header needs no markup change |

---

## ⚠️ Known limitations
| # | Limitation | Impact | Note |
|---|---|---|---|
| 1 | **The page header does not render its logos** | Configured and ignored; see above | Use a [`shared-ui`](../shared-ui) header |
| 2 | **Cards are hardcoded** | Editing means changing a file and re-pasting | — |
| 3 | **No permission trimming** | Every card shows to every user | Inherent — no REST call |
| 4 | **Search covers the card array only** | It does not search page content | By design |
| 5 | **Shared root id** with two `navigation-components` fragments | Collision if both are on one page | Rename one |
| 6 | **No dead-link checking** | Stale links accumulate | Periodic manual check |

---

## 📄 License

MIT — see [`LICENSE`](../../LICENSE). The licence covers the code only and carries no
endorsement by, or affiliation with, any organisation.

---

<sub>Part of [HQ Web Tools](../../README.md) · Shared patterns:
[`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md)</sub>
