# Shivaar | शिवार

Multilingual Farm Operating System research prototype: https://www.myshivaar.com

## Current scope (v0.4, source committed)

- English-default mobile-first navigation with Marathi and Hindi translations. The language preference is stored locally on the visitor's device. Additional languages can be added to the locale dictionaries.
- One illustrative, unverified farm mechanisation listing. No eligibility or deadline claims.
- Session-only saved scheme and printable document readiness checklist.
- Feedback question preview; no submission or storage.
- Read-only catalogue endpoint and reviewed-language catalogue UI implemented; live database connection and deployment not yet verified.
- No personal data collection, authentication or administrative interface.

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
