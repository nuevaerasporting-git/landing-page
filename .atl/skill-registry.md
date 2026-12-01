# Skill Registry — landing-page

<!-- Generated during SDD init. This registry is an index, not a summary. -->

Last updated: 2026-11-30

## Sources scanned

- `/home/valentinofarias/.config/opencode/skills`
- `{project-root}/.opencode/skills`, `{project-root}/.claude/skills`, `{project-root}/.gemini/skills`, `{project-root}/.cursor/skills`, `{project-root}/.github/skills`, `{project-root}/.codex/skills`, `{project-root}/.qwen/skills`, `{project-root}/.kiro/skills`, `{project-root}/.openclaw/skills`, `{project-root}/.pi/skills`, `{project-root}/.agent/skills`, `{project-root}/.agents/skills`, `{project-root}/.atl/skills`, `{project-root}/skills` (no project skills found)
- Project convention files: `AGENTS.md`, `docs/README.md`, `docs/reglas-ia/*`, `docs/arquitectura/*`, `docs/producto/*`

## Contract

**Delegator use only.** This registry is an index, not a summary. Any agent that launches subagents reads it to select relevant skills, then passes exact `SKILL.md` paths for the subagent to read before work.

`SKILL.md` remains the source of truth. Do not inject generated summaries or compact rules by default; pass paths so subagents load the full runtime contract and preserve author intent.

## Skills

| Skill | Trigger / description | Scope | Path |
| --- | --- | --- | --- |
| `branch-pr` | Create Gentle AI pull requests with issue-first checks. Trigger: creating, opening, or preparing PRs for review. | user | `/home/valentinofarias/.config/opencode/skills/branch-pr/SKILL.md` |
| `chained-pr` | Trigger: PRs over 400 lines, stacked PRs, review slices. Split oversized changes into chained PRs that protect review focus. | user | `/home/valentinofarias/.config/opencode/skills/chained-pr/SKILL.md` |
| `cognitive-doc-design` | Design docs that reduce cognitive load. Trigger: writing guides, READMEs, RFCs, onboarding, architecture, or review-facing docs. | user | `/home/valentinofarias/.config/opencode/skills/cognitive-doc-design/SKILL.md` |
| `comment-writer` | Write warm, direct collaboration comments. Trigger: PR feedback, issue replies, reviews, Slack messages, or GitHub comments. | user | `/home/valentinofarias/.config/opencode/skills/comment-writer/SKILL.md` |
| `frontend-design` | Guidance for distinctive, intentional visual design when building new UI or reshaping an existing one. Helps with aesthetic direction, typography, and making choices that don't read as templated defaults. | user | `/home/valentinofarias/.config/opencode/skills/frontend-design/SKILL.md` |
| `go-testing` | Trigger: Go tests, go test coverage, Bubbletea teatest, golden files. Apply focused Go testing patterns. | user | `/home/valentinofarias/.config/opencode/skills/go-testing/SKILL.md` |
| `issue-creation` | Create Gentle AI issues with issue-first checks. Trigger: creating GitHub issues, bug reports, or feature requests. | user | `/home/valentinofarias/.config/opencode/skills/issue-creation/SKILL.md` |
| `judgment-day` | Trigger: judgment day, dual review, adversarial review, juzgar. Run blind dual review, fix confirmed issues, then re-judge. | user | `/home/valentinofarias/.config/opencode/skills/judgment-day/SKILL.md` |
| `skill-creator` | Trigger: new skills, agent instructions, documenting AI usage patterns. Create LLM-first skills with valid frontmatter. | user | `/home/valentinofarias/.config/opencode/skills/skill-creator/SKILL.md` |
| `skill-improver` | Trigger: improve skills, audit skills, refactor skills, skill quality. Audit and upgrade existing LLM-first skills. | user | `/home/valentinofarias/.config/opencode/skills/skill-improver/SKILL.md` |
| `work-unit-commits` | Plan commits as reviewable work units. Trigger: implementation, commit splitting, chained PRs, or keeping tests and docs with code. | user | `/home/valentinofarias/.config/opencode/skills/work-unit-commits/SKILL.md` |

## Project convention files

| File | Role | Path |
| --- | --- | --- |
| `AGENTS.md` | Project contract and operating rules (source of truth) | `/home/valentinofarias/Escritorio/proyectos/practica-silsa/proyecto/landing-page/AGENTS.md` |
| `docs/README.md` | Documentation map, golden rules, DoD | `/home/valentinofarias/Escritorio/proyectos/practica-silsa/proyecto/landing-page/docs/README.md` |
| `docs/reglas-ia/01-diseno.md` | Design rules | `/home/valentinofarias/Escritorio/proyectos/practica-silsa/proyecto/landing-page/docs/reglas-ia/01-diseno.md` |
| `docs/reglas-ia/02-programacion.md` | Programming rules | `/home/valentinofarias/Escritorio/proyectos/practica-silsa/proyecto/landing-page/docs/reglas-ia/02-programacion.md` |
| `docs/reglas-ia/03-testeo.md` | Testing rules | `/home/valentinofarias/Escritorio/proyectos/practica-silsa/proyecto/landing-page/docs/reglas-ia/03-testeo.md` |
| `docs/arquitectura/rutas.md` | Routes and feature boundaries | `/home/valentinofarias/Escritorio/proyectos/practica-silsa/proyecto/landing-page/docs/arquitectura/rutas.md` |
| `docs/arquitectura/base-de-datos.md` | DB, RLS, storage, content model | `/home/valentinofarias/Escritorio/proyectos/practica-silsa/proyecto/landing-page/docs/arquitectura/base-de-datos.md` |
| `docs/producto/epicas.md` | Product scope | `/home/valentinofarias/Escritorio/proyectos/practica-silsa/proyecto/landing-page/docs/producto/epicas.md` |
| `docs/producto/tareas-epica-1.md` | Epic 1 tasks | `/home/valentinofarias/Escritorio/proyectos/practica-silsa/proyecto/landing-page/docs/producto/tareas-epica-1.md` |

## Loading protocol

1. Match task context and target files against the `Trigger / description` column.
2. Pass only the matching `Path` values to the subagent under `## Skills to load before work`.
3. Instruct the subagent to read those exact `SKILL.md` files before reading, writing, reviewing, testing, or creating artifacts.
4. If no matching skill exists, proceed without project skill injection and report `skill_resolution: none`.
