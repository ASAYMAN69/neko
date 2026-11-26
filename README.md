# Café Neko

Desktop-only cozy isometric cat café web app built with Next.js App Router, Drizzle ORM, Better Auth, and PostgreSQL 18.

## What Works Today

- **Account auth**: Sign up with unique email, unique username, and password, or sign in with email or username via Better Auth.
- **Starter Sakura Alley café**: Renders an interactive 10×10 isometric café floor with day/night window lighting and a pettable mascot cat.
- **Decorate Mode & persistence**: Place furniture from your starter storage, rotate items, store placed pieces back into inventory, compute live charm score, and save layouts to PostgreSQL (with server-side bounds, collision, and inventory ownership checks).
- **Day/night clock & audio**: Adjustable simulation clock (`Pause`, `1×`, `2×`, `4×`) and toggleable BGM/SFX audio controls.

## Prerequisites

- **Node.js** `>=22.0.0`
- **pnpm** (via `corepack enable`)
- **Docker** (uses `docker-compose.yml`) or a local **PostgreSQL 18** instance

## Quickstart

```bash
cp .env.example .env
# set BETTER_AUTH_SECRET in .env (e.g. openssl rand -hex 32)

corepack pnpm db:start
corepack pnpm install
corepack pnpm db:migrate
corepack pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in a desktop browser (`>= 1024px` wide).

## Scripts

| Command | Description |
| --- | --- |
| `corepack pnpm dev` | Start development servers via Turborepo |
| `corepack pnpm build` | Build all packages and the Next.js app |
| `corepack pnpm typecheck` | Run TypeScript typechecking across workspaces |
| `corepack pnpm test` | Run unit test suites (Vitest) |
| `corepack pnpm test:integration` | Run PostgreSQL integration tests |
| `corepack pnpm lint` | Run ESLint across workspaces |
| `corepack pnpm db:start` | Start local PostgreSQL 18 (local cluster script or Docker Compose) |
| `corepack pnpm db:stop` | Stop the local PostgreSQL instance |
| `corepack pnpm db:migrate` | Apply Drizzle SQL migrations to PostgreSQL |
| `corepack pnpm db:push` | Push Drizzle schema directly during prototyping |
| `corepack pnpm db:studio` | Open Drizzle Studio |

## Workspaces

- `apps/web` — Next.js App Router frontend, Better Auth endpoints, isometric café canvas, and bundled assets (`public/assets/`)
- `packages/shared` — Shared domain constants, furniture/location catalogs, and Zod schemas
- `packages/db` — Drizzle ORM client, PostgreSQL schema, SQL migrations, and transactional queries
- `packages/game-engine` — Pure TypeScript isometric projection/placement logic and day clock
- `packages/assets` — Typed asset path helpers and day-phase lighting tints
