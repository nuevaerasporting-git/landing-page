import { randomUUID } from "node:crypto";
import {
  readAdminSections,
  writeSections,
} from "@/features/content/repositories/activities";
import {
  getImagePublicUrl,
  removeIfUnreferenced,
  rollbackUpload,
} from "@/features/content/services/activities-storage";
import type {
  ActivitiesHeader,
  ActivitiesSection,
  ActivityActionResult,
  ActivityCard,
  ActivityCardDraft,
  StoredActivityCard,
} from "@/features/content/types/activities";
import type { CtaLink } from "@/features/content/types/landing";
import type { Sections } from "@/features/content/types/site-configuration";
import {
  readExpectedRevision,
  SECTIONS_CONFLICT_ERROR,
  SECTIONS_REVISION_ERROR,
} from "@/features/content/utils/section-revision";
import {
  validateActivitiesHeader,
  validateActivityCard,
  validateCardId,
} from "@/features/content/utils/validate-activities";
import { uploadImageFile } from "@/features/media/services/upload-image";

interface LoadedActivities {
  section: ActivitiesSection;
  sections: Sections;
  revision: number;
}

type LoadResult =
  | { ok: true; value: LoadedActivities }
  | { ok: false; error: string };

const PREPARE_ERROR = "No se pudo preparar la imagen de la actividad.";

export async function getActivitiesSection(): Promise<{
  section: ActivitiesSection;
  revision: number;
} | null> {
  const loaded = await loadActivities();
  if (!loaded.ok) return null;
  return { section: loaded.value.section, revision: loaded.value.revision };
}

export async function saveHeader(input: unknown): Promise<ActivityActionResult> {
  const expectedRevision = readExpectedRevision(input);
  if (expectedRevision === null) {
    return { ok: false, error: SECTIONS_REVISION_ERROR };
  }

  const parsed = validateActivitiesHeader(input);
  if (!parsed.ok) return parsed;

  const loaded = await loadActivities();
  if (!loaded.ok) return loaded;

  const section: ActivitiesSection = { ...loaded.value.section, ...parsed.value };
  return persist(loaded.value.sections, expectedRevision, section, null);
}

export async function createCard(input: unknown): Promise<ActivityActionResult> {
  const expectedRevision = readExpectedRevision(input);
  if (expectedRevision === null) {
    return { ok: false, error: SECTIONS_REVISION_ERROR };
  }

  const loaded = await loadActivities();
  if (!loaded.ok) return loaded;
  if (loaded.value.revision !== expectedRevision) {
    return { ok: false, error: SECTIONS_CONFLICT_ERROR };
  }

  const parsed = validateActivityCard(input, loaded.value.section.cardCta);
  if (!parsed.ok) return parsed;

  const uploaded = await uploadCardImage(input);
  if (!uploaded.ok) return uploaded;
  const draft = {
    ...parsed.value,
    imagePath: uploaded.value?.path ?? parsed.value.imagePath,
  };

  let card: ActivityCard;
  try {
    card = buildCard(draft, null);
  } catch {
    if (uploaded.value) await rollbackUpload(uploaded.value.path);
    return { ok: false, error: PREPARE_ERROR };
  }

  const section: ActivitiesSection = {
    ...loaded.value.section,
    items: [...loaded.value.section.items, card],
  };
  return persist(
    loaded.value.sections,
    expectedRevision,
    section,
    uploaded.value?.path ?? null,
  );
}

export async function updateCard(input: unknown): Promise<ActivityActionResult> {
  if (!isRecord(input)) {
    return { ok: false, error: "No se recibieron los datos de la actividad." };
  }

  const expectedRevision = readExpectedRevision(input);
  if (expectedRevision === null) {
    return { ok: false, error: SECTIONS_REVISION_ERROR };
  }

  const idResult = validateCardId(input.id);
  if (!idResult.ok) return idResult;

  const loaded = await loadActivities();
  if (!loaded.ok) return loaded;
  if (loaded.value.revision !== expectedRevision) {
    return { ok: false, error: SECTIONS_CONFLICT_ERROR };
  }

  const existing = loaded.value.section.items.find(
    (item) => item.id === idResult.value,
  );
  if (!existing) {
    return { ok: false, error: "No se encontró la actividad." };
  }

  const parsed = validateActivityCard(input, loaded.value.section.cardCta);
  if (!parsed.ok) return parsed;

  const uploaded = await uploadCardImage(input);
  if (!uploaded.ok) return uploaded;
  const draft = {
    ...parsed.value,
    imagePath: uploaded.value?.path ?? parsed.value.imagePath,
  };

  let card: ActivityCard;
  try {
    card = buildCard(draft, existing);
  } catch {
    if (uploaded.value) await rollbackUpload(uploaded.value.path);
    return { ok: false, error: PREPARE_ERROR };
  }

  const section: ActivitiesSection = {
    ...loaded.value.section,
    items: loaded.value.section.items.map((item) =>
      item.id === existing.id ? card : item,
    ),
  };

  const result = await persist(
    loaded.value.sections,
    expectedRevision,
    section,
    uploaded.value?.path ?? null,
  );
  if (!result.ok) return result;

  const imageWillChange =
    uploaded.value !== null || parsed.value.removeImage;
  if (existing.image && imageWillChange) {
    await removeIfUnreferenced(existing.image.path, existing.image.publicUrl);
  }

  return result;
}

