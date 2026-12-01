import { requireRole } from "@/features/auth/services/session";
import { getSiteSection } from "@/features/content/services/site";
import { SiteEditorClient } from "./site-editor-client";

export async function SiteEditor() {
  await requireRole(["admin", "editor"]);
  const loaded = await getSiteSection();

  if (!loaded) {
    return (
      <div role="alert" className="rounded-lg border border-brand bg-white p-5 text-sm font-semibold text-brand">
        No se pudo cargar la configuración del sitio. Intentá de nuevo más tarde.
      </div>
    );
  }

  return <SiteEditorClient section={loaded.section} revision={loaded.revision} />;
}
