# Varlı Kent · V21.1 review for Monday, 21 December

**Start from the team's `de637cf`.** The site in `Deniz` continues from V20 (`4098992`). Its development history diverged from the team's integration. This commit leaves `main` alone. The optional [review patch](compat/de637cf-v21.patch) contains the reconciled V20 through V21.1 changes for the team's version. It has no runtime role and ships no media, credentials or database export.

**20 December update.** Use the latest patch at the same path, including today's fixes. If you already applied yesterday's version, start a fresh local review branch from the base below. No new production API or schema change since V21. The backend change today only updates a filter contract test to read the shared room list.

## Short path to review

From a clean clone with the latest remote refs, use a disposable local branch. Use the patch once. Do not also merge or cherry-pick the Deniz history into the patched copy.

```sh
git fetch origin
git rev-parse origin/main
git switch -c review-v21-1 de637cfbf46deb21e0224bd0aaab18f4b852bd6a
git show origin/Deniz:frontend/compat/de637cf-v21.patch > ../varli-kent-v21.patch
git apply --check ../varli-kent-v21.patch
git apply ../varli-kent-v21.patch
git status --short
```

Use a shell that preserves UTF-8 on redirection, such as Git Bash. If main has advanced, account for those changes separately before integration. Review new files as well as the diff. The patch was checked against the stated commit and the 65 output files were compared byte for byte with the tested copy. A dry run of a direct three-way integration found 14 overlapping files with text conflicts, including five in application code.

The review copy keeps the team's sign-in fix, nine-language menu, saved CMS copy, review ownership, contact settings and schedule. It retains V20's admin safeguards, single team roster, deferred homepage covers, gallery handling, contact delivery feedback and chat isolation. The optional staging origin in V20 is the only backend feature included. No migration, new dependency or API payload change is required. Leave production origins unchanged. See [V20](RELEASE_V20.md) for the isolated preview setup and [the team's checklist](https://github.com/Arqam709/varli-kent/blob/de637cfbf46deb21e0224bd0aaab18f4b852bd6a/BUSINESS_REVIEW.md) for business approval.

## Priorities for Monday

1. Submit one staging quote and check both the admin inbox and the real recipient. Site Settings controls published contact details. Check the notification recipient and per-interest lead routing separately, including `OWNER_EMAIL`, `RESEND_API_KEY` and `EMAIL_FROM` on the server. Keep credentials out of Git.
2. Verify production sign-in and permission settings on a staging copy, then check an actual phone and the separate app. Exercise a signed-in service chat and a listing follow-up against the intended provider.
3. Confirm hours, visible email, role labels and counters below. Keep the team's business review before publishing.

The inbox and dashboard now show a failed lead read separately from an empty inbox. A view-only account cannot change message status in the UI. The showroom discards late replies after switching tabs, offers retry, and changes visibility without sending old captions or crop settings. The team gallery in this integration copy follows the construction section restored by the team. Hidden projects stay hidden. Local guide responses match the ten interior styles, eight build stages and current service headings. Open-ended AI support remains Turkish, English and Arabic with existing language fallbacks.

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

## Mobile comparison

The [app snapshot](https://github.com/Arqam709/varlikent-app/tree/9a93fdbccea9ccfe0a6cb44f027623160a3f925a) and the patched website were tested side by side. The app repository was left unchanged. No web release step depends on applying a mobile patch.

- All 18 built-in studio entries now resolve to the same English labels and colours on both public pages, the admin editor and the app. The Forest Green swatch now uses the editor's `#5E7F52`. Saved custom palettes still take priority.
- 735 of 736 app tests passed unmodified. The remaining source comparison expects literal English field names in both web pages. They use translation IDs. A [separate test-only diff for the mobile repository](compat/app-9a93fdb-test-only.diff) resolves those IDs through the English catalogue before making the same comparisons. In an isolated copy with this test change, all 736 passed with no skips. The diff does not change app behaviour. Review it separately in the app checkout if desired. Do not apply it to the website.
- Test an app service request with a photo in staging. Verify the recipient can open the signed link in the email. Admin Messages displays a count. Check `PUBLIC_API_URL` (including `/api`) and a signing secret. A saved request alone does not prove delivery.
- The native app has its own feature set, including design requests. The web chat UI is separate. Check the enabled worker and provider on staging before promising generation in the app. Check mobile support contact separately from the website's settings.

## Local checks on 20 December

- Both builds passed. The patched review copy passed 1,019 frontend tests, 31 desktop Chromium scenarios, the same 31 on mobile WebKit and 38 targeted admin, chat and gallery browser tests. The standalone Deniz branch passed 974 frontend tests. A focused run after the colour adjustment passed all 22 browser checks for the studios and settings.
- 402 targeted backend tests passed, including browser origins, property chat vocabulary, lead handling, mobile service requests and design boards. The wider backend run was interrupted by the environment's external translation restriction. There is no full backend pass claim.
- Using local Express routes, a disposable MongoDB, synthetic accounts and a 390 px browser, a quote arrived once in the owner inbox. An intentional 503 exposed the retry action, the subsequent read worked and marking a lead replied persisted. A read-only account was also checked. A staff edit appeared publicly and hiding a linked construction image removed its public link. External translation and email delivery were disabled.
- The updated patch was applied offline on a disposable copy of the specified base. Every changed file matched the tested version.

The local tests do not verify live mail delivery, real provider responses, actual hardware, a native app build or production speed. The build still warns about large bundles including the optional construction viewer. Check a cold load on a real phone. Prior V21 performance figures were browser simulations.
