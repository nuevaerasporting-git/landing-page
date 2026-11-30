"use client";

import type { NavItem } from "@/features/content/types/landing";

interface Props {
  items: NavItem[];
  disabled: boolean;
  onChange: (items: NavItem[]) => void;
}

const INPUT = "mt-2 h-11 w-full rounded-md border border-line bg-white px-3 text-sm text-ink disabled:cursor-not-allowed disabled:opacity-60";
const LABEL = "block text-xs font-bold uppercase tracking-[0.1em] text-muted";

export function SiteNavigationEditor({ items, disabled, onChange }: Props) {
  function update(index: number, field: keyof NavItem, value: string) {
    onChange(items.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  }

  return (
    <section aria-labelledby="site-nav-title" className="rounded-lg border border-line bg-surface p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 id="site-nav-title" className="text-sm font-bold uppercase tracking-[0.1em] text-muted">Navegación</h3>
          <p className="mt-1 text-sm text-muted">Enlaces visibles en el encabezado y pie de página.</p>
        </div>
        <button type="button" onClick={() => items.length < 8 && onChange([...items, { label: "", href: "" }])} disabled={disabled || items.length >= 8} className="inline-flex min-h-11 items-center justify-center rounded-md border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-brand disabled:cursor-not-allowed disabled:opacity-60">Agregar enlace</button>
      </div>
      <ul className="mt-4 space-y-4">
        {items.map((item, index) => (
          <li key={index} className="rounded-lg border border-line bg-white p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label htmlFor={`nav-label-${index}`} className={LABEL}>Texto</label><input id={`nav-label-${index}`} value={item.label} onChange={(e) => update(index, "label", e.target.value)} disabled={disabled} className={INPUT} /></div>
              <div><label htmlFor={`nav-href-${index}`} className={LABEL}>Destino</label><input id={`nav-href-${index}`} value={item.href} onChange={(e) => update(index, "href", e.target.value)} disabled={disabled} className={INPUT} /></div>
            </div>
            <button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))} disabled={disabled} className="mt-4 inline-flex min-h-11 items-center rounded-md border border-line px-4 text-sm font-semibold text-ink transition-colors hover:border-brand disabled:cursor-not-allowed disabled:opacity-60">Quitar enlace</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
