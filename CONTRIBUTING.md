# Contributing

## Project setup

- Runtime: Node.js 22 (see `.nvmrc`).
- Package manager: npm.
- Application: Next.js 15 App Router, React 19, TypeScript.
- Deployment: Cloudflare Workers via OpenNext.
- Database: Cloudflare D1 (SQLite) via the `DB` Worker binding.

Install dependencies with `npm install`. Create the local database with `npx wrangler d1 execute DB --local --file migrations/0001_initial_schema.sql`. The schema lives in `migrations/`.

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

- Staging and production use separate D1 databases. Do not run test draws against production.
- Deploy workflows need only `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as protected GitHub Environment secrets.
- Review every SQL migration before applying it. Keep new, numbered SQL migrations under `migrations/`; never edit an already-applied migration.
- Never run local experiments or destructive tests against the production database.
- Do not deploy production from an unreviewed feature branch.
- Production deploys use a `v*` tag or the protected GitHub `production` environment.
- Keep Cloudflare credentials in GitHub Environment secrets.

## Pull requests

Explain the behaviour changed, why it is needed, and the exact tests run. Include screenshots for meaningful UI changes. Call out database migrations, environment variables, security implications, and deployment/rollback steps.
