# OLIVED Version 6: final refinement report

Date: 15 December 2026. Branch `feat/version-6` in both repositories. Nothing is deployed yet.

## Summary

- All ten problems are corrected in the code and tested on a test copy of the website and its server.
- Version 6 is **not ready for buyers** until the backend is online. The public test site has no backend, so its forms and OLIVED Studio cannot work there.
- Certificate numbers, dates and copies, and several ORZETA trade details, must come from OLIVED management. The website says "available upon request" where they are missing. Nothing was invented.

## Results

| Problem | Priority | Original issue | Implemented correction | Test result | Status |
|---|---|---|---|---|---|
| 01 Hero | P1 | Rotating texts hid what OLIVED sells | One fixed message; Request a Quote, Explore Our Solutions, Request a Sample. Photo and figures kept | Browser test passed; checked in 13 languages at 7 widths | Fixed and verified |
| 02 ORZETA terminology | P1 | Several names for the same request | Six category names from one shared source, used by menus, pages, forms and Studio. Values sent to the server unchanged | All six categories tested from form to server request | Fixed and verified |
| 03 Private label FAQ | P1 | Studio looked compulsory | Studio is optional and a quote can come first. Automatic checks are never presented as legal approval | Texts present in 13 languages; pages checked | Fixed and verified |
| 04 Response time | P2 | Unapproved "24 business hours" promise | "Our export team will respond to your enquiry as soon as possible." | No old promise left in the source | Fixed and verified. A firm time requires business approval |
| 05 Business Solutions menu | P2 | Mixed, crowded list | Two groups; sections that open and close on phones | Mouse, keyboard, Escape, phone and Arabic tested | Fixed and verified |
| 06 Documentary evidence | P0 | Recognition, certification, testing and registration shown as equals, without proof | Separate groups, a state for each document, and a request link | Request link tested. Certificate details are still missing | Partially fixed: requires business approval |
| 07 ORZETA for trade buyers | P1 | Read like a consumer page | Trade introduction, trade actions, commercial data table | Pages and actions tested. Missing data shown as "available upon request" | Partially fixed: requires business approval |
| 08 Documents navigation | P2 | Two menu entries looked like the same page | "Export Documentation" and "Certificates & Technical Documents" open their own part of one library | Browser test passed | Fixed and verified |
| 09 Quotation forms | P0 | Same questions for everybody | Questions per category, summary before sending, artwork upload, clear errors, protection against double sending | Browser and server tests passed, including a real request with artwork on the test server. Real email delivery not tested | Fixed but awaiting verification |
| 10 Thirteen languages | P1 | Languages could drift from English | All texts updated; automatic check; changing language keeps the page, choices and form answers | Check found no problem. No review by native speakers | Fixed but awaiting verification |

## Tests and actual results

| Test | Result |
|---|---|
| Browser tests, desktop and phone, production build | 53 passed, 1 skipped (the link check runs on desktop only), 0 failed |
| OLIVED Studio path (included above): sign up, design, message, other bottle, delete | Passed on desktop and phone |
| Internal links | All answered |
| Layout sweep: 20 pages × 13 languages × 7 widths (360 to 1920) | 1,820 checks, no sideways scrolling, console error or missing file |
| Server tests | 172 of 172 passed |
| TypeScript, frontend and backend | 0 errors |
| Lint, frontend | 0 errors |
| Language check (`npm run check:i18n`) | 589 + 486 + 518 texts in each of 13 languages, no problem |
| Production build | Succeeded |

Not tested: real email delivery (the test server has no mail account), Safari and Firefox, real phones, and screen readers. Tests ran in Microsoft Edge with automated accessibility checks.

## Performance before and after

Lighthouse, production build on the same computer. Online results will differ.

