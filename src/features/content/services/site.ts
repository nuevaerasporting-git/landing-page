import { readAdminSections, writeAdminSection } from "@/features/content/repositories/admin-sections";
import type { SiteResult, SiteSection } from "@/features/content/types/site";
import { validateSiteSection } from "@/features/content/utils/validate-site";

export async function getSiteSection(): Promise<SiteSection | null> {
  const stored = await readAdminSections("site");
  return stored?.sections.site ?? null;
}

export async function saveSiteSection(input: unknown): Promise<SiteResult> {
  const parsed = validateSiteSection(input);
  if (!parsed.ok) return parsed;

  const stored = await readAdminSections("site");
  if (!stored) return { ok: false, error: "No se pudo cargar la configuración del sitio." };

  const written = await writeAdminSection(
    stored.sections,
    "site",
    parsed.value,
    "Configuración del sitio",
    stored.revision,
  );
  if (!written.ok) return written;
  return { ok: true, section: parsed.value };
}
