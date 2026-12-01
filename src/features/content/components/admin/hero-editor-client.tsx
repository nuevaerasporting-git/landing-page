"use client";

import { useState, useTransition } from "react";
import { saveHeroSectionAction } from "@/features/content/actions/hero";
import type { HeroResult, HeroSection } from "@/features/content/types/hero";
import type { ActivityImage } from "@/features/content/types/landing";
import { ImageUploader } from "@/features/media/components/image-uploader";
import type { UploadedImageDetails } from "@/features/media/types/media";
import {
  SectionFieldsForm,
  type SectionFormGroup,
} from "./section-fields-form";

const HREF_HINT = "Solo destinos internos: #asociate o /contacto.";
const DEFAULT_ERROR = "No se pudo completar la operación. Intentá de nuevo.";
const DEFAULT_ALT = "Imagen de la portada";

interface HeroEditorClientProps {
  section: HeroSection;
  revision: number;
}

interface Notice {
  kind: "success" | "error";
  text: string;
}

export function HeroEditorClient({ section, revision: initialRevision }: HeroEditorClientProps) {
  const [current, setCurrent] = useState(section);
  const [revision, setRevision] = useState(initialRevision);
  const [savedImage, setSavedImage] = useState<ActivityImage | null>(
    section.image ?? null,
  );
  const [image, setImage] = useState<ActivityImage | null>(savedImage);
  const [removeImage, setRemoveImage] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [version, setVersion] = useState(0);
  const [isPending, startTransition] = useTransition();

  function handleSave(formData: FormData) {
    startTransition(async () => {
      try {
        const result: HeroResult = await saveHeroSectionAction(formData);
        if (result.ok) {
          setCurrent(result.section);
          setRevision(result.revision);
          setSavedImage(result.section.image ?? null);
          setNotice({
            kind: "success",
            text: "La portada se guardó correctamente.",
          });
          setVersion((value) => value + 1);
        } else {
          setNotice({ kind: "error", text: result.error });
        }
      } catch {
        setNotice({ kind: "error", text: DEFAULT_ERROR });
      }
    });
  }

  function handleUploaded(result: UploadedImageDetails) {
    setImage({
      path: result.path,
      publicUrl: result.publicUrl,
      alt: image?.alt || DEFAULT_ALT,
    });
    setRemoveImage(false);
  }

  function handleRemove() {
    setImage(null);
    setRemoveImage(Boolean(image ?? savedImage));
  }

  function handleRemoveToggle(checked: boolean) {
    setRemoveImage(checked);
    setImage(checked ? null : savedImage);
  }

  function handleAltChange(value: string) {
    setImage((currentImage) =>
      currentImage ? { ...currentImage, alt: value } : null,
    );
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

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)]">
        <SectionFieldsForm
          key={version}
          title="Textos de la portada"
          description="Se muestran en la landing. Los cambios se publican al guardar."
          groups={groups}
          disabled={isPending}
          submitLabel="Guardar portada"
          onSave={handleSave}
        >
          <input type="hidden" name="expectedRevision" value={revision} />
          <input type="hidden" name="imagePath" value={image?.path ?? ""} />
          <input
            type="hidden"
            name="imagePublicUrl"
            value={image?.publicUrl ?? ""}
          />
          <input type="hidden" name="imageAlt" value={image?.alt ?? ""} />
          <input
            type="hidden"
            name="removeImage"
            value={removeImage ? "true" : "false"}
          />

          <fieldset className="space-y-3 rounded-lg border border-line bg-surface p-4">
            <legend className="px-1 text-xs font-bold uppercase tracking-[0.1em] text-muted">
              Imagen de la portada
            </legend>
            <div>
              <label
                htmlFor="hero-image-alt"
                className="block text-xs font-bold uppercase tracking-[0.1em] text-muted"
              >
                Texto alternativo
              </label>
              <input
                id="hero-image-alt"
                name="heroImageAlt"
                value={image?.alt ?? ""}
                onChange={(event) => handleAltChange(event.target.value)}
                disabled={isPending || removeImage || !image}
                className="mt-2 h-11 w-full rounded-md border border-line bg-white px-3 text-sm text-ink disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>
            <label
              htmlFor="hero-remove-image"
              className="flex min-h-11 items-center gap-2 text-sm font-semibold text-ink"
            >
              <input
                id="hero-remove-image"
                type="checkbox"
                checked={removeImage}
                onChange={(event) => handleRemoveToggle(event.target.checked)}
                disabled={isPending || !savedImage}
                className="h-5 w-5 accent-brand"
              />
              Quitar imagen
            </label>
          </fieldset>
        </SectionFieldsForm>

        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-muted">
            Vista previa de la imagen
          </p>
          <div className="mt-3">
            <ImageUploader
              section="hero"
              value={image?.publicUrl ?? null}
              onUploaded={handleUploaded}
              label="Imagen de la portada"
              removeLabel="Descartar imagen"
              onRemove={handleRemove}
              disabled={isPending || removeImage}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
