# Secret Santa

A lightweight Secret Santa organiser for the Kassen Family. Organisers create draws, choose random or manually assigned matches, and share a participant link. Each participant gets a unique, bookmarkable reveal URL.

## Stack

- Next.js 15 App Router, React 19 and TypeScript
- Cloudflare Workers using OpenNext
- Supabase PostgreSQL (Postgres.js driver)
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

## Supabase setup

The application uses a server-side PostgreSQL connection. It does not use Supabase Auth; the existing organiser login and session system remains in place.

1. Open the [Kassen Family Supabase project](https://supabase.com/dashboard/project/tiwfsbkorlxlctwquyza).
2. Open **Connect** and choose **Session pooler**. Copy the complete connection URI and replace its password placeholder. Do not construct the pooler hostname manually.
3. Set the resulting URI as `DATABASE_URL` in `.env.local` for local development.
4. The initial schema is tracked in `supabase/migrations/20261206121758_secret_santa_initial_schema.sql`. It has already been applied to the connected Supabase project.
5. Keep the database password and full connection URI out of source control. The application uses the server-side connection only.

The tables have Row Level Security enabled and direct access is revoked from the `anon` and `authenticated` roles. The application connects through the trusted server-side database connection, not a browser key.

## Local development

Requirements: Node.js 22 and npm.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and set `DATABASE_URL` to the Supabase Session Pooler URI.
3. Start the app:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) and create the first administrator at `/admin/setup`.

Checks:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Cloudflare deployment

- Production Worker: `secret-santa` → `secret-santa.kassenfamily.space` (alias: `santa.kassenfamily.space`)
- Staging Worker: `secret-santa-staging` → `santa-staging.kassenfamily.space`

The corresponding Wrangler configurations are `wrangler.jsonc` and `wrangler.staging.jsonc`. Each config explicitly registers its own Cloudflare Custom Domain. Both require the `nodejs_compat` flag and a Worker secret named `DATABASE_URL`.

The deployment workflows update the Worker secret from the matching protected GitHub Environment and wait for the public URL to return HTTP 200.

## GitHub Actions setup

Create GitHub Environments named `staging` and `production`. Add these secrets to each environment:

- `CLOUDFLARE_API_TOKEN` — scoped to Workers Scripts: Edit and the account permissions Wrangler requires.
- `CLOUDFLARE_ACCOUNT_ID`
- `DATABASE_URL` — the Supabase Session Pooler URI for the environment.

Both environments can initially point to the same Supabase project, but a separate Supabase project or isolated database is preferable for staging before real participants use production. Do not run test draws against a production database.

After a pull request is merged into `main`, the `Release` workflow runs typecheck, lint, unit tests and the Cloudflare Worker build. If all checks pass, it automatically creates the next numbered GitHub Release and attaches the exact prebuilt Worker artifact plus its SHA-256 checksum. You do not create or name releases.

To deploy, open Actions and run **Deploy to staging** or **Deploy to production**. Neither workflow asks for a release tag: it resolves the latest published release automatically and deploys that exact artifact. The job then pauses at the matching GitHub Environment approval gate. Configure required reviewers on the `staging` and `production` environments if you want the **Review deployments** approval step. Staging deploys to `santa-staging.kassenfamily.space`; production deploys to `secret-santa.kassenfamily.space` (alias: `santa.kassenfamily.space`).

## Participant privacy

There are no participant accounts by design. Each participant receives a unique, unguessable reveal URL that opens only their own assignment. Organisers should copy the link beside each participant on the draw details page and send it directly to that person. Do not share the organiser page or another participant's reveal URL. Anyone who obtains a participant's private URL can view that assignment, so treat links like passwords.

## Security notes

- Admin session tokens are cryptographically random, stored as SHA-256 hashes and sent in HttpOnly, SameSite=Lax cookies. Production cookies are Secure.
- Passwords are hashed with bcryptjs.
- Admin queries are scoped to the authenticated administrator.
- Reveal responses are not cached. Revoking a draw disables its public link and all participant reveal links.
- The application does not store participant email addresses, postal addresses or gift preferences.
- The Supabase tables have RLS enabled and are not directly accessible to anonymous or authenticated browser roles.

## Validation status

The Supabase schema is tracked in the repository and has been applied to the connected Supabase project. Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` before merging changes. Confirm that the staging and production GitHub Environments each have the intended `DATABASE_URL` secret before deployment.
