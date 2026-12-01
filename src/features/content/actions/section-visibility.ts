"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/features/auth/services/session";
import { saveSectionVisibility } from "@/features/content/services/section-visibility";
import type { SectionVisibilityResult } from "@/features/content/services/section-visibility";
import { isPublicSectionKey } from "@/features/content/utils/section-visibility";

export async function saveSectionVisibilityAction(
  formData: FormData,
): Promise<SectionVisibilityResult> {
  await requireRole(["admin", "editor"]);
  const section = formData.get("section");
  const rawVisible = formData.get("visible");
  const visible =
    rawVisible === "true" ? true : rawVisible === "false" ? false : null;
  if (!isPublicSectionKey(section) || visible === null) {
    return { ok: false, error: "Los datos de visibilidad no son válidos." };
  }

  const result = await saveSectionVisibility({
    section,
    visible,
    expectedRevision: formData.get("expectedRevision"),
  });

  if (result.ok) {
    revalidatePath("/", "layout");
    revalidatePath(`/admin/contenido/${section}`);
    if (section === "sponsors") revalidatePath("/admin/patrocinadores");
  }

  return result;
}
