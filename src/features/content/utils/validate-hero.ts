import type {
  ActivityImage,
  HeroContent,
} from "@/features/content/types/landing";
import {
  isRecord,
  readRequiredText,
  readText,
  validateCta,
  type FieldResult,
} from "@/features/content/utils/validate-section-fields";

const IMAGE_PATH_PATTERN = /^hero\/[0-9a-f-]+\.(jpg|png|webp|avif)$/;
const IMAGE_PATH_MAX = 200;
const IMAGE_URL_MAX = 500;
const IMAGE_ALT_MAX = 120;
const INVALID_IMAGE_ERROR =
  "La imagen seleccionada no es válida. Volvé a subirla.";

export function isHeroImagePath(value: string): boolean {
  return IMAGE_PATH_PATTERN.test(value);
}

export function parseStoredHeroImage(value: unknown): ActivityImage | null {
  if (!isRecord(value)) return null;
  const { path, publicUrl, alt } = value;
  if (typeof path !== "string" || !isHeroImagePath(path)) return null;
  if (typeof publicUrl !== "string" || !isPublicImageUrl(publicUrl)) return null;
  if (typeof alt !== "string" || alt.trim().length === 0) return null;
  return { path, publicUrl, alt: alt.trim() };
}

function isPublicImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".supabase.co") &&
      url.pathname.includes("/storage/v1/")
    );
  } catch {
    return false;
  }
}

function readImage(
  value: Record<string, unknown>,
  currentImage: ActivityImage | null,
): FieldResult<ActivityImage | null> {
  const hasNewImage =
    value.imageFile instanceof File && value.imageFile.size > 0;
  if (hasNewImage && value.removeImage === true) {
    return {
      ok: false,
      error: "Elegí subir una imagen nueva o quitar la actual, no ambas.",
    };
  }
  if (value.removeImage === true) return { ok: true, value: null };
  if (hasNewImage) {
    const alt = validateHeroImageAlt(value);
    if (!alt.ok) return alt;
    return { ok: true, value: currentImage };
  }

  const rawPath = value.imagePath;
  if (rawPath === undefined || rawPath === null || rawPath === "") {
    if (!currentImage) return { ok: true, value: null };
    const alt = validateHeroImageAlt(value);
    if (!alt.ok) return alt;
    return { ok: true, value: { ...currentImage, alt: alt.value } };
  }

  const path = readText(rawPath, "Imagen", IMAGE_PATH_MAX);
  if (!path.ok) return path;
  if (!isHeroImagePath(path.value)) {
    return { ok: false, error: INVALID_IMAGE_ERROR };
  }

  const alt = readRequiredText(
    value.imageAlt,
    "Texto alternativo",
    IMAGE_ALT_MAX,
  );
  if (!alt.ok) return alt;

  const publicUrl = readText(
    value.imagePublicUrl,
    "URL de la imagen",
    IMAGE_URL_MAX,
  );
  if (!publicUrl.ok) return publicUrl;
  if (!isPublicImageUrl(publicUrl.value)) {
    return { ok: false, error: INVALID_IMAGE_ERROR };
  }

  return {
    ok: true,
    value: { path: path.value, publicUrl: publicUrl.value, alt: alt.value },
  };
}

export function validateHeroImageAlt(value: unknown): FieldResult<string> {
  if (!isRecord(value)) {
    return { ok: false, error: "No se recibieron los datos de la portada." };
  }
  return readRequiredText(value.imageAlt, "Texto alternativo", IMAGE_ALT_MAX);
}

function readCta(value: Record<string, unknown>, prefix: string, label: string) {
  return validateCta(
    { href: value[`${prefix}Href`], label: value[`${prefix}Label`] },
    label,
  );
}

export function validateHeroSection(
  value: unknown,
  currentImage: ActivityImage | null = null,
): FieldResult<HeroContent> {
  if (!isRecord(value))
    return { ok: false, error: "No se recibieron los datos de la portada." };

  const eyebrow = readRequiredText(value.eyebrow, "Bajada", 80);
  if (!eyebrow.ok) return eyebrow;
  const titleLead = readRequiredText(value.titleLead, "Título principal", 120);
  if (!titleLead.ok) return titleLead;
  const titleEmphasis = readRequiredText(
    value.titleEmphasis,
    "Énfasis del título",
    120,
  );
  if (!titleEmphasis.ok) return titleEmphasis;
  const subtitle = readRequiredText(value.subtitle, "Subtítulo", 300);
  if (!subtitle.ok) return subtitle;
  const primaryCta = readCta(value, "primaryCta", "Botón principal");
  if (!primaryCta.ok) return primaryCta;
  const secondaryCta = readCta(value, "secondaryCta", "Botón secundario");
  if (!secondaryCta.ok) return secondaryCta;
  const note = readText(value.note ?? "", "Nota", 300);
  if (!note.ok) return note;
  const mediaLabel = readText(value.mediaLabel ?? "", "Imagen · texto", 120);
  if (!mediaLabel.ok) return mediaLabel;
  const mediaDetail = readText(value.mediaDetail ?? "", "Imagen · detalle", 120);
  if (!mediaDetail.ok) return mediaDetail;
  const image = readImage(value, currentImage);
  if (!image.ok) return image;

  return {
    ok: true,
    value: {
      eyebrow: eyebrow.value,
      titleLead: titleLead.value,
      titleEmphasis: titleEmphasis.value,
      subtitle: subtitle.value,
      primaryCta: primaryCta.value,
      secondaryCta: secondaryCta.value,
      note: note.value,
      media: { label: mediaLabel.value, detail: mediaDetail.value || undefined },
      image: image.value,
    },
  };
}
