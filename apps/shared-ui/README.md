# 🧩 Shared UI

🏛️ `SharePoint` · ⚡ `vanilla JS` · 🚫 `no build step` · 📦 `0 dependencies` · 🔌 `no REST calls` · 🧱 `12 components` · ⚠️ `6 broken headers` · ⚖️ `MIT`

**Part of:** [HQ Web Tools](../../README.md) — low-footprint applications for a military headquarters portal
**Environment:** SharePoint Server / SharePoint Online · no server, no build system, no framework
**Roles:** Everyone — these are page furniture, not applications
**Status:** Used in a real headquarters

---

## 📋 Description

The pieces every page needs and no application owns: the header with the unit logos, the
world clocks, the small buttons that link one section to another, a stylesheet that tames
SharePoint's own chrome, and a five-line auto-refresh.

None of them makes a REST call. All of them are pure presentation.

> ℹ️ **Read [Logos and images](#️-logos-and-images--the-important-part) before using any
> header.** All ten header fragments render their logos, but the paths are placeholders:
> upload your own files to `SiteAssets` and set them site-relative.

## 🇬🇷 Σύνοψη

Τα κοινά δομικά στοιχεία των σελίδων, που δεν ανήκουν σε καμία εφαρμογή: η επικεφαλίδα με
τα λογότυπα και τον τίτλο, τα ρολόγια πολλαπλών ζωνών ώρας, τα μικρά κουμπιά σύνδεσης
μεταξύ ενοτήτων, ένα φύλλο στυλ που διορθώνει την εμφάνιση του ίδιου του SharePoint, και
μια αυτόματη ανανέωση σελίδας πέντε γραμμών. Καμία κλήση δικτύου, καθαρή παρουσίαση.
Και οι δέκα επικεφαλίδες εμφανίζουν τα λογότυπά τους· οι διαδρομές όμως είναι υποδείγματα —
ανεβάστε τα δικά σας αρχεία στο `SiteAssets` και ορίστε τις διαδρομές σχετικά ως προς το
site.

---

## 🧱 The components

### Page headers — seven variants

Hero header with two logo slots, a title and (in one case) a subtitle. Seven copies exist
because the title is written into the markup rather than parameterised.

| File | Title it carries | Logos | Subtitle |
|---|---|---|---|
| `src/header-root.html` | Root portal | ✅ | ✅ **the only one with the subtitle in its markup** |
| `src/header-planning.html` | Planning portal | ✅ | CSS only |
| `src/header-execution.html` | Execution portal | ✅ | CSS only |
| `src/header-common-services.html` | Common services | ✅ | CSS only |
| `src/header-ikm-corner.html` | Information management corner | ✅ | CSS only |
| `src/header-ikm-section.html` | Information management section | ✅ | CSS only |
| `src/header-staff-section.html` | A staff section | ✅ | CSS only |

> ℹ️ **All seven share the same root `id`** (`hqp-root-header-webpart`) — deliberately, and
> so do three more outside this folder: the `00-page-header.html` of
> [`coordinate-converter`](../coordinate-converter), [`events-management`](../events-management)
> and [`working-groups-navigator`](../working-groups-navigator). **Ten files, one id.** They
> are variants of one page header and a page has one header, so they never meet in practice.
> If you do put two on one page, `getElementById` returns the first and the second renders
> into it — rename one. This is the only shared id left in the repository; every other
> collision was resolved by giving each fragment its own.

### Other components

| File | What it does | Lines |
|---|---|---:|
| `src/world-clocks.html` | Clocks for several time zones | 112 |
| `src/page-style-overrides.html` | CSS adjustments to SharePoint's own chrome | 140 |
| `src/auto-refresh.html` | Periodic page reload | **5** |
| `src/entry-button-ikm-corner.html` | Link button | 40 |
| `src/entry-button-planning.html` | Link button | 40 |

---

## ⚙️ How it works

### `auto-refresh.html` — five lines, disproportionately useful

Several applications here display state that changes without the viewer acting — the
[alert status](../alert-status) above all. Adding this fragment makes the page reload
periodically — every **four minutes** (`240000` ms; change that number to change the
interval) — so a wall display or a page left open all day stays current.

> ⚠️ **Use it only on display pages.** On a page with a form, a reload mid-entry discards
> whatever the user has typed. Never put it on a submission or edit page.

### `world-clocks.html`

Six clocks: UTC, local, and four sites you choose. Identical in the original source's planning
and execution folders — one copy is kept here.

```javascript
var HQ_CLOCKS = [
  { id: "zuluClock",    zone: "UTC"             },
  { id: "siteAClock",   zone: "Europe/Paris"    },   // ⚠️ REPLACE — labelled SITE A
  { id: "siteBClock",   zone: "Europe/Berlin"   },   // ⚠️ REPLACE — SITE B
  { id: "siteCClock", zone: "Europe/Istanbul" },   // ⚠️ REPLACE — SITE C
  { id: "siteDClock",  zone: "Europe/Warsaw"   },   // ⚠️ REPLACE — SITE D
  { id: "localClock",   zone: "Europe/Lisbon"   }    // ⚠️ REPLACE — your own
];
```

Replace the zones with the places your headquarters actually coordinates with, and the
`SITE A`–`SITE D` labels in the markup with their names. The zones shipped are examples.

> ⚠️ **Use IANA zone names, never a fixed offset.** This fragment originally added a set
> number of hours to UTC — `+1` for the central-European clocks, `+3` for the local one.
> Those numbers are each right for part of the year and wrong for the rest: European zones
> move to summer time, and a country can stop observing it altogether, as Türkiye did in
> 2016. The result was that **at least one clock on the wall was always wrong**. With
> `Intl.DateTimeFormat` and a zone name the browser handles the changeover.

### `page-style-overrides.html`

The one fragment in this repository that **reaches outside its own root id**, by design:
it restyles SharePoint's own chrome. That makes it the single most fragile file here — a
SharePoint version upgrade or a theme change can break it, and the symptom will be a page
that looks subtly wrong rather than an error.

> ℹ️ **Test it before relying on it, and remove it if the page looks right without it.**
> It is a workaround, not a requirement.

---

## 🖼️ Logos and images — the important part

### A bug worth recording

Six of the ten header fragments used to contain this, and nothing else:

```javascript
var leftLogo  = "…/left-logo.png";    // declared
var rightLogo = "…/right-logo.png";   // declared
function escapeHtml(str) { … }        // declared
```

The variables were set, the escaping helper was defined, and **no `<img>` element existed
anywhere in the markup** to use either. They were copies of `header-root.html` with the
image tags deleted and the configuration left behind. The failure was silent in the worst
way: you set a correct path, nothing appeared, and every instinct said the path was wrong.

**All ten now render both logos**, each through the same guarded expression, so an empty
variable yields no broken-image icon:

```javascript
${leftLogo ? `<img src="${escapeHtml(leftLogo)}" alt="Left logo">` : ""}
```

One difference remains and is deliberate: every header carries the CSS for a subtitle
(`hqp-root-subtitle`), but only `header-root.html` has the subtitle in its markup. If you
want one on another header, the styling is already there — add the element.

### Setting the logos properly

Upload to the site's **`SiteAssets`** library and reference them **site-relative**:

```javascript
var leftLogo  = "/your-site/SiteAssets/left-logo.png";    // ✅
var rightLogo = "/your-site/SiteAssets/right-logo.png";   // ✅

// ❌ absolute — breaks on every environment but one
var leftLogo  = "https://sharepoint.example.org/your-site/SiteAssets/left-logo.png";
```

| Rule | Why |
|---|---|
| **PNG with transparency** | A white-background JPEG shows a visible box against the navy header |
| Height around **78 px** | The CSS caps it; a larger file loads slowly for no gain |
| **No spaces** in filenames | They become `%20` in the path |
| An **empty string renders no logo** | So a one-logo or no-logo header needs no markup change |
| A wrong path **fails silently** | Broken image, no error — check the browser console |

### Entry buttons

Each holds a hardcoded target URL and a label. Because they are plain links with no REST
call, they work **across sites** — paste one on any page, anywhere, and it will reach its
target.

---

## 🚀 Installation

| Component | Where it goes |
|---|---|
| Header | **First** on the page, before any functional fragment |
| `page-style-overrides` | Anywhere on the page |
| `auto-refresh` | Anywhere — but **display pages only** |
| Entry buttons | On pages *other* than the one they link to |
| `world-clocks` | Anywhere |

**Embed** web part (modern) or **Script Editor** (classic).

### Site architecture

**No constraint** — none of these makes a REST call, so they can go on any page on any
site.

---

## 🔧 Configuration

| Component | What to change |
|---|---|
| **Headers** | `leftLogo`, `rightLogo`, and the title and subtitle in the markup near the end |
| **World clocks** | The time-zone list |
| **Auto-refresh** | The interval — and consider whether the page should refresh at all |
| **Entry buttons** | Target URL and label |
| **Style overrides** | Nothing normally; remove the file if the page looks right without it |

---

## ⚠️ Known limitations
| # | Limitation | Impact | Note |
|---|---|---|---|
| 1 | **Seven near-identical header files** | A design change must be made seven times | — |
| 2 | **All headers share one root `id`** | One header per page only | Rename if you need two |
| 3 | **Logo paths fail silently** | Broken image, no diagnostic | Check the console |
| 4 | **`page-style-overrides` targets SharePoint's own chrome** | Can break on a version or theme change | Test; remove if unnecessary |
| 5 | **`auto-refresh` discards form input** | Data loss if used on a form page | Display pages only |

---

## 📄 License

MIT — see [`LICENSE`](../../LICENSE). The licence covers the code only and carries no
endorsement by, or affiliation with, any organisation.

---

<sub>Part of [HQ Web Tools](../../README.md) · Shared patterns:
[`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md)</sub>
