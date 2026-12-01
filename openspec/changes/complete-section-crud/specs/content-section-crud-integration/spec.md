# content-section-crud-integration

## ADDED Requirements

### Requirement: Three-Way Merge Invariants
Integration MUST use three-way merges from `7df7493`, `e68c736`, `9cbdd13`. Cherry-pick and tree copy MUST NOT be used. News CRUD and shared exports `getSiteDomain`, `hasExpectedShape`, media `uploadToken` types and image-cleanup service MUST survive.

#### Scenario: News deletions rejected
- GIVEN foreign trees delete 23 news files
- WHEN integration completes
- THEN news files and exports remain

#### Scenario: Conflicts keep both sides
- GIVEN conflicts in `README.md`, public/admin pages, `image-references.ts`, `image-uploader.tsx`
- WHEN resolved
- THEN both `develop` contracts and incoming behavior are retained
- AND `pnpm build` passes

### Requirement: Public Renders All Sections
The public page MUST render news, activities and sponsors from their own read paths.

#### Scenario: Three sections visible
- GIVEN published items for all three
- WHEN the home page loads
- THEN all three render
- AND none falls back to a static placeholder
