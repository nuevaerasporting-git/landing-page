# Proposal: Complete section CRUD integration

## Intent
`feat/*` CRUD lives outside `develop`; only news works. Editors cannot manage activities/sponsors; visitors see placeholders. Merge, fix breakage.

## Scope

### In Scope
- Three-way merge of activities, sponsors, associate into `develop`.
- Keep news CRUD + `getSiteDomain`, `hasExpectedShape`, `uploadToken` types, image cleanup.
- Fix conflicts in `README.md`, public/admin pages, `image-references.ts`, `image-uploader.tsx`; render all sections.
- Keep sponsors table, `public_sponsors` view, `20261127120000_create_sponsors.sql`.
- Associate WhatsApp form with current number.

### Out of Scope
Auth guards; hero/membership/site CRUD; media metadata CRUD; contact change; cherry-pick/tree copy; rewrite.

## Business Rules and Decisions
Sources: activities `7df7493`, sponsors `e68c736`, associate `9cbdd13`, news `develop`.

Area | Decision
--- | ---
Merge | Three-way only; trees delete 23 news files.
Sponsors | Relational table + view + migration.
Auth | Out of scope; documented risk.
Associate | `5493462504698` kept; pending correction.
Media | Upload only.

## Implications and Impact
Admin: activities/sponsors editing + `/admin/patrocinadores`. Public: three sections. JSONB sections and sponsors view stay two read models; docs updated.

## Edge Cases
- News: never reapply branch deletions of news files/exports.
- Activities: `StoredActivityCard` vs `Activity[]`; map + keep `hasExpectedShape`.
- Sponsors: view grants + anon `SELECT` on `site_configurations`.
- Number unconfirmed; no guards: keep number, pending note.

## Capabilities

### New Capabilities
- `content-section-crud-integration`: merge invariants.
- `activities-crud`: admin CRUD + JSONB read.
- `sponsors-crud`: relational CRUD + view read.
- `associate-lead-form`: WhatsApp form + note.

### Modified Capabilities
- None; `openspec/specs/` empty, news unchanged.

## Approach
Three-way merges from pinned refs; resolve conflicts manually; no cherry-pick. Sponsors migration only schema change; server-only clients stay.

## Affected Areas
Area | Change
--- | ---
public `page.tsx` | Render three sections
admin `[section]/page.tsx` | Activities + news
`features/{content,sponsors,media}/**` | CRUD + helpers
`supabase/migrations/`, docs | Migration + docs

## First-Slice Boundaries
Chained <400 lines: 1 contracts/conflicts; 2 activities types/validator/repo; 3 services; 4 header/editor; 5 cards/landing; 6 sponsors data/migration; 7 routes/forms; 8 associate/docs. `sdd-tasks` finalizes.

## Risks
Risk | Severity | Mitigation
--- | --- | ---
Tree copy deletes news files | CRITICAL | Merge only; verify
Conflict hides news | HIGH | Both reads; verify render
No auth on service actions | HIGH | Deferred; auth change first
Activities shape drift | MEDIUM | Mapper + validation
Unconfirmed number; two data models | MEDIUM | Keep both; pending note

## Rollback Plan
Record baseline/refs; revert slice; stack reset `develop`, reverse sponsors migration, re-run lint/build.

## Dependencies
Refs and migration available; auth/tests separate.

## Success Criteria
- [ ] News CRUD/exports intact.
- [ ] Activities/sponsors editable and public-visible.
- [ ] Associate number unchanged + pending note.
- [ ] `pnpm lint`/`pnpm build`; 360 px/focus; docs updated.
