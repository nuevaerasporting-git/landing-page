import { requireRole } from "@/features/auth/services/session";
import { getActivitiesSection } from "@/features/content/services/activities";
import { ActivitiesEditorClient } from "./activities-editor-client";

export async function ActivitiesEditor() {
  await requireRole(["admin", "editor"]);
  const loaded = await getActivitiesSection();

  if (!loaded) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-brand bg-white p-5 text-sm font-semibold text-brand"
      >
        No se pudo cargar la sección Actividades. Intentá de nuevo más tarde.
      </div>
    );
  }

  return <ActivitiesEditorClient section={loaded.section} revision={loaded.revision} />;
}
