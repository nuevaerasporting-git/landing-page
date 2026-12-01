import type { SiteContent } from "@/features/content/types/landing";

export type SiteSection = SiteContent;

export type SiteResult =
  | { ok: true; section: SiteSection; revision: number }
  | { ok: false; error: string };
