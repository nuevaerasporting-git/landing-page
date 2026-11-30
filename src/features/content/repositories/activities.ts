import { hasExpectedShape } from "@/features/content/repositories/site-configuration";
import type { OperationResult } from "@/features/content/types/activities";
import type {
  AdminSectionsSnapshot,
  Sections,
} from "@/features/content/types/site-configuration";
import {
  isRevision,
  SECTIONS_CONFLICT_ERROR,
} from "@/features/content/utils/section-revision";
import { getAdminClient } from "@/shared/supabase/admin";

const SECTIONS_TABLE = "site_configurations";
const WRITE_ERROR = "No se pudo guardar la sección Actividades.";

function getDomain(): string {
  return process.env.SITE_DOMAIN ?? "localhost:3000";
}

export async function readAdminSections(): Promise<AdminSectionsSnapshot | null> {
  try {
    const { data, error } = await getAdminClient()
      .from(SECTIONS_TABLE)
      .select("sections, revision")
      .eq("domain", getDomain())
      .maybeSingle();

    if (error) {
      console.warn(`[activities] Could not read site sections: ${error.message}`);
      return null;
    }

    const sections: unknown = data?.sections;
    const revision: unknown = data?.revision;
    if (!hasExpectedShape(sections)) {
      console.warn("[activities] Unexpected sections payload");
      return null;
    }
    if (!isRevision(revision)) {
      console.warn("[activities] Missing or invalid sections revision");
      return null;
    }

    return { sections, revision };
  } catch {
    console.warn("[activities] Admin client unavailable");
    return null;
  }
}

export async function writeSections(
  sections: Sections,
  expectedRevision: number,
): Promise<OperationResult> {
  try {
    const { data, error } = await getAdminClient()
      .from(SECTIONS_TABLE)
      .update({ sections, revision: expectedRevision + 1 })
      .eq("domain", getDomain())
      .eq("revision", expectedRevision)
      .select("uuid");

    if (error) {
      console.warn(`[activities] Could not write site sections: ${error.message}`);
      return { ok: false, error: WRITE_ERROR };
    }

    if (!data || data.length === 0) {
      console.warn("[activities] Sections write did not match the expected revision");
      return { ok: false, error: SECTIONS_CONFLICT_ERROR };
    }

    return { ok: true };
  } catch {
    console.warn("[activities] Could not write site sections");
    return { ok: false, error: WRITE_ERROR };
  }
}
