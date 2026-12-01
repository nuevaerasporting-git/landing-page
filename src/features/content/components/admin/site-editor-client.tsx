"use client";

import { useMemo, useState, useTransition } from "react";
import { saveSiteSectionAction } from "@/features/content/actions/site";
import type { NavItem } from "@/features/content/types/landing";
import type { SiteResult, SiteSection } from "@/features/content/types/site";
import { ImageUploader } from "@/features/media/components/image-uploader";
import { SiteNavigationEditor } from "./site-navigation-editor";

const DEFAULT_ERROR = "No se pudo completar la operación. Intentá de nuevo.";
const HREF_HINT = "Solo destinos internos: #asociate o /contacto.";
const INPUT = "mt-2 w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink disabled:cursor-not-allowed disabled:opacity-60";
const LABEL = "block text-xs font-bold uppercase tracking-[0.1em] text-muted";
interface Props { section: SiteSection; revision: number }
interface FieldDef { name: string; label: string; value: string; required?: boolean; wide?: boolean; textarea?: boolean; hint?: string; type?: string }

export function SiteEditorClient({ section, revision: initialRevision }: Props) {
  const [current, setCurrent] = useState(section);
  const [revision, setRevision] = useState(initialRevision);
  const [navigation, setNavigation] = useState<NavItem[]>(section.navigation);
  const [version, setVersion] = useState(0);
  const [notice, setNotice] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();
  const navigationJson = useMemo(() => JSON.stringify(navigation), [navigation]);

  function handleSave(formData: FormData) {
    startTransition(async () => {
      try {
        const result: SiteResult = await saveSiteSectionAction(formData);
        if (result.ok) { setCurrent(result.section); setRevision(result.revision); setNavigation(result.section.navigation); setVersion((value) => value + 1); setNotice({ kind: "success", text: "La configuración se guardó correctamente." }); }
        else setNotice({ kind: "error", text: result.error });
      } catch { setNotice({ kind: "error", text: DEFAULT_ERROR }); }
    });
  }

  return (
    <div className="space-y-6">
      {notice ? <div role={notice.kind === "error" ? "alert" : "status"} className={`rounded-lg border px-4 py-3 text-sm font-semibold ${notice.kind === "error" ? "border-brand bg-white text-brand" : "border-line bg-white text-ink"}`}>{notice.text}</div> : null}
      <form id="site-config-form" action={handleSave} className="space-y-5 rounded-lg border border-line bg-white p-5 sm:p-6">
        <div><h2 className="text-xl font-extrabold tracking-tight">Configuración del sitio</h2><p className="mt-1 text-sm text-muted">Se muestran en la landing. Los cambios se publican al guardar.</p></div>
        <input type="hidden" name="expectedRevision" value={revision} />
        <input type="hidden" name="navigation" value={navigationJson} />
        <input type="hidden" name="wordmarkSrc" value={current.wordmark.image.src} />
        <Group legend="Metadatos" disabled={isPending} fields={[
          { name: "metadataTitle", label: "Título del sitio", value: current.metadata.title, required: true },
          { name: "metadataDescription", label: "Descripción del sitio", value: current.metadata.description, required: true, wide: true, textarea: true },
        ]} />
        <SiteNavigationEditor items={navigation} disabled={isPending} onChange={setNavigation} />
        <Group legend="Marca" disabled={isPending} fields={[
          { name: "wordmarkPrimaryLine", label: "Línea principal", value: current.wordmark.primaryLine, required: true },
          { name: "wordmarkSecondaryLine", label: "Línea secundaria", value: current.wordmark.secondaryLine, required: true },
          { name: "wordmarkAlt", label: "Imagen · alt", value: current.wordmark.image.alt, required: true },
          { name: "wordmarkWidth", label: "Imagen · ancho", value: String(current.wordmark.image.width), required: true, type: "number" },
          { name: "wordmarkHeight", label: "Imagen · alto", value: String(current.wordmark.image.height), required: true, type: "number" },
        ]} />
        <ImageUploader
          key={version}
          formId="site-config-form"
          value={current.wordmark.image.src}
          label="Imagen del escudo"
          disabled={isPending}
        />
        <Group legend="Header" disabled={isPending} fields={[
          { name: "headerHomeHref", label: "Inicio · destino", value: current.header.homeHref, required: true },
          { name: "headerHomeAriaLabel", label: "Inicio · aria label", value: current.header.homeAriaLabel, required: true },
          { name: "headerPrimaryNavLabel", label: "Navegación · label", value: current.header.primaryNavLabel, required: true },
          { name: "headerCtaLabel", label: "CTA · texto", value: current.header.cta.label, required: true },
          { name: "headerCtaHref", label: "CTA · destino", value: current.header.cta.href, required: true, hint: HREF_HINT, wide: true },
        ]} />
        <Group legend="Menú móvil" disabled={isPending} fields={[
          { name: "mobileOpenMenuLabel", label: "Abrir menú", value: current.mobileNav.openMenuLabel, required: true },
          { name: "mobileCloseMenuLabel", label: "Cerrar menú", value: current.mobileNav.closeMenuLabel, required: true },
          { name: "mobileNavLabel", label: "Navegación · label", value: current.mobileNav.navLabel, required: true },
          { name: "mobileCtaLabel", label: "CTA · texto", value: current.mobileNav.cta.label, required: true },
          { name: "mobileCtaHref", label: "CTA · destino", value: current.mobileNav.cta.href, required: true, hint: HREF_HINT, wide: true },
        ]} />
        <Group legend="Footer" disabled={isPending} fields={[
          { name: "footerLocationPrimary", label: "Ubicación principal", value: current.footer.locationPrimary, required: true },
          { name: "footerLocationSecondary", label: "Ubicación secundaria", value: current.footer.locationSecondary, required: true },
          { name: "footerNavLabel", label: "Navegación · label", value: current.footer.navLabel, required: true },
          { name: "footerSectionsLabel", label: "Secciones · label", value: current.footer.sectionsLabel, required: true },
          { name: "footerContactLabel", label: "Contacto · label", value: current.footer.contactLabel, required: true },
          { name: "footerLocationLabel", label: "Ubicación · label", value: current.footer.locationLabel, required: true },
          { name: "footerContactDescription", label: "Contacto · descripción", value: current.footer.contactDescription, required: true, wide: true, textarea: true },
          { name: "footerLocationDescription", label: "Ubicación · descripción", value: current.footer.locationDescription, required: true, wide: true, textarea: true },
          { name: "footerCopyright", label: "Copyright", value: current.footer.copyright, required: true, wide: true },
        ]} />
        <Group legend="Accesibilidad" disabled={isPending} fields={[{ name: "skipLinkLabel", label: "Saltar al contenido", value: current.accessibility.skipLinkLabel, required: true }]} />
        <button type="submit" disabled={isPending} aria-busy={isPending} className="inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-60">{isPending ? "Guardando…" : "Guardar configuración"}</button>
      </form>
    </div>
  );
}

function Group({ legend, fields, disabled }: { legend: string; fields: FieldDef[]; disabled: boolean }) {
  return (
    <fieldset className="grid gap-5 rounded-lg border border-line bg-surface p-4 sm:grid-cols-2">
      <legend className="px-1 text-xs font-bold uppercase tracking-[0.1em] text-muted">{legend}</legend>
      {fields.map((field) => (
        <div key={field.name} className={field.wide ? "min-w-0 sm:col-span-2" : "min-w-0"}>
          <label htmlFor={field.name} className={LABEL}>{field.label}</label>
          {field.textarea
            ? <textarea id={field.name} name={field.name} defaultValue={field.value} required={field.required} disabled={disabled} rows={3} className={`${INPUT} min-h-24 resize-y`} />
            : <input id={field.name} name={field.name} type={field.type ?? "text"} defaultValue={field.value} required={field.required} disabled={disabled} className={`${INPUT} h-11`} />}
          {field.hint ? <p className="mt-1 text-xs text-muted">{field.hint}</p> : null}
        </div>
      ))}
    </fieldset>
  );
}
