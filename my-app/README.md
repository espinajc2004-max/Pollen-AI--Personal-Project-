# Pollen: website

The website students use: Next.js 16 (App Router, Cache Components, React Compiler), React 19,
TypeScript and styled-components. It runs on **:3000** and calls the Pollen API (`../back-end`,
:3001) for everything; it has no database and no secrets.

## Run

```bash
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL, default http://localhost:3001
npm run dev                  # http://localhost:3000
npm run build                # production build (also type-checks)
npx biome ci .               # lint + format check, as in CI
npm run format               # fix formatting
```

The API must be running for anything past the landing and sign-in pages.

## Layout

```
src/
  proxy.ts                 sends signed-out visitors to /login and signed-in ones away from it
  app/
    page.tsx, _components/ the landing page
    (auth)/                login, sign up, forgot and reset password, verify email, terms
    (protected)/           dashboard, practice (create, library), notebooks, schedule, profile
    components/            a catalog page for every shared UI component (/components)
  components/ui/           shared UI: actions, data, feedback, forms, media, navigation, overlays, typography
  lib/
    api.ts                 fetch wrapper: sends the session cookie, throws ApiError on non-2xx
    constants.ts           every limit (must match ../back-end/src/common/constants.ts)
    theme.ts, GlobalStyles.tsx, registry.tsx   colours, fonts and the styled-components SSR registry
```

A component only one page uses sits in that page's `_components/` folder; hooks in `_hooks/`.
Forms use react-hook-form with zod schemas; server data uses TanStack Query.

## CI

`.github/workflows/ci.yml` runs `biome ci` and `next build` on every push and pull request. On
`main` it deploys to Vercel once the `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`
repository secrets are set; until then the deploy job skips itself.

Security headers (CSP and others) are set in `next.config.ts`; see `../docs/SECURITY.md`.
