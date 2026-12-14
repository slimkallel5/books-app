# AGENTS.md

Repository knowledge for **Maktaba – The Digital Library** (`/workspace/project/books-app`).

## What this is
Full-stack digital library: responsive **web** (React+Vite), **Expo** mobile app, and an
Express+TypeScript REST **API** over PostgreSQL. The web UI replicates the design tokens,
components and animations of the source template `Maktaba – The Digital Library (1).html`.

## Layout
- `apps/api` — Express + TS (ESM; tsconfig `module: ESNext`, `moduleResolution: Bundler`).
  Routers: `/featured`, `/auth`, `/books`, `/categories`, `/i18n`, `/orders` under `/api/v1`
  (plus `/health`). `src/app.ts` exports `createApp()`.
- `apps/web` — React + TS + Vite. Pages: Home, Admin, AdminLogin. Components under `src/components`.
- `apps/mobile` — Expo Router app.
- `packages/shared` — zod schemas, domain types, i18n dictionaries (`MESSAGES`), `formatMoney`, constants.
- `packages/ui-tokens` — design tokens shared by web and mobile.

## Key conventions
- **Money is stored as integer millimes** (1 TND = 1000 millimes). Format with `formatMoney`.
- Book listing `sort=price_asc|price_desc` sorts on the **discounted** final price
  (`round(price_millimes * (100 - discount_pct) / 100.0)`), matching the API's `finalPriceMillimes`.
- Auth login returns `{ token, user }` (not `accessToken`). Admin-only routes require `requireAuth` + `requireAdmin`.
- Access tokens last `JWT_ACCESS_TTL` seconds (default `43200` = 12 h; there is no refresh
  endpoint yet). `requireAuth` answers `401` with `TOKEN_EXPIRED` or `TOKEN_INVALID`; the web
  client drops the stored session on any authenticated `401` (`setUnauthorizedHandler` in
  `main.tsx`) and `RequireAdmin` rejects a token whose `exp` already passed; both land on
  `/admin/login` with no error banner, so auth failures must never be rendered as errors.
  The admin book draft (tab, form, editing row) is mirrored to `sessionStorage` by
  `useAdminDraft`; a token-expiry redirect keeps it so signing in restores the form, while an
  explicit logout clears it. Picked `File` objects are never persisted.
- Order list items expose `name` and `totalMillimes` (not `customerName`/`totalDisplay`).
- Books carry `isArabic` (DB `is_arabic`, default `false`). When true, the web/mobile card
  renders `dir="rtl"` and the 3D reader adds `.book.rtl` to mirror the leaf geometry
  (spine on the right) and reverse click/drag/arrow navigation; page text reads right-to-left.
  The admin book form exposes it as an "Arabic book (right-to-left)" toggle.
- Validation failures return `400` with `error.details` shaped `{ field: [messages] }`
  (`formatZodError`). The web `ApiError` keeps that payload in `details` and `describe()`
  flattens it into one line; the admin book form renders each message under its field.
  Book slugs must match `SLUG_PATTERN` — the form derives/normalises them with `slugify`,
  which transliterates Arabic (and Arabic-Indic digits) so Arabic titles do not collapse to
  their bare digits. A duplicate slug answers `409 CONFLICT` with `details.slug`.
- Seed: categories `g1`–`g6`; book slugs `maths-1`…`maths-6`, `language-1`…`language-6`;
  coupons `MAKTABA15` (15%), `WELCOME10` (10%); `FEATURED_INDICES = [10,0,8,4]`.
- Env loaded by `apps/api/src/config/env.ts` from the repo-root `.env` (path `../../../../.env`).
- DB helpers: `db/migrate.ts` (schema_migrations), `db/reset.ts` (`resetSchema()`), `db/seed.ts`, `db/seed-data.ts`.

