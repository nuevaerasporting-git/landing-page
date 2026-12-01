import {
  readAdminSections,
  writeAdminSection,
} from "@/features/content/repositories/admin-sections";
import { getImagePublicUrl } from "@/features/content/services/activities-storage";
import type { HeroContent } from "@/features/content/types/landing";
import type { HeroResult } from "@/features/content/types/hero";
import { validateHeroSection } from "@/features/content/utils/validate-hero";
import { removeHeroImageIfUnreferenced } from "@/features/media/services/image-cleanup";

const INVALID_IMAGE_ERROR =
  "La imagen seleccionada no es válida. Volvé a subirla.";

export async function getHeroSection(): Promise<HeroContent | null> {
  const stored = await readAdminSections("hero");
  return stored?.sections.hero ?? null;
}

export async function saveHeroSection(input: unknown): Promise<HeroResult> {
  const stored = await readAdminSections("hero");
  if (!stored) {
    return { ok: false, error: "No se pudo cargar la sección Hero." };
  }

  const currentImage = stored.sections.hero.image ?? null;
  const parsed = validateHeroSection(input, currentImage);
  if (!parsed.ok) return parsed;

  let image = parsed.value.image;
  if (image && currentImage && image.path === currentImage.path) {
    if (image.publicUrl !== currentImage.publicUrl) {
      return { ok: false, error: INVALID_IMAGE_ERROR };
    }
  } else if (image) {
    let publicUrl: string;
    try {
      publicUrl = getImagePublicUrl(image.path);
    } catch {
      return { ok: false, error: INVALID_IMAGE_ERROR };
    }
    if (publicUrl !== image.publicUrl) {
      return { ok: false, error: INVALID_IMAGE_ERROR };
    }
    image = { ...image, publicUrl };
  }

  const section: HeroContent = { ...parsed.value, image };
  const written = await writeAdminSection(
    stored.sections,
    "hero",
    section,
    "Hero",
    stored.revision,
  );

  if (!written.ok) {
    if (image && image.path !== currentImage?.path) {
      await removeHeroImageIfUnreferenced(image.path, image.publicUrl);
    }
    return written;
  }

  if (currentImage && currentImage.path !== image?.path) {
    await removeHeroImageIfUnreferenced(currentImage.path, currentImage.publicUrl);
  }

  return { ok: true, section };
}
