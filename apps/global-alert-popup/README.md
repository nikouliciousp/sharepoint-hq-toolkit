# 📢 Global Alert Popup

🏛️ `SharePoint` · ⚡ `vanilla JS` · 🚫 `no build step` · 📦 `0 dependencies` · 🔊 `audible` · 📏 `218 lines` · ⚖️ `MIT`

**Part of:** [HQ Web Tools](../../README.md) — low-footprint applications for a military headquarters portal
**Environment:** Any page, any site — one list
**Roles:** Alert author (writes the message) · everyone else (reads and acknowledges)
**Status:** Used in a real headquarters

---

## 📋 Description

Some messages cannot wait for someone to open the right page. A network outage, a change
of alert state, a recall — the staff need to see it on whatever page they already have
open, and somebody needs to know they saw it.

This fragment does that. Add it to any page and it polls one SharePoint list every
30 seconds. When a new message appears, it covers the screen with it, plays a tone until
it is acknowledged, and records the acknowledgement so the same message is not shown twice
to the same person.

> ℹ️ **It renders nothing until there is a message.** On a quiet day the fragment is
> invisible: a single empty `<div>` and one list read every half minute.

## 🇬🇷 Σύνοψη

Αναδυόμενη ειδοποίηση σε όλη την οθόνη, για μηνύματα που δεν περιμένουν να ανοίξει κάποιος
τη σωστή σελίδα. Το κομμάτι τοποθετείται σε όποια σελίδα θέλετε και διαβάζει κάθε 30
δευτερόλεπτα μία λίστα SharePoint. Όταν εμφανιστεί νέο μήνυμα, καλύπτει την οθόνη,
παίζει ήχο μέχρι να το επιβεβαιώσει ο χρήστης, και καταγράφει την επιβεβαίωση ώστε να μην
ξαναεμφανιστεί στο ίδιο πρόγραμμα περιήγησης. Όσο δεν υπάρχει μήνυμα, δεν εμφανίζει
τίποτα — ένα κενό `<div>` και μία ανάγνωση λίστας ανά μισό λεπτό.

---

## ⚙️ How it works

```mermaid
flowchart TD
    T(["every 30 s"]) --> Q["read newest item<br/>GlobalMessages, top 1, ID desc"]
    Q --> E{"any item?"}
    E -->|no| T
    E -->|yes| A{"already acknowledged<br/>in this browser?"}
    A -->|yes| T
    A -->|no| S["cover the screen<br/>play the tone"]
    S --> D{"user acknowledges<br/>or 5 minutes pass"}
    D --> C["stop the tone<br/>record the acknowledgement"]
    C --> T

    style S fill:#fef3c7,stroke:#b45309,color:#78350f
    style C fill:#dcfce7,stroke:#166534,color:#166534
```

**Only the newest message is ever shown.** The query is `$orderby=ID desc&$top=1`, so
posting a second message supersedes the first even if nobody acknowledged it. That is
deliberate — an alert board with a backlog is not an alert board — but it means this is
not a way to deliver two separate notices at once.

**Acknowledgement is per browser, not per person.** It is stored in `localStorage` under
the message id. The same person on a second machine sees the message again; clearing site
data shows it again. Nothing is written back to SharePoint, so **there is no record of who
acknowledged what**. If you need that record, this fragment is the wrong tool.

### 📁 Files

| File | Role | Lines | REST calls |
|---|---|---:|---:|
| `src/global-alert-popup.html` | The whole fragment | 218 | 1 |

---

## 🚀 Installation

> ⚠️ **Before anything else:** read
> [`docs/SHAREPOINT-SETUP.md`](../../docs/SHAREPOINT-SETUP.md) § 0. Custom script must be
> enabled, or nothing here will run.

### Step 1 — Create the list

