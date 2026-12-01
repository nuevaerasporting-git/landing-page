import "server-only";

import { randomUUID } from "node:crypto";
import type { SectionKey } from "@/features/content/types/site-configuration";
import type { ImageExtension } from "@/features/media/types/media";
import { validateImage } from "@/features/media/utils/validate-image";
import { getAdminClient } from "@/shared/supabase/admin";

const MEDIA_BUCKET = "media";
const UPLOAD_ERROR = "No se pudo subir la imagen. Intentá de nuevo.";
const IMAGE_PATH_PATTERN =
  /^([a-z]+)\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|avif)$/i;

export type ImageUploadResult =
  | { ok: true; path: string; publicUrl: string }
  | { ok: false; error: string };

export async function uploadImageFile(
  file: File,
  section: SectionKey,
): Promise<ImageUploadResult> {
  if (file.size === 0) {
    return { ok: false, error: "Seleccioná una imagen para subir." };
  }

  const validation = await validateImage(file);
  if (!validation.ok) return validation;

  const extension: ImageExtension = validation.extension;
  const path = `${section}/${randomUUID()}.${extension}`;

  try {
    const storage = getAdminClient().storage.from(MEDIA_BUCKET);
    const bytes = await file.arrayBuffer();
    const { error } = await storage.upload(path, bytes, {
      contentType: validation.mimeType,
      upsert: false,
    });

    if (error) {
      console.warn("Supabase media upload failed", error.message);
      return { ok: false, error: UPLOAD_ERROR };
    }

    return { ok: true, path, publicUrl: storage.getPublicUrl(path).data.publicUrl };
  } catch {
    console.warn("Supabase media upload failed unexpectedly");
    await removeUploadedImage(path, section);
    return { ok: false, error: UPLOAD_ERROR };
  }
}

export async function removeUploadedImage(
  path: string,
  section: SectionKey,
): Promise<void> {
  const match = IMAGE_PATH_PATTERN.exec(path);
  if (!match || match[1] !== section) {
    console.warn("[media] Refusing to remove an invalid image path");
    return;
  }

  try {
    const { error } = await getAdminClient()
      .storage.from(MEDIA_BUCKET)
      .remove([path]);
    if (error) {
      console.warn(`[media] Could not remove image ${path}: ${error.message}`);
    }
  } catch {
    console.warn(`[media] Could not remove image ${path}`);
  }
}