## Commands
- `npm run db:setup` — create role + app/test DBs, fix ownership, migrate, seed (one-shot; `scripts/setup-db.sh`)
- `npm run db:teardown` — drop app/test DBs and role (`scripts/teardown-db.sh`; `KEEP_ROLE=1` keeps the role)
- `npm run db:migrate` / `db:seed` / `db:reset`
- `npm run dev:api` (port 4000), `npm run dev:web` (port 5173), `npm run mobile` (Expo)
- `npm run build` (shared → api → web)
- `npm run typecheck` — api uses `tsconfig.test.json` (includes `tests/`); build uses `tsconfig.json` (`rootDir: src`).
- `npm run lint` — ESLint flat config at repo root (`eslint.config.mjs`).
- `npm test` — api (Vitest+Supertest, real test DB via `TEST_DATABASE_URL`) and web (Vitest + Testing Library).
- `npm run check` — typecheck + lint + test.

## Notes
- API tests hit a real PostgreSQL database (`TEST_DATABASE_URL`, e.g. `maktaba_test`); no mocks.
- `apps/api/tests/setup.ts` seeds/uses the test DB; `vitest.config.ts` loads it.
- The original template (`Maktaba – The Digital Library (1).html`) has **no load/entrance
  animation**: its only keyframes are `bump` and `pop` (both interaction-driven), plus CSS transitions
  and JS "fly" moves. Both keyframes and every transition are ported into
  `packages/ui-tokens/src/styles.css`.
- Template `(4)` adds the missing load animation: a Three.js + GSAP intro overlay (`#intro`, `#cv3`,
  `#sk`) where pages swirl into a book, the room lights up and the child sleeps/wakes. It runs for
  ~13.6 s or until "Skip", then fades out. Ported to `apps/web/src/components/IntroAnimation.tsx` and
  `apps/web/src/lib/introScene.ts`; the child/hand cut-outs are in `apps/web/src/assets/intro/`.
  It only mounts on the initial `/` load, honours `prefers-reduced-motion`, is skipped in Vitest, and
  must not call `renderer.forceContextLoss()` (StrictMode remounts on the same canvas).
- If the shelf looks empty on first paint, that is the API not having responded yet (the template had
  books hard-coded); it is not a missing animation import.
- Home order is Catalogue (`#catalogue`) then Best sellers (`#feat`). A shelf spine click clears
  search/sort, sets the `#lv` level filter, and flies the spine to that select
  (`flyBookToTarget`); catalogue cards then stagger in with `card-in`. Keep `Spine` module-level so
  the imperative `bk-picked` class survives re-renders.
- The page surface uses `--bg-gradient` (the same parchment gradient as the 3D `.room` shelf).
  Catalogue covers are `BookCover` (CSS 3D spine/pages/cover); the shelf tooltip intentionally shows
  only the level because a spine is a level filter, not a book.

## Book assets (covers + PDF editions)
- `books.cover_url`, `books.back_cover_url` (migration `004_book_back_cover.sql`)
  and `books.pdf_url` (migration `002_book_assets.sql`) hold `/uploads/...` paths.
  Uploaded files live under `apps/api/uploads/{covers,pdfs}` (gitignored) and are
  served statically at `/uploads`; override with `UPLOAD_DIR`.
- Admin-only multipart endpoints: `POST /api/v1/books/:id/cover` (field `cover`),
  `POST /api/v1/books/:id/back-cover` (field `backCover`) and
  `POST /api/v1/books/:id/pdf` (field `pdf`). Covers and back covers accept
  JPEG/PNG/WebP/GIF/AVIF up to 8 MB; PDFs are `application/pdf` up to 50 MB.
  `DELETE` on the same paths clears the column and removes the file. File bytes
  are checked against the declared type.
- The web admin saves the book first, then uploads the selected files. The web
  reader lazy-loads `pdfjs-dist` and its worker (`?url`) and renders pages into
  A3-proportioned leaves (`--page-ratio: 1.4142`); text pages remain the fallback,
  and an uploaded back cover becomes the final leaf. The catalogue's quick-view
  button opens this reader modal. The reader fits the spread to the viewport
  and offers a browser-fullscreen toggle; page typography scales with `--W`
  without a max cap. In fullscreen the whole book (closed cover, open spread
  and back cover) zooms to roughly fill the screen width, the overlay scrolls
  vertically, and the toolbar stays sticky. The zoomed cover's title block is
  centred so it stays visible above the fold.
  Mobile shows uploaded covers and opens the PDF through `expo-linking`.
- Admin orders expose a customer-details dialog (`viewCustomer`) with contact
  details and the order summary.