async function uploadCardImage(
  input: unknown,
): Promise<
  | { ok: true; value: { path: string; publicUrl: string } | null }
  | { ok: false; error: string }
> {
  if (
    !isRecord(input) ||
    !(input.imageFile instanceof File) ||
    input.imageFile.size === 0
  ) {
    return { ok: true, value: null };
  }

  const result = await uploadImageFile(input.imageFile, "activities");
  if (!result.ok) return result;
  return { ok: true, value: result };
}

export async function deleteCard(input: unknown): Promise<ActivityActionResult> {
  if (!isRecord(input)) {
    return { ok: false, error: "No se recibieron los datos de la actividad." };
  }

  const expectedRevision = readExpectedRevision(input);
  if (expectedRevision === null) {
    return { ok: false, error: SECTIONS_REVISION_ERROR };
  }

  const idResult = validateCardId(input.id);
  if (!idResult.ok) return idResult;

  const loaded = await loadActivities();
  if (!loaded.ok) return loaded;

  const existing = loaded.value.section.items.find(
    (item) => item.id === idResult.value,
  );
  if (!existing) {
    return { ok: false, error: "No se encontró la actividad." };
  }

  const section: ActivitiesSection = {
    ...loaded.value.section,
    items: loaded.value.section.items.filter((item) => item.id !== existing.id),
  };

  const result = await persist(loaded.value.sections, expectedRevision, section, null);
  if (!result.ok) return result;

  if (existing.image) {
    await removeIfUnreferenced(existing.image.path, existing.image.publicUrl);
  }

  return result;
}

async function loadActivities(): Promise<LoadResult> {
  const stored = await readAdminSections();
  if (!stored) {
    return { ok: false, error: "No se pudo cargar la sección Actividades." };
  }

  const sections = stored.sections;
  const raw = sections.activities;
  const header: ActivitiesHeader = {
    title: raw.title,
    description: raw.description,
    pendingBadge: raw.pendingBadge,
    cardCta: raw.cardCta,
    mediaLabel: raw.mediaLabel,
    note: raw.note,
  };
  const items = raw.items.map((item, index) =>
    normalizeCard(item, index, header.cardCta),
  );

  return {
    ok: true,
    value: { section: { ...header, items }, sections, revision: stored.revision },
  };
}

async function persist(
  sections: Sections,
  expectedRevision: number,
  section: ActivitiesSection,
  uploadedPath: string | null,
): Promise<ActivityActionResult> {
  const result = await writeSections(
    { ...sections, activities: section },
    expectedRevision,
  );
  if (!result.ok) {
    if (uploadedPath) await rollbackUpload(uploadedPath);
    return result;
  }
  return { ok: true, section, revision: expectedRevision + 1 };
}

function normalizeCard(
  item: StoredActivityCard,
  index: number,
  fallbackCta: CtaLink,
): ActivityCard {
  return {
    id: item.id ?? `legacy-${index}`,
    name: item.name,
    consultationAriaLabel:
      item.consultationAriaLabel || `Consultar sobre ${item.name}`,
    schedule: item.schedule ?? "",
    image: item.image ?? null,
    cta: item.cta ?? fallbackCta,
  };
}

function buildCard(
  draft: ActivityCardDraft,
  existing: ActivityCard | null,
): ActivityCard {
  let image = existing?.image ?? null;
  if (draft.removeImage) image = null;
  if (draft.imagePath) {
    image = {
      path: draft.imagePath,
      publicUrl: getImagePublicUrl(draft.imagePath),
      alt: draft.imageAlt || draft.name,
    };
  } else if (image) {
    image = { ...image, alt: draft.imageAlt || draft.name };
  }

  return {
    id: existing?.id ?? draft.id ?? randomUUID(),
    name: draft.name,
    consultationAriaLabel: draft.consultationAriaLabel,
    schedule: draft.schedule,
    image,
    cta: draft.cta,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
