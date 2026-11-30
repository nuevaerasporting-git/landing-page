import { getHeroSection } from "@/features/content/services/hero";
import { HeroEditorClient } from "./hero-editor-client";

export async function HeroEditor() {
  // TODO(auth): validar requireRole(["admin", "editor"])
  const section = await getHeroSection();

  if (!section) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-brand bg-white p-5 text-sm font-semibold text-brand"
      >
        No se pudo cargar la sección Hero. Intentá de nuevo más tarde.
      </div>
    );
  }

  return <HeroEditorClient section={section} />;
}
