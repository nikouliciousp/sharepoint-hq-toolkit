# Sanitization

These applications were written for a real headquarters portal. Before they were published,
everything that tied them to that organisation was removed and replaced with placeholders.

This note says what kinds of thing were replaced and how to verify it. It deliberately does
not list the original values, because a document that catalogues what was removed is a map
of what to look for.

## 🇬🇷 Σύνοψη

Οι εφαρμογές γράφτηκαν για το πορτάλ ενός πραγματικού στρατηγείου. Πριν δημοσιευτούν,
αφαιρέθηκε καθετί που τις συνέδεε με τον οργανισμό και αντικαταστάθηκε με placeholder.

Το κείμενο αυτό λέει τι είδους στοιχεία αντικαταστάθηκαν και πώς το επαληθεύει κανείς. Δεν
παραθέτει τις αρχικές τιμές, γιατί ένα κείμενο που καταγράφει τι αφαιρέθηκε λειτουργεί ως
οδηγός για το τι να ψάξει κάποιος.

## 🧹 What was replaced

| Category | Replaced with |
|---|---|
| Host names and network names | `example.org` and its subdomains, `MISSION-NET` |
| Organisation and exercise identifiers | `HQ`, `EXERCISE` |
| Site paths, folder structures and local drive paths | `/your-site/`, generic placeholders |
| View, folder and document identifiers inside link query strings | removed; the links resolve without them |
| Classification markings | generic levels, see below |
| Email addresses | role-based names at placeholder domains |
| File names that carried markings or identifiers | `SAMPLE_*` and generic names |
| Personnel records | removed entirely |
| Place names that identified specific sites | removed or replaced with neutral examples |

Nothing in this repository is a real host, account, document, person or location.

## 🏷️ Classification markings

The applications were built where classification is part of the data model: an order carries
a level, a report is released to a named audience, a document library is restricted. That
structure is kept, because an application that handles classified material has to model it.

What is kept is the shape. The option lists use generic levels of the kind any organisation
would recognise. No real marking scheme, release caveat or audience name survives.

## 👤 Personnel data

The original deployments held real people: names, ranks, nations, duty positions, contact
details, clearance records, passport and serial numbers for event accreditation.

None of it is here. Every list ships empty. Where an application needs an example to make a
column comprehensible, the example is invented.

Two consequences worth knowing before you deploy:

> ⚠️ **These applications collect personal data.** The personnel registry, the attendance
> tracker and the event manager are all designed to hold identifying information about real
> people, including, in the event manager, passport and serial numbers. Whatever rules apply
> to personal data in your organisation apply to these lists from the first record you enter.

> ⚠️ **One list is trusted as markup.** `global-alert-popup` renders the body of its message
> list as HTML rather than text, because the column is rich text. That means write access to
> that list is effectively script access to every page carrying the fragment. It is the only
> place in this repository where list content is treated this way, and that application's
> README repeats the warning under Permissions.

## ✉️ One address kept deliberately

The maintainer's own address appears once, at a placeholder domain, as a worked example in
`email-to-manager`, where seeing a filled-in entry makes the configuration obvious. It is his
own and his choice. Every other named address in the code is invented.

## ✅ What was not changed

The code itself. No logic was simplified, no feature removed, no limitation hidden to make
the applications look better than they are. Each README documents what its application cannot
do. What you read is what ran.

## 🔍 Verification

Before publishing, the repository was searched for host names, identifiers, markings, place
names, personal data, credentials, IP addresses, GUIDs and outbound calls of any kind. It was
also checked for identifiers hidden inside URL query strings and inside code comments, which
is where the last few were found.

To repeat that on your own copy, search for the terms your organisation actually uses. They
are not listed here, for the reason given at the top.

```bash
# 1. your abbreviations, host names, project or exercise names
grep -rniE 'TERM1|TERM2|TERM3' .

# 2. your organisation written out in full, and place names
#    An abbreviation search misses these entirely.
grep -rniE 'FULL NAME|CITY|SITE' .

# 3. anything that looks like infrastructure
grep -rnE '([0-9]{1,3}\.){3}[0-9]{1,3}|[0-9a-f]{8}-[0-9a-f]{4}' .

# 4. comments, where sanitised code often keeps an unsanitised explanation
grep -rnE '^\s*(//|/\*|<!--)' --include='*.html' --include='*.js' .
```

Search case-insensitively, check both hyphenated and underscored forms of any identifier, and
read what the comments say as well as what the code does.

## 🚀 If you deploy this

Replace every placeholder with your own values before the first page goes live, and re-run
the searches above against your own terms afterwards. The placeholders are obvious on purpose,
so that anything left unreplaced is easy to spot.
