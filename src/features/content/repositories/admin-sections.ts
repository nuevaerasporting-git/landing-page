import { getSiteDomain, hasExpectedShape } from "@/features/content/repositories/site-configuration";
import type { OperationResult } from "@/features/content/types/activities";
import type { SectionKey, Sections } from "@/features/content/types/site-configuration";
import { getAdminClient } from "@/shared/supabase/admin";

const TABLE = "site_configurations";

export async function readAdminSections(logLabel: string): Promise<Sections | null> {
  try {
    const { data, error } = await getAdminClient()
      .from(TABLE).select("sections").eq("domain", getSiteDomain()).maybeSingle();
    if (error) {
      console.warn(`[${logLabel}] Could not read site sections: ${error.message}`);
      return null;
    }
    const sections: unknown = data?.sections;
    if (!hasExpectedShape(sections)) {
      console.warn(`[${logLabel}] Unexpected sections payload`);
      return null;
    }
    return sections;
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
): Promise<OperationResult> {
  const writeError = `No se pudo guardar la sección ${label}.`;
  const logLabel = label.toLowerCase();
  const nextSections: Sections = { ...sections, [key]: value };
  try {
    const { data, error } = await getAdminClient()
      .from(TABLE).update({ sections: nextSections }).eq("domain", getSiteDomain()).select("uuid");
    if (error) {
      console.warn(`[${logLabel}] Could not write site sections: ${error.message}`);
      return { ok: false, error: writeError };
    }
    if (!data || data.length === 0) {
      console.warn(`[${logLabel}] No site configuration matched the domain`);
      return { ok: false, error: writeError };
    }
    return { ok: true };
  } catch {
    console.warn(`[${logLabel}] Could not write site sections`);
    return { ok: false, error: writeError };
  }
}
