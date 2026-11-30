import {
  readAdminSections,
  writeAdminSection,
} from "@/features/content/repositories/admin-sections";
import type { HeroContent } from "@/features/content/types/landing";
import type { HeroResult } from "@/features/content/types/hero";
import { validateHeroSection } from "@/features/content/utils/validate-hero";

export async function getHeroSection(): Promise<HeroContent | null> {
  const sections = await readAdminSections("hero");
  return sections?.hero ?? null;
}

export async function saveHeroSection(input: unknown): Promise<HeroResult> {
  const parsed = validateHeroSection(input);
  if (!parsed.ok) return parsed;

  const sections = await readAdminSections("hero");
  if (!sections) {
    return { ok: false, error: "No se pudo cargar la sección Hero." };
  }

  const written = await writeAdminSection(sections, "hero", parsed.value, "Hero");
  if (!written.ok) return written;
  return { ok: true, section: parsed.value };
}
