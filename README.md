# cafe neko

tiny desktop isometric cat cafe game i'm building with next.js, drizzle, better auth, and postgres 18. still pretty early right now — you can make an account (email + username + password), open up the starter sakura alley room, move/rotate/store furniture and save it to postgres, mess with the day/night clock, and toggle bgm/sfx.

only works on desktop screens (1024px or wider), anything smaller gets blocked.

needs node 22+, pnpm (via corepack), and docker or a local postgres 18 install.

## how to run it locally

```bash
cp .env.example .env
# put a random hex string in BETTER_AUTH_SECRET (openssl rand -hex 32)

corepack pnpm db:start
corepack pnpm install
corepack pnpm db:migrate
corepack pnpm dev
```

then go to http://localhost:3000.

## useful scripts

- corepack pnpm dev (run the app)
- corepack pnpm build (production build)
- corepack pnpm test (game-engine tests)
- corepack pnpm test:integration (postgres persistence test)
- corepack pnpm lint / corepack pnpm typecheck
- corepack pnpm db:migrate / corepack pnpm db:studio

## folders

- apps/web: next.js frontend, auth routes, isometric cafe stage, bundled assets
- packages/shared: zod schemas and starter furniture catalog
- packages/db: drizzle schema, sql migrations, and queries
- packages/game-engine: isometric grid math, collisions, and day clock
- packages/assets: asset path helpers and day-phase lighting tints
