import { RelatedTools } from "@/components/RelatedTools";
import { StoryFAQ, STORY_FAQS } from "@/components/StoryFAQ";
import { StoryLookupTool } from "@/components/StoryLookupTool";
import { SITE, siteUrl } from "@/lib/brand";
import { STORY_SEO, storyMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = storyMetadata;

const HIGHLIGHTS = [
  "Watch anonymously",
  "No TikTok login",
  "Active public stories",
  "Download when available",
];

const STEPS = [
  {
    title: "Copy the username",
    body: "Take the @handle from the profile, or copy the public profile link from Share in the app.",
  },
  {
    title: "Paste it into this story viewer",
    body: "Enter the username or profile URL above. No TikTok account or app install is required.",
  },
  {
    title: "Preview the live story",
    body: "If a public story is active (usually within about 24 hours), open the cover to watch here. Download when a public file is returned. Private, Friends-only, and expired stories stay closed.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: `${SITE.name} TikTok Story Viewer`,
      url: siteUrl("/tiktok-story-viewer"),
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      description: STORY_SEO.description,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: siteUrl("/"),
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "TikTok Story Viewer",
          item: siteUrl("/tiktok-story-viewer"),
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: STORY_FAQS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ],
};

export default function StoryViewerPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl min-w-0 flex-1 flex-col gap-10 px-4 py-8 sm:gap-16 sm:py-12 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="space-y-6">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-teal-800">
          {SITE.name}
        </p>
        <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-balance text-zinc-900 sm:text-4xl lg:text-5xl">
          TikTok Story Viewer
        </h1>
        <p className="max-w-2xl text-base leading-7 text-zinc-600 sm:text-lg sm:leading-8">
          Free TikTok story viewer: watch currently active public stories
          anonymously by username or profile URL. No login. Preview live
          stories in your browser and download when available. Private,
          Friends-only, and expired stories stay unavailable.
        </p>
        <ul className="flex flex-wrap gap-2">
          {HIGHLIGHTS.map((item) => (
            <li
              key={item}
              className="rounded-full border border-teal-800/15 bg-white px-3 py-1 text-sm font-medium text-teal-900"
            >
              {item}
            </li>
          ))}
        </ul>
        <StoryLookupTool />
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
          How to watch TikTok stories anonymously
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <div
              key={step.title}
              className="rounded-3xl border border-zinc-200 bg-white p-5"
            >
              <p className="text-sm font-semibold text-teal-800">
                Step {index + 1}
              </p>
              <h3 className="mt-2 font-semibold text-zinc-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-600">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-8 rounded-3xl border border-zinc-200 bg-white p-5 sm:grid-cols-2 sm:p-8">
        <div className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
            What this story viewer can and cannot do
          </h2>
          <p className="text-sm leading-7 text-zinc-600">
            It loads public, currently active stories without your TikTok
            account. It cannot open private profiles, Friends-only stories, or
            anything after the usual ~24-hour window. Empty results usually mean
            there is no live public story — not that the tool is guessing.
          </p>
        </div>
        <div className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
            Downloads and related tools
          </h2>
          <p className="text-sm leading-7 text-zinc-600">
            Download only the public story file this page returns, and only if
            you have a right to keep it. Need User ID or country instead? Use
            the{" "}
            <Link className="font-medium text-teal-800 underline" href="/">
              TikTok User Finder
            </Link>{" "}
            or{" "}
            <Link
              className="font-medium text-teal-800 underline"
              href="/tiktok-region-finder"
            >
              TikTok Region Finder
            </Link>
            .
          </p>
        </div>
      </section>

      <RelatedTools current="stories" />
      <StoryFAQ />
    </main>
  );
}
