import {
  readAdminSections,
  writeAdminSection,
} from "@/features/content/repositories/admin-sections";
import type { MembershipResult, MembershipSectionData } from "@/features/content/types/membership";
import { validateMembershipSection } from "@/features/content/utils/validate-membership";

export async function getMembershipSection(): Promise<MembershipSectionData | null> {
  const sections = await readAdminSections("membership");
  return sections?.membership ?? null;
}

export async function saveMembershipSection(input: unknown): Promise<MembershipResult> {
  const parsed = validateMembershipSection(input);
  if (!parsed.ok) return parsed;

  const sections = await readAdminSections("membership");
  if (!sections) {
    return { ok: false, error: "No se pudo cargar la sección Asociarse." };
  }

  const written = await writeAdminSection(sections, "membership", parsed.value, "Asociarse");
  if (!written.ok) return written;
  return { ok: true, section: parsed.value };
}
