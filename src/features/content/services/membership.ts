import {
  readAdminSections,
  writeAdminSection,
} from "@/features/content/repositories/admin-sections";
import type { MembershipResult, MembershipSectionData } from "@/features/content/types/membership";
import {
  readExpectedRevision,
  SECTIONS_CONFLICT_ERROR,
  SECTIONS_REVISION_ERROR,
} from "@/features/content/utils/section-revision";
import { validateMembershipSection } from "@/features/content/utils/validate-membership";

export async function getMembershipSection(): Promise<{
  section: MembershipSectionData;
  revision: number;
} | null> {
  const stored = await readAdminSections("membership");
  if (!stored) return null;
  return { section: stored.sections.membership, revision: stored.revision };
}

export async function saveMembershipSection(input: unknown): Promise<MembershipResult> {
  const expectedRevision = readExpectedRevision(input);
  if (expectedRevision === null) {
    return { ok: false, error: SECTIONS_REVISION_ERROR };
  }

  const parsed = validateMembershipSection(input);
  if (!parsed.ok) return parsed;

  const stored = await readAdminSections("membership");
  if (!stored) {
    return { ok: false, error: "No se pudo cargar la sección Asociarse." };
  }
  if (stored.revision !== expectedRevision) {
    return { ok: false, error: SECTIONS_CONFLICT_ERROR };
  }

  const written = await writeAdminSection(
    stored.sections,
    "membership",
    parsed.value,
    "Asociarse",
    expectedRevision,
  );
  if (!written.ok) return written;
  return { ok: true, section: parsed.value, revision: expectedRevision + 1 };
}
