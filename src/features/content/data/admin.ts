import {
  ACTIVITIES_CONTENT,
  HERO_CONTENT,
  MEMBERSHIP_CONTENT,
  NEWS_CONTENT,
  SPONSORS_CONTENT,
} from "@/features/content/data/landing";
import { SITE_CONTENT } from "@/features/content/data/site";
import type { SectionKey } from "@/features/content/types/site-configuration";
import { SECTION_KEYS } from "@/features/content/utils/section-keys";

export { isSectionKey } from "@/features/content/utils/section-keys";

export interface AdminSection {
  key: SectionKey;
  label: string;
  route: string;
  summary: string;
  description: string;
}

const ADMIN_SECTION_METADATA: Record<SectionKey, Omit<AdminSection, "key">> = {
  hero: {
    label: "Hero",
    route: "/admin/contenido/hero",
    summary: HERO_CONTENT.titleLead,
    description: "Título, bajada y botones de la portada.",
  },
  activities: {
    label: "Actividades",
    route: "/admin/contenido/activities",
    summary: ACTIVITIES_CONTENT.title,
    description: "Disciplinas y texto de la sección.",
  },
  membership: {
    label: "Asociarse",
    route: "/admin/contenido/membership",
    summary: MEMBERSHIP_CONTENT.title,
    description: "Texto y botón de contacto para asociarse.",
  },
  news: {
    label: "Novedades",
    route: "/admin/contenido/news",
    summary: NEWS_CONTENT.title,
    description: "Altas, edición y borrado de noticias del sitio.",
  },
  sponsors: {
    label: "Patrocinadores",
    route: "/admin/patrocinadores",
    summary: SPONSORS_CONTENT.title,
    description: "Alta, edición y orden de las marcas que acompañan al club.",
  },
  site: {
    label: "Configuración del sitio",
    route: "/admin/contenido/site",
    summary: SITE_CONTENT.metadata.title,
    description: "Navegación, pie de página y metadatos.",
  },
};

export const ADMIN_SECTIONS: AdminSection[] = SECTION_KEYS.map((key) => ({
  key,
  ...ADMIN_SECTION_METADATA[key],
}));
