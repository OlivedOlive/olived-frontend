# OLIVED website refactoring: final report

15 December 2026. Branch `feat/b2b-refactor` in `olived-frontend` and `olived-backend`. Not committed and not deployed when this report was written.

## 1. Executive summary

The public site now works as a supplier's site first. A buyer sees three ways to buy, the proof, the export terms and one quotation form. The colours, visual style, 3D bottles and 13 languages are kept. The menu, page structure, text font and much of the wording have changed.

On the four pages measured with Lighthouse, accessibility, best practices and SEO score 100, and the largest content appears in 2.1 s or less on mobile. The home page took 5.7 s before. All 33 browser tests and 156 backend tests pass.

Two things stand between this and production: OLIVED must confirm the facts in section 25, and the backend must be deployed before the frontend.

## 2–4. Weaknesses, severity, business impact and status

| # | Weakness | Severity | Business impact | Status |
|---|---|---|---|---|
| 1 | The laboratory was called "IOC certified"; the correct relation is recognition | P0 | A buyer who checks it loses trust | Fixed in 13 languages; wording requires business approval |
| 2 | ISO 22000 and Halal were listed without evidence in the project | P0 | Risk of a false certification claim | Removed; requires business approval to return |
| 3 | "Harvested, crushed, packaged and delivered directly by us" contradicted the partner mills named on the same site | P1 | Contradiction a buyer's audit would find | Fixed; requires business approval |
| 4 | "Producer since 1916" mixed family history with the company, founded in 2006 | P1 | Misleading company age | Fixed and verified |
| 5 | Label checks were presented as "compliance" | P1 | The client could rely on them legally | Fixed on the public site; one title remains inside the Studio (section 24) |
| 6 | Home page long and story-led, quotation hard to reach | P1 | Buyers leave before asking | Fixed and verified |
| 7 | Menu organised by company departments, Studio too prominent | P1 | Buyers cannot find their route | Fixed and verified |
| 8 | Several enquiry forms; no sample or general request; choices lost between pages | P1 | Lost or incomplete enquiries | Fixed and verified |
| 9 | Main photo slow on mobile (5.7 s on the home page) | P1 | Visitors leave; weaker ranking | Fixed and verified |
| 10 | Scroll effects and text hidden until animated | P2 | Slow reading, hard to use for some visitors | Fixed and verified |
| 11 | Weak contrast and wrong heading order | P2 | Hard to read; fails WCAG AA | Fixed and verified on the measured pages |
| 12 | Bulk formats not comparable side by side; capacity could be read as stock | P2 | Extra emails before a quotation | Fixed and verified |
| 13 | Two different reply times were published | P2 | Unclear promise | Unified to "24 business hours"; requires business approval |
| 14 | Known vulnerabilities in dependencies | P2 | Security exposure | Fixed and verified |
| 15 | Unused components and texts | P3 | Slower maintenance | Fixed and verified |
| 16 | Minimum orders, EAN codes and carton data are missing | P1 | Distributors cannot order from the site alone | Blocked: OLIVED must supply them |

## 5. Information architecture

| Before | After |
|---|---|
| Sections by department, with a separate Buyers section | Business Solutions, Global Export, Quality, Company, Contact |
| No page comparing the ways to buy | `/solutions` compares bulk, ORZETA and private label |
| Export information spread over several pages | `/global-export` groups regions, formats, terms and documents |
| `/buyers` overview | Permanent redirect to `/solutions`; the five buyer pages keep their addresses |

## 6. Home page

Before: a long sequence of story, statistics and animated sections. After, seven parts: hero with a company statement, the motto and the capacities; three solutions; capacity, quality and certifications; grove to shipment; global export; start a project with purchasing questions; quotation form.

## 7. Content removed, merged or rewritten

- Removed: 92 unused dictionary entries and 25 unused copy entries per language, the dated harvest notice, unsupported certificates.
- Merged: buyers overview into Solutions; all enquiries into one form.
- Rewritten: page titles and descriptions, headings, certification wording, traceability, label checks.

## 8. Navigation

Five items, with drop-downs for the sections that have pages below them, and a permanent "Request a Quote" button. The Studio and the ORZETA website are now linked where they are useful instead of in the top bar. Search covers the new pages. The menu works with the keyboard, closes with Escape and returns the focus.

## 9. UI and UX

New fonts (Manrope for text, Playfair Display for headings; Arabic keeps its own fonts), smaller headings, larger labels, normal scrolling, all text visible without animation, a comparison table on Solutions and on Bulk, and a Contact page that opens with the form.

## 10. Purchasing

One form with six needs: bulk, private label, ORZETA, distribution, sample, general. It asks only what each need requires. A grade or format chosen on another page arrives already filled in. The confirmation and reference appear only when the backend has accepted the request.

## 11. Studio

Presented as one of three ways to start a private label, beside "get a quote first" and "use your own artwork", with a nine-step process. Automatic checks are described as a first help, to be confirmed by a person. The Studio application itself was not changed.

## 12. Frontend architecture

One shared form, one proof table, one set of export facts and one font file, used by every page. Scroll library and unused components removed. In files already under version control: about 2,700 lines added and 6,300 removed; new files are extra.

## 13. Backend architecture

The enquiry service accepts sample and general requests, and no longer requires bulk-only details from other buyers. No database change.

## 14. Translations

All new and corrected texts exist in 13 languages, and the build fails if one is missing. They have not been reviewed by native speakers.

## 15. Accessibility

Contrast, heading order, form errors linked to their fields, focus moved to the first error, table titles for screen readers, right-to-left layout. Not tested with a real screen reader.

## 16. SEO

