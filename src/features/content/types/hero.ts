import type { HeroContent } from "@/features/content/types/landing";

export type HeroSection = HeroContent;

export type HeroResult =
  | { ok: true; section: HeroSection; revision: number }
  | { ok: false; error: string };
