"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/features/auth/services/session";
import {
  createCard,
  deleteCard,
  saveHeader,
  updateCard,
} from "@/features/content/services/activities";
import type {
  ActivityActionResult,
} from "@/features/content/types/activities";

function finish(result: ActivityActionResult): ActivityActionResult {
  if (result.ok) {
    revalidatePath("/");
    revalidatePath("/admin/contenido/activities");
  }
  return result;
}

function readCardPayload(formData: FormData): Record<string, unknown> {
  const ctaHref = formData.get("ctaHref");
  const ctaLabel = formData.get("ctaLabel");
  const hasCustomCta =
    typeof ctaHref === "string" && ctaHref.trim().length > 0;

  return {
    expectedRevision: formData.get("expectedRevision"),
    id: formData.get("id"),
    name: formData.get("name"),
    schedule: formData.get("schedule"),
    imageFile: formData.get("image"),
    imageAlt: formData.get("imageAlt"),
    consultationAriaLabel: formData.get("consultationAriaLabel"),
    removeImage: formData.get("removeImage") === "true",
    cta: hasCustomCta ? { href: ctaHref, label: ctaLabel } : undefined,
  };
}

export async function saveActivitiesHeaderAction(
  formData: FormData,
): Promise<ActivityActionResult> {
  await requireRole(["admin", "editor"]);
  return finish(
    await saveHeader({
      expectedRevision: formData.get("expectedRevision"),
      title: formData.get("title"),
      description: formData.get("description"),
      pendingBadge: formData.get("pendingBadge"),
      cardCta: {
        href: formData.get("cardCtaHref"),
        label: formData.get("cardCtaLabel"),
      },
      mediaLabel: formData.get("mediaLabel"),
      note: formData.get("note"),
    }),
  );
}
export async function createActivityCardAction(
  formData: FormData,
): Promise<ActivityActionResult> {
  await requireRole(["admin", "editor"]);
  return finish(await createCard(readCardPayload(formData)));
}

export async function updateActivityCardAction(
  formData: FormData,
): Promise<ActivityActionResult> {
  await requireRole(["admin", "editor"]);
  return finish(await updateCard(readCardPayload(formData)));
}

export async function deleteActivityCardAction(
  formData: FormData,
): Promise<ActivityActionResult> {
  await requireRole(["admin", "editor"]);
  return finish(
    await deleteCard({
      id: formData.get("id"),
      expectedRevision: formData.get("expectedRevision"),
    }),
  );
}
