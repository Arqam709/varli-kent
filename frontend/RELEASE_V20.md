# Varlı Kent | Monday release review

**Review Deniz against V19 (`6198ca4`) first.** Then compare the entire branch with the deployment candidate. This update makes no database migration, changes no API payload contract and does not change the native app. The local checks below cannot certify a deployed API or a native build.

## First check the preview connection

1. Use a protected preview and isolated staging data. Set the frontend build variable `VITE_API_URL` to the staging API base ending in `/api`. Rebuild the preview. Socket.IO derives its host from the same value.
2. Keep the API's `FRONTEND_URL` on its normal primary origin. Password resets also depend on it. For this branch's API on staging, set `WEB_PREVIEW_ORIGIN` to the single exact HTTPS preview origin without a path. Restart the staging API. Do not grant a wildcard or a shared preview domain. Leave the new variable unset in production. The old `EXTRA_CORS_ORIGINS` option applies to sockets only.
3. In the preview browser, confirm `/api/team`, `/api/settings` and `/api/page-content/home` return JSON and allow the requesting origin. Check an authenticated preflight and reconnect the signed-in socket. A successful HTTP status alone does not prove the browser can read a response. The existing deployed API returned the primary site's origin to the preview during review.

## Release checks in order

| Area | What to verify on staging |
| --- | --- |
| Team and About | Edit a test title at `/admin/team`, check the public card, open the work tab and a full image, then restore the test title. About links to the same roster. Its older embedded records are preserved for compatibility. Documents now match the server's 10 MiB limit. |
| Editorial decisions | Confirm the title for Deniz and whether to hide Tuna's title. Public roles and biographies follow saved data. Suggestions require an explicit save. Verify contact email in settings, the public mail link and notification recipients separately. The public Gmail fallback still replaces the legacy info address. Confirm metrics and permissions for real projects and reviews. |
| Panel | Simulate a failed read in Team, About, Settings and Studio Palette. Retry before editing. Check that a contact edit preserves the mobile design-generation flag. Remove a staging review and renovation item. An empty section should never republish samples. Check the Maps link and both listing links. Counts are omitted when the existing API does not return a summary. |
| Leads | Submit one uniquely named test from the urban renewal form and one from the room studio. Confirm one record per submission, routing, notification and delivery in the correct inbox. Confirm WhatsApp opens the approved number with the intended text. A lost acknowledgement can follow a successful save. Check the inbox before repeating. |
| AI and native app | With a test account, ask about a property and another service. Start a new conversation mid-reply and switch accounts. Check history isolation, real provider output, the image worker on staging, mobile sign-in, push and realtime delivery on the actual app build. The web studio sends selections as quote text. It does not sync native design boards. |
| Devices and discovery | Check Safari on an actual iPhone and iPad, Chrome on an Android phone and a desktop. Test the first scroll, map wheel, room colours, stage changes and the back button. Check the primary canonical, sitemap, protected preview and account noindex. Check cold-start API latency and production Web Vitals separately. |

Eight public interface languages are available. The existing CMS translator does not automatically fill Spanish, Chinese or Japanese. Check edited copy and fallbacks in these languages. The chat server accepts English, Turkish and Arabic as language hints. Other locales can receive English replies.

## Evidence from isolated checks

- Production build completed. 964 frontend unit/contract tests, 341 Chromium browser scenarios and 2,838 backend tests passed. The backend total includes a separate run of 67 integration cases on disposable local MongoDB. External calls were blocked in the completed backend run. AI, mail and storage providers used test doubles.
- The local team router and panel round trip preserved four work sections and 18 images. The optional preview origin passed the local checks. No production write or runtime configuration change was made.
- Chromium desktop and touch runs passed 27 end-to-end cases each. Mobile WebKit passed the same cases including a rerun with API and font dependencies isolated. Eleven sitemap routes passed 110 Chromium layout and metadata checks across languages, themes and widths, plus 22 WebKit checks at phone and tablet widths. These were emulations.
- Home issued six initial API requests instead of eight on the same local fixture. The six service covers wait until the project section approaches. Three local scroll runs per viewport gave median animation-frame rates of about 59 at 390 px and 57 at 1366 px. Individual runs varied and showed occasional long frames. These are lab observations, not a real device guarantee.
- For one public 18-image team portfolio the original files totalled 45.76 MB. Verified 320 px previews totalled 165 KB and 640 px previews 504 KB. Full images open on demand, with fallback if a transformed image is unavailable.
- Remaining build notes include the large entry chunk (about 318 KB gzip), the separate on-demand 3D viewer and an existing React Fast Refresh lint finding for the mixed exports in `ChatContext.jsx`.

Only promote the reviewed revision after staging sign-off. Keep the previous deployment available for rollback. Remove the temporary preview origin when finished.
