import {
  readAdminSections,
  writeAdminSection,
} from "@/features/content/repositories/admin-sections";
import {
  createNewsItem,
  deleteNewsItem,
  getNewsImagePublicUrl,
  readNewsSection,
  updateNewsItem,
} from "@/features/content/repositories/news";
import { readPublicNewsSection } from "@/features/content/repositories/public-news";
import type {
  NewsMutationResult,
  NewsReadResult,
} from "@/features/content/types/news";
import {
  readExpectedRevision,
  SECTIONS_CONFLICT_ERROR,
  SECTIONS_REVISION_ERROR,
} from "@/features/content/utils/section-revision";
import {
  isNewsImagePath,
  validateNewsDraft,
  validateNewsHeader,
  validateNewsId,
} from "@/features/content/utils/validate-news";
import {
  removeIfUnreferenced,
  rollbackUpload,
} from "@/features/media/services/image-cleanup";
import { uploadImageFile } from "@/features/media/services/upload-image";

export type NewsHeaderResult =
  | { ok: true; revision: number }
  | { ok: false; error: string };

const MISSING_ERROR = "No se encontró la noticia.";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function publicUrlFor(path: string): Promise<string> {
  try {
    return getNewsImagePublicUrl(path);
  } catch {
    console.warn(`[news] Could not derive the public URL for ${path}`);
    return "";
  }
}

async function rollbackUploadIfNeeded(path: string | null): Promise<void> {
  if (!path) return;
  await rollbackUpload(path, await publicUrlFor(path));
}

async function cleanupImage(path: string): Promise<void> {
  if (!isNewsImagePath(path)) return;
  await removeIfUnreferenced(path, await publicUrlFor(path));
}

export async function getPublicNewsSection(): Promise<NewsReadResult> {
  return readPublicNewsSection();
}

export async function getAdminNewsSection(): Promise<NewsReadResult> {
  return readNewsSection();
}

export async function saveNewsHeader(input: unknown): Promise<NewsHeaderResult> {
  const expectedRevision = readExpectedRevision(input);
  if (expectedRevision === null) {
    return { ok: false, error: SECTIONS_REVISION_ERROR };
  }

  const parsed = validateNewsHeader(input);
  if (!parsed.ok) return parsed;

  const stored = await readAdminSections("news");
  if (!stored) {
    return { ok: false, error: "No se pudo cargar la sección Novedades." };
  }
  if (stored.revision !== expectedRevision) {
    return { ok: false, error: SECTIONS_CONFLICT_ERROR };
  }

  const section = { ...stored.sections.news, ...parsed.value };
  const written = await writeAdminSection(
    stored.sections,
    "news",
    section,
    "Novedades",
    expectedRevision,
  );
  if (!written.ok) return written;

  return { ok: true, revision: expectedRevision + 1 };
}

export async function createNews(input: unknown): Promise<NewsMutationResult> {
  const expectedRevision = readExpectedRevision(input);
  if (expectedRevision === null) {
    return { ok: false, error: SECTIONS_REVISION_ERROR };
  }

  const imageFile = readImageFile(input);
  if (!imageFile) {
    return { ok: false, error: "Subí una imagen antes de guardar la noticia." };
  }

  const upload = await uploadImageFile(imageFile, "news");
  if (!upload.ok) return upload;

  const parsed = validateNewsDraft(withImagePath(input, upload.path));
  if (!parsed.ok) {
    await rollbackUploadIfNeeded(upload.path);
    return parsed;
  }

  const result = await createNewsItem(parsed.value, expectedRevision);
  if (!result.ok) {
    await rollbackUploadIfNeeded(upload.path);
    return result;
  }

  return result;
}

export async function updateNews(
  id: unknown,
  input: unknown,
): Promise<NewsMutationResult> {
  const expectedRevision = readExpectedRevision(input);
  if (expectedRevision === null) {
    return { ok: false, error: SECTIONS_REVISION_ERROR };
  }

  const idResult = validateNewsId(id);
  if (!idResult.ok) return idResult;

  const current = await getAdminNewsSection();
  if (!current.ok) return current;

  const previous = current.section.items.find(
    (item) => item.id === idResult.value,
  );
  if (!previous) return { ok: false, error: MISSING_ERROR };

  const imageFile = readImageFile(input);
  const upload = imageFile
    ? await uploadImageFile(imageFile, "news")
    : null;
  if (upload && !upload.ok) return upload;
  const imagePath = upload?.ok ? upload.path : previous.imagePath;

  const parsed = validateNewsDraft(withImagePath(input, imagePath));
  if (!parsed.ok) {
    if (upload?.ok) await rollbackUploadIfNeeded(upload.path);
    return parsed;
  }

  const result = await updateNewsItem(idResult.value, parsed.value, expectedRevision);
  if (!result.ok) {
    if (upload?.ok) await rollbackUploadIfNeeded(upload.path);
    return result;
  }

  if (previous.imagePath !== parsed.value.imagePath) {
    await cleanupImage(previous.imagePath);
  }

  return result;
}

function readImageFile(input: unknown): File | null {
  if (
    !isRecord(input) ||
    !(input.imageFile instanceof File) ||
    input.imageFile.size === 0
  ) {
    return null;
  }
  return input.imageFile;
}

function withImagePath(input: unknown, imagePath: string): unknown {
  return isRecord(input) ? { ...input, imagePath } : input;
}

export async function deleteNews(
  id: unknown,
  input: unknown,
): Promise<NewsMutationResult> {
  const expectedRevision = readExpectedRevision(input);
  if (expectedRevision === null) {
    return { ok: false, error: SECTIONS_REVISION_ERROR };
  }

  const idResult = validateNewsId(id);
  if (!idResult.ok) return idResult;

  const current = await getAdminNewsSection();
  if (!current.ok) return current;

  const item = current.section.items.find(
    (candidate) => candidate.id === idResult.value,
  );
  if (!item) return { ok: false, error: MISSING_ERROR };

  const result = await deleteNewsItem(idResult.value, expectedRevision);
  if (!result.ok) return result;

  await cleanupImage(item.imagePath);
  return result;
}
