import { SITE, siteUrl } from "@/lib/brand";
import type { Metadata } from "next";

export const HOME_SEO = {
  title: "TikTok User Finder | See User ID & Region, No Login",
  description:
    "Free TikTok User Finder. Look up public profile info and region by username or URL. See User ID, country, bio, and followers. No login required.",
} as const;

type PageSeo = {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
};

export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: PageSeo): Metadata {
  const url = siteUrl(path);
  const ogTitle = absoluteTitle ? title : `${title} | ${SITE.name}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "website",
      url,
      siteName: SITE.name,
      locale: "en_US",
      title: ogTitle,
      description,
    },
    twitter: {
      card: "summary",
      title: ogTitle,
      description,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export const homeMetadata = pageMetadata({
  title: HOME_SEO.title,
  description: HOME_SEO.description,
  path: "/",
  absoluteTitle: true,
});

export const REGION_SEO = {
  title: "TikTok Region Finder – Check Account Country or Region",
  description:
    "Free TikTok region finder / country checker. Find a public account’s country by username or profile URL. See account region and upload country. No login.",
} as const;

export const STORY_SEO = {
  title: "TikTok Story Viewer | Watch Stories Anonymously, No Login",
  description:
    "Free TikTok story viewer. Watch active public stories anonymously by username or URL. Preview or download when live. No login. Private and expired stay closed.",
} as const;

export const REPOST_SEO = {
  title: "TikTok Repost Viewer | See Someone’s Reposts, No Login",
  description:
    "Free TikTok repost viewer. See what a public account reposted by username or URL. Browse and watch without login or follow. Hidden tabs stay closed.",
} as const;

export const repostMetadata = pageMetadata({
  title: REPOST_SEO.title,
  description: REPOST_SEO.description,
  path: "/tiktok-repost-viewer",
  absoluteTitle: true,
});

export const storyMetadata = pageMetadata({
  title: STORY_SEO.title,
  description: STORY_SEO.description,
  path: "/tiktok-story-viewer",
  absoluteTitle: true,
});

export const regionMetadata = pageMetadata({
  title: REGION_SEO.title,
  description: REGION_SEO.description,
  path: "/tiktok-region-finder",
  absoluteTitle: true,
});
