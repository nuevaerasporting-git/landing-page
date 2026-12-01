"use client";

import { useState, useTransition } from "react";
import { saveSectionVisibilityAction } from "@/features/content/actions/section-visibility";
import type { PublicSectionKey } from "@/features/content/utils/section-visibility";

interface SectionVisibilityFormProps {
  section: PublicSectionKey;
  revision: number;
  initialVisible: boolean;
}

const SECTION_LABELS: Record<PublicSectionKey, string> = {
  hero: "Hero",
  activities: "Actividades",
  membership: "Asociarse",
  news: "Novedades",
  sponsors: "Patrocinadores",
};

export function SectionVisibilityForm({
  section,
  revision: initialRevision,
  initialVisible,
}: SectionVisibilityFormProps) {
  const [visible, setVisible] = useState(initialVisible);
  const [revision, setRevision] = useState(initialRevision);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (revision !== initialRevision) {
    setVisible(initialVisible);
    setRevision(initialRevision);
  }

  function toggleVisibility() {
    const formData = new FormData();
    formData.set("section", section);
    formData.set("visible", String(!visible));
    formData.set("expectedRevision", String(revision));
    setError(null);

    startTransition(async () => {
      try {
        const result = await saveSectionVisibilityAction(formData);
        if (!result.ok) {
          setError(result.error);
          return;
        }

        setVisible(result.visible);
        setRevision(result.revision);
      } catch {
        setError("No se pudo guardar el cambio. Intentá de nuevo.");
      }
    });
  }

  return (
    <section
      aria-label={`Visibilidad de ${SECTION_LABELS[section]}`}
      className="flex flex-col gap-4 rounded-lg border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <p role="status" className="text-sm font-bold">
          {visible ? "Visible en el sitio" : "Oculta en el sitio"}
        </p>
        <p className="mt-1 text-sm text-muted">
          {visible
            ? "La sección y sus enlaces públicos se muestran."
            : "El contenido se conserva y no se muestra en la portada."}
        </p>
        {error ? (
          <p role="alert" className="mt-2 text-sm font-semibold text-brand">
            {error}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={toggleVisibility}
        disabled={isPending}
        aria-busy={isPending}
        className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md border border-line px-4 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending
          ? "Guardando…"
          : visible
            ? "Ocultar sección"
            : "Mostrar sección"}
      </button>
    </section>
  );
}
