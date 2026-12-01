"use server";

import { requireRole } from "@/features/auth/services/session";
import { insertSponsorRow } from "@/features/sponsors/repositories/sponsors";
import { revalidateSponsorPaths } from "@/features/sponsors/services/revalidate";
import { removeSponsorLogo } from "@/features/sponsors/services/remove-logo";
import { validateSponsorForm } from "@/features/sponsors/services/validate-sponsor";
import type { SponsorActionResult } from "@/features/sponsors/types/sponsor";
import { uploadImageFile } from "@/features/media/services/upload-image";

const SAVE_ERROR = "No se pudo guardar el patrocinador. Intentá de nuevo.";
const MISSING_IMAGE_ERROR = "Seleccioná el logo antes de guardar el patrocinador.";

export async function createSponsor(
  formData: FormData,
): Promise<SponsorActionResult> {
  await requireRole(["admin", "editor"]);
  const image = formData.get("image");
  if (!(image instanceof File) || image.size === 0) {
    return { ok: false, error: MISSING_IMAGE_ERROR };
  }

  const upload = await uploadImageFile(image, "sponsors");
  if (!upload.ok) return upload;

  formData.set("logoPath", upload.path);
  const validation = validateSponsorForm(formData);
  if (!validation.ok) {
    await removeSponsorLogo(upload.path);
    return validation;
  }

  const result = await insertSponsorRow(validation.value);
  if (!result.ok) {
    await removeSponsorLogo(upload.path);
    return { ok: false, error: SAVE_ERROR };
  }

  revalidateSponsorPaths();
  return { ok: true, sponsorId: result.id };
}
