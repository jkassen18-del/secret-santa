# Contributing

## Project setup

- Runtime: Node.js 22 (see `.nvmrc`).
- Package manager: npm.
- Application: Next.js 15 App Router, React 19, TypeScript.
- Deployment: Cloudflare Workers via OpenNext.
- Database: Supabase PostgreSQL using the Postgres.js driver.

Install dependencies with `npm install`, copy `.env.example` to `.env.local`, and set `DATABASE_URL` to the Supabase Session Pooler connection URI before running the app. The canonical initial schema is tracked in `supabase/migrations/20261206121758_secret_santa_initial_schema.sql`; do not use the retired `database/001_initial.sql` setup path.

## Development checks

Run the checks relevant to your change:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

The current CI workflow runs the same checks. Commit the generated `package-lock.json` after the initial dependency installation so CI can move to `npm ci`.

## Branches and commits

- Branch from the latest `main`.
- Use `feature/short-description`, `fix/short-description`, `docs/short-description`, or `chore/short-description`.
- Use Conventional Commits: `type(scope): short description`.
- Keep changes focused and reasonably sized.
- Do not commit `.env` files, database credentials, private keys, participant reveal URLs, or real participant data.

## Database and deployment safety

- Use the Supabase PostgreSQL project configured for the target environment. Keep staging and production data isolated; do not run test draws against production.
- Set `DATABASE_URL` as a protected GitHub Environment secret and as a Cloudflare Worker secret for each deployment environment. Use the Supabase Session Pooler URI supplied by the Supabase dashboard.
- Review every SQL migration before applying it. Keep new, timestamped SQL migrations under `supabase/migrations/`; never edit an already-applied migration.
- Never run local experiments or destructive tests against the production database.
- Do not deploy production from an unreviewed feature branch.
- Production deploys use a `v*` tag or the protected GitHub `production` environment.
- Keep Cloudflare and Supabase credentials in GitHub Environment secrets or the Cloudflare Worker secret store.

## Pull requests

Explain the behaviour changed, why it is needed, and the exact tests run. Include screenshots for meaningful UI changes. Call out database migrations, environment variables, security implications, and deployment/rollback steps.
