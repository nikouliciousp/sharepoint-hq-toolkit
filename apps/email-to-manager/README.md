# ✉️ Email to Manager

🏛️ `SharePoint` · ⚡ `vanilla JS` · 🚫 `no build step` · 📦 `0 dependencies` · 🔌 `no REST calls` · 📏 `91 lines` · ♿ `focus-visible` · ⚖️ `MIT`

**Part of:** [HQ Web Tools](../../README.md) — low-footprint applications for a military headquarters portal
**Environment:** Any page, any site
**Roles:** All staff
**Status:** Used in a real headquarters — the smallest fragment here

---

## 📋 Description

The most common question about any submission process is **who do I contact about this**.
It gets asked by email, in corridors, and at the wrong desk.

This is a small floating button in the corner of a page. Clicking it opens the user's mail
client with the recipient, subject and opening line already filled in. Ninety-one lines,
and it removes the question entirely from the pages that carry it.

> ℹ️ **Nothing is sent automatically.** The widget prepares a draft in the user's own mail
> client; the user reads it, edits it and sends it. No mail leaves the page.

## 🇬🇷 Σύνοψη

Μικρό αιωρούμενο κουμπί στη γωνία της σελίδας που ανοίγει έτοιμο προσχέδιο μηνύματος προς
προκαθορισμένο παραλήπτη, με συμπληρωμένο θέμα και αρχή κειμένου. Η συχνότερη ερώτηση για
κάθε διαδικασία υποβολής είναι «σε ποιον απευθύνομαι γι' αυτό» — και ένα κουμπί στη σελίδα
που την απαντά, την εξαφανίζει. Ενενήντα μία γραμμές συνολικά. **Τίποτα δεν αποστέλλεται
αυτόματα:** το widget ετοιμάζει το προσχέδιο στο πρόγραμμα αλληλογραφίας του χρήστη, ο
οποίος το διαβάζει, το διορθώνει και το στέλνει ο ίδιος.

---

## ⚙️ How it works

A `mailto:` link, assembled from configuration constants and rendered as a
fixed-position button. No REST calls, no lists, no mail sending.

### 📁 Files

| File | Role | Lines | REST calls |
|---|---|---:|---:|
| `src/email-to-manager.html` | The widget | 91 | 0 |

---

## 🚀 Installation

Paste into any page that needs a contact shortcut — **Embed** web part (modern) or
**Script Editor** (classic).

> ℹ️ **Add it last on the page**, so its fixed-position button renders above the other
> content.

### Site architecture

**None required** — no lists, no REST. Any page, any site.

---

## 🔧 Configuration

```javascript
var LABEL_PREFIX = "Manager";                 // button label prefix
var CUSTOM_LABEL = "";                        // overrides the label entirely when set
var SUBJECT      = "Reports & Returns";       // mail subject
var BODY         = "Dear {firstNames},\n\n";  // opening line; {firstNames} is substituted
var SEPARATOR    = "; ";                      // separator for multiple recipients
var POSITION     = "bottom-right";            // corner placement
```

The recipient list sits in the same block:

```javascript
var recipients = [
   { name: "NIKOULES Perikles", email: "p.nikoules@example.org" }
  ,{ name: "DOE John",          email: "deputy@example.org" }
  ,{ name: "ROE Jane",          email: "manager@example.org" }
];
```

> ⚠️ **Point it at a functional mailbox, not a named individual.** A named recipient means
> editing every page carrying the widget each time somebody is posted. A role mailbox
> survives the posting cycle, and it is also the right answer for continuity — a query
> sent to a person on leave waits; one sent to a mailbox does not.

### 🖼️ Images

None — the button is text and CSS. That is deliberate: an icon would need a file, and the
widget is designed to be pasted anywhere with no prerequisites at all.

---

## ⚠️ Known limitations
| # | Limitation | Impact | Note |
|---|---|---|---|
| 1 | **Depends on a configured mail client** | On a machine with no `mailto:` handler, the button does nothing visible | — |
| 2 | **Long bodies break in some clients** | Some clients truncate `mailto:` URLs | Keep `BODY` to an opening line |
| 3 | **Fixed position can overlap content** | Noticeable on small screens | — |
| 4 | **Recipient is hardcoded** | A change of post-holder means editing every page carrying it | Use a functional mailbox |

---

## 📄 License

MIT — see [`LICENSE`](../../LICENSE). The licence covers the code only and carries no
endorsement by, or affiliation with, any organisation.

---

<sub>Part of [HQ Web Tools](../../README.md) · Shared patterns:
[`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md)</sub>
