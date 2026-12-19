# Business and legal review before release (`integration/deniz`)

These items come from the `Deniz` branch, or are consequences of the integration fixes. They are not decided by code: someone at Varlı Kent must confirm or correct each one before production. Nothing here was invented during the integration. Unconfirmed values were either kept where Deniz wrote them, or reverted to what production shows today.

## A. Confirm before release

| # | Item | Where | Current state |
|---|------|-------|---------------|
| A1 | Legal entity details: legal name, business address, tax office, **tax number 9231021125**, responsible person (Deniz Arda Varlı), **real estate licence 3417920**. The hosting provider field is empty. | `frontend/src/lib/businessIdentity.js`, shown on `/privacy?section=company` and in listing disclosures | As written by Deniz. Not verified. |
| A2 | KVKK privacy notice, cookie notice, terms of use and listing disclosures, in 8 languages | `frontend/src/lib/siteDocuments.js`, `frontend/src/lib/disclosures/*.js`, `frontend/src/lib/noticeCopy.js` | As written by Deniz. The code itself says it must be checked against the company's real data processing before release. **There is no Urdu version; Urdu visitors see English.** |
| A3 | Opening hours | `frontend/src/lib/homeShowcase.js` (`hours`) | **Production schedule kept:** Mon–Fri 09:00–18:00, Sat 10:00–15:00, Sun closed. Deniz proposed Mon–Fri 09:00–19:00 and Sat–Sun 10:00–18:00. That proposal is not used until confirmed. |
| A4 | Static search-engine data: telephone `+905331664910`, email `varlikent@gmail.com`, Gürpınar street address, postal code, Google Maps place, areas served, and (from V17) the legal name from A1 | `frontend/index.html` (LocalBusiness JSON-LD); legal name added at build time by `frontend/scripts/routeHeads.mjs` | As written by Deniz. These values must match Site Settings. `openingHours` was removed until A3 is confirmed. The static first-view HTML (V17) shows **no** phone or email, because the build cannot read Site Settings. |
| A5 | Site Settings in the production database (email, phone, WhatsApp, address, maps link) | Admin → Site Settings | The website now shows these **exactly as saved**. It no longer swaps in hardcoded values. Production may still hold the original demo values (Levent address, `+90 530 123 4567`, `info@varlikent.com`); if so, update them in the admin panel before release. Decide whether the public email is `info@varlikent.com` or `varlikent@gmail.com`. |

## B. Content an admin should review after merging

| # | Item | Where to change it |
|---|------|--------------------|
| B1 | Saved homepage text is shown as saved. Deniz's new wording (for example "Beş hizmet, tek çatı altında" and "Teklif İste") appears only for fields that were never saved. To adopt it, edit Page Content → Home (hero headings, label, primary button, CTA button, studio note). The pre-rendered first-view HTML from V17 always shows the built-in Turkish wording; crawlers that do not run JavaScript see that wording, while visitors see the saved text once the app starts. | Admin → Page Content |
| B2 | Google Maps review excerpts are no longer hardcoded. To show reviews, add them in Admin → Reviews, where they can be hidden, edited or reordered. Make sure republishing and translating each review is permitted. | Admin → Reviews |
| B3 | The About record created automatically by the backend contains placeholder figures (10+, 500+, 120+, 50+) and three fictional people (Selin Kaya, Mert Demir, Lina Öztürk). The website hides these exact placeholders. Replace or delete them. | Admin → About |
| B4 | Staff presets (7 names, roles and bios) are offered as shortcuts when adding a team member, and as translations when a saved text matches a preset exactly. One person is spelled both "Hüseyin Bakırtaş" and "Hasan Bakırtaş". | `frontend/src/lib/companyProfiles.js` |
| B5 | Six illustrative project examples are labelled as samples in every language. Confirm they may be shown. | `frontend/src/lib/homeExamples.js` |
| B6 | Urdu is back in the language menu. Some of Deniz's new pages and labels have no Urdu text yet and show English: renewal page, listing filters, About statements, sign-in poster, renovation ideas, and the legal documents in A2. | Translation needed |
| B7 | Spanish, Chinese and Japanese are visitor languages only; the server stores no translations for them. Edited page text appears to these visitors in English (or the original language) until translations exist. The Page Content editor explains this. | Admin → Page Content |
| B8 | Urban renewal enquiries are recorded under the existing "Construction" interest. To route them separately, create an interest such as "Kentsel Dönüşüm" in the contact interests manager. | Admin → Page Content → Contact |
| B9 | Architecture-page figures stay hidden unless `VITE_ARCHITECTURE_NUMBERS` is set in the hosting environment. | Vercel environment |
