import { readAdminSections, writeAdminSection } from "@/features/content/repositories/admin-sections";
import type { SiteResult, SiteSection } from "@/features/content/types/site";
import { validateSiteSection } from "@/features/content/utils/validate-site";

export async function getSiteSection(): Promise<SiteSection | null> {
  const sections = await readAdminSections("site");
  return sections?.site ?? null;
}

export async function saveSiteSection(input: unknown): Promise<SiteResult> {
  const parsed = validateSiteSection(input);
  if (!parsed.ok) return parsed;

  const sections = await readAdminSections("site");
  if (!sections) return { ok: false, error: "No se pudo cargar la configuración del sitio." };

  const written = await writeAdminSection(sections, "site", parsed.value, "Configuración del sitio");
  if (!written.ok) return written;
  return { ok: true, section: parsed.value };
}
