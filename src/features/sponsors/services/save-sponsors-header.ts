import {
  readAdminSections,
  writeAdminSection,
} from "@/features/content/repositories/admin-sections";
import type { SponsorsSectionData } from "@/features/content/types/site-configuration";
import {
  readExpectedRevision,
  SECTIONS_CONFLICT_ERROR,
  SECTIONS_REVISION_ERROR,
} from "@/features/content/utils/section-revision";
import { revalidateSponsorPaths } from "@/features/sponsors/services/revalidate";
import { validateSponsorsHeader } from "@/features/sponsors/services/validate-sponsors-header";

export type SponsorsHeaderResult =
  | { ok: true; revision: number }
  | { ok: false; error: string };

export async function saveSponsorsHeader(
  input: unknown,
): Promise<SponsorsHeaderResult> {
  const expectedRevision = readExpectedRevision(input);
  if (expectedRevision === null) {
    return { ok: false, error: SECTIONS_REVISION_ERROR };
  }

  const parsed = validateSponsorsHeader(input);
  if (!parsed.ok) return parsed;

  const stored = await readAdminSections("sponsors");
  if (!stored) {
    return { ok: false, error: "No se pudo cargar la sección Patrocinadores." };
  }
  if (stored.revision !== expectedRevision) {
    return { ok: false, error: SECTIONS_CONFLICT_ERROR };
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
    expectedRevision,
  );
  if (!written.ok) return written;

  revalidateSponsorPaths();
  return { ok: true, revision: expectedRevision + 1 };
}
