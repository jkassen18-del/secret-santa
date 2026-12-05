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
- A unique private reveal URL for each participant; organisers can copy each person’s link from the draw details page.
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

The corresponding Wrangler configurations are `wrangler.jsonc` and `wrangler.staging.jsonc`. Each config explicitly registers its own Cloudflare Custom Domain: `santa.kassenfamily.space` for production and `santa-staging.kassenfamily.space` for staging. Both require the `nodejs_compat` flag and a Worker secret named `DATABASE_URL`. Cloudflare creates DNS and certificates for those exact hostnames; Custom Domains are not wildcard registrations, so any additional hostname must be added explicitly to the relevant Wrangler config and point to the intended Worker.

The deployment workflow creates or updates the Worker, then applies the matching `DATABASE_URL` secret from the protected GitHub Environment and waits for the public URL to return HTTP 200. The secret update itself publishes a new Worker version, so the URL check runs only after the secret is applied.

## GitHub Actions setup

Create GitHub Environments named `staging` and `production`. Add these secrets to each environment:

- `CLOUDFLARE_API_TOKEN` — scoped to Workers Scripts: Edit and the account permissions Wrangler requires.
- `CLOUDFLARE_ACCOUNT_ID`
- `DATABASE_URL` — the matching Neon branch connection string.

Run staging manually from Actions → Deploy staging → Run workflow. It always checks out the latest `main`, builds the Worker, deploys it, applies the staging database secret and verifies `https://santa-staging.kassenfamily.space`. The workflow run and staging environment link show the deployment result. Production is also manual from Actions → Deploy production; configure required reviewers on the GitHub `production` environment. It deploys to `https://santa.kassenfamily.space`. The production database schema must be applied before the first production deployment.

## Participant privacy

There are no participant accounts by design. Each participant receives a unique, unguessable reveal URL that opens only their own assignment. Organisers should copy the link beside each participant on the draw details page and send it directly to that person. Do not share the organiser page or another participant's reveal URL. Anyone who obtains a participant's private URL can view that assignment, so treat links like passwords.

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
