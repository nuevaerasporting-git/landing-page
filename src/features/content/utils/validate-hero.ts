import type { HeroContent } from "@/features/content/types/landing";
import { isRecord, readRequiredText, readText, validateCta, type FieldResult } from "@/features/content/utils/validate-section-fields";

function readCta(value: Record<string, unknown>, prefix: string, label: string) {
  return validateCta({ href: value[`${prefix}Href`], label: value[`${prefix}Label`] }, label);
}

export function validateHeroSection(value: unknown): FieldResult<HeroContent> {
  if (!isRecord(value)) return { ok: false, error: "No se recibieron los datos de la portada." };

  const eyebrow = readRequiredText(value.eyebrow, "Bajada", 80);
  if (!eyebrow.ok) return eyebrow;
  const titleLead = readRequiredText(value.titleLead, "Título principal", 120);
  if (!titleLead.ok) return titleLead;
  const titleEmphasis = readRequiredText(value.titleEmphasis, "Énfasis del título", 120);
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
    },
  };
}
