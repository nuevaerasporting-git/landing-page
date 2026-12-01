import { getAdminClient } from "@/shared/supabase/admin";

const MEDIA_BUCKET = "media";
const LOGO_PATH_PATTERN =
  /^sponsors\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|avif)$/i;

export async function removeSponsorLogo(path: string): Promise<void> {
  if (!LOGO_PATH_PATTERN.test(path)) {
    console.warn("[sponsors] Refusing to remove an invalid logo path");
    return;
  }

  try {
    const client = getAdminClient();
    const { count, error: referenceError } = await client
      .from("sponsors")
      .select("id", { count: "exact", head: true })
      .eq("logo_path", path);

    if (referenceError || count === null) {
      console.warn(
        `[sponsors] Could not check logo references${referenceError ? `: ${referenceError.message}` : ""}`,
      );
      return;
    }
    if (count > 0) return;

    const { error } = await client
      .storage.from(MEDIA_BUCKET)
      .remove([path]);

    if (error) console.warn(`[sponsors] Logo cleanup failed: ${error.message}`);
  } catch {
    console.warn("[sponsors] Storage unavailable during logo cleanup");
  }
}
