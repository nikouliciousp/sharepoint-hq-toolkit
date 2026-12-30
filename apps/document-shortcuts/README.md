# 📂 Document Shortcuts

🏛️ `SharePoint` · ⚡ `vanilla JS` · 🚫 `no build step` · 📦 `0 dependencies` · 🔌 `no REST calls` · 🎚️ `4 variants` · ⚖️ `MIT`

**Part of:** [HQ Web Tools](../../README.md) — low-footprint applications for a military headquarters portal
**Environment:** SharePoint Server / SharePoint Online · no server, no build system, no framework
**Roles:** All staff — read only
**Status:** Used in a real headquarters; the simplest application here, and the most reused

---

## 📋 Description

A document library with thirty folders is not hard to use once you know it. The problem is
everybody else — the staff officer who needs the scenario modules and has to be told, every
time, which of the thirty folders they are in.

This fragment puts those folders on the page as **collapsible menus of direct links**. One
click from where the person already is, no navigation through the library, no need to learn
its structure.

> ⚠️ **It is not a library browser.** It makes **no REST calls at all** and does not read
> the library. Every link is written into the fragment by hand. That is a deliberate
> trade-off — it means the menu shows exactly the folders you chose and nothing else, and
> it means a folder added to the library does **not** appear until somebody edits the
> fragment. See [Known limitations](#️-known-limitations).

## 🇬🇷 Σύνοψη

Πτυσσόμενα μενού με απευθείας συνδέσμους προς φακέλους βιβλιοθήκης εγγράφων, ώστε τα
έγγραφα εργασίας να είναι ένα κλικ μακριά από τη σελίδα που βρίσκεται ήδη ο χρήστης, χωρίς
να χρειάζεται να μάθει τη δομή της βιβλιοθήκης. **Δεν πρόκειται για περιηγητή
βιβλιοθήκης:** δεν εκτελεί καμία κλήση REST και δεν διαβάζει τη βιβλιοθήκη — κάθε
σύνδεσμος είναι γραμμένος χειροκίνητα μέσα στο fragment. Αυτό είναι συνειδητή επιλογή:
εμφανίζει ακριβώς τους φακέλους που επιλέχθηκαν και τίποτε άλλο, αλλά ένας νέος φάκελος
στη βιβλιοθήκη δεν εμφανίζεται μέχρι να ενημερωθεί το αρχείο. Παρέχονται τέσσερις
παραλλαγές, μία ανά τμήμα, με ίδια λογική και διαφορετικούς συνδέσμους.

---

## 📑 Contents

| Section | What you will find |
|---|---|
| [🎯 Who is this for](#-who-is-this-for) | Which one to use |
| [⚙️ How it works](#️-how-it-works) | 40 lines of behaviour, 130 of style |
| [🚀 Installation](#-installation) | Three steps |
| [🔧 Configuration](#-configuration) | Writing the links |
| [⚠️ Known limitations](#️-known-limitations) | Including two unfinished variants |

---

## 🎯 Who is this for

Same logic, different link sets — one was made per section that wanted one.

| File | Section | Working links | Status |
|---|---|---:|---|
| `src/variant-planning.html` | Planning | **13** | ✅ Complete — use this as the model |
| `src/variant-ikm-section.html` | Information management | 5 | ✅ Usable |
| `src/variant-execution.html` | Execution | 1 | ⚠️ Mostly commented out — see below |
| `src/variant-staff-section.html` | Staff section | 1 | ⚠️ Placeholder links — see below |

> ⚠️ **Two of the four were never finished.** `variant-execution.html` has its scenario
> links commented out, and `variant-staff-section.html` has eleven `href="#"` placeholders
> including **three entirely empty links** (`<a href="#"></a>` — no text, no destination).
> They render as menus that do nothing. Use `variant-planning.html` as your starting point
> and write your own links; do not assume the other three are working examples.

---

## ⚙️ How it works

There is very little to it, which is the point:

```mermaid
flowchart LR
    B["Button<br/><i>OPR ▾</i>"] -->|click| T["toggle .open<br/>on the dropdown"]
    T --> L["Links revealed"]
    L --> D["Browser follows<br/>the href"]
    B2["Button with<br/><b>data-href</b>"] -->|click| W["window.open<br/>new tab"]

    style B fill:#dbeafe,stroke:#1e40af,color:#1e40af
    style B2 fill:#f1f5f9,stroke:#64748b,color:#475569
```

Two kinds of button:

| Kind | Behaviour |
|---|---|
| **Dropdown** — `<button class="hqp-dropdown-btn">` | Toggles a panel of `<a>` links below it |
| **Direct** — same class plus `data-href="…"` | Opens that URL in a new tab; no panel |

Roughly 40 lines of JavaScript, 130 of scoped CSS, and the rest is the link markup. All
links are **site-relative** (`/your-site/sub-site/LIBRARY/FOLDER`), so they survive a site
rename.

> ℹ️ **Both button types share one `click` handler list, and the code binds two listeners
> to every button** — one that reads `data-href`, one that toggles. It works, because the
> toggle is harmless on a button with no panel, but it is redundant. See
> the notes below.

### 📁 Files

| File | Lines | REST calls |
|---|---:|---:|
| `src/variant-planning.html` | 149 | 0 |
| `src/variant-staff-section.html` | 164 | 0 |
| `src/variant-execution.html` | 141 | 0 |
| `src/variant-ikm-section.html` | 137 | 0 |

---

## 🚀 Installation

Simpler than anything else here — no lists, no permissions to configure, no REST.

### Step 1 — Pick a variant and copy it

Start from `variant-planning.html`; it is the only complete one.

### Step 2 — Rewrite the links

See [Configuration](#-configuration).

### Step 3 — Paste it into a page

**Embed** web part (modern) or **Script Editor** (classic), after the page header.

> ℹ️ **Each variant now has its own root `id`** — `hqp-docs-planning-webpart`,
> `hqp-docs-execution-webpart`, `hqp-docs-ikm-webpart` and `hqp-working-docs-webpart` for
> the staff-section one — so two or more of them can sit on one page. They previously all
> used `hqp-working-docs-webpart`, which meant the second one on a page found the first
> one's container and inherited its styles.

### Site architecture

Because there are no REST calls, this fragment is **not bound to the site its library lives
on**. Links are resolved by the browser, not by `/_api/web/`, so you can paste it on a
portal home page that points at a library in a different sub-site — unlike most
applications here.

> ℹ️ The reader still needs **Read permission on the library**, or the link opens an
> access-denied page. The fragment itself cannot know that and will show the link anyway.

---

## 🔧 Configuration

The whole configuration is the link markup. A dropdown looks like this:

```html
<div class="hqp-dropdown">
  <button type="button" class="hqp-dropdown-btn">Scenario ▾</button>
  <div class="hqp-dropdown-content">
    <a href="/your-site/planning/WORKING%20DOCUMENTS/SCENARIO/Module%201">Module 1</a>
    <a href="/your-site/planning/WORKING%20DOCUMENTS/SCENARIO/Module%202">Module 2</a>
  </div>
</div>
```

A direct link button looks like this:

```html
<button type="button" class="hqp-dropdown-btn hqp-nav-btn"
        data-href="/your-site/planning/SitePages/Home.aspx">Lessons Learned</button>
```

| Rule | Why |
|---|---|
| Paths are **site-relative**, starting with `/` | Survives a site rename or a move to another environment |
| Spaces are **`%20`** | `WORKING%20DOCUMENTS`, not `WORKING DOCUMENTS` |
| Verify each path by **pasting it in a browser** | A wrong path gives a 404 page, with nothing on this page to warn you |
| **Remove** any `href="#"` you do not fill in | A menu entry that goes nowhere is worse than no entry |

### Logos and images

This fragment has none, by design — it is a panel that sits below a page header. Headers
live in [`shared-ui`](../shared-ui), and their logo configuration is documented there.

---

## ⚠️ Known limitations
| # | Limitation | Impact | Note |
|---|---|---|---|
| 1 | **Links are hardcoded** | A folder added to the library does not appear until the fragment is edited and re-pasted | Inherent to the design |
| 2 | **Two variants are unfinished** | `variant-staff-section` has entries with no destination, rendered as disabled labels; `variant-execution` had its scenario links commented out, since removed | Start from `variant-planning` |
| 3 | **The four variants duplicate ~90% of their code** | A styling change has to be made four times | They were separated per section on purpose; a shared file is not possible for web parts |
| 4 | **No permission trimming** | Every link shows to every user, including libraries they cannot open | Inherent — the fragment makes no REST call and cannot know |
| 5 | **A wrong path fails silently** | The link is rendered; the 404 appears only after clicking | Verify paths before deploying |
| 6 | **No search** | It is a menu, not a browser | For a large library, |
| 7 | **Double `click` listener** on every button | Redundant, not harmful | — |

---

## 📄 License

MIT — see [`LICENSE`](../../LICENSE). The licence covers the code only and carries no
endorsement by, or affiliation with, any organisation.

---

<sub>Part of [HQ Web Tools](../../README.md) · Shared patterns:
[`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md)</sub>
