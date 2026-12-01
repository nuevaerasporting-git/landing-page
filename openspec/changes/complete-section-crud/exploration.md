## Exploration: Complete section CRUD assembly from `feat/*` branches

Change name: `complete-section-crud`. Scope: map all four local `feat/*` branches and define what assembling the "complete CRUD" on `develop` means.

### Current State

`develop` is `e88d226` ("feat: implementar CRUD de noticias"). No merge, rebase, branch deletion, code change or commit was performed during this exploration; branch merges were simulated read-only with `git merge-tree`.

Verified tree comparisons (two-dot, final tree vs `develop`, not commit subjects):

| Branch (SHA) | Ahead / behind `develop` | Tree diff vs `develop` | Work already in `develop`? |
| --- | --- | --- | --- |
| `feat/asociarse-section` (`9cbdd13`) | 3 / 1 | 4 files: A `src/features/content/actions/associate.ts`, A `src/features/content/components/landing/associate-form/associate-form.md`, A `src/features/content/components/landing/associate-form/index.tsx`, M `src/features/content/components/landing/membership-section.tsx` | News CRUD portion yes (`git diff 9cbdd13 develop -- src/features/content/actions/news.ts src/features/content/repositories/news.ts src/features/content/services/news.ts` is empty); associate form no |
| `feat/crud-actividades` (`e88d226`) | 0 / 0 | none (identical tree) | Yes — this local branch was moved to the `develop` SHA; it contains no activities work |
| `feat/crud-noticias` (`e88d226`) | 0 / 0 | none (identical tree) | Yes — identical to `develop` |
| `feat/crud-sponsors` (`e68c736`) | 1 / 1 | 50 files: 13 M, 14 A, 23 D (`1217 +`, `1728 -`) | No. Sponsors CRUD exists only on this branch; its tree also lacks all news CRUD files |

Two additional remote-only sources matter because the local branches were reset:

| Ref (SHA) | Ahead / behind `develop` | Tree diff vs `develop` |
| --- | --- | --- |
| `origin/feat/crud-actividades` (`7df7493`) | 1 / 1 | 45 files: activities CRUD A (`actions/activities.ts`, `repositories/activities.ts`, `services/activities.ts`, `services/activities-storage.ts`, `types/activities.ts`, `utils/validate-activities.ts`, admin editor components), landing/admin updates, `error.tsx`; D all news CRUD files |
| `origin/feat/asociarse-section` (`9178460`) | 2 / 1 | 31 files: associate form/action plus D all news CRUD files (its local tip `9cbdd13` later re-added the news commit) |

Commit subjects are unreliable: local `feat/asociarse-section` tip `9cbdd13` is titled "feat: implementar CRUD de noticias" (dated 2026-11-26) but its news files are byte-identical to `develop`; `7df7493` and `e68c736` both delete news files while adding unrelated CRUD.

What exists on `develop` today:

- Admin: `src/app/(admin)/admin/page.tsx` says "Secciones con CRUD: 1"; `admin/contenido/[section]/page.tsx` renders `NewsEditor` only for `news`, all other sections show disabled fields with "CRUD pendiente — a cargo del equipo". `admin/layout.tsx` is explicitly "Solo vista" and has no session/role guard.
- News CRUD is implemented end to end: Server Actions (`actions/news.ts`), services with upload rollback/image cleanup (`services/news.ts`, `media/services/image-cleanup.ts`, `utils/news-upload-token.ts`), repository writing `sections.news.items` (`repositories/news.ts`), public repository with direct anon read and date sort (`repositories/public-news.ts`), types/mappers/validators, admin form/list/editor, and public `NewsSection`.
- Public read path: `src/app/(public)/page.tsx` calls `getMappedSiteContent()` and `readPublicNewsSection()`; `getSiteSections()` uses the server-only public client and direct anon SELECT on `site_configurations`, guarded by `hasExpectedShape()` (top-level keys `hero`, `activities`, `membership`, `news`, `sponsors`, `site`); static modules are fallbacks.
- Media: generic server-only upload in `media/actions/upload-image.ts`; validates section + MIME/magic bytes, writes `<section>/<uuid>.<ext>` into bucket `media`; `ImageUploader` is reusable. No media registry table, listing, replace or delete UI.
- No auth/session code, no migrations directory, no `src/shared/types/database.types.ts`, no test framework. `pnpm lint` and `pnpm build` are the only quality gates; `strict_tdd: false` in `openspec/config.yaml`.

Section coverage versus "complete CRUD":

