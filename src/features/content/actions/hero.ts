"use server";

import { revalidatePath } from "next/cache";
import { saveHeroSection } from "@/features/content/services/hero";
import type { HeroResult } from "@/features/content/types/hero";

const ADMIN_PATH = "/admin/contenido/hero";

// TODO(auth): validar requireRole(["admin", "editor"])
export async function saveHeroSectionAction(
  formData: FormData,
): Promise<HeroResult> {
  const result = await saveHeroSection({
    expectedRevision: formData.get("expectedRevision"),
    eyebrow: formData.get("eyebrow"),
    titleLead: formData.get("titleLead"),
    titleEmphasis: formData.get("titleEmphasis"),
    subtitle: formData.get("subtitle"),
    primaryCtaLabel: formData.get("primaryCtaLabel"),
    primaryCtaHref: formData.get("primaryCtaHref"),
    secondaryCtaLabel: formData.get("secondaryCtaLabel"),
    secondaryCtaHref: formData.get("secondaryCtaHref"),
    note: formData.get("note"),
    mediaLabel: formData.get("mediaLabel"),
    mediaDetail: formData.get("mediaDetail"),
    imagePath: formData.get("imagePath"),
    imagePublicUrl: formData.get("imagePublicUrl"),
    imageAlt: formData.get("imageAlt"),
    removeImage: formData.get("removeImage") === "true",
  });

  if (result.ok) {
    revalidatePath("/");
    revalidatePath(ADMIN_PATH);
  }
  return result;
}
