# 🧭 Coordinate Converter

🏛️ `SharePoint` · ⚡ `vanilla JS` · 🚫 `no build step` · 📦 `0 dependencies` · 🔌 `no REST calls` · 🗺️ `MGRS · UTM · DMS · decimal` · ⚖️ `MIT`

**Part of:** [HQ Web Tools](../../README.md) — low-footprint applications for a military headquarters portal
**Environment:** Any page, any site — or any browser at all
**Roles:** All staff
**Status:** Used in a real headquarters

---

## 📋 Description

Staff work in MGRS grid references. Maps, civilian systems, reports and most software
speak latitude and longitude — sometimes in decimal degrees, sometimes in
degrees-minutes-seconds. Converting between them by hand is slow, and a transposed digit
in a grid reference is not a typo, it is a different place.

This is a converter that runs in the page. Type a coordinate in one format, get the
others.

> ℹ️ **It is the only fragment here with no deployment prerequisites whatsoever** — no
> lists, no permissions, no REST. Paste it and it works. It is also the only one that
> would run unchanged outside SharePoint entirely, including from `file://`.

## 🇬🇷 Σύνοψη

Μετατροπέας γεωγραφικών συντεταγμένων μεταξύ MGRS, UTM και γεωγραφικού πλάτους/μήκους, σε
δεκαδικές μοίρες και σε μοίρες-λεπτά-δευτερόλεπτα. Το επιτελείο εργάζεται με αναφορές
πλέγματος MGRS, ενώ οι χάρτες, τα πολιτικά συστήματα και οι περισσότερες εφαρμογές
χρησιμοποιούν γεωγραφικό πλάτος και μήκος· η μετατροπή με το χέρι είναι αργή και ένα
ψηφίο σε λάθος θέση δεν είναι τυπογραφικό λάθος αλλά διαφορετική τοποθεσία. Όλος ο
υπολογισμός γίνεται στον browser: καμία κλήση δικτύου, καμία λίστα, καμία προϋπόθεση
εγκατάστασης. Είναι το μόνο fragment της συλλογής που θα λειτουργούσε αυτούσιο και εκτός
SharePoint.

---

## ⚙️ How it works

Pure client-side computation — the coordinate transforms are implemented in the file.
1,015 lines, of which the great majority is the conversion mathematics and the input
handling.

| Format | Supported |
|---|---|
| **MGRS** | Military Grid Reference System |
| **UTM** | Universal Transverse Mercator |
| **DMS** | Degrees · minutes · seconds |
| **Decimal degrees** | Plain latitude / longitude |

### 📁 Files

| File | Role | Lines | REST calls |
|---|---|---:|---:|
| `src/coordinate-converter.html` | The converter | 1026 | 0 |
| `src/00-page-header.html` | Dark page header | 160 | 0 |

---

## 🚀 Installation

### Step 1 — Paste it into a page

**Embed** web part (modern) or **Script Editor** (classic). Add the header first if you
want one — but see the warning below.

### Step 2 — Verify the mathematics against a known-good tool

**Do this before anyone relies on it.** Take five or six reference points in your own area
of operations, convert them here and in a tool you trust, and compare. See
the notes below for why this matters more than it might appear.

### Site architecture

**None required.** No lists, so no site-scoping constraint — this can be pasted onto any
page on any site, including a portal home page that belongs to a different site from
everything else here.

---

## 🖼️ Logos and images

`src/00-page-header.html` renders both logos from `leftLogo` and `rightLogo`, each
guarded so an empty variable produces no broken-image icon. The paths it ships with are
placeholders: upload your own to `SiteAssets` and set them site-relative.

> ℹ️ This header was one of six that declared the logo variables without ever rendering
> them — a silent failure where a correct path showed nothing. All of them render now; the
> story is in [`shared-ui`](../shared-ui#️-logos-and-images--the-important-part).

The converter fragment itself carries no images and needs none.

---

## 🔧 Configuration

**Nothing is required.** The converter works as pasted.

The header fragment contains a title string you may want to change — it currently reads
`Coordinates Converter`.

---

## ⚠️ Known limitations
| # | Limitation | Impact | Note |
|---|---|---|---|
| 1 | **No test suite** | Coordinate conversion is precisely the code that should have one | Verify against a known-good tool |
| 2 | **No datum selection** | Conversions assume one geodetic datum | Confirm which, before mixing data sources |
| 3 | **The user chooses the input format** | No auto-detection | Minor |
| 4 | **The page header does not render logos** | Silent | Use a `shared-ui` header |
| 5 | **No precision indicator** | A 6-figure and a 10-figure grid reference look equally authoritative | — |
| 6 | **IE11 incompatible** | Template literals | Modern browsers only |

---

## 📄 License

MIT — see [`LICENSE`](../../LICENSE). The licence covers the code only and carries no
endorsement by, or affiliation with, any organisation.

---

<sub>Part of [HQ Web Tools](../../README.md) · Shared patterns:
[`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md)</sub>
