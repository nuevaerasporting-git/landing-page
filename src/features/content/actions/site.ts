"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/features/auth/services/session";
import { saveSiteSection } from "@/features/content/services/site";
import type { SiteResult } from "@/features/content/types/site";

const ADMIN_PATH = "/admin/contenido/site";

export async function saveSiteSectionAction(formData: FormData): Promise<SiteResult> {
  await requireRole(["admin", "editor"]);
  const result = await saveSiteSection({
    expectedRevision: formData.get("expectedRevision"),
    metadataTitle: formData.get("metadataTitle"),
    metadataDescription: formData.get("metadataDescription"),
    navigation: formData.get("navigation"),
    wordmarkSrc: formData.get("wordmarkSrc"),
    wordmarkImageFile: formData.get("image"),
    wordmarkAlt: formData.get("wordmarkAlt"),
    wordmarkWidth: formData.get("wordmarkWidth"),
    wordmarkHeight: formData.get("wordmarkHeight"),
    wordmarkPrimaryLine: formData.get("wordmarkPrimaryLine"),
    wordmarkSecondaryLine: formData.get("wordmarkSecondaryLine"),
    headerHomeHref: formData.get("headerHomeHref"),
    headerHomeAriaLabel: formData.get("headerHomeAriaLabel"),
    headerPrimaryNavLabel: formData.get("headerPrimaryNavLabel"),
    headerCtaLabel: formData.get("headerCtaLabel"),
    headerCtaHref: formData.get("headerCtaHref"),
    mobileOpenMenuLabel: formData.get("mobileOpenMenuLabel"),
    mobileCloseMenuLabel: formData.get("mobileCloseMenuLabel"),
    mobileNavLabel: formData.get("mobileNavLabel"),
    mobileCtaLabel: formData.get("mobileCtaLabel"),
    mobileCtaHref: formData.get("mobileCtaHref"),
    footerLocationPrimary: formData.get("footerLocationPrimary"),
    footerLocationSecondary: formData.get("footerLocationSecondary"),
    footerNavLabel: formData.get("footerNavLabel"),
    footerSectionsLabel: formData.get("footerSectionsLabel"),
    footerContactLabel: formData.get("footerContactLabel"),
    footerContactDescription: formData.get("footerContactDescription"),
    footerLocationLabel: formData.get("footerLocationLabel"),
    footerLocationDescription: formData.get("footerLocationDescription"),
    footerCopyright: formData.get("footerCopyright"),
    skipLinkLabel: formData.get("skipLinkLabel"),
  });

  if (result.ok) {
    revalidatePath("/", "layout");
    revalidatePath(ADMIN_PATH);
  }
  return result;
}
