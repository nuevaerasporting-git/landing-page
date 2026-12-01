import { requireRole } from "@/features/auth/services/session";
import { getMembershipSection } from "@/features/content/services/membership";
import { MembershipEditorClient } from "./membership-editor-client";

export async function MembershipEditor() {
  await requireRole(["admin", "editor"]);
  const loaded = await getMembershipSection();

  if (!loaded) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-brand bg-white p-5 text-sm font-semibold text-brand"
      >
        No se pudo cargar la sección Asociarse. Intentá de nuevo más tarde.
      </div>
    );
  }

  return <MembershipEditorClient section={loaded.section} revision={loaded.revision} />;
}
