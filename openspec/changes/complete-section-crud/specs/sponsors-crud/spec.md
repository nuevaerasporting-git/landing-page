# sponsors-crud

## ADDED Requirements

### Requirement: Sponsors Schema and Grants
The change MUST include `supabase/migrations/20261127120000_create_sponsors.sql` defining `sponsors` and `public_sponsors`. Direct `anon`/`authenticated` grants on `sponsors` MUST be revoked; anon reads MUST use the view. Sponsors MUST NOT be folded into JSONB `sections.sponsors.items`.

#### Scenario: Migration applied
- GIVEN a clean database
- WHEN the migration is applied
- THEN the table and view exist
- AND no direct base-table grant remains for `anon`/`authenticated`

#### Scenario: Anon reads the view
- GIVEN an unauthenticated visitor
- WHEN the sponsors section loads
- THEN data comes from `public_sponsors`, not JSONB sections

### Requirement: Server-Only Sponsors Admin
Sponsor create/read/update/delete MUST run in server-only actions with the server client at `/admin/patrocinadores`. Docs MUST describe both read models.

#### Scenario: Admin writes a sponsor
- GIVEN an admin at `/admin/patrocinadores`
- WHEN a sponsor is written
- THEN a server action performs it
- AND `public_sponsors` reflects it
