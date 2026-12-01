import type {
  ActivitiesContent,
  Activity,
  CtaLink,
  HeroContent,
  MembershipBlock,
  MembershipContent,
  NewsContent,
  SiteContent,
  SponsorsContent,
} from "@/features/content/types/landing";
import type { StoredActivityCard } from "@/features/content/types/activities";
import type { Sections } from "@/features/content/types/site-configuration";
import {
  getSectionKeyFromHref,
  getSectionVisibility,
  type SectionVisibility,
} from "@/features/content/utils/section-visibility";
import { parseStoredHeroImage } from "@/features/content/utils/validate-hero";

export interface MappedSiteContent {
  visibility: SectionVisibility;
  hero: HeroContent;
  activities: { content: ActivitiesContent; items: Activity[] };
  membership: { content: MembershipContent; blocks: MembershipBlock[] };
  news: { content: NewsContent; slots: number[] };
  sponsors: { content: SponsorsContent; slots: number[] };
  site: SiteContent;
}

export function mapSections(sections: Sections): MappedSiteContent {
  const visibility = getSectionVisibility(sections.visibility);
  return {
    visibility,
    hero: mapHero(sections.hero, visibility),
    activities: {
      content: mapActivitiesContent(sections.activities, visibility),
      items: sections.activities.items.map((item, index) =>
        mapActivity(item, index, sections.activities.cardCta, visibility),
      ),
    },
    membership: {
      content: mapMembershipContent(sections.membership, visibility),
      blocks: sections.membership.blocks.map(mapMembershipBlock),
    },
    news: {
      content: mapNewsContent(sections.news),
      slots: sections.news.placeholders.map((slot) => slot),
    },
    sponsors: {
      content: mapSponsorsContent(sections.sponsors),
      slots: sections.sponsors.placeholders.map((slot) => slot),
    },
    site: mapSite(sections.site, visibility),
  };
}

function mapHero(
  hero: Sections["hero"],
  visibility: SectionVisibility,
): HeroContent {
  return {
    eyebrow: hero.eyebrow,
    titleLead: hero.titleLead,
    titleEmphasis: hero.titleEmphasis,
    subtitle: hero.subtitle,
    primaryCta: mapCta(hero.primaryCta, visibility),
    secondaryCta: mapCta(hero.secondaryCta, visibility),
    note: hero.note,
    media: { label: hero.media.label, detail: hero.media.detail },
    image: parseStoredHeroImage(hero.image),
  };
}

function mapActivitiesContent(
  activities: Sections["activities"],
  visibility: SectionVisibility,
): ActivitiesContent {
  return {
    title: activities.title,
    description: activities.description,
    pendingBadge: activities.pendingBadge,
    cardCta: mapCta(activities.cardCta, visibility),
    mediaLabel: activities.mediaLabel,
    note: activities.note,
  };
}

function mapActivity(
  item: StoredActivityCard,
  index: number,
  fallbackCta: CtaLink,
  visibility: SectionVisibility,
): Activity {
  return {
    id: item.id ?? `legacy-${index}`,
    name: item.name,
    consultationAriaLabel:
      item.consultationAriaLabel || `Consultar sobre ${item.name}`,
    schedule: item.schedule ?? "",
    image: item.image ?? null,
    cta: mapCta(item.cta ?? fallbackCta, visibility),
  };
}

function mapMembershipContent(
  membership: Sections["membership"],
  visibility: SectionVisibility,
): MembershipContent {
  return {
    title: membership.title,
    description: membership.description,
    note: membership.note,
    cta: mapCta(membership.cta, visibility),
  };
}

function mapMembershipBlock(block: MembershipBlock): MembershipBlock {
  return { title: block.title, description: block.description };
}

function mapNewsContent(news: Sections["news"]): NewsContent {
  return {
    title: news.title,
    description: news.description,
    mediaLabel: news.mediaLabel,
    cardTitle: news.cardTitle,
    cardDescription: news.cardDescription,
    note: news.note,
  };
}

function mapSponsorsContent(sponsors: Sections["sponsors"]): SponsorsContent {
  return {
    title: sponsors.title,
    description: sponsors.description,
    carouselHelp: sponsors.carouselHelp,
    regionLabel: sponsors.regionLabel,
    slotLabel: sponsors.slotLabel,
    note: sponsors.note,
  };
}

function mapSite(
  site: Sections["site"],
  visibility: SectionVisibility,
): SiteContent {
  return {
    metadata: {
      title: site.metadata.title,
      description: site.metadata.description,
    },
    navigation: site.navigation
      .filter((item) => isHrefVisible(item.href, visibility))
      .map((item) => ({ label: item.label, href: item.href })),
    wordmark: {
      image: {
        src: site.wordmark.image.src,
        alt: site.wordmark.image.alt,
        width: site.wordmark.image.width,
        height: site.wordmark.image.height,
      },
      primaryLine: site.wordmark.primaryLine,
      secondaryLine: site.wordmark.secondaryLine,
    },
    header: {
      homeHref: visibility.hero ? site.header.homeHref : "/",
      homeAriaLabel: site.header.homeAriaLabel,
      primaryNavLabel: site.header.primaryNavLabel,
      cta: mapCta(site.header.cta, visibility),
    },
    mobileNav: {
      openMenuLabel: site.mobileNav.openMenuLabel,
      closeMenuLabel: site.mobileNav.closeMenuLabel,
      navLabel: site.mobileNav.navLabel,
      cta: mapCta(site.mobileNav.cta, visibility),
    },
    footer: {
      locationPrimary: site.footer.locationPrimary,
      locationSecondary: site.footer.locationSecondary,
      navLabel: site.footer.navLabel,
      sectionsLabel: site.footer.sectionsLabel,
      contactLabel: site.footer.contactLabel,
      contactDescription: site.footer.contactDescription,
      locationLabel: site.footer.locationLabel,
      locationDescription: site.footer.locationDescription,
      copyright: site.footer.copyright,
    },
    accessibility: { skipLinkLabel: site.accessibility.skipLinkLabel },
  };
}

function mapCta(cta: CtaLink, visibility: SectionVisibility): CtaLink {
  return {
    label: cta.label,
    href: isHrefVisible(cta.href, visibility) ? cta.href : "#contacto",
  };
}

function isHrefVisible(href: string, visibility: SectionVisibility): boolean {
  const target = getSectionKeyFromHref(href);
  return target === null || visibility[target];
}
