# Shivaar | शिवार

Multilingual Farm Operating System research prototype: https://www.myshivaar.com

## Current scope (v0.3)

- English-default mobile-first navigation with Marathi and Hindi translations. The language preference is stored locally on the visitor's device. Additional languages can be added to the locale dictionaries.
- One illustrative, unverified farm mechanisation listing. No eligibility or deadline claims.
- Session-only saved scheme and printable document readiness checklist.
- Feedback question preview; no submission or storage.
- No personal data collection, authentication, database or administrative interface.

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

The UI uses locale dictionaries keyed by message ID. Government scheme translations should use a separate per-language translation table with locale, source revision and review status; do not automatically publish machine-translated eligibility, deadlines or document requirements. The current catalogue is illustrative only.
