# Secret Santa

A lightweight Secret Santa organiser for the Kassen Family. Organisers create draws, choose random or manually assigned matches, and share a participant link. Each participant gets a unique, bookmarkable reveal URL.

## Stack

- Next.js 15 App Router, React 19 and TypeScript
- Cloudflare Workers using OpenNext
- Neon serverless PostgreSQL
- Tailwind CSS 4
- Zod request validation and bcrypt password hashing

## Features

- First-admin setup at `/admin/setup`; the bootstrap flow closes after the first administrator is created.
- Admin sign-in, database-backed sessions, HttpOnly cookies and logout.
- Draw creation with 2–100 participants.
- Random assignments with no self-draws, or manually selected giver-to-recipient matches.
- Database uniqueness and check constraints for one giver and one receiver per participant.
- Shared list page at `/s/{public-slug}`, name selection and a unique reveal URL for each participant.
- Re-openable reveal links, admin assignment view, random regeneration and link revocation.
- Login attempt throttling and same-origin checks for state-changing requests.

## Local development

Requirements: Node.js 22, npm and a Neon PostgreSQL database (or compatible PostgreSQL).

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and set `DATABASE_URL`. Keep the connection string private.

3. Apply `database/001_initial.sql` to the target database using the Neon SQL Editor or a trusted PostgreSQL client. Apply it once per environment. Do not point local experiments at the production database.

4. Start the app:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) and create the first administrator at `/admin/setup`.

Checks:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Neon

The app reads the server-only `DATABASE_URL` variable. Use a separate Neon branch for staging and production. Use the production branch for production, and create a staging branch before enabling staging deployments. Never reuse the production connection string in staging.

## Cloudflare deployment

- Production Worker: `secret-santa` → `santa.kassenfamily.space`
- Staging Worker: `secret-santa-staging` → `santa-staging.kassenfamily.space`

The corresponding Wrangler configurations are `wrangler.jsonc` and `wrangler.staging.jsonc`. Both require the `nodejs_compat` flag and a Worker secret named `DATABASE_URL`.

Before the first deployment, create the Worker secret in Cloudflare or run the deployment once and let the workflow add it immediately afterward. The workflow updates the Worker secret from the protected GitHub Environment after deployment.

## GitHub Actions setup

Create GitHub Environments named `staging` and `production`. Add these secrets to each environment:

- `CLOUDFLARE_API_TOKEN` — scoped to Workers Scripts: Edit and the account permissions Wrangler requires.
- `CLOUDFLARE_ACCOUNT_ID`
- `DATABASE_URL` — the matching Neon branch connection string.

Require reviewers for the production environment. Staging deploys from `main`; production deploys from a `v*` tag or manual dispatch. The production database schema must be applied before the first production deployment.

## Privacy limitation

There are no participant accounts by design. Anyone with the shared list URL can choose any participant's name and open that participant's reveal. Individual reveal URLs are unique and can be bookmarked, but the name picker is not identity verification. Share the list link only with the intended group. If confidentiality against other link holders is required, add a participant PIN/claim flow or distribute individual reveal links out-of-band.

## Security notes

- Admin session tokens are cryptographically random, stored as SHA-256 hashes and sent in HttpOnly, SameSite=Lax cookies. Production cookies are Secure.
- Passwords are hashed with bcryptjs.
- Admin queries are scoped to the authenticated administrator.
- Reveal responses are not cached. Revoking a draw disables its public link and all participant reveal links.
- The application does not store participant email addresses, postal addresses or gift preferences.
- Back up the Neon database and test a restore before relying on it for an important draw.

## Validation status

The repository was authored through GitHub's repository API in this session. No local shell, package installation, browser, Neon connection or Cloudflare account operation was available. Typecheck, lint, tests, build, migration execution, actionlint, deployment and browser checks have **not** been run here.

There is intentionally no generated npm lockfile in this commit. Run `npm install` locally, review and commit the generated `package-lock.json`, then switch CI installs to `npm ci` for reproducible dependency resolution before production use.
