# activities-crud

## ADDED Requirements

### Requirement: Activities Admin CRUD and Mapping
Admin MUST support create, read, update and delete on `sections.activities.items`. Writes MUST persist `StoredActivityCard` fields `schedule`, `image`, `cta` and map them to the current `Activity[]` shape. Validation MUST accept the stored shape and keep `hasExpectedShape()` section-key checks. The app MUST NOT write `updated_at`.

#### Scenario: Create and read
- GIVEN valid `schedule`, `image`, `cta`
- WHEN an admin creates and reads an activity
- THEN the item is stored and returned

#### Scenario: Update and delete
- GIVEN an existing activity
- WHEN an admin updates then deletes it
- THEN only that item changes and is removed
- AND no app-written `updated_at` appears

### Requirement: Activities Public Read
Public activities MUST use the existing direct anon `SELECT` on `site_configurations` via `getSiteSections()`.

#### Scenario: Anon read renders activities
- GIVEN an unauthenticated visitor
- WHEN the public section loads
- THEN the server-only public client reads via anon SELECT
- AND mapped activities render
