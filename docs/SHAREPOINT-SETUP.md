# Deploying these applications in your own SharePoint

This is the general procedure. Each application's own README then gives its exact lists,
columns, pages and constants.

Applies to SharePoint Server (on-premises) and SharePoint Online. Developed and used on
SharePoint Server with classic and modern pages.

---

## 🇬🇷 Σύνοψη

Γενική διαδικασία εγκατάστασης σε δικό σας SharePoint. Πρώτα επιβεβαιώνετε ότι
επιτρέπεται η εκτέλεση προσαρμοσμένου κώδικα σε σελίδα — χωρίς αυτό δεν λειτουργεί
τίποτα. Έπειτα αποφασίζετε **πού θα ζήσει η εφαρμογή**: οι λίστες και όλες οι σελίδες της
πρέπει να βρίσκονται στο ίδιο site ή sub-site, γιατί οι κλήσεις αναζητούν τη λίστα στο
site της τρέχουσας σελίδας και δεν υπάρχει αναζήτηση μεταξύ sites. Στη συνέχεια
δημιουργείτε τις λίστες με **ακριβώς** τα εσωτερικά ονόματα στηλών που περιμένει ο
κώδικας, επικολλάτε τα κομμάτια στις σελίδες, αλλάζετε τις σταθερές ρυθμίσεων και ορίζετε
τα δικαιώματα — ο κώδικας δεν επιβάλλει κανέναν έλεγχο πρόσβασης από μόνος του.

---

## 0️⃣ Check that script embedding is allowed

Everything here depends on being able to run custom script on a page. Verify first:

- **SharePoint Online:** custom script is blocked by default on modern team sites. A
  tenant administrator must allow it (`Set-SPOSite -DenyAddAndCustomizePages $false`),
  or you must use a classic site. Without this, no application in this repository will
  run.
- **SharePoint Server:** the **Script Editor** web part must be available. On modern
  pages, the **Embed** web part is used instead.

If your organisation forbids custom script — a reasonable policy — these applications
cannot be deployed as-is, and nothing in this repository will change that.

---

## 1️⃣ Decide where the application will live — before anything else

**Get this wrong and nothing works.** A SharePoint list belongs to the site where it was
created, and these applications call `/_api/web/lists/getbytitle('...')`, which means
*the list on the site this page belongs to*. There is no cross-site lookup.

### The procedure

1. **Create a sub-site** for the application (Site Contents → New → Subsite), or decide on
   an existing site that will own it.
2. **Create the lists and libraries inside that sub-site** (step 2 below).
3. **Add every page of the application inside the same sub-site** — Site Contents →
   Site Pages → New, or Add a page.

Every page added inside that sub-site sees the same lists. That is what makes the
application work as a unit.

```
  /your-site/orders/                 <- sub-site owning the application
  ├── Orders Library                 <- its library
  ├── Orders Register                <- its lists
  ├── Orders Sequence Control
  ├── Orders Reference Data
  └── SitePages/
      ├── Home.aspx        (landing navigation)
      ├── Submit.aspx      (drafter)
      ├── Review.aspx      (manager)
      └── Approved.aspx    (everyone)
```

### What does not work

- Putting the lists in one sub-site and a page in another. The page gets `404` on the
  list, which looks like a typo in `LIST_TITLE` but is not.
- Pasting a published-view fragment onto a portal home page that lives on a different
  site, hoping it will read the application's list. It will not. **Link to the page in the
  owning sub-site instead.**
- Moving a page between sites later. It stops reading its data the moment it moves.

### If two applications must share data

They must share the sub-site, because they must share the lists. Decide that up front —
separating them later means recreating lists and migrating items.

### Why the code uses relative paths

The fragments build URLs from the page's own context:

```javascript
var SITE = (window._spPageContextInfo && window._spPageContextInfo.webAbsoluteUrl)
           || location.origin;
```

Asset and page links are written site-relative (`/your-site/orders/SitePages/Submit.aspx`)
rather than absolute. This means a fragment resolves correctly wherever it is pasted
inside the right sub-site, and survives a site rename or a migration to another
environment without edits.

The exception: the three `reports-returns-templates` fragments hardcode an absolute
`SITE_URL` and must be edited. That is noted in their README.

---

## 2️⃣ Create the lists and libraries

Nothing works before this step. Each application README has a table of the lists it
needs, every column, and the type of each column.

Two rules that cause most failures:

**Column internal names must match exactly.** When you create a column named
`Order Number`, SharePoint stores the internal name as `Order_x0020_Number`, and the REST
API uses the internal name. The code expects `OrderNumber`. Create the column with the
name `OrderNumber` (no space), then rename its display name afterwards if you want a
friendlier label. The display name can be anything; the internal name cannot.

**Create columns as the right type.** A date stored in a Single line of text column will
sort alphabetically and break every date filter. The type tables in each README are not
advisory.

To verify what SharePoint actually created, open in a browser:

```
https://<your-site>/_api/web/lists/getbytitle('<List>')/fields?$select=InternalName,TypeAsString&$filter=Hidden eq false
```

Compare that output against the application's column table before going further.

---

## 3️⃣ Add the web part to a page

**Modern page:** Edit → add an **Embed** web part → paste the whole fragment, `<div>` and
`<script>` together.

**Classic page:** Edit → Insert → Web Part → Media and Content → **Script Editor** →
Edit snippet → paste.

Order on the page matters where an application has a header fragment and a body
fragment: add the header first.

Some applications expect their parts on separate pages — the submission page, the review
page and the published page are normally three distinct pages, because they are for
different roles. Each README states which fragment goes where.

---

## 4️⃣ Change the configuration constants

Every fragment keeps its configuration as named `var` declarations at the top of the
IIFE, before any markup. You are expected to edit these. Typical ones:

