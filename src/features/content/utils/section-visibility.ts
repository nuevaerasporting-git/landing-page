export const PUBLIC_SECTION_KEYS = [
  "hero",
  "activities",
  "membership",
  "news",
  "sponsors",
] as const;

export type PublicSectionKey = (typeof PUBLIC_SECTION_KEYS)[number];
export type SectionVisibility = Record<PublicSectionKey, boolean>;

export const DEFAULT_SECTION_VISIBILITY: SectionVisibility = {
  hero: true,
  activities: true,
  membership: true,
  news: true,
  sponsors: true,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const SECTION_ANCHORS: Record<string, PublicSectionKey> = {
  inicio: "hero",
  actividades: "activities",
  asociate: "membership",
  novedades: "news",
  patrocinadores: "sponsors",
};

export function isPublicSectionKey(value: unknown): value is PublicSectionKey {
  return (
    typeof value === "string" &&
    PUBLIC_SECTION_KEYS.some((key) => key === value)
  );
}

export function isSectionVisibility(value: unknown): value is SectionVisibility {
  if (!isRecord(value)) return false;
  return PUBLIC_SECTION_KEYS.every(
    (key) => typeof value[key] === "boolean",
  );
}

export function getSectionVisibility(
  visibility: SectionVisibility | undefined,
): SectionVisibility {
  return {
    hero: visibility?.hero ?? true,
    activities: visibility?.activities ?? true,
    membership: visibility?.membership ?? true,
    news: visibility?.news ?? true,
    sponsors: visibility?.sponsors ?? true,
  };
}

export function getSectionKeyFromHref(
  href: string,
): PublicSectionKey | null {
  const hashIndex = href.indexOf("#");
  if (hashIndex === -1) return null;

  const anchor = href.slice(hashIndex + 1).split(/[?&]/, 1)[0];
  return SECTION_ANCHORS[anchor] ?? null;
}