New titles and descriptions, permanent redirects, updated sitemap sources, `llms.txt` and structured data with the 2006 founding date. The Studio and the API are excluded from crawling.

## 17. Security

`npm audit` reports 0 vulnerabilities in both projects. Reviewed by reading the code: each company sees only its own designs and files, uploads are checked by content, unsafe SVG files are refused, login and enquiry requests are limited, and session cookies cannot be read by scripts. No secret was found in Git or in the browser files. This was not a penetration test.

## 18. Performance (Lighthouse, production build, on this computer)

| Page | Performance before | After | Main content before | After |
|---|---:|---:|---:|---:|
| Home, mobile | 78 | 99 | 5.7 s | 2.1 s |
| Home, desktop | 97 | 99 | – | 0.9 s |
| Bulk, mobile | 97 | 99 | 2.6 s | 1.6 s |
| Bulk, desktop | 99 | 100 | – | 0.6 s |
| Private label, mobile | 99 | 100 | – | 1.4 s |
| Private label, desktop | 100 | 100 | – | 0.4 s |
| Arabic home, mobile | 83 | 98 | 4.5 s | 2.1 s |
| Arabic home, desktop | 97 | 99 | – | 1.0 s |

"–" means the earlier value was not kept. Layout shift is 0.04 or less. Accessibility, best practices and SEO are 100 on all eight measurements. INP needs real visitors and was not measured; blocking time was 70 ms or less. Expect different numbers on the live host.

## 19–21. Files

- Created: the `solutions` and `global-export` pages, `QuoteSection`, `ProofTable`, `ExportFacts`, `StartPaths`, `lib/fonts.ts`, `e2e/site.spec.ts`, this report. `BulkPrefill` became `QuotePrefill`.
- Modified: home, bulk, packaged, private label, quality, certifications, buyer and contact pages; header, footer, menu, search, routes; `QuoteForm`; all dictionaries and copy files; the styles; `next.config.ts`. Backend: enquiry schema, mailer, enquiry tests, `package.json`.
- Removed: the buyers overview page, `EnquiryForm`, eight `landing` components, `SmoothScroll`, `PageEffects`, `UxEffects`, `ChapterIndex`, `GradeTabs`, `HeroVideo`.

The exact list is `git status` on the branch.

## 22–23. Tests and results

| Test | Result |
|---|---|
| Type check, both projects | Passed |
| ESLint, frontend | 0 errors |
| Production build, frontend | Passed |
| Backend tests | 156 of 156 passed |
| Public site browser tests, desktop and phone (forms, errors, redirects, links, menu, Arabic) | 27 passed; the link check runs once, on desktop |
| Studio browser tests, desktop and phone | 6 of 6 passed, on the test database |

The form tests answer the requests themselves: no enquiry was stored and no email was sent. The new form has therefore not yet been tested against a running backend with real email. All browser tests used Microsoft Edge; Safari and Firefox were not tested.

After the last production build, only comments in two configuration files changed; type check and lint were run again.

## 24. Remaining technical points

- P2: the Studio's welcome text still says "Live compliance checks".
- P2: test on a real iPhone (Safari), on Firefox and with a screen reader.
- P2: one full enquiry on a staging site, to check storage and both emails.
- P3: some older style sheets still contain rules that no page uses.

## 25. To be confirmed by OLIVED management

1. Presence in 40+ countries, 150+ clients, and the export regions named on the site.
2. The exact IOC relation (recognised laboratory, and for which year).
3. ISO 22000 and Halal: certificates, if they exist.
4. FDA registration, and that SGS analyses every product before export.
5. 180 MT a day: tonnes of olives or of oil. Also 3,000 MT a year, 900 t of storage and 1,500 ha.
6. EU Organic and USDA NOP certificate numbers and holder.
7. The share of oil from partner mills, and whether "single-source" can stay.
8. The reply time, "within 24 business hours".
9. Minimum orders, EAN codes, carton and pallet data.
10. A native review of the 13 languages.
11. Oil origin: the site now says the oil comes from all over Tunisia (15 December 2026). Confirm that "single-source", still used on the Company pages, should go, and check the 2026 catalogue PDF.

## 26. Deployment

1. Confirm section 25.
2. Commit and merge both branches.
3. Deploy the backend first. The old backend refuses the new sample and general requests.
4. Deploy the frontend to a preview, send one test enquiry, then publish.
5. To go back, restore the tag `design-b2b-v3` in both projects.

## Scores

These are judgements based on the evidence above, not measurements. Points are held back where facts are unconfirmed or tests are missing.

| Category | Before | Now | What is missing |
|---|---:|---:|---|
| Information architecture | 62 | 92 | Test with real buyers |
| Home page organisation | 65 | 91 | Test with real buyers |
| Content and copywriting | 68 | 86 | Native review, confirmed facts |
| Navigation and discoverability | 64 | 93 | Test with real buyers |
| B2B purchasing experience | 70 | 87 | Minimum orders, EAN and carton data |
| Trust and evidence | 66 | 80 | Certificates and management confirmation |
| Brand clarity | 72 | 89 | Confirmed company facts |
| Conversion architecture | 61 | 90 | Real enquiry data |
| Visual consistency | – | 90 | |
| Interaction quality | – | 91 | |
| Mobile experience | – | 91 | Real devices, Safari |
| Technical architecture | – | 91 | |
| Code maintainability | – | 88 | Old style rules |
| Performance | – | 96 | Measurement on the live host |
| Accessibility | – | 93 | Screen reader test |
| International SEO | – | 91 | Native review |
| Security | – | 90 | Independent test |
| Functional reliability | – | 91 | Full enquiry on staging |

The 95–100 target is reached only for performance. Most of the other gaps need information from OLIVED or tests with real people and devices.
