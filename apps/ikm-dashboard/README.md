# 🧭 Link Dashboard

🏛️ `SharePoint` · ⚡ `vanilla JS` · 🚫 `no build step` · 📦 `0 dependencies` · 🌓 `light + dark` · ♿ `20 ARIA attributes` · 📖 `self-documenting` · ⚖️ `MIT`

**Part of:** [HQ Web Tools](../../README.md) — low-footprint applications for a military headquarters portal
**Environment:** SharePoint Server / SharePoint Online · no server, no build system, no framework
**Roles:** All staff · the section that owns the page
**Status:** Used in a real headquarters; built to be handed over

---

## 📋 Description

Every staff officer keeps their own bookmark list of the tools they need, and every new
arrival rebuilds it from scratch by asking around. This page is that list, kept once.

What makes it worth documenting is not the links — it is that the page was **built to be
handed over**. It carries its own instructions: a help dialog explaining how to add a
button in three steps, written for somebody who does not consider themselves technical,
and an icon reference showing what is available. The intent was that the owning section
could maintain it after the developer moved on.

It is also the **most accessible page in this repository** — twenty ARIA attributes,
four focus states, a light/dark toggle — and that was not an accident either.

## 🇬🇷 Σύνοψη

Πίνακας συντομεύσεων προς τα εργαλεία και τα sites που χρησιμοποιεί καθημερινά το
επιτελείο, ώστε να μην χτίζει ο καθένας τη δική του λίστα σελιδοδεικτών. Η ιδιαιτερότητά
της δεν είναι οι σύνδεσμοι αλλά ότι **σχεδιάστηκε για παράδοση**: περιλαμβάνει
ενσωματωμένο παράθυρο βοήθειας που εξηγεί σε τρία βήματα πώς προστίθεται ένα κουμπί,
γραμμένο για χρήστη χωρίς τεχνικές γνώσεις, καθώς και κατάλογο των διαθέσιμων εικονιδίων —
ώστε το τμήμα που την έχει να μπορεί να τη συντηρεί μόνο του. Διαθέτει επίσης εναλλαγή
φωτεινού/σκοτεινού θέματος και είναι το πιο προσβάσιμο fragment της συλλογής, με είκοσι
χαρακτηριστικά ARIA και τέσσερις καταστάσεις εστίασης.

---

## 🎯 Who is this for

| Role | What they do |
|---|---|
| **All staff** | Open the page, find the tool, click |
| **The owning section** | Add and remove buttons using the built-in help — no developer needed |

---

## ⚙️ How it works

Links are defined as a list of entries near the top of the file. Adding one means
copying a line and changing three values — which is exactly what the built-in help dialog
describes.

```mermaid
flowchart LR
    C["Link list<br/><i>label · url · icon</i>"] --> R["Rendered as<br/>grouped buttons"]
    R --> T["🌓 Theme toggle"]
    R --> H["❓ Help dialog<br/><i>how to add a button</i>"]
    R --> I["🔲 Icon reference"]

    style C fill:#dbeafe,stroke:#1e40af,color:#1e40af
    style H fill:#dcfce7,stroke:#166534,color:#166534
```

| Feature | Detail |
|---|---|
| 🌓 **Theme toggle** | Light / dark, persisted for the session |
| 📂 **Keep-all-open toggle** | Expands every collapsible group at once |
| ❓ **Help dialog** | "How to add a button", written for a non-developer |
| 🔲 **Icon reference** | The icon names available, shown as a grid |

No REST calls and no lists — the link list is configuration inside the file.

> ℹ️ **It uses CSS custom properties** (`var(--body)`, `var(--display)`, `var(--mono)`),
> which only this fragment and the [workflow diagram](../orders-workflow) do. That is what
> makes the dark theme a few lines rather than a second stylesheet.

### 📁 Files

| File | Lines | REST calls |
|---|---:|---:|
| `src/dashboard.html` | 713 | 0 |

---

## 🚀 Installation

### Step 1 — Decide how to serve it

