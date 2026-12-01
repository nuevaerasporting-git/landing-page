import Link from "next/link";
import { Suspense } from "react";
import { requireRole } from "@/features/auth/services/session";
import { ADMIN_SECTIONS } from "@/features/content/data/admin";
import { readAdminSections } from "@/features/content/repositories/admin-sections";
import {
  getSectionVisibility,
  isPublicSectionKey,
  PUBLIC_SECTION_KEYS,
  type SectionVisibility,
} from "@/features/content/utils/section-visibility";

function getVisibilityLabel(
  key: string,
  visibility: SectionVisibility | null,
): string {
  if (!isPublicSectionKey(key)) return "No aplica";
  if (!visibility) return "Estado no disponible";
  return visibility[key] ? "Visible" : "Oculta";
}

export default function AdminDashboardPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
          Resumen
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
          Panel de contenido
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Administrá el contenido y la visibilidad de las cinco secciones
          públicas, además de la configuración general del sitio.
        </p>
      </header>
      <Suspense fallback={<DashboardContentFallback />}>
        <AdminDashboardContent />
      </Suspense>
    </div>
  );
}

async function AdminDashboardContent() {
  await requireRole(["admin", "editor"]);
  const snapshot = await readAdminSections("admin-dashboard");
  const visibility = snapshot
    ? getSectionVisibility(snapshot.sections.visibility)
    : null;
  const visibleCount = visibility
    ? Object.values(visibility).filter(Boolean).length
    : null;
  const summaryCards = [
    {
      label: "Secciones públicas visibles",
      value: visibleCount === null ? "No disponible" : `${visibleCount} de ${PUBLIC_SECTION_KEYS.length}`,
    },
    { label: "Contenido", value: "Editable por sección" },
    { label: "Listas", value: "Actividades, novedades y patrocinadores" },
    { label: "Configuración general", value: "Disponible" },
  ];

  return (
    <>
      <div
        role={visibility ? "status" : "alert"}
        className="flex flex-col gap-2 rounded-lg border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <p className="text-sm font-bold">Estado de las secciones públicas</p>
          <p className="mt-1 text-sm text-muted">
            {visibility
              ? `${visibleCount} de ${PUBLIC_SECTION_KEYS.length} secciones están visibles en el sitio.`
              : "No se pudo cargar el estado de visibilidad. Recargá la página para volver a intentar."}
          </p>
        </div>
        {visibility ? (
          <span className="inline-flex w-fit items-center rounded-full bg-surface px-3 py-1 text-xs font-semibold text-muted">
            {visibleCount} visibles
          </span>
        ) : null}
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <li
            key={card.label}
            className="rounded-lg border border-line bg-white p-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
              {card.label}
            </p>
            <p className="mt-3 text-xl font-extrabold tracking-tight text-ink">
              {card.value}
            </p>
          </li>
        ))}
      </ul>

      <section aria-labelledby="secciones-title">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2
              id="secciones-title"
              className="text-xl font-extrabold tracking-tight"
            >
              Contenido y configuración
            </h2>
            <p className="mt-1 text-sm text-muted">
              Ingresá a una sección para editar su contenido o cambiar su visibilidad.
            </p>
          </div>
        </div>

        <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-white">
          {ADMIN_SECTIONS.map((section) => {
            const status = getVisibilityLabel(section.key, visibility);
            return (
              <li key={section.key} className="p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold">{section.label}</h3>
                    <p className="mt-1 text-xs text-muted">
                      {section.description}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span
                      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
                        status === "Visible"
                          ? "border-brand/30 text-brand"
                          : "border-line text-muted"
                      }`}
                    >
                      {status}
                    </span>
                    <Link
                      href={section.route}
                      className="inline-flex min-h-11 items-center rounded-md bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand/90"
                    >
                      Ver sección
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

function DashboardContentFallback() {
  return (
    <div aria-busy="true" className="space-y-8">
      <p
        role="status"
        className="rounded-lg border border-line bg-white p-4 text-sm text-muted"
      >
        Cargando el estado del panel…
      </p>
      <div
        aria-hidden="true"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-24 animate-pulse rounded-lg border border-line bg-white"
          />
        ))}
      </div>
      <div
        aria-hidden="true"
        className="h-64 animate-pulse rounded-lg border border-line bg-white"
      />
    </div>
  );
}
