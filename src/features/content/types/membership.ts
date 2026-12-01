import type { MembershipBlock, MembershipContent } from "@/features/content/types/landing";

export interface MembershipSectionData extends MembershipContent {
  blocks: MembershipBlock[];
}

export type MembershipResult =
  | { ok: true; section: MembershipSectionData; revision: number }
  | { ok: false; error: string };
