import { requireRole } from "@/features/auth/services/session";
import { getHeroSection } from "@/features/content/services/hero";
import { HeroEditorClient } from "./hero-editor-client";

export async function HeroEditor() {
  await requireRole(["admin", "editor"]);
  const loaded = await getHeroSection();

  if (!loaded) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-brand bg-white p-5 text-sm font-semibold text-brand"
      >
        No se pudo cargar la sección Hero. Intentá de nuevo más tarde.
      </div>
    );
  }

  return <HeroEditorClient section={loaded.section} revision={loaded.revision} />;
}
