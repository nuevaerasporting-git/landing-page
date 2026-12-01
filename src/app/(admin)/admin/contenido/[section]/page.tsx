import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { requireRole } from "@/features/auth/services/session";
import { ActivitiesEditor } from "@/features/content/components/admin/activities-editor";
import { HeroEditor } from "@/features/content/components/admin/hero-editor";
import { MembershipEditor } from "@/features/content/components/admin/membership-editor";
import { NewsEditor } from "@/features/content/components/admin/news-editor";
import { SectionVisibilityForm } from "@/features/content/components/admin/section-visibility-form";
import { SiteEditor } from "@/features/content/components/admin/site-editor";
import { ADMIN_SECTIONS, isSectionKey } from "@/features/content/data/admin";
import { readAdminSections } from "@/features/content/repositories/admin-sections";
import {
  getSectionVisibility,
  isPublicSectionKey,
} from "@/features/content/utils/section-visibility";

interface SectionEditorPageProps {
  params: Promise<{ section: string }>;
}

function SectionEditorSkeleton() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-8" aria-hidden="true">
      <div className="h-9 w-56 animate-pulse rounded bg-surface" />
      <div className="h-20 animate-pulse rounded-lg border border-line bg-white" />
      <div className="h-64 animate-pulse rounded-lg border border-line bg-white" />
    </div>
  );
}

interface EditorHeadingProps {
  label: string;
  description?: string;
}

function EditorHeading({ label, description }: EditorHeadingProps) {
  return (
    <div>
      <Link
        href="/admin"
        className="inline-flex min-h-11 items-center text-sm font-semibold text-muted transition-colors hover:text-brand"
      >
        Volver al dashboard
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight">{label}</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
    </div>
  );
}

async function SectionEditor({ params }: SectionEditorPageProps) {
  await requireRole(["admin", "editor"]);
  const { section } = await params;
  if (!isSectionKey(section)) notFound();
  if (section === "sponsors") redirect("/admin/patrocinadores");

  const visibilitySection = isPublicSectionKey(section) ? section : null;
  const visibilitySnapshot = visibilitySection
    ? await readAdminSections("section-visibility")
    : null;
  const descriptor = ADMIN_SECTIONS.find((item) => item.key === section);
  const label = descriptor?.label ?? section;
  const heading = (
    <>
      <EditorHeading label={label} description={descriptor?.description} />
      {visibilitySection ? (
        visibilitySnapshot ? (
          <SectionVisibilityForm
            section={visibilitySection}
            revision={visibilitySnapshot.revision}
            initialVisible={
              getSectionVisibility(visibilitySnapshot.sections.visibility)[
                visibilitySection
              ]
            }
          />
        ) : (
          <div
            role="alert"
            className="rounded-lg border border-line bg-white p-4 text-sm font-semibold text-brand"
          >
            No se pudo cargar el estado de visibilidad de la sección.
          </div>
        )
      ) : null}
    </>
  );

  if (section === "hero") {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-8">
        {heading}
        <HeroEditor />
      </div>
    );
  }

  if (section === "activities") {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-8">
        {heading}
        <ActivitiesEditor />
      </div>
    );
  }

  if (section === "membership") {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-8">
        {heading}
        <MembershipEditor />
      </div>
    );
  }

  if (section === "site") {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-8">
        {heading}
        <SiteEditor />
      </div>
    );
  }

  if (section === "news") {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-8">
        {heading}
        <NewsEditor />
      </div>
    );
  }

  notFound();
}

export default function SectionEditorPage({ params }: SectionEditorPageProps) {
  return (
    <Suspense fallback={<SectionEditorSkeleton />}>
      <SectionEditor params={params} />
    </Suspense>
  );
}
