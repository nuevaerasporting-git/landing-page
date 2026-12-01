"use server";

import { revalidatePath } from "next/cache";
import { saveMembershipSection } from "@/features/content/services/membership";
import type { MembershipResult } from "@/features/content/types/membership";

const ADMIN_PATH = "/admin/contenido/membership";

// TODO(auth): validar requireRole(["admin", "editor"])
export async function saveMembershipSectionAction(
  formData: FormData,
): Promise<MembershipResult> {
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