```javascript
var SITE_URL           = "";                       // usually leave empty — see below
var LIST_TITLE         = "Orders Register";
var LIBRARY_TITLE      = "Orders Library";
var MANAGER_EMAIL      = "manager@example.org";
var EMAIL_DOMAIN       = "example-net.local";
var EXERCISE_PREFIX    = "EXERCISE MISSION-NET";
```

> ℹ️ **`SITE_URL` is normally left empty.** Almost every fragment resolves its own site from
> `_spPageContextInfo.webAbsoluteUrl`, so it works wherever it is pasted. `SITE_URL` exists
> only as a fallback outside SharePoint context. Three fragments in
> [`reports-returns-templates`](../apps/reports-returns-templates) are the exception and
> still pin a site; their README says so.

Search any fragment for these placeholder strings and replace them:

| Placeholder | Replace with |
|---|---|
| `/your-site/` | your own site path — see below |
| `example.org` | your real mail/site domain |
| `example-net.local` | your network's mail domain |
| `intranet.example.org` | your intranet host |
| `HQ` | your organisation's identifier |
| `EXERCISE MISSION-NET` | your exercise or activity name |
| `REPLACE_WITH_YOUR_APP_ID` | your own resource id |
| `YOUR ORGANISATION`, `ORG_*` | the printed-receipt letterhead in `events-management` |

### `/your-site/` — the navigation paths

Navigation cards and header links point at pages with site-relative paths written as
`/your-site/...`:

```javascript
{ title: "Phone Directory", url: "/your-site/personnel_registry/SitePages/Phone%20Directory.aspx" }
```

Replace `/your-site/` with your own site path — for example `/departments/ops/`. There are
179 of these across 40 files, so a find-and-replace is the practical way to do it:

```bash
# code only — the READMEs mention /your-site/ as a placeholder and should keep it
grep -rl "/your-site/" apps/ --include="*.html" --include="*.js" \
  | xargs sed -i 's|/your-site/|/your-actual-path/|g'
```

> ⚠️ **Restrict it to `.html` and `.js`.** Without `--include`, the same command rewrites
> twelve README files, which then document a path that is no longer a placeholder.

> ⚠️ **Site-relative, never absolute.** A link written as `https://host/site/page.aspx`
> breaks on every environment but the one it was written for. Site-relative paths survive a
> host change, a site rename and a move between environments. Earlier versions of these
> fragments carried absolute URLs; they were converted.

> ℹ️ **Four kinds of identifier were removed from the links.** View ids
> (`#InplviewHash…`), view GUIDs (`View={…}`), document ids (`sourcedoc=…`) and folder
> content-type ids (`FolderCTID=0x0120…`) each name one view, file or folder in one site;
> anywhere else they are ignored or the link 404s. Links now point at pages and folders by
> path. If you want a card to open a particular view or document, copy the link from **your**
> view and paste it in — a `sourcedoc` placeholder marks where one belonged.
>
> ⚠️ **Check the query string, not just the start of the URL.** Three links here kept the
> original site-collection path inside their `RootFolder=` parameter long after the visible
> part of the path had been replaced. A link reading `/your-site/…?RootFolder=%2fsomewhere%2felse`
> is both a leak and a broken link, and it survives every search that only looks at where a
> URL begins.

Logos referenced as `left-logo.png` / `right-logo.png` must be uploaded to your own
`SiteAssets` library and the paths updated.

---

## 5️⃣ Set permissions

The code does **not** enforce authorisation. Role separation in these applications is a
user-interface convention: a manager review page simply queries for pending items. Any
authenticated user who opens the list directly sees everything in it.

Real access control must be configured in SharePoint:

- Break inheritance on each list and grant explicitly.
- Drafters normally need **Contribute** on the submission library and the register list
  (they create items and edit their own).
- Managers need **Contribute** or **Edit** on the register list.
- Everyone else needs **Read** where a published view is used.
- Consider list-level **item-level permissions** ("Read items that were created by the
  user" / "Create items and edit items that were created by the user") where drafters
  should not see each other's submissions.

Each application README notes the roles it assumes. Translating them into SharePoint
groups is your decision and depends on your site's security model.

---

## 6️⃣ Test in this order

1. Open the page as a plain user. The fragment should render even if the list is empty.
2. Check the browser console. A missing column shows as a REST error naming the field.
3. Submit one test item. Confirm it appears in the list with every column populated.
4. Open the review page as the manager account. Confirm the item appears.
5. Approve it. Confirm the status changes and it appears in the published view.
6. Reject one. Confirm the drafter sees it with the remarks and can resubmit.

---

## 🩺 Common failures

| Symptom | Cause |
|---|---|
| Nothing renders, no error | Script embedding is blocked, or the Embed web part stripped the `<script>` |
| `404` on the list | Either the list title does not match `LIST_TITLE` exactly (spaces, case), **or the page is on a different site than the list** — see section 1 |
| `400 Bad Request` on write | A column name in the payload does not exist, or the entity type was not fetched |
| `403 Forbidden` on write | Form digest missing or expired; also appears when the user lacks Contribute |
| Date columns sort wrongly | Column created as text instead of DateTime |
| Styles leak into the page | A CSS selector was written without the root `id` prefix |
| Two web parts break each other | Both use the same root `id` — change one |
| Works for you, blank for others | Permissions on the list, not a code problem |

---

## 💭 A note on the approach

This deployment model — pasting script into a page — is not how web applications should
normally be built. It exists here because the environment offered no alternative: no
server, no app catalogue, no package deployment.

If you have SPFx, a server, or any modern hosting available, use those instead. The value
in this repository is the application logic and the data modelling, which transfer; the
delivery mechanism does not.
