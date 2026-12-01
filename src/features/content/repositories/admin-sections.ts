import { getSiteDomain, hasExpectedShape } from "@/features/content/repositories/site-configuration";
import type { OperationResult } from "@/features/content/types/activities";
import type {
  AdminSectionsSnapshot,
  SectionKey,
  Sections,
} from "@/features/content/types/site-configuration";
import {
  isRevision,
  SECTIONS_CONFLICT_ERROR,
} from "@/features/content/utils/section-revision";
import { getAdminClient } from "@/shared/supabase/admin";

const TABLE = "site_configurations";

export async function readAdminSections(
  logLabel: string,
): Promise<AdminSectionsSnapshot | null> {
  try {
    const { data, error } = await getAdminClient()
      .from(TABLE)
      .select("sections, revision")
      .eq("domain", getSiteDomain())
      .maybeSingle();
    if (error) {
      console.warn(`[${logLabel}] Could not read site sections: ${error.message}`);
      return null;
    }
    const sections: unknown = data?.sections;
    const revision: unknown = data?.revision;
    if (!hasExpectedShape(sections)) {
      console.warn(`[${logLabel}] Unexpected sections payload`);
      return null;
    }
    if (!isRevision(revision)) {
      console.warn(`[${logLabel}] Missing or invalid sections revision`);
      return null;
    }
    return { sections, revision };
  } catch {
    console.warn(`[${logLabel}] Admin client unavailable`);
    return null;
  }
}

export async function writeAdminSection<K extends SectionKey>(
  sections: Sections,
  key: K,
  value: Sections[K],
  label: string,
  expectedRevision: number,
): Promise<OperationResult> {
  return writeAdminSections(
    { ...sections, [key]: value },
    label,
    expectedRevision,
  );
}

export async function writeAdminSections(
  sections: Sections,
  label: string,
  expectedRevision: number,
): Promise<OperationResult> {
  const writeError = `No se pudo guardar la sección ${label}.`;
  const logLabel = label.toLowerCase();
  try {
    const { data, error } = await getAdminClient()
      .from(TABLE)
      .update({ sections, revision: expectedRevision + 1 })
      .eq("domain", getSiteDomain())
      .eq("revision", expectedRevision)
      .select("uuid");
    if (error) {
      console.warn(`[${logLabel}] Could not write site sections: ${error.message}`);
      return { ok: false, error: writeError };
    }
    if (!data || data.length === 0) {
      console.warn(`[${logLabel}] Sections write did not match the expected revision`);
      return { ok: false, error: SECTIONS_CONFLICT_ERROR };
    }
    return { ok: true };
  } catch {
    console.warn(`[${logLabel}] Could not write site sections`);
    return { ok: false, error: writeError };
  }
}
