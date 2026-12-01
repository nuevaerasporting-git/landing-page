import { requireRole } from "@/features/auth/services/session";
import { NewsEditorClient } from "@/features/content/components/admin/news-editor-client";
import { readAdminSections } from "@/features/content/repositories/admin-sections";
import { getAdminNewsSection } from "@/features/content/services/news";

export async function NewsEditor() {
  await requireRole(["admin", "editor"]);
  const [result, stored] = await Promise.all([
    getAdminNewsSection(),
    readAdminSections("news"),
  ]);

  if (!result.ok) {
    return (
      <section
        role="alert"
        aria-labelledby="news-load-error-title"
        className="rounded-lg border border-line bg-white p-5"
      >
        <h2 id="news-load-error-title" className="text-base font-bold">
          No se pudieron cargar las noticias.
        </h2>
        <p className="mt-2 text-sm text-muted">{result.error}</p>
      </section>
    );
  }

  return (
    <NewsEditorClient
      revision={stored?.revision ?? 0}
      initialItems={result.section.items}
      initialHeader={{
        title: result.section.title,
        description: result.section.description,
        mediaLabel: result.section.mediaLabel,
        cardTitle: result.section.cardTitle,
        cardDescription: result.section.cardDescription,
        note: result.section.note,
      }}
    />
  );
}