Create a custom list named **`GlobalMessages`** on the site whose pages will carry the
fragment. See [Lists and columns](#️-list-and-columns) for the four columns.

> ⚠️ **The list must live on the same site as the pages.** `/_api/web/` resolves to the
> site the page belongs to, so a list on another sub-site returns `404` and the fragment
> fails silently — it writes a warning to the browser console and shows nothing. See
> [ARCHITECTURE](../../docs/ARCHITECTURE.md#️-the-constraint-that-decides-your-whole-site-layout).

### Step 2 — Upload the tone

Put an audio file in **`SiteAssets`** and set `AUDIO_URL` to its site-relative path. A
short, plain tone of one or two seconds works best — it loops until acknowledged.

> ℹ️ **No audio file ships with this repository.** The path in the file is a placeholder.
> Use something your organisation is licensed to use.

### Step 3 — Add the fragment to the pages

**Embed** web part (modern) or **Script Editor** (classic), on every page that should
carry alerts. It can go on as many pages as you like; a user on two of them at once sees
one overlay per page, which is why acknowledging is per message rather than per page.

### Step 4 — Restrict who can write to the list

Not optional. See [Permissions](#-permissions).

### Site architecture

One list, on the site whose pages carry the fragment. No sub-site of its own is needed —
this is the one application here that is designed to be spread across pages rather than
confined to one.

---

## 🗄️ List and columns

### `GlobalMessages` — custom list

| Column | Type | Notes |
|---|---|---|
| `Title` | Single line of text | The headline, shown in capitals. Built in |
| `Audience` | Single line of text | Optional. Shown as a chip above the body — "Audience: G1, G3" |
| `MessageBody` | Multiple lines of text, **rich text** | The message itself. Rendered as HTML — see Permissions |
| `MoreInfoUrl` | Hyperlink | Optional. Adds a **More info** button that opens it in a new tab |

The code also accepts `Body`, `Message` or `Description` in place of `MessageBody`, and
falls back to `Title` if none is present. That tolerance exists because the list was
rebuilt once under a different column name; **create it as `MessageBody`** and ignore the
rest.

---

## 🔧 Configuration

Four constants at the top of the fragment:

```javascript
var LIST_TITLE     = "GlobalMessages";          // the list to poll
var AUDIO_URL      = "/SiteAssets/alert-tone.mp3";  // ⚠️ upload your own
var AUTO_CLOSE_MIN = 5;                         // minutes before it closes itself
var POLL_SECONDS   = 30;                        // how often to check
```

| Constant | When to change it |
|---|---|
| `LIST_TITLE` | If your list has another name |
| `AUDIO_URL` | Always — the path shipped here points at a file that does not exist |
| `AUTO_CLOSE_MIN` | A long alert that closes itself is a missed alert; raise it, or set it high enough that it never fires in practice |
| `POLL_SECONDS` | Below 30 s the request count stops being negligible on a busy portal |

### 🖼️ Images

None. The overlay is built from DOM elements and inline styles, so there is no image to
upload and nothing to break if `SiteAssets` is reorganised.

---

## 🔐 Permissions

> ⚠️ **Whoever can add an item to `GlobalMessages` can run JavaScript on every page that
> carries this fragment.** `MessageBody` is inserted as HTML, not as text, because it is a
> rich-text column and escaping it would print the markup instead of rendering it. That is
> the intended behaviour and it is the one place in this repository that does it.

Set permissions accordingly:

| Who | On `GlobalMessages` |
|---|---|
| The people authorised to raise an alert | **Contribute** |
| Everyone else | **Read** |

Break inheritance on the list and grant explicitly. Do not leave it at the site default —
on a site where everyone can add list items, the default means everyone can inject script.

---

## ⚠️ Known limitations

| # | Limitation | Impact | Note |
|---|---|---|---|
| 1 | **`MessageBody` is rendered as HTML** | Write access to the list is effectively script access to every page | By design, for rich text — see [Permissions](#-permissions) |
| 2 | **Acknowledgement is per browser** | No record of who saw what; a second machine shows it again | `localStorage`, not SharePoint |
| 3 | **Only the newest message is shown** | A second alert supersedes an unacknowledged first | `$top=1`, deliberate |
| 4 | **Escape acknowledges it** | A user can dismiss an alert with one key, the same as any dialog | Deliberate — a modal that traps the keyboard is worse. It records the acknowledgement exactly as the button does |
| 5 | **The tone needs a prior interaction** | On a page nobody has clicked, browsers block autoplay; the tone then starts at the first click | The overlay still appears immediately |
| 6 | **No escalation or expiry** | An old item stays "newest" until another is posted | Delete or supersede it |
| 7 | **Polling, not push** | Up to 30 seconds before a message appears | Lower `POLL_SECONDS` if that matters |
| 8 | **Failure is silent** | If the list is missing the fragment warns in the console and shows nothing | Check the console after installing |
| 9 | **IE11 incompatible** | Template literals and `Audio` | Modern browsers only |

---

## 📄 License

MIT — see [`LICENSE`](../../LICENSE). The licence covers the code only and carries no
endorsement by, or affiliation with, any organisation.

---

<sub>Part of [HQ Web Tools](../../README.md) · Shared patterns:
[`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md)</sub>
