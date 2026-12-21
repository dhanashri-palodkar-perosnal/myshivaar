# Shivaar | शिवार

Multilingual Farm Operating System research prototype: https://www.myshivaar.com

## Current scope (v0.6, source committed)

- English-default mobile-first navigation with Marathi and Hindi translations. The language preference is stored locally on the visitor's device. Additional languages can be added to the locale dictionaries.
- Unified multilingual discovery catalogue: government schemes, seeds, soil inputs, machinery, irrigation and farm services. Non-scheme categories are static educational guides, not verified supplier listings, inventory, pricing or transactional commerce.
- One illustrative, unverified farm mechanisation listing, separated from the verified catalogue. No eligibility or deadline claims.
- Session-only saved scheme and printable document readiness checklist.
- Feedback question preview; no submission or storage.
- Read-only catalogue endpoint and reviewed-language catalogue UI implemented; live database connection and deployment not yet verified.
- Optional email magic-link registration, sign-in and sign-out UI; disabled by default pending owner configuration and end-to-end testing.
- No farm profile persistence, private checklist sync, or administrative interface.

## Development

Node.js 20.9+; run `npm install`, `npm run dev`, and `npm run build`.
Vercel hosts the site; Cloudflare manages domain DNS.

## Before a farmer pilot

1. Verify one scheme against a current official source and record review date, benefit, eligibility, deadlines, documents and prior-approval requirements.
2. Review Marathi and Hindi copy with native-speaking farmers; test low-bandwidth mobile use and accessibility.
3. Test with consent and no unnecessary personal data. Keep research records private.
4. Before persistent accounts or feedback, configure authentication, server-side authorization, deny-by-default database policies, consent and deletion, rate limiting, audit logs and security tests.
5. Review dependencies, enable CI, and confirm production build and deployment.

No license has been selected. Public source visibility alone does not confer an open-source license. See SECURITY.md. Do not upload private farmer information, research transcripts or secrets.

## Localization

The UI uses locale dictionaries keyed by message ID. Government scheme translations should use a separate per-language translation table with locale, source revision and review status; do not automatically publish machine-translated eligibility, deadlines or document requirements. The practice listing remains illustrative; the verified catalogue stays empty until approved database records are available.

## Database setup (owner-only, one consolidated session)

1. In Supabase SQL Editor, run [the catalogue migration](supabase/migrations/202612200001_catalogue.sql). It preserves the known initial schema and supports either state of the previously proposed multilingual migration. Review any unexpected schema changes first. Do not run the earlier ad hoc scripts afterward.
2. Run [the rollback-only RLS smoke test](supabase/tests/catalogue_access.sql). It uses synthetic records and must end with ROLLBACK. If it fails, stop and investigate before publishing.
3. In Vercel project environment variables set `SUPABASE_URL` to the project HTTPS URL and `SUPABASE_PUBLISHABLE_KEY` to the new-format publishable key (sb_publishable_...). Never use a service-role or secret key. Redeploy.
4. Open `/api/catalogue`. Expected: {"status":"ready","schemes":[]} until reviewed content exists. A not_configured or unavailable response is not a successful connection.
5. Review the first [scheme research draft](research/schemes/state-agriculture-mechanization.md). Do not publish it until its outstanding questions and language reviews are resolved.

The API requests explicit columns and uses the anonymous publishable key. Database policies hide drafts and translations that do not match the current source revision. The API additionally requires an English translation and a dated HTTPS source. The pilot query is capped at 100 records; pagination and rate limiting remain future work. Scheme/document edits invalidate translations; source-only edits require manual re-review until the source revision workflow is expanded. No admin writes are exposed.

## Checks

Run `node --test tests/*.test.mjs`, `npm run build`, and `npm audit --audit-level=high`. The GitHub Actions workflow runs these checks on pushes and PRs. A committed workflow is not evidence that checks passed. Dependency lockfile, branch protection and full end-to-end tests remain pending.

## Enable pilot authentication (after catalogue setup)

