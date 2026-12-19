# Varlı Kent · V21 review for Monday, 21 December

**Start from the team's `de637cf`.** The site in `Deniz` continues from V20 (`4098992`). Its development history diverged from the team's integration. This commit leaves `main` alone. The optional [review patch](compat/de637cf-v21.patch) contains the reconciled V20 and V21 changes for the team's version. It has no runtime role and ships no media, credentials or database export.

## Short path to review

From a clean clone with the latest remote refs, use a disposable local branch. Use the patch once. Do not also merge or cherry-pick the Deniz history into the patched copy.

```sh
git fetch origin
git rev-parse origin/main
git switch -c review-v21 de637cfbf46deb21e0224bd0aaab18f4b852bd6a
git show origin/Deniz:frontend/compat/de637cf-v21.patch > ../varli-kent-v21.patch
git apply --check ../varli-kent-v21.patch
git apply ../varli-kent-v21.patch
git status --short
```

Use a shell that preserves UTF-8 on redirection, such as Git Bash. If main has advanced, account for those changes separately before integration. Review new files as well as the diff. The patch was checked against the stated commit and the 55 output files were compared byte for byte with the tested copy. A dry run of a direct three-way integration found 14 overlapping files with text conflicts, including five in application code.

The review copy keeps the team's sign-in fix, nine-language menu, saved CMS copy, review ownership, contact settings and schedule. It retains V20's admin safeguards, single team roster, deferred homepage covers, gallery handling, contact delivery feedback and chat isolation. The optional staging origin in V20 is the only backend feature included. No migration, new dependency or API payload change is required. Leave production origins unchanged. See [V20](RELEASE_V20.md) for the isolated preview setup and [the team's checklist](https://github.com/Arqam709/varli-kent/blob/de637cfbf46deb21e0224bd0aaab18f4b852bd6a/BUSINESS_REVIEW.md) for business approval.

## What to try

- Open Team on a phone. Profiles with no details stay static. Published work shows an image count. Open Meryem’s gallery. The 320 and 640 pixel tiles match the square layout. Opening a tile requests the saved crop or the full upload, with an original-file fallback. Keep original exports archived.
- Open `/contact?interest=interior_design`. The WhatsApp action should be visible above the form. Changing service updates its draft. The shortcut excludes the visitor's private form fields. No message is sent automatically.
- Filter a rental search until no results match. Open the request, edit the criteria, close it and clear filters. Check that the category clears and the seller form starts clean. Rapidly switch Sale and Rent on a slow connection. Obsolete requests are cancelled and failed responses offer retry.
- On staging, edit and restore a test team member, confirm an enquiry reaches the admin inbox once, test sign-in and a service chat, and check both a phone and a desktop. Confirm the deployed mobile client still consumes its expected responses. Avoid sending real customer details.

## Content decisions

1. Site Settings returned `info@varlikent.com`. Deniz requested `varlikent@gmail.com`. Set the chosen inbox in the panel and match the structured data. The saved WhatsApp number ends in 4910.
2. Reconcile the team's hours (09:00–18:00 weekdays, 10:00–15:00 Saturday, closed Sunday) with the requested 09:00–19:00 weekdays and 10:00–18:00 both weekend days. Keep the site, search metadata and Maps consistent.
3. Verify the current counters before publication. Add staff portraits and review the role text, including Deniz and Tuna. Three English section titles still contain Turkish. Suggested English titles are “Exterior Design”, “Kitchen Design” and “Retail Store Design”.
4. In Meryem’s Mağaza Tasarımı gallery, images 1, 2 and 4 in the reviewed order are native 960 × 540. Replace those from higher-resolution originals when available. Upload real project covers, client-approved reviews and references through the panel.

## Local evidence

| Check | Deniz V21 | Review copy on de637cf |
| --- | --- | --- |
| Production build and frontend unit / contract tests | Build passed, 968 passed | Build passed, 1,013 passed |
| End-to-end runs | 30 desktop Chromium and 30 touch Chromium passed | 31 desktop Chromium and 31 mobile WebKit passed |
| Delayed search followed by another tab | Obsolete request cancelled at 390 and 1366 px | Same result at both widths |

The review run also covered 32 targeted localization cases and 36 admin, chat, property detail and gallery browser cases with isolated responses. Eleven public routes on Deniz passed 110 Chromium and 22 WebKit layout and metadata checks. The 18 portfolio thumbnails decoded at five viewport sizes. For this sample the smaller set totals 223 KB and the larger set 731 KB. The full saved views total about 37 MB. These are alternative asset sizes, not a claim that the entire set downloads on every visit.

These checks used local test data and replayed public responses. They do not certify a physical phone, the separate native app, real lead delivery, current production performance or live AI provider responses. The remaining build warning concerns large bundles, including the optional construction viewer. Verify first-load timing with real hosting, fonts and network conditions.

A synthetic homepage scroll over 1.8 screen heights in Chromium returned medians of 50.4 / 59.3 fps on Deniz and 56.6 / 59.3 fps on the review copy (390 / 1366 px, three runs per size). The worst single mobile frame took 200 ms on Deniz and 67 ms in the review copy. The sample is too small for a speedup claim. Check scrolling again on an ordinary phone with an empty cache.
