import { readAdminSections, writeAdminSection } from "@/features/content/repositories/admin-sections";
import type { SiteResult, SiteSection } from "@/features/content/types/site";
import {
  readExpectedRevision,
  SECTIONS_CONFLICT_ERROR,
  SECTIONS_REVISION_ERROR,
} from "@/features/content/utils/section-revision";
import { validateSiteSection } from "@/features/content/utils/validate-site";
import {
  removeSiteImageIfUnreferenced,
} from "@/features/media/services/image-cleanup";
import {
  removeUploadedImage,
  uploadImageFile,
} from "@/features/media/services/upload-image";
import { getMediaPublicUrl } from "@/features/media/utils/get-public-url";

export async function getSiteSection(): Promise<{
  section: SiteSection;
  revision: number;
} | null> {
  const stored = await readAdminSections("site");
  if (!stored) return null;
  return { section: stored.sections.site, revision: stored.revision };
}

export async function saveSiteSection(input: unknown): Promise<SiteResult> {
  const expectedRevision = readExpectedRevision(input);
  if (expectedRevision === null) {
    return { ok: false, error: SECTIONS_REVISION_ERROR };
  }

  const parsed = validateSiteSection(input);
  if (!parsed.ok) return parsed;

  const stored = await readAdminSections("site");
  if (!stored) return { ok: false, error: "No se pudo cargar la configuración del sitio." };
  if (stored.revision !== expectedRevision) {
    return { ok: false, error: SECTIONS_CONFLICT_ERROR };
  }

  const imageFile = readWordmarkImageFile(input);
  const uploaded = imageFile
    ? await uploadImageFile(imageFile, "site")
    : null;
  if (uploaded && !uploaded.ok) return uploaded;

  const section = uploaded?.ok
    ? {
        ...parsed.value,
        wordmark: {
          ...parsed.value.wordmark,
          image: { ...parsed.value.wordmark.image, src: uploaded.publicUrl },
        },
      }
    : parsed.value;

  const written = await writeAdminSection(
    stored.sections,
    "site",
    section,
    "Configuración del sitio",
    expectedRevision,
  );
  if (!written.ok) {
    if (uploaded?.ok) await removeUploadedImage(uploaded.path, "site");
    return written;
  }

  if (uploaded?.ok) {
    const previousPath = readManagedSiteImagePath(
      stored.sections.site.wordmark.image.src,
    );
    if (previousPath) {
      await removeSiteImageIfUnreferenced(
        previousPath,
        stored.sections.site.wordmark.image.src,
      );
    }
  }

  return { ok: true, section, revision: expectedRevision + 1 };
}

function readWordmarkImageFile(value: unknown): File | null {
  if (
    typeof value !== "object" ||
    value === null ||
    !("wordmarkImageFile" in value) ||
    !(value.wordmarkImageFile instanceof File) ||
    value.wordmarkImageFile.size === 0
  ) {
    return null;
  }
  return value.wordmarkImageFile;
}

function readManagedSiteImagePath(publicUrl: string): string | null {
  const marker = "site/media-replacement-probe.jpg";
  try {
    const base = new URL(getMediaPublicUrl(marker));
    const candidate = new URL(publicUrl);
    const pathPrefix = base.pathname.slice(0, -marker.length);
    if (
      candidate.origin !== base.origin ||
      !candidate.pathname.startsWith(pathPrefix) ||
      candidate.search.length > 0 ||
      candidate.hash.length > 0
    ) {
      return null;
    }

    const path = decodeURIComponent(candidate.pathname.slice(pathPrefix.length));
    return /^site\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|avif)$/i.test(path)
      ? path
      : null;
  } catch {
    console.warn("[site] Could not identify the previous image in Storage");
    return null;
  }
}
