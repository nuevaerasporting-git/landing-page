"use server";

import { requireRole } from "@/features/auth/services/session";
import { updateSponsorRow } from "@/features/sponsors/repositories/sponsors";
import { revalidateSponsorPaths } from "@/features/sponsors/services/revalidate";
import { removeSponsorLogo } from "@/features/sponsors/services/remove-logo";
import { getAdminSponsor } from "@/features/sponsors/services/get-sponsors";
import {
  UUID_PATTERN,
  validateSponsorForm,
} from "@/features/sponsors/services/validate-sponsor";
import type { SponsorActionResult } from "@/features/sponsors/types/sponsor";
import { uploadImageFile } from "@/features/media/services/upload-image";

const SAVE_ERROR = "No se pudo guardar el patrocinador. Intentá de nuevo.";
const INVALID_ERROR = "El patrocinador no es válido.";

export async function updateSponsor(
  formData: FormData,
): Promise<SponsorActionResult> {
  await requireRole(["admin", "editor"]);
  const id = formData.get("id");
  if (typeof id !== "string" || !UUID_PATTERN.test(id)) {
    return { ok: false, error: INVALID_ERROR };
  }

  const existing = await getAdminSponsor(id);
  if (!existing) return { ok: false, error: INVALID_ERROR };

  const image = formData.get("image");
  const upload =
    image instanceof File && image.size > 0
      ? await uploadImageFile(image, "sponsors")
      : null;
  if (upload && !upload.ok) return upload;

  const nextLogoPath = upload?.ok ? upload.path : existing.logoPath;
  formData.set("logoPath", nextLogoPath);
  const validation = validateSponsorForm(formData);
  if (!validation.ok) {
    if (upload?.ok) await removeSponsorLogo(upload.path);
    return validation;
  }

  const result = await updateSponsorRow(id, validation.value);
  if (!result.ok) {
    if (upload?.ok) await removeSponsorLogo(upload.path);
    return { ok: false, error: SAVE_ERROR };
  }

  if (upload?.ok) await removeSponsorLogo(existing.logoPath);
  revalidateSponsorPaths();
  return { ok: true, sponsorId: id };
}
