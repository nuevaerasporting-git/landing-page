import {
  readAdminSections,
  writeAdminSection,
} from "@/features/content/repositories/admin-sections";
import type { SponsorsSectionData } from "@/features/content/types/site-configuration";
import { revalidateSponsorPaths } from "@/features/sponsors/services/revalidate";
import { validateSponsorsHeader } from "@/features/sponsors/services/validate-sponsors-header";

export type SponsorsHeaderResult = { ok: true } | { ok: false; error: string };

export async function saveSponsorsHeader(
  input: unknown,
): Promise<SponsorsHeaderResult> {
  const parsed = validateSponsorsHeader(input);
  if (!parsed.ok) return parsed;

  const stored = await readAdminSections("sponsors");
  if (!stored) {
    return { ok: false, error: "No se pudo cargar la sección Patrocinadores." };
  }

  const section: SponsorsSectionData = {
    ...stored.sections.sponsors,
    ...parsed.value,
  };
  const written = await writeAdminSection(
    stored.sections,
    "sponsors",
    section,
    "Patrocinadores",
    stored.revision,
  );
  if (!written.ok) return written;

  revalidateSponsorPaths();
  return { ok: true };
}
