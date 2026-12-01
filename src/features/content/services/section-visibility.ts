import { readAdminSections, writeAdminSections } from "@/features/content/repositories/admin-sections";
import {
  getSectionVisibility,
  isPublicSectionKey,
} from "@/features/content/utils/section-visibility";
import {
  readExpectedRevision,
  SECTIONS_CONFLICT_ERROR,
  SECTIONS_REVISION_ERROR,
} from "@/features/content/utils/section-revision";

export type SectionVisibilityResult =
  | { ok: true; visible: boolean; revision: number }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function saveSectionVisibility(
  input: unknown,
): Promise<SectionVisibilityResult> {
  if (!isRecord(input)) {
    return { ok: false, error: "No se recibieron los datos de visibilidad." };
  }

  const { section, visible } = input;
  const expectedRevision = readExpectedRevision(input);
  if (!isPublicSectionKey(section)) {
    return { ok: false, error: "La sección seleccionada no es válida." };
  }
  if (typeof visible !== "boolean") {
    return { ok: false, error: "El estado de visibilidad no es válido." };
  }
  if (expectedRevision === null) {
    return { ok: false, error: SECTIONS_REVISION_ERROR };
  }

  const stored = await readAdminSections("section-visibility");
  if (!stored) {
    return { ok: false, error: "No se pudo cargar el estado de la sección." };
  }
  if (stored.revision !== expectedRevision) {
    return { ok: false, error: SECTIONS_CONFLICT_ERROR };
  }

  const visibility = {
    ...getSectionVisibility(stored.sections.visibility),
    [section]: visible,
  };
  const written = await writeAdminSections(
    { ...stored.sections, visibility },
    "visibilidad de la sección",
    expectedRevision,
  );
  if (!written.ok) return written;

  return { ok: true, visible, revision: expectedRevision + 1 };
}