| Page | Version 5 | Version 6 | Main content visible |
|---|---|---|---|
| Home, phone | 98 | 99 | 2.1 s → 2.1 s |
| Home, desktop | 99 | 99 | 0.9 s → 0.9 s |
| Bulk, phone | 99 | 100 | 1.6 s → 1.5 s |
| Bulk, desktop | 100 | 100 | 0.6 s → 0.6 s |
| Private label, phone | 100 | 100 | 1.4 s → 1.4 s |
| Private label, desktop | 100 | 100 | 0.4 s → 0.4 s |
| Arabic home, phone | 98 | 98 | 2.2 s → 2.2 s |
| Arabic home, desktop | 98 | 99 | 1.0 s → 1.0 s |

One-point differences are normal variation: speed is unchanged. Layout movement on the Arabic desktop home page fell from 0.064 to 0.005. Accessibility, best practices and SEO score 100 on all these pages, and also on the ORZETA and documents pages.

## Translation corrections

- Hero, category names, menus, FAQ, response sentence, form questions, errors, summary and document states were rewritten in all 13 languages.
- Arabic: the arrow in choice lists moved to the correct side, and hero label spacing was corrected.
- Long words and buttons, mostly Russian, German and Dutch, now wrap on phones.
- The artwork button uses the page language, not the browser language.

## Information needed from OLIVED management

1. **Certificates (P0):** for IOC, ONH, EU Organic, USDA Organic and the laboratories: the company or site covered, reference, issue and expiry dates, and permission to publish a copy.
2. **FDA registration:** whether any detail may be published. It is now "with authorisation" only.
3. **ORZETA trade data:** product codes, EAN codes, dimensions, pallet plans, shelf life, minimum order and available markets.
4. **Response time:** whether "We respond within one business day." may be promised.
5. **Claims:** confirm figures such as "40 countries", the "single source" wording, and the retail positioning of Sun, Grove and Organic.
6. **PDF files:** check the 2026 catalogue for old wording, including Sfax as the only origin. The specification sheet lists IOC under "Certifications", which no longer matches the website.
7. **Translations:** review by a native speaker, starting with the main sales languages.

## Remaining issues

- The backend is not online. Forms, artwork upload and Studio need it.
- Real email delivery must be tested with a test recipient before launch.
- Certificate and ORZETA details are incomplete, as listed above.

## Deployment readiness

**Code: ready for review. Launch: not ready.** Before launch:

1. Put the backend online with its database, mail account and a permanent private folder for files (`DATA_DIR`).
2. Deploy backend and frontend Version 6 together. The new form needs the new server. No database structure change is needed.
3. Set the backend address on the website (`NEXT_PUBLIC_API_URL`) and rebuild it.
4. Send one enquiry per category, one with artwork, to a test recipient.
5. Deploy only after explicit approval. The previous design is saved under the tag `design-b2b-v3`.

## Evaluation

**93/100** (previous: 88). This is the author's own judgement, not an independent audit. The 95 target is not reached: certificate evidence and ORZETA data are missing, email delivery is unproven, and the translations have no native review. Those points depend on information and a live server, not on more design work.

## Screenshots

Before and after images are in [version-6-screenshots](version-6-screenshots/): home (desktop, phone, Arabic), menu, certifications, documents, ORZETA, private label and form. The summary step is new, so it has an after image only.

## Files

