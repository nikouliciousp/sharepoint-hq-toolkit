# 🗓️ Milestones Tracker

🏛️ `SharePoint` · ⚡ `vanilla JS` · 🚫 `no build step` · 📦 `0 dependencies` · 🔌 `no REST calls` · 🖼️ `up to 4 images` · ⚖️ `MIT`

**Part of:** [HQ Web Tools](../../README.md) — low-footprint applications for a military headquarters portal
**Environment:** SharePoint Server / SharePoint Online · no server, no build system, no framework
**Roles:** All staff — read only
**Status:** Used in a real headquarters

---

## 📋 Description

Timelines and milestone charts are produced in planning tools and exported as images. Put
one straight onto a SharePoint page and it renders at column width, where the dates are
unreadable — so people download it, open it in an image viewer, and zoom. Every time.

This fragment displays up to four such images with **click-to-zoom**, so the timeline can
be read on the page it belongs to. It is a small thing that removes a daily irritation.

## 🇬🇷 Σύνοψη

Εμφάνιση εικόνων χρονοδιαγράμματος και οροσήμων με δυνατότητα μεγέθυνσης με κλικ. Τα
χρονοδιαγράμματα παράγονται σε εργαλεία σχεδίασης και εξάγονται ως εικόνες· τοποθετημένα
απευθείας σε σελίδα SharePoint εμφανίζονται στο πλάτος της στήλης, όπου οι ημερομηνίες
είναι δυσανάγνωστες, και ο χρήστης αναγκάζεται κάθε φορά να τις κατεβάσει και να τις
ανοίξει χωριστά. Το fragment εμφανίζει έως τέσσερις εικόνες με μεγέθυνση, ώστε το
χρονοδιάγραμμα να διαβάζεται στη σελίδα όπου ανήκει. Δύο παραλλαγές με ίδια λογική: μία
για τη φάση σχεδίασης και μία για τη φάση εκτέλεσης.

---

## 🎯 The two variants

| File | Phase | Images configured |
|---|---|---|
| `src/planning-milestones.html` | Planning | 3 |
| `src/execution-milestones.html` | Execution | 2 |

The two files are **identical except for the image URLs and the heading**. They are
separate files rather than one configurable file because each is pasted onto a different
page, and keeping the configuration at the top of each was simpler than parameterising.

---

## ⚙️ How it works

An array of image URLs, filtered for blanks and capped at four:

```javascript
var imageUrls = [
  "/your-site/planning/MILESTONES/Timeline.png",
  "/your-site/planning/MILESTONES/Milestones.png",
  "",
  ""
].filter(function (url) { return url && url.trim() !== ""; }).slice(0, 4);
```

Empty entries are dropped, so you can configure one image or four without touching the
logic. Clicking an image opens it zoomed.

URLs are **site-relative** — deliberately, so the fragment keeps working if the site
collection is renamed or the application is deployed to a second environment.

> ℹ️ **No REST calls.** The images are fetched by the browser as ordinary `<img>` sources,
> which means this fragment is **not bound to the site the library lives on** — unlike the
> list-based applications. The reader still needs Read permission on the library.

### 📁 Files

| File | Lines | REST calls |
|---|---:|---:|
| `src/planning-milestones.html` | 338 | 0 |
| `src/execution-milestones.html` | 338 | 0 |

---

## 🚀 Installation

### Step 1 — Upload the images

Put them in a library the readers can open — the simplest choice is `SiteAssets` in the
same sub-site as the page:

```
/your-site/planning/SiteAssets/
├── timeline.png
└── milestones.png
```

### Step 2 — Configure the URLs

See [Configuration](#-configuration).

### Step 3 — Paste into the page

**Embed** web part (modern) or **Script Editor** (classic), below the page header.

---

## 🔧 Configuration

### 🖼️ Images — the whole configuration

In each variant, replace `imageUrls` with your own paths and change the section heading:

```javascript
var imageUrls = [
  "/your-site/planning/SiteAssets/timeline.png",   // ← site-relative
  "",                                               // ← leave blank slots empty
  "",
  ""
];
```

| Rule | Why |
|---|---|
| **Site-relative paths**, starting with `/` | Survives a site rename; an absolute `https://…` breaks on every other environment |
| Spaces become **`%20`** | `MY%20FOLDER`, not `MY FOLDER` |
| **PNG for charts**, not JPEG | JPEG compression blurs thin lines and small text — exactly what a timeline is made of |
| Export at **roughly twice** the display width | The zoom is only as good as the source image |
| **Maximum four**, by design | Extra entries are discarded by `.slice(0, 4)` |
| A wrong path **fails silently** | Broken image, no error — check the browser console |

### Headings

Each file carries its section heading in the markup near the end — `PLANNING MILESTONES`
and `EXECUTION MILESTONES`. Change them to match your phases.

---

## ⚠️ Known limitations
| # | Limitation | Impact | Note |
|---|---|---|---|
| 1 | **Maximum four images** | Hard cap in `.slice(0, 4)` | Raise the number, or use a second instance |
| 2 | **`alt` text comes from the filename** | `G+89 METEO.PNG` is announced as "G 89 METEO" — better than nothing, but not a description | Name the files for a reader, or edit the markup to set `alt` yourself |
| 3 | **Broken paths fail silently** | Missing image, no diagnostic | Verify paths before deploying |
| 4 | **Two near-identical files** | A change to the display logic must be made twice | Acceptable at two; not at five |
| 5 | **The image is the content** | Nothing in the page can be searched, copied, or read by assistive technology | Inherent to an image-based timeline |
| 6 | **No date shown** | A reader cannot tell how current the timeline is | — |

---

## 📄 License

MIT — see [`LICENSE`](../../LICENSE). The licence covers the code only and carries no
endorsement by, or affiliation with, any organisation.

---

<sub>Part of [HQ Web Tools](../../README.md) · Shared patterns:
[`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md)</sub>