> ⚠️ **This file is a complete HTML page, not a web part fragment.** It is the only one in
> the repository that is: it opens with `<!DOCTYPE html>` and carries its own `<html>`,
> `<head>` and `<body>`. Everything else here is a `<div>` plus a `<script>` meant for an
> Embed web part.

That gives you two options, and the first is the one that works unchanged:

| Option | How | Trade-off |
|---|---|---|
| **Upload as a page** | Put `dashboard.html` in a document library (**Site Assets** or **Site Pages**) and link to it from your navigation | Works exactly as written. Opens as its own page, not inside SharePoint's chrome |
| **Convert to a fragment** | Strip `<!DOCTYPE>`, `<html>`, `<head>` and `<body>`, wrap the rest in `<div id="hqp-ikm-dashboard-webpart">`, and prefix **every** CSS selector — including the `:root` custom properties — with that id | Then it pastes into an Embed web part like the rest. It is mechanical work across ~700 lines, and the `:root` variables are the part that breaks if missed |

Either way there are no lists to create and no permissions to configure.

### Step 2 — Replace the links

See [Configuration](#-configuration).

### Step 3 — Check the help dialog still matches

If you change how the links are structured, open the help dialog and confirm its
instructions are still accurate **before** handing the page to its owners. A handover
document that describes the previous version is worse than none.

### Site architecture

**No constraint.** No lists, no REST — this can live on any page on any site, and a portal
home page is usually the right place for it.

> ℹ️ **This is the correct way to surface the other applications from a central page.** A
> link button pointing at each application's own page works across sites; pasting an
> application's own fragment onto a foreign page does not, because it would resolve
> `/_api/web/` to the wrong site. See
> [`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md#️-the-constraint-that-decides-your-whole-site-layout).

---

## 🔧 Configuration

### Links

Each entry needs a label, a URL and an icon name. The icon reference dialog in the page
lists the valid names.

| Rule | Why |
|---|---|
| Use **site-relative** paths for your own pages | Survives a site rename |
| Absolute `https://…` only for **genuinely external** systems | Those will not move with your site |
| **Replace every placeholder host** — `example.org` and its subdomains | See [`docs/SANITIZATION.md`](../../docs/SANITIZATION.md) |
| Keep labels **short** | They are buttons in a grid, not sentences |

### 🖼️ Icons and images

The icons are **inline SVG inside the file** — not image files, not an icon font, and
not a CDN. That is why they work offline and why there is nothing to upload.

To add one, copy an existing `<svg>` block and give it a new name in the icon map. Keep
them single-colour and let them inherit `currentColor`, or they will not follow the
light/dark theme.

> ⚠️ **Do not replace the inline SVGs with an icon font or a CDN link.** The whole
> repository is built to work without external requests, and a dashboard that renders
> blank squares when the network blocks a CDN is worse than one with plain text buttons.

If you want a unit mark at the top, add it as an `<img>` pointing at your own `SiteAssets`
library, site-relative — and check it in both themes, since a dark logo disappears against
the dark background.

---

## ⚠️ Known limitations
| # | Limitation | Impact | Note |
|---|---|---|---|
| 1 | **Links are hardcoded** | Editing means changing the file and uploading it again | The help dialog makes this approachable, but it is still editing |
| 2 | **It is a page, not a web part fragment** | It cannot be pasted into an Embed web part without being converted first | See [Installation](#-installation) for both routes |
| 3 | **No link checking** | A dead URL stays on the dashboard until somebody notices | — |
| 4 | **No permission trimming** | Every button shows to every user, including tools they cannot open | Inherent — no REST call, so it cannot know |
| 5 | **Theme choice is per session** | Resets when the browser closes | Minor |
| 6 | **713 lines for a link list** | Most of it is the help dialog, the icon set and the theme | Accepted trade for being self-documenting |

---

## 📄 License

MIT — see [`LICENSE`](../../LICENSE). The licence covers the code only and carries no
endorsement by, or affiliation with, any organisation.

---

<sub>Part of [HQ Web Tools](../../README.md) · Shared patterns:
[`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md)</sub>
