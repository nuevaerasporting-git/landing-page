import type { NavItem, SiteContent } from "@/features/content/types/landing";
import { isRecord, readInteger, readRequiredText, validateCta, type FieldResult } from "@/features/content/utils/validate-section-fields";

function parseNavigation(value: unknown): FieldResult<NavItem[]> {
  if (typeof value !== "string") return { ok: false, error: "No se recibió la navegación." };
  let parsed: unknown;
  try { parsed = JSON.parse(value); } catch { return { ok: false, error: "La navegación no tiene un formato válido." }; }
  if (!Array.isArray(parsed)) return { ok: false, error: "La navegación no tiene un formato válido." };
  if (parsed.length > 8) return { ok: false, error: "Podés cargar hasta 8 enlaces." };
  const hrefPattern = /^(?:#[A-Za-z][A-Za-z0-9_-]*|\/(?!\/)[^\s<>\\]+)$/;
  const items: NavItem[] = [];
  for (const [index, entry] of parsed.entries()) {
    if (!isRecord(entry)) return { ok: false, error: `Enlace ${index + 1}: datos incompletos.` };
    const label = readRequiredText(entry.label, `Enlace ${index + 1} · texto`, 60);
    if (!label.ok) return label;
    const href = readRequiredText(entry.href, `Enlace ${index + 1} · destino`, 200);
    if (!href.ok) return href;
    if (!hrefPattern.test(href.value) || href.value.startsWith("//")) return { ok: false, error: `Enlace ${index + 1} · destino: usá una ancla o ruta interna.` };
    items.push({ label: label.value, href: href.value });
  }
  return { ok: true, value: items };
}

function readCta(value: Record<string, unknown>, prefix: string, label: string) {
  return validateCta({ href: value[`${prefix}Href`], label: value[`${prefix}Label`] }, label);
}

export function validateSiteSection(value: unknown): FieldResult<SiteContent> {
  if (!isRecord(value)) return { ok: false, error: "No se recibieron los datos del sitio." };
  const metadataTitle = readRequiredText(value.metadataTitle, "Título del sitio", 120);
  if (!metadataTitle.ok) return metadataTitle;
  const metadataDescription = readRequiredText(value.metadataDescription, "Descripción del sitio", 300);
  if (!metadataDescription.ok) return metadataDescription;
  const navigation = parseNavigation(value.navigation);
  if (!navigation.ok) return navigation;
  const wordmarkSrc = readRequiredText(value.wordmarkSrc, "Wordmark · imagen", 300);
  if (!wordmarkSrc.ok) return wordmarkSrc;
  const wordmarkAlt = readRequiredText(value.wordmarkAlt, "Wordmark · alt", 120);
  if (!wordmarkAlt.ok) return wordmarkAlt;
  const wordmarkWidth = readInteger(value.wordmarkWidth, "Wordmark · ancho", 1, 2000);
  if (!wordmarkWidth.ok) return wordmarkWidth;
  const wordmarkHeight = readInteger(value.wordmarkHeight, "Wordmark · alto", 1, 2000);
  if (!wordmarkHeight.ok) return wordmarkHeight;
  const wordmarkPrimary = readRequiredText(value.wordmarkPrimaryLine, "Wordmark · línea principal", 80);
  if (!wordmarkPrimary.ok) return wordmarkPrimary;
  const wordmarkSecondary = readRequiredText(value.wordmarkSecondaryLine, "Wordmark · línea secundaria", 80);
  if (!wordmarkSecondary.ok) return wordmarkSecondary;
  const headerHomeHref = readRequiredText(value.headerHomeHref, "Header · inicio", 200);
  if (!headerHomeHref.ok) return headerHomeHref;
  const headerHomeAria = readRequiredText(value.headerHomeAriaLabel, "Header · aria label", 160);
  if (!headerHomeAria.ok) return headerHomeAria;
  const headerNavLabel = readRequiredText(value.headerPrimaryNavLabel, "Header · nav label", 120);
  if (!headerNavLabel.ok) return headerNavLabel;
  const headerCta = readCta(value, "headerCta", "Header · CTA");
  if (!headerCta.ok) return headerCta;
  const mobileOpen = readRequiredText(value.mobileOpenMenuLabel, "Menú móvil · abrir", 80);
  if (!mobileOpen.ok) return mobileOpen;
  const mobileClose = readRequiredText(value.mobileCloseMenuLabel, "Menú móvil · cerrar", 80);
  if (!mobileClose.ok) return mobileClose;
  const mobileNav = readRequiredText(value.mobileNavLabel, "Menú móvil · nav label", 120);
  if (!mobileNav.ok) return mobileNav;
  const mobileCta = readCta(value, "mobileCta", "Menú móvil · CTA");
  if (!mobileCta.ok) return mobileCta;
  const footerLocationPrimary = readRequiredText(value.footerLocationPrimary, "Footer · ubicación principal", 120);
  if (!footerLocationPrimary.ok) return footerLocationPrimary;
  const footerLocationSecondary = readRequiredText(value.footerLocationSecondary, "Footer · ubicación secundaria", 120);
  if (!footerLocationSecondary.ok) return footerLocationSecondary;
  const footerNavLabel = readRequiredText(value.footerNavLabel, "Footer · nav label", 120);
  if (!footerNavLabel.ok) return footerNavLabel;
  const footerSectionsLabel = readRequiredText(value.footerSectionsLabel, "Footer · secciones", 120);
  if (!footerSectionsLabel.ok) return footerSectionsLabel;
  const footerContactLabel = readRequiredText(value.footerContactLabel, "Footer · contacto", 120);
  if (!footerContactLabel.ok) return footerContactLabel;
  const footerContactDescription = readRequiredText(value.footerContactDescription, "Footer · descripción contacto", 300);
  if (!footerContactDescription.ok) return footerContactDescription;
  const footerLocationLabel = readRequiredText(value.footerLocationLabel, "Footer · ubicación", 120);
  if (!footerLocationLabel.ok) return footerLocationLabel;
  const footerLocationDescription = readRequiredText(value.footerLocationDescription, "Footer · descripción ubicación", 300);
  if (!footerLocationDescription.ok) return footerLocationDescription;
  const footerCopyright = readRequiredText(value.footerCopyright, "Footer · copyright", 160);
  if (!footerCopyright.ok) return footerCopyright;
  const skipLink = readRequiredText(value.skipLinkLabel, "Accesibilidad · saltar al contenido", 120);
  if (!skipLink.ok) return skipLink;

  return { ok: true, value: {
    metadata: { title: metadataTitle.value, description: metadataDescription.value },
    navigation: navigation.value,
    wordmark: { image: { src: wordmarkSrc.value, alt: wordmarkAlt.value, width: wordmarkWidth.value, height: wordmarkHeight.value }, primaryLine: wordmarkPrimary.value, secondaryLine: wordmarkSecondary.value },
    header: { homeHref: headerHomeHref.value, homeAriaLabel: headerHomeAria.value, primaryNavLabel: headerNavLabel.value, cta: headerCta.value },
    mobileNav: { openMenuLabel: mobileOpen.value, closeMenuLabel: mobileClose.value, navLabel: mobileNav.value, cta: mobileCta.value },
    footer: { locationPrimary: footerLocationPrimary.value, locationSecondary: footerLocationSecondary.value, navLabel: footerNavLabel.value, sectionsLabel: footerSectionsLabel.value, contactLabel: footerContactLabel.value, contactDescription: footerContactDescription.value, locationLabel: footerLocationLabel.value, locationDescription: footerLocationDescription.value, copyright: footerCopyright.value },
    accessibility: { skipLinkLabel: skipLink.value },
  } };
}
