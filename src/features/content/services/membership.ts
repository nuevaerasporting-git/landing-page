import {
  readAdminSections,
  writeAdminSection,
} from "@/features/content/repositories/admin-sections";
import type { MembershipResult, MembershipSectionData } from "@/features/content/types/membership";
import { validateMembershipSection } from "@/features/content/utils/validate-membership";

export async function getMembershipSection(): Promise<MembershipSectionData | null> {
  const stored = await readAdminSections("membership");
  return stored?.sections.membership ?? null;
}

export async function saveMembershipSection(input: unknown): Promise<MembershipResult> {
  const parsed = validateMembershipSection(input);
  if (!parsed.ok) return parsed;

  const stored = await readAdminSections("membership");
  if (!stored) {
    return { ok: false, error: "No se pudo cargar la sección Asociarse." };
  }

  const written = await writeAdminSection(
    stored.sections,
    "membership",
    parsed.value,
    "Asociarse",
    stored.revision,
  );
  if (!written.ok) return written;
  return { ok: true, section: parsed.value };
}
