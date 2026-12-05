# Contributing

## Project setup

- Runtime: Node.js 22 (see `.nvmrc`).
- Package manager: npm.
- Application: Next.js 15 App Router, React 19, TypeScript.
- Deployment: Cloudflare Workers via OpenNext.
- Database: Neon PostgreSQL.

Install dependencies with `npm install`, copy `.env.example` to `.env.local`, configure a non-production `DATABASE_URL`, and apply `database/001_initial.sql` to that development database before running the app.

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

- Treat production and staging as separate Neon branches.
- Review every SQL migration before applying it.
- Never run local experiments or destructive tests against the production branch.
- Do not deploy production from an unreviewed feature branch.
- Production deploys use a `v*` tag or the protected GitHub `production` environment.
- Keep Cloudflare and Neon credentials in GitHub Environment secrets or the Cloudflare Worker secret store.

## Pull requests

Explain the behaviour changed, why it is needed, and the exact tests run. Include screenshots for meaningful UI changes. Call out database migrations, environment variables, security implications, and deployment/rollback steps.
