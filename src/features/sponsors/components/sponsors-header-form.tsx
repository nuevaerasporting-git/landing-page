"use client";

import { useState, useTransition } from "react";
import { SectionFieldsForm } from "@/features/content/components/admin/section-fields-form";
import type { SponsorsContent } from "@/features/content/types/landing";
import { saveSponsorsHeaderAction } from "@/features/sponsors/actions/save-sponsors-header";

const DEFAULT_ERROR = "No se pudo completar la operación. Intentá de nuevo.";

interface Notice {
  tone: "success" | "error";
  text: string;
}

interface SponsorsHeaderFormProps {
  initialHeader: SponsorsContent;
  revision: number;
}

export function SponsorsHeaderForm({
  initialHeader,
  revision: initialRevision,
}: SponsorsHeaderFormProps) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const [revision, setRevision] = useState(initialRevision);
  const [isPending, startTransition] = useTransition();

  if (revision !== initialRevision) {
    setRevision(initialRevision);
  }

  function handleSave(formData: FormData) {
    startTransition(async () => {
      try {
        const result = await saveSponsorsHeaderAction(formData);
        if (result.ok) setRevision(result.revision);
        setNotice(
          result.ok
            ? {
                tone: "success",
                text: "Los textos de la sección se guardaron correctamente.",
              }
            : { tone: "error", text: result.error },
        );
      } catch {
        setNotice({ tone: "error", text: DEFAULT_ERROR });
      }
    });
  }

  return (
    <div className="space-y-4">
      {notice ? (
        <div
          role={notice.tone === "error" ? "alert" : "status"}
          className={`rounded-lg border px-4 py-3 text-sm font-semibold ${
            notice.tone === "error"
              ? "border-brand bg-white text-brand"
              : "border-line bg-white text-ink"
          }`}
        >
          {notice.text}
        </div>
      ) : null}

      <SectionFieldsForm
        title="Textos de la sección"
        description="Se muestran en la landing. Los cambios se publican al guardar."
        groups={[
          {
            legend: "Patrocinadores",
            fields: [
              {
                name: "title",
                label: "Título",
                value: initialHeader.title,
                required: true,
              },
              {
                name: "description",
                label: "Descripción",
                value: initialHeader.description,
                type: "textarea",
                required: true,
                wide: true,
              },
              {
                name: "carouselHelp",
                label: "Ayuda del carrusel",
                value: initialHeader.carouselHelp,
                type: "textarea",
                wide: true,
              },
              {
                name: "regionLabel",
                label: "Etiqueta de la región",
                value: initialHeader.regionLabel,
                required: true,
              },
              {
                name: "slotLabel",
                label: "Etiqueta del espacio",
                value: initialHeader.slotLabel,
                required: true,
              },
              {
                name: "note",
                label: "Nota",
                value: initialHeader.note,
                type: "textarea",
                wide: true,
              },
            ],
          },
        ]}
        disabled={isPending}
        submitLabel="Guardar textos"
        onSave={handleSave}
      >
        <input type="hidden" name="expectedRevision" value={revision} />
      </SectionFieldsForm>
    </div>
  );
}
