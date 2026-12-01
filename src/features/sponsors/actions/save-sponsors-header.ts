"use server";

import { requireRole } from "@/features/auth/services/session";
import {
  saveSponsorsHeader,
  type SponsorsHeaderResult,
} from "@/features/sponsors/services/save-sponsors-header";

export async function saveSponsorsHeaderAction(
  formData: FormData,
): Promise<SponsorsHeaderResult> {
  await requireRole(["admin", "editor"]);
  return saveSponsorsHeader({
    expectedRevision: formData.get("expectedRevision"),
    title: formData.get("title"),
    description: formData.get("description"),
    carouselHelp: formData.get("carouselHelp"),
    regionLabel: formData.get("regionLabel"),
    slotLabel: formData.get("slotLabel"),
    note: formData.get("note"),
  });
}
