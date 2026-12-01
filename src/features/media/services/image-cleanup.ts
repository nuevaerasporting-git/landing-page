import { isImageReferenced } from "@/features/content/repositories/image-references";
import { isHeroImagePath } from "@/features/content/utils/validate-hero";
import { isNewsImagePath } from "@/features/content/utils/validate-news";
import { getAdminClient } from "@/shared/supabase/admin";

const MEDIA_BUCKET = "media";

export async function rollbackUpload(
  path: string,
  publicUrl: string,
): Promise<void> {
  await removeIfUnreferenced(path, publicUrl);
}

export async function removeIfUnreferenced(
  path: string,
  publicUrl: string,
): Promise<void> {
  if (!isNewsImagePath(path)) {
    console.warn("[news] Refusing to remove an invalid image path");
    return;
  }

  await removeWhenUnreferenced(path, publicUrl, "news");
}

export async function removeHeroImageIfUnreferenced(
  path: string,
  publicUrl: string,
): Promise<void> {
  if (!isHeroImagePath(path)) {
    console.warn("[hero] Refusing to remove an invalid image path");
    return;
  }

  await removeWhenUnreferenced(path, publicUrl, "hero");
}

async function removeWhenUnreferenced(
  path: string,
  publicUrl: string,
  section: "news" | "hero",
): Promise<void> {
  const referenced = await isImageReferenced(path, publicUrl);
  if (referenced) return;

  try {
    const { error } = await getAdminClient()
      .storage.from(MEDIA_BUCKET)
      .remove([path]);

    if (error) {
      console.warn(`[${section}] Could not remove image ${path}: ${error.message}`);
    }
  } catch {
    console.warn(`[${section}] Could not remove image ${path}`);
  }
}
