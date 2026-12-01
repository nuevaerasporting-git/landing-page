import { readAdminSections, writeAdminSection } from "@/features/content/repositories/admin-sections";
import type { SiteResult, SiteSection } from "@/features/content/types/site";
import {
  readExpectedRevision,
  SECTIONS_CONFLICT_ERROR,
  SECTIONS_REVISION_ERROR,
} from "@/features/content/utils/section-revision";
import { validateSiteSection } from "@/features/content/utils/validate-site";

export async function getSiteSection(): Promise<{
  section: SiteSection;
  revision: number;
} | null> {
  const stored = await readAdminSections("site");
  if (!stored) return null;
  return { section: stored.sections.site, revision: stored.revision };
}

export async function saveSiteSection(input: unknown): Promise<SiteResult> {
  const expectedRevision = readExpectedRevision(input);
  if (expectedRevision === null) {
    return { ok: false, error: SECTIONS_REVISION_ERROR };
  }

  const parsed = validateSiteSection(input);
  if (!parsed.ok) return parsed;

  const stored = await readAdminSections("site");
  if (!stored) return { ok: false, error: "No se pudo cargar la configuración del sitio." };
  if (stored.revision !== expectedRevision) {
    return { ok: false, error: SECTIONS_CONFLICT_ERROR };
  }

  const written = await writeAdminSection(
    stored.sections,
    "site",
    parsed.value,
    "Configuración del sitio",
    expectedRevision,
  );
  if (!written.ok) return written;
  return { ok: true, section: parsed.value, revision: expectedRevision + 1 };
}
