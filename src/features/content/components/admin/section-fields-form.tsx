"use client";

import type { ReactNode } from "react";

export interface SectionFormField {
  name: string;
  label: string;
  value: string;
  type?: "text" | "textarea" | "number";
  required?: boolean;
  hint?: string;
  wide?: boolean;
}
export interface SectionFormGroup { legend: string; fields: SectionFormField[] }
interface Props {
  id?: string;
  title: string;
  description: string;
  groups: SectionFormGroup[];
  disabled: boolean;
  submitLabel: string;
  onSave: (formData: FormData) => void;
  children?: ReactNode;
}

const INPUT = "mt-2 w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-muted disabled:cursor-not-allowed disabled:opacity-60";
const LABEL = "block text-xs font-bold uppercase tracking-[0.1em] text-muted";

function Field({ field, disabled }: { field: SectionFormField; disabled: boolean }) {
  const shared = { id: field.name, name: field.name, defaultValue: field.value, required: field.required, disabled };
  return (
    <div className={field.wide ? "min-w-0 sm:col-span-2" : "min-w-0"}>
      <label htmlFor={field.name} className={LABEL}>{field.label}</label>
      {field.type === "textarea" ? (
        <textarea {...shared} rows={3} className={`${INPUT} min-h-24 resize-y`} />
      ) : (
        <input {...shared} type={field.type ?? "text"} className={`${INPUT} h-11`} />
      )}
      {field.hint ? <p className="mt-1 text-xs text-muted">{field.hint}</p> : null}
    </div>
  );
}

export function SectionFieldsForm({ id, title, description, groups, disabled, submitLabel, onSave, children }: Props) {
  return (
    <section aria-labelledby="section-fields-title" className="rounded-lg border border-line bg-white p-5 sm:p-6">
      <h2 id="section-fields-title" className="text-xl font-extrabold tracking-tight">{title}</h2>
      <p className="mt-1 text-sm text-muted">{description}</p>
      <form id={id} action={onSave} className="mt-5 space-y-5">
        {groups.map((group) => (
          <fieldset key={group.legend} className="grid gap-5 rounded-lg border border-line bg-surface p-4 sm:grid-cols-2">
            <legend className="px-1 text-xs font-bold uppercase tracking-[0.1em] text-muted">{group.legend}</legend>
            {group.fields.map((field) => <Field key={field.name} field={field} disabled={disabled} />)}
          </fieldset>
        ))}
        {children}
        <button type="submit" disabled={disabled} aria-busy={disabled} className="inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-60">
          {disabled ? "Guardando…" : submitLabel}
        </button>
      </form>
    </section>
  );
}