1. In Supabase Authentication, configure the email provider and Site URL as https://www.myshivaar.com. Allow the exact redirect URL https://www.myshivaar.com/?account=1. Keep wildcard redirects out of production.
2. Review the magic-link email template (confirmation URL, not a standalone OTP), email delivery limits, SMTP settings, abuse protection and authentication rate limits. The built-in email service may restrict recipients; use authorized test addresses only until delivery is configured.
3. Keep public signup disabled in Supabase until pilot consent, privacy notice, account deletion/support process and signup abuse controls are approved. The frontend feature flag alone is not a security boundary; the publishable key is public. Enable signup only when intentionally opening registration.
4. Set `SHIVAAR_AUTH_ENABLED=true` in Vercel production after the above, with the existing `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` values. Redeploy. Preview hosts do not initiate login. No service-role or secret key is required.
5. Test sign-up consent, email delivery, same-browser PKCE callback, returning login, logout, expired link, wrong browser and disabled-state handling. Do not use real farmer accounts until testing passes.

The SDK manages browser session persistence and PKCE. No authorization decision is made from client session state; it is used only to render the account UI. No private account-data API exists yet. Future private tables require server-side verified identity, RLS and cross-account isolation tests. Browser token storage is exposed to XSS risk; a restrictive CSP and server-side session architecture should be reviewed before expanding sensitive functionality. No email addresses or tokens are logged by Shivaar application code. Sign-out is local to the current browser session.

## Catalogue expansion (v0.6)

The homepage and Catalogue tab use a shared multilingual category directory. Search matches category names, descriptions and guide topics in all three languages; within Government schemes, search uses the reviewed database catalogue. Non-scheme categories are educational only. No supplier, inventory, checkout, booking or payment integrations exist. The subsidy-first research pilot remains the first validation milestone. Before actual marketplace listings, agree on supplier verification, catalogue schema, provenance, pricing freshness, commercial terms and privacy controls. Browser rendering and language quality require validation.

## Government scheme discovery (v0.7)

14 real government programme references are available in the static public directory (lib/government-references.mjs), with English, Marathi and Hindi summaries, source URLs, source-check dates and category/coverage filters. Maharashtra portal scope indicates a Maharashtra source, not necessarily state-only funding. Six records reference detailed official pages or guidance; eight are directory-level references (including the Ambedkar page whose details were not available). This is separate from the database-backed, formally reviewed catalogue. No open enrollment, approval, complete eligibility or document list is asserted. Local-language summaries require review. Source dates indicate research date, not live status. No live government API or automatic sync is configured. Replace static references with reviewed records after database setup and review, and recheck official sources before expanding eligibility and document guidance.

## Daily source checks and document checklists (v0.8)

The Daily government source check workflow is scheduled for 00:30 UTC (06:00 IST) and supports manual runs. It checks two public MahaDBT scheme pages, respects robots restrictions, rejects redirects and oversized responses, fingerprints the notice and scheme sections, and discovers public scheme links. It stores only timestamps, fingerprints, status and scheme reference IDs, not page text or applicant data. A failed/blocked fetch preserves the last success. First baseline and changes require review; the flag remains set until a reviewer explicitly reconciles the source and clears it. No automated publication of changed eligibility, amounts or documents. Review source terms before broader ingestion. GitHub scheduling may be delayed or disabled after inactivity; repository write permission and successful runs must be confirmed. The public status API reads the metadata independently of Vercel deployment. A failed push or missing run must not be interpreted as a successful check.

Micro-irrigation and state mechanisation have source-based checklists organized by preparation, conditional requirements, pre-sanction and post-purchase. Checkboxes are session-only, copy produces a generic list, and no documents or identifiers are collected. Local-language review and confirmation of exact stages remain outstanding. Other schemes explicitly indicate that their document lists are not reviewed. This is a two-source monitoring pilot, not daily coverage of all 14 programmes.

## v0.9 — document acquisition and monitoring expansion

Five schemes now have source-based checklists: PDMC, state mechanisation, SMAM, Bhausaheb Fundkar orchard, and Birsa Munda. Direct official references for orchard and Birsa replace generic directory links. Document acquisition guidance links to Digital Satbara and Aaple Sarkar; fees may apply on official portals. Native sharing sends a generic checklist, not personal progress, and falls back to clipboard. Local-language and component-specific review remain required. The daily monitor now attempts five pages; parser accepts normalized English or Marathi headings, requires scheme identity and ordered substantive sections, and rejects empty/login pages. Python regression tests run in CI. Prior runs retrieved HTML but failed validation; successful ingestion is not assumed. No automatic change publication, no full-catalogue coverage, no government API agreement.
