# 🔀 Incident Workflow

🏛️ `SharePoint` · ⚡ `vanilla JS` · 🚫 `no build step` · 📦 `0 dependencies` · 🔌 `no REST calls` · ♿ `focus + ARIA` · ⚖️ `MIT`

**Part of:** [HQ Web Tools](../../README.md) — low-footprint applications for a military headquarters portal
**Environment:** Any page, any site
**Roles:** All staff — reference material
**Status:** Used in a real headquarters

---

## 📋 Description

Incident handling is a procedure: something happens, somebody is informed, a centre takes
it, others are told, a decision is made. Written as a slide, it lives in a document library
and nobody reads it until the incident is already happening.

This fragment is that procedure as a page — a navigable diagram of which operations centre
does what, in what order, and under which rules. One click away rather than one search
away, and updatable without reissuing a document.

## 🇬🇷 Σύνοψη

Η διαδικασία χειρισμού συμβάντων ως διαδραστικό διάγραμμα αναφοράς αντί για διαφάνεια σε
βιβλιοθήκη εγγράφων. Δείχνει ποιο κέντρο επιχειρήσεων αναλαμβάνει τι, με ποια σειρά
ενημερώνονται τα υπόλοιπα και ποιοι κανόνες διέπουν τη δρομολόγηση. Το περιεχόμενο είναι
στατικό — καμία λίστα, καμία κλήση δικτύου — και η αξία του είναι ότι βρίσκεται ένα κλικ
μακριά τη στιγμή που χρειάζεται, αντί για μια αναζήτηση σε φακέλους τη στιγμή που ήδη
εξελίσσεται το συμβάν.

---

## ⚙️ How it works

Entirely static: content, structure and styling in one fragment, with interaction limited
to expanding sections and highlighting paths. No REST calls, no lists.

The content is organised around the operations centres and the rules that route an
incident between them.

> ℹ️ **This is one of the better-built fragments here** — 4 `:focus` states and 7 ARIA
> attributes, which puts it behind only [`ikm-dashboard`](../ikm-dashboard) (4 and 20)
> among the fragments here. Whoever wrote it was thinking about keyboard users.

### 📁 Files

| File | Role | Lines | REST calls |
|---|---|---:|---:|
| `src/incident-workflow.html` | The whole diagram and its content | 994 | 0 |

---

## 🚀 Installation

Paste into any reference or procedures page — **Embed** web part (modern) or
**Script Editor** (classic).

### Site architecture

**None required** — no lists, no REST. Any page, any site.

---

## 🔧 Configuration

> ⚠️ **The content is the configuration, and you must replace all of it.**
>
> Everything a reader sees — the centres, the routing rules, the responsibilities — is
> written into the markup. It describes **one specific organisation's arrangement**.
> Deploying it unchanged would present somebody else's procedure as your own, which is
> worse than having no page at all.
>
> Treat the file as a working template: keep the structure, the interaction and the
> styling, and replace every piece of text with your own procedure.

### 🖼️ Images

The fragment carries no images — the diagram is built from HTML and CSS, which is why it
scales, prints and works offline. If you add unit marks, reference them site-relative from
your own `SiteAssets`; see [`shared-ui`](../shared-ui#️-logos-and-images--the-important-part).

---

## ⚠️ Known limitations
| # | Limitation | Impact | Note |
|---|---|---|---|
| 1 | **Content is hardcoded in markup** | Updating the procedure means editing HTML and re-pasting — out of reach of the non-technical owner | — |
| 2 | **No version or review date** | A reader cannot tell how current the procedure is | — |
| 3 | **No print styling** | A procedure people may want on paper prints as a web page | — |
| 4 | **IE11 incompatible** | Template literals | Modern browsers only |

---

## 📄 License

MIT — see [`LICENSE`](../../LICENSE). The licence covers the code only and carries no
endorsement by, or affiliation with, any organisation.

---

<sub>Part of [HQ Web Tools](../../README.md) · Shared patterns:
[`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md)</sub>