| Section | Develop today | Source of a CRUD implementation |
| --- | --- | --- |
| `hero` | DB read + disabled admin form | none — missing |
| `activities` | DB read + static fallback + disabled form | `origin/feat/crud-actividades` (JSONB `sections.activities.items`) — not on `develop` |
| `membership` | DB read + disabled form | `feat/asociarse-section` adds a WhatsApp lead form, not a persisted CRUD |
| `news` | full CRUD | `develop` (`e88d226`) |
| `sponsors` | DB read + static placeholders + disabled form | `feat/crud-sponsors` (new relational `sponsors` table + `public_sponsors` view + migration) |
| `site` | DB read + disabled form | none — missing |
| media | upload only | news-specific cleanup only; no metadata CRUD |

### Affected Areas

- `src/app/(admin)/admin/contenido/[section]/page.tsx` — only `news` has an editor; every newly integrated section must be wired here, and this is a merge conflict point with `7df7493`.
- `src/app/(public)/page.tsx` — sponsors branch replaces news rendering with sponsors rendering; conflict point; both reads must survive.
- `src/features/content/data/admin.ts` — sponsors branch repoints `sponsors.route` to `/admin/patrocinadores` and downgrades the news description; activities branch also edits the news description.
- `src/features/content/repositories/site-configuration.ts` / `types/site-configuration.ts` — both foreign branches narrow the exported helpers (`getSiteDomain`, `hasExpectedShape`) and change `ActivitiesSectionData.items` / remove `NewsSectionData.items`; news depends on the current exports and optional field.
- `src/features/content/repositories/image-references.ts` — exists on `develop` for news; `7df7493` adds the same path (add/add conflict).
- `src/features/media/components/image-uploader.tsx` and `types/media.ts` — activities branch removes `uploadToken` support used by news; sponsors branch also edits this component.
- `supabase/migrations/` — absent on `develop`; sponsors branch adds the only migration (`20261127120000_create_sponsors.sql`).
- `docs/arquitectura/base-de-datos.md`, `docs/arquitectura/rutas.md`, `README.md` — sponsors branch documents the new table/view/routes; README.md conflicts in both merge simulations.
- `src/features/sponsors/**` (branch only) — actions, services, repository, mapper, types, forms and sponsor admin pages; public read uses `public_sponsors`.
- `src/features/content/actions/associate.ts` + `associate-form/**` (branch only) — WhatsApp form with a hardcoded number `5493462504698`.

### Approaches

1. **Cherry-pick branch commits onto `develop`** — Pros: small, familiar commands; keeps branch order visible. Cons: every foreign branch is based on `7fda147`, so its patch deletes all news CRUD files and the `getSiteDomain` / `hasExpectedShape` exports, `UploadedImageDetails` / `ImageUploadAction` media types, and image-cleanup service; applying it directly regresses `develop`. Effort: Low to start, High to repair.
2. **Three-way merge of `feat/crud-sponsors` and `feat/asociarse-section`, then port activities as a deliberate new slice** (recommended) — Pros: `git merge-tree` dry runs show news files and shared helpers survive a real merge; asociate merges with zero conflicts; conflict surface is explicit and bounded. Cons: conflicts in `README.md`, `src/app/(public)/page.tsx`, `admin/contenido/[section]/page.tsx`, `image-references.ts`, `image-uploader.tsx` need manual resolution; activities still needs a decision about its divergent JSONB shape. Effort: Medium.
3. **Rewrite all sections as uniform vertical slices on `develop`, using branches only as reference** — Pros: one data/upload/auth convention, no legacy merge artifacts; best if "complete CRUD" includes hero, membership and site. Cons: largest scope, discards working code, more review lines. Effort: High.

### Recommendation

Use approach 2, preceded by an explicit scope decision: "complete CRUD" currently means news (done) plus sponsors and activities (branch-only); hero, membership and site remain read-only unless the user includes them. Before implementation, decide (a) sponsors storage: keep the branch's relational `sponsors` table + `public_sponsors` view, or fold sponsors into `sections.sponsors.items` like news/activities; (b) whether auth/session guards are part of this change or an explicitly deferred blocker; (c) whether the hardcoded WhatsApp number may stay. Deliver chained work units under the 400-line review budget: shared contracts/conflict resolution, activities slice, sponsors slice, associate form, docs. Do not take any branch tree wholesale.

### Risks

