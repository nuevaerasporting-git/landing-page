"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/features/auth/services/session";
import {
  createNews,
  deleteNews,
  saveNewsHeader,
  updateNews,
  type NewsHeaderResult,
} from "@/features/content/services/news";
import type {
  NewsMutationResult,
} from "@/features/content/types/news";

const PUBLIC_PATH = "/";
const NEWS_ADMIN_PATH = "/admin/contenido/news";

interface ActionResult {
  ok: boolean;
  error?: string;
}

function finish<T extends ActionResult>(result: T): T {
  if (result.ok) {
    revalidatePath(PUBLIC_PATH);
    revalidatePath(NEWS_ADMIN_PATH);
  }
  return result;
}

function readNewsPayload(formData: FormData): Record<string, unknown> {
  return {
    expectedRevision: formData.get("expectedRevision"),
    id: formData.get("id"),
    title: formData.get("title"),
    publishedAt: formData.get("publishedAt"),
    description: formData.get("description"),
    instagramUrl: formData.get("instagramUrl"),
    imageFile: formData.get("image"),
  };
}

export async function saveNewsHeaderAction(
  formData: FormData,
): Promise<NewsHeaderResult> {
  await requireRole(["admin", "editor"]);
  return finish(
    await saveNewsHeader({
      expectedRevision: formData.get("expectedRevision"),
      title: formData.get("title"),
      description: formData.get("description"),
      mediaLabel: formData.get("mediaLabel"),
      cardTitle: formData.get("cardTitle"),
      cardDescription: formData.get("cardDescription"),
      note: formData.get("note"),
    }),
  );
}
export async function createNewsAction(
  formData: FormData,
): Promise<NewsMutationResult> {
  await requireRole(["admin", "editor"]);
  return finish(await createNews(readNewsPayload(formData)));
}

export async function updateNewsAction(
  formData: FormData,
): Promise<NewsMutationResult> {
  await requireRole(["admin", "editor"]);
  const payload = readNewsPayload(formData);
  return finish(await updateNews(payload.id, payload));
}

export async function deleteNewsAction(
  formData: FormData,
): Promise<NewsMutationResult> {
  await requireRole(["admin", "editor"]);
  return finish(
    await deleteNews(formData.get("id"), {
      expectedRevision: formData.get("expectedRevision"),
    }),
  );
}