### Frontend: modified (95)
- `e2e/`: `site.spec.ts`
- `./`: `README.md`, `package.json`
- `src/app/[lang]/bulk-olive-oil/[grade]/`: `page.tsx`
- `src/app/[lang]/bulk-olive-oil/calculator/`: `page.tsx`
- `src/app/[lang]/bulk-olive-oil/formats/`: `page.tsx`
- `src/app/[lang]/bulk-olive-oil/how-to-buy/`: `page.tsx`
- `src/app/[lang]/bulk-olive-oil/`: `page.tsx`
- `src/app/[lang]/buyers/[segment]/`: `page.tsx`
- `src/app/[lang]/contact/`: `page.tsx`
- `src/app/[lang]/global-export/`: `page.tsx`
- `src/app/[lang]/`: `layout.tsx`, `page.tsx`
- `src/app/[lang]/maison/groves-and-mill/`: `page.tsx`
- `src/app/[lang]/maison/history/`: `page.tsx`
- `src/app/[lang]/maison/`: `page.tsx`
- `src/app/[lang]/packaged-products/[signature]/`: `page.tsx`
- `src/app/[lang]/packaged-products/distributors/`: `page.tsx`
- `src/app/[lang]/packaged-products/`: `page.tsx`
- `src/app/[lang]/private-label/how-it-works/`: `page.tsx`
- `src/app/[lang]/private-label/label-design/`: `page.tsx`
- `src/app/[lang]/private-label/markets/[market]/`: `page.tsx`
- `src/app/[lang]/private-label/markets/`: `page.tsx`
- `src/app/[lang]/private-label/`: `page.tsx`
- `src/app/[lang]/quality/certifications/`: `page.tsx`
- `src/app/[lang]/quality/documents/`: `page.tsx`
- `src/app/[lang]/quality/laboratory/`: `page.tsx`
- `src/app/[lang]/quality/`: `page.tsx`
- `src/app/[lang]/quality/traceability/`: `page.tsx`
- `src/app/[lang]/quality/trust-centre/`: `page.tsx`
- `src/app/[lang]/solutions/`: `page.tsx`
- `src/app/studio/(app)/admin/`: `page.tsx`
- `src/app/studio/`: `page.tsx`, `studio.css`
- `src/components/forms/`: `QuoteForm.tsx`, `QuotePrefill.tsx`, `QuoteSection.tsx`, `SampleRequest.tsx`
- `src/components/layout/`: `Footer.tsx`, `Header.tsx`, `LanguageSwitch.tsx`
- `src/components/site/`: `ExportFacts.tsx`, `LotVerify.tsx`, `ProofTable.tsx`, `StartPaths.tsx`, `ui.tsx`
- `src/content/`: `catalog.ts`
- `src/content/copy/`: `ar.ts`, `de.ts`, `en.ts`, `es.ts`, `fr.ts`, `index.ts`, `it.ts`, `ja.ts`, `ko.ts`, `nl.ts`, `pt.ts`, `ru.ts`, `tr.ts`, `zh-Hant.ts`
- `src/i18n/dictionaries/`: `ar.ts`, `de.ts`, `en.ts`, `es.ts`, `fr.ts`, `it.ts`, `ja.ts`, `ko.ts`, `nl.ts`, `pt.ts`, `ru.ts`, `tr.ts`, `zh-Hant.ts`
- `src/lib/`: `enquiry.ts`, `menu.ts`, `page-context.ts`, `route-names.ts`, `search.ts`, `site.ts`
- `src/lib/studio/i18n/messages/`: `ar.ts`, `de.ts`, `en.ts`, `es.ts`, `fr.ts`, `it.ts`, `ja.ts`, `ko.ts`, `nl.ts`, `pt.ts`, `ru.ts`, `tr.ts`, `zh-Hant.ts`
- `src/styles/`: `components.css`, `site.css`

### Frontend: created
- `scripts/`: `check-i18n.mjs`
- `src/components/site/`: `OrzetaData.tsx`
- `src/content/`: `evidence.ts`
- `src/lib/`: `categories.ts`, `form-draft.ts`
- `docs/`: `version-6-report.md`
- `docs/version-6-screenshots/`: ` (19 images)`

### Frontend: removed
- `src/components/site/`: `Statements.tsx`

### Backend: modified (11)
- `./`: `README.md`
- `src/`: `app.ts`
- `src/modules/enquiries/`: `enquiry-schema.ts`, `index.ts`, `mailer.ts`, `storage.ts`
- `src/modules/studio/routes/`: `admin-enquiries.ts`, `designs.ts`
- `src/scripts/`: `e2e-server.ts`
- `tests/`: `enquiries.test.ts`
- `tests/studio/`: `api.test.ts`

### Backend: created
- `src/modules/enquiries/`: `artwork.ts`, `enquiry-details.ts`

### Backend: removed
None.
