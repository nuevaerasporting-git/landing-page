import type { SponsorsSectionData } from "@/features/content/types/site-configuration";
import {
  isRecord,
  readRequiredText,
  readText,
  type FieldResult,
} from "@/features/content/utils/validate-section-fields";

export type SponsorsHeaderFields = Pick<
  SponsorsSectionData,
  | "title"
  | "description"
  | "carouselHelp"
  | "regionLabel"
  | "slotLabel"
  | "note"
>;

const LIMITS = {
  title: 120,
  description: 240,
  carouselHelp: 300,
  regionLabel: 120,
  slotLabel: 120,
  note: 400,
} as const;

export function validateSponsorsHeader(
  value: unknown,
): FieldResult<SponsorsHeaderFields> {
  if (!isRecord(value)) {
    return { ok: false, error: "No se recibieron los datos de la sección." };
  }

  const title = readRequiredText(value.title, "Título de la sección", LIMITS.title);
  if (!title.ok) return title;

  const description = readRequiredText(
    value.description,
    "Descripción",
    LIMITS.description,
  );
  if (!description.ok) return description;

  const carouselHelp = readText(
    value.carouselHelp ?? "",
    "Ayuda del carrusel",
    LIMITS.carouselHelp,
  );
  if (!carouselHelp.ok) return carouselHelp;

  const regionLabel = readRequiredText(
    value.regionLabel,
    "Etiqueta de la región",
    LIMITS.regionLabel,
  );
  if (!regionLabel.ok) return regionLabel;

  const slotLabel = readRequiredText(
    value.slotLabel,
    "Etiqueta del espacio",
    LIMITS.slotLabel,
  );
  if (!slotLabel.ok) return slotLabel;

  const note = readText(value.note ?? "", "Nota", LIMITS.note);
  if (!note.ok) return note;

  return {
    ok: true,
    value: {
      title: title.value,
      description: description.value,
      carouselHelp: carouselHelp.value,
      regionLabel: regionLabel.value,
      slotLabel: slotLabel.value,
      note: note.value,
    },
  };
}
