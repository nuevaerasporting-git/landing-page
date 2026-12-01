"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/features/auth/services/session";
import { saveMembershipSection } from "@/features/content/services/membership";
import type { MembershipResult } from "@/features/content/types/membership";

const ADMIN_PATH = "/admin/contenido/membership";

export async function saveMembershipSectionAction(
  formData: FormData,
): Promise<MembershipResult> {
  await requireRole(["admin", "editor"]);
  const result = await saveMembershipSection({
    expectedRevision: formData.get("expectedRevision"),
    title: formData.get("title"),
    description: formData.get("description"),
    note: formData.get("note"),
    ctaLabel: formData.get("ctaLabel"),
    ctaHref: formData.get("ctaHref"),
    blocks: formData.get("blocks"),
  });

  if (result.ok) {
    revalidatePath("/");
    revalidatePath(ADMIN_PATH);
  }
  return result;
}
