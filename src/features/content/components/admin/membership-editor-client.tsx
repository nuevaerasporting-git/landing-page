"use client";

import { useMemo, useState, useTransition } from "react";
import { saveMembershipSectionAction } from "@/features/content/actions/membership";
import type { MembershipResult, MembershipSectionData } from "@/features/content/types/membership";
import type { MembershipBlock } from "@/features/content/types/landing";

const HREF_HINT = "Solo destinos internos: #asociate o /contacto.";
const DEFAULT_ERROR = "No se pudo completar la operación. Intentá de nuevo.";
const INPUT = "mt-2 w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink disabled:cursor-not-allowed disabled:opacity-60";
const LABEL = "block text-xs font-bold uppercase tracking-[0.1em] text-muted";

interface Props { section: MembershipSectionData; revision: number }

export function MembershipEditorClient({ section, revision: initialRevision }: Props) {
  const [current, setCurrent] = useState(section);
  const [revision, setRevision] = useState(initialRevision);
  const [blocks, setBlocks] = useState<MembershipBlock[]>(section.blocks);
  const [notice, setNotice] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();
  const blocksJson = useMemo(() => JSON.stringify(blocks), [blocks]);

  if (revision !== initialRevision) {
    setRevision(initialRevision);
  }

  function updateBlock(index: number, field: "title" | "description", value: string) {
    setBlocks((items) => items.map((block, i) => (i === index ? { ...block, [field]: value } : block)));
  }

  function handleSave(formData: FormData) {
    startTransition(async () => {
      try {
        const result: MembershipResult = await saveMembershipSectionAction(formData);
        if (result.ok) {
          setCurrent(result.section);
          setRevision(result.revision);
          setBlocks(result.section.blocks);
          setNotice({ kind: "success", text: "Los textos se guardaron correctamente." });
        } else {
          setNotice({ kind: "error", text: result.error });
        }
      } catch {
        setNotice({ kind: "error", text: DEFAULT_ERROR });
      }
    });
  }

  return (
    <div className="space-y-6">
      {notice ? (
        <div role={notice.kind === "error" ? "alert" : "status"} className={`rounded-lg border px-4 py-3 text-sm font-semibold ${notice.kind === "error" ? "border-brand bg-white text-brand" : "border-line bg-white text-ink"}`}>
          {notice.text}
        </div>
      ) : null}

      <form action={handleSave} className="space-y-5 rounded-lg border border-line bg-white p-5 sm:p-6">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight">Textos de la sección</h2>
          <p className="mt-1 text-sm text-muted">Se muestran en la landing. Los cambios se publican al guardar.</p>
        </div>
        <input type="hidden" name="expectedRevision" value={revision} />
        <input type="hidden" name="blocks" value={blocksJson} />

        <fieldset className="grid gap-5 rounded-lg border border-line bg-surface p-4 sm:grid-cols-2">
          <legend className="px-1 text-xs font-bold uppercase tracking-[0.1em] text-muted">Contenido</legend>
          <Field id="membership-title" name="title" label="Título" defaultValue={current.title} required disabled={isPending} />
          <Field id="membership-cta-label" name="ctaLabel" label="Texto del botón" defaultValue={current.cta.label} required disabled={isPending} />
          <Field id="membership-description" name="description" label="Descripción" defaultValue={current.description} required disabled={isPending} wide textarea />
          <Field id="membership-note" name="note" label="Nota" defaultValue={current.note} disabled={isPending} wide textarea />
          <Field id="membership-cta-href" name="ctaHref" label="Destino del botón" defaultValue={current.cta.href} required disabled={isPending} hint={HREF_HINT} wide />
        </fieldset>

        <section aria-labelledby="membership-blocks-title" className="rounded-lg border border-line bg-surface p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 id="membership-blocks-title" className="text-sm font-bold uppercase tracking-[0.1em] text-muted">Bloques</h3>
              <p className="mt-1 text-sm text-muted">Se muestran debajo del texto principal.</p>
            </div>
            <button type="button" onClick={() => blocks.length < 8 && setBlocks((items) => [...items, { title: "", description: "" }])} disabled={isPending || blocks.length >= 8} className="inline-flex min-h-11 items-center justify-center rounded-md border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-brand disabled:cursor-not-allowed disabled:opacity-60">Agregar bloque</button>
          </div>
          <ul className="mt-4 space-y-4">
            {blocks.map((block, index) => (
              <li key={index} className="rounded-lg border border-line bg-white p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`membership-block-title-${index}`} className={LABEL}>Título</label>
                    <input id={`membership-block-title-${index}`} value={block.title} onChange={(event) => updateBlock(index, "title", event.target.value)} disabled={isPending} className={`${INPUT} h-11`} />
                  </div>
                  <div>
                    <label htmlFor={`membership-block-description-${index}`} className={LABEL}>Descripción</label>
                    <input id={`membership-block-description-${index}`} value={block.description} onChange={(event) => updateBlock(index, "description", event.target.value)} disabled={isPending} className={`${INPUT} h-11`} />
                  </div>
                </div>
                <button type="button" onClick={() => setBlocks((items) => items.filter((_, i) => i !== index))} disabled={isPending} className="mt-4 inline-flex min-h-11 items-center rounded-md border border-line px-4 text-sm font-semibold text-ink transition-colors hover:border-brand disabled:cursor-not-allowed disabled:opacity-60">Quitar bloque</button>
              </li>
            ))}
          </ul>
        </section>

        <button type="submit" disabled={isPending} aria-busy={isPending} className="inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-60">
          {isPending ? "Guardando…" : "Guardar sección"}
        </button>
      </form>
    </div>
  );
}

interface FieldProps { id: string; name: string; label: string; defaultValue: string; required?: boolean; disabled: boolean; wide?: boolean; textarea?: boolean; hint?: string }
function Field({ id, name, label, defaultValue, required, disabled, wide, textarea, hint }: FieldProps) {
  return (
    <div className={wide ? "min-w-0 sm:col-span-2" : "min-w-0"}>
      <label htmlFor={id} className={LABEL}>{label}</label>
      {textarea ? (
        <textarea id={id} name={name} defaultValue={defaultValue} required={required} disabled={disabled} rows={3} className={`${INPUT} min-h-24 resize-y`} />
      ) : (
        <input id={id} name={name} defaultValue={defaultValue} required={required} disabled={disabled} className={`${INPUT} h-11`} />
      )}
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}
