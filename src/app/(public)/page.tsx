import { ActivitiesSection } from "@/features/content/components/landing/activities-section";
import { HeroSection } from "@/features/content/components/landing/hero-section";
import { MembershipSection } from "@/features/content/components/landing/membership-section";
import { NewsSection } from "@/features/content/components/landing/news-section";
import { SponsorsSection } from "@/features/content/components/landing/sponsors-section";
import {
  ACTIVITIES,
  ACTIVITIES_CONTENT,
  HERO_CONTENT,
  MEMBERSHIP_BLOCKS,
  MEMBERSHIP_CONTENT,
  NEWS_CONTENT,
  NEWS_PLACEHOLDERS,
  SPONSORS_CONTENT,
} from "@/features/content/data/landing";
import { connection } from "next/server";
import { readPublicNewsSection } from "@/features/content/repositories/public-news";
import { getMappedSiteContent } from "@/features/content/services/site-content";
import { DEFAULT_SECTION_VISIBILITY } from "@/features/content/utils/section-visibility";
import { getPublicSponsors } from "@/features/sponsors/services/get-sponsors";

export default async function HomePage() {
  await connection();
  const content = await getMappedSiteContent();
  const visibility = content?.visibility ?? DEFAULT_SECTION_VISIBILITY;
  const publicNews = await readPublicNewsSection();
  const sponsors = await getPublicSponsors();

  const hero = content?.hero ?? HERO_CONTENT;
  const activitiesContent = content?.activities.content ?? ACTIVITIES_CONTENT;
  const activityItems = content?.activities.items ?? ACTIVITIES;
  const membershipContent = content?.membership.content ?? MEMBERSHIP_CONTENT;
  const membershipBlocks = content?.membership.blocks ?? MEMBERSHIP_BLOCKS;
  const newsContent = content?.news.content ?? NEWS_CONTENT;
  const newsSlots = content?.news.slots ?? [...NEWS_PLACEHOLDERS];
  const newsItems = publicNews.ok ? publicNews.section.items : [];
  const sponsorsContent = content?.sponsors.content ?? SPONSORS_CONTENT;

  return (
    <>
      {visibility.hero ? <HeroSection content={hero} /> : null}
      {visibility.activities ? (
        <ActivitiesSection content={activitiesContent} items={activityItems} />
      ) : null}
      {visibility.membership ? (
        <MembershipSection
          content={membershipContent}
          blocks={membershipBlocks}
        />
      ) : null}
      {visibility.news ? (
        <NewsSection content={newsContent} slots={newsSlots} items={newsItems} />
      ) : null}
      {visibility.sponsors ? (
        <SponsorsSection content={sponsorsContent} sponsors={sponsors} />
      ) : null}
    </>
  );
}