- **CRITICAL** — `feat/crud-sponsors` (`e68c736`) and `origin/feat/crud-actividades` (`7df7493`) delete 23 news CRUD files (`actions/news.ts`, `repositories/news.ts`, `services/news.ts`, `types/news.ts`, `utils/validate-news.ts`, admin UI, etc.); cherry-picking or copying their trees removes news CRUD from `develop`. A normal three-way merge preserves those files (`merge-tree` tree `3c2ff88…` / `6ea9692…` still contain `actions/news.ts`).
- **HIGH** — Merge conflicts, verified with `git merge-tree --write-tree --name-only`: sponsors → conflicts in `README.md` and `src/app/(public)/page.tsx`; activities → conflicts in `README.md`, `admin/contenido/[section]/page.tsx`, `repositories/image-references.ts` (add/add), `media/components/image-uploader.tsx`; asociate → clean. `src/app/(public)/page.tsx` conflict is semantic: sponsors branch removes `readPublicNewsSection()` and `NewsSection items`, so resolving it wrong silently hides news.
- **HIGH** — Divergent DB assumptions: news and activities mutate one JSONB row in `site_configurations.sections`; sponsors introduces a normalized `sponsors` table, a `public_sponsors` view with anon `SELECT` and revoked anon/authenticated grants on the base table, a global `set_updated_at()` function, and a unique index on `lower(trim(name))`. Only one migration exists across all refs; `develop` has none and no generated DB types.
- **HIGH** — No authorization anywhere: `admin/layout.tsx` has no `requireSession()`/`requireRole()`; news actions, sponsors actions and activities actions are unauthenticated, and `src/features/content/services/news.md` states the CRUD is "no apto para producción". All Server Actions using the service role are reachable without a session.
- **MEDIUM** — Activities branch stores a richer card shape (`StoredActivityCard` with `schedule`, `image`, `cta`) while `hasExpectedShape()` currently validates only `name` and `consultationAriaLabel` and `ActivitiesSectionData.items` is `Activity[]`; public/admin components need an explicit mapping and shape migration, and that branch writes `updated_at` from application code although the project contract says timestamps come from triggers.
- **MEDIUM** — Local/remote drift: local `feat/crud-actividades` is just `develop`; the actual activities work lives only on `origin/feat/crud-actividades` (`7df7493`). Local `feat/asociarse-section` (`9cbdd13`) contains the news commit; `origin/feat/asociarse-section` (`9178460`) does not. Fetch/push state must be reconciled before anyone merges by name.
- **MEDIUM** — Prior constraint drift: `associate.ts` hardcodes `WHATSAPP_NUMBER = "5493462504698"`, while `docs/landing-contenido-pendiente.md` says the official WhatsApp number is unconfirmed and `docs/README.md` says contact data must not be invented. Its companion `.md` itself marks the number as pending. Also `Desde 1961` is asserted in `data/landing.ts:19` and `supabase/seed.sql:20`; confirm before treating it as institutional fact.
- **LOW** — Storage paths are consistent in principle (`uploadImage()` writes `<section>/<uuid>.<ext>` in bucket `media`, sponsors validation enforces `sponsors/<uuid>.<ext>`, news upload token enforces the news prefix), but sponsors adds a second read model (view) while news keeps direct anon SELECT; keep both access decisions explicit instead of "fixing" one silently.
- **LOW** — Sponsors branch changes `admin.ts` so `sponsors.route = /admin/patrocinadores`, bypassing the `SECTION_KEYS`-driven `/admin/contenido/<section>` convention; the new routes also lack `loading.tsx`/`error.tsx` except the added `admin/error.tsx`.

### Constraint Verification (from prior sessions, checked against current code)

- No ORM, no runtime SQL: confirmed (`@supabase/supabase-js` only, no TypeORM/Prisma dependencies in `package.json`).
- No Supabase Auth, server-only clients: confirmed (`src/shared/supabase/{public,admin}.ts`; no browser client, no `@supabase/ssr`, no `auth.*` code).
- No test framework, `strict_tdd: false`: confirmed (`package.json` has no test script; `openspec/config.yaml:10`).
- `site_configurations.sections` top-level keys: confirmed (`types/site-configuration.ts`, `utils/section-keys.ts`, `hasExpectedShape()`).
- Direct anon SELECT kept for public reads: confirmed in code and docs (`base-de-datos.md:21,204,240`); the sponsors branch adds a view for a new table — a new decision, not a revert of this one.
- Section-scoped uploads `media/<section>/...`: confirmed in `upload-image.ts:29` and `README.md:9`.
- No invented institutional content: drifted in the associate branch (hardcoded WhatsApp number); keep as an open decision.
- `AGENTS.md` describes a stricter model (custom auth, views-only RLS, generated DB types) that the code/docs intentionally have not implemented; do not re-litigate it in this change, record scope decisions instead.

### Ready for Proposal

Yes — with three decisions to put to the user: (1) scope of "complete CRUD" (news + activities + sponsors, or also hero/membership/site), (2) sponsors data model (new table/view vs JSONB section), (3) whether auth guards are in scope before calling the CRUD complete. Recommended next phase: `sdd-propose`.
