"use client";

import { useState, useTransition } from "react";
import { saveHeroSectionAction } from "@/features/content/actions/hero";
import type { HeroResult, HeroSection } from "@/features/content/types/hero";
import {
  SectionFieldsForm,
  type SectionFormGroup,
} from "./section-fields-form";

const HREF_HINT = "Solo destinos internos: #asociate o /contacto.";
const DEFAULT_ERROR = "No se pudo completar la operación. Intentá de nuevo.";

interface HeroEditorClientProps {
  section: HeroSection;
}

interface Notice {
  kind: "success" | "error";
  text: string;
}

export function HeroEditorClient({ section }: HeroEditorClientProps) {
  const [current, setCurrent] = useState(section);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [version, setVersion] = useState(0);
  const [isPending, startTransition] = useTransition();

  function handleSave(formData: FormData) {
    startTransition(async () => {
      try {
        const result: HeroResult = await saveHeroSectionAction(formData);
        if (result.ok) {
          setCurrent(result.section);
          setNotice({ kind: "success", text: "Los textos se guardaron correctamente." });
          setVersion((value) => value + 1);
        } else {
          setNotice({ kind: "error", text: result.error });
        }
      } catch {
        setNotice({ kind: "error", text: DEFAULT_ERROR });
      }
    });
  }

  const groups: SectionFormGroup[] = [
    {
      legend: "Textos de la portada",
      fields: [
        { name: "eyebrow", label: "Bajada", value: current.eyebrow, required: true },
        { name: "titleLead", label: "Título principal", value: current.titleLead, required: true },
        { name: "titleEmphasis", label: "Énfasis del título", value: current.titleEmphasis, required: true },
        { name: "subtitle", label: "Subtítulo", value: current.subtitle, required: true, wide: true },
        { name: "note", label: "Nota", value: current.note, type: "textarea", wide: true },
      ],
    },
    {
      legend: "Botones",
      fields: [
        { name: "primaryCtaLabel", label: "Botón principal · texto", value: current.primaryCta.label, required: true },
        { name: "primaryCtaHref", label: "Botón principal · destino", value: current.primaryCta.href, required: true, hint: HREF_HINT },
        { name: "secondaryCtaLabel", label: "Botón secundario · texto", value: current.secondaryCta.label, required: true },
        { name: "secondaryCtaHref", label: "Botón secundario · destino", value: current.secondaryCta.href, required: true, hint: HREF_HINT },
      ],
    },
    {
      legend: "Imagen pendiente",
      fields: [
        { name: "mediaLabel", label: "Imagen · texto", value: current.media.label },
        { name: "mediaDetail", label: "Imagen · detalle", value: current.media.detail ?? "" },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {notice ? (
        <div
          role={notice.kind === "error" ? "alert" : "status"}
          className={`rounded-lg border px-4 py-3 text-sm font-semibold ${
            notice.kind === "error"
              ? "border-brand bg-white text-brand"
              : "border-line bg-white text-ink"
          }`}
        >
          {notice.text}
        </div>
      ) : null}

      <SectionFieldsForm
        key={version}
        title="Textos de la portada"
        description="Se muestran en la landing. Los cambios se publican al guardar."
        groups={groups}
        disabled={isPending}
        submitLabel="Guardar portada"
        onSave={handleSave}
      />
    </div>
  );
}
