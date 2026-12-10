import { RelatedTools } from "@/components/RelatedTools";
import { RepostFAQ, REPOST_FAQS } from "@/components/RepostFAQ";
import { RepostLookupTool } from "@/components/RepostLookupTool";
import { SITE, siteUrl } from "@/lib/brand";
import { REPOST_SEO, repostMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = repostMetadata;

const HIGHLIGHTS = [
  "See what they reposted",
  "No login / no follow",
  "Public Reposts tab only",
  "Watch in the browser",
];

const STEPS = [
  {
    title: "Enter the public username",
    body: "Paste a TikTok @handle or profile URL, then tap View Reposts.",
  },
  {
    title: "Browse their public reposts",
    body: "When the Reposts tab is public, you see the same shared videos newest first — including original creator and captions when TikTok provides them.",
  },
  {
    title: "Watch without the app",
    body: "Tap a cover to play here. Load more for older public pages. Hidden Reposts tabs and private accounts stay closed.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: `${SITE.name} TikTok Repost Viewer`,
      url: siteUrl("/tiktok-repost-viewer"),
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      description: REPOST_SEO.description,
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
          name: "TikTok Repost Viewer",
          item: siteUrl("/tiktok-repost-viewer"),
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: REPOST_FAQS.map((item) => ({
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

export default function RepostViewerPage() {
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
          TikTok Repost Viewer
        </h1>
        <p className="max-w-2xl text-base leading-7 text-zinc-600 sm:text-lg sm:leading-8">
          Free TikTok repost viewer: see what a public account has reposted by
          username or profile URL. No login and no follow required. Browse and
          watch public reposts in your browser when the Reposts tab is visible.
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
        <RepostLookupTool />
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
          How to see someone’s TikTok reposts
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
            Why the Reposts tab is often missing
          </h2>
          <p className="text-sm leading-7 text-zinc-600">
            On desktop TikTok, the Reposts tab is frequently absent even when
            the same profile shows it in the app. An account can also hide the
            tab or simply have no reposts. This page only surfaces what TikTok
            already makes public — it cannot unlock a hidden list.
          </p>
        </div>
        <div className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
            Public data only
          </h2>
          <p className="text-sm leading-7 text-zinc-600">
            No private accounts. No forced follow. Empty means unavailable, not
            invented. Need User ID, country, or live stories instead? Open the{" "}
            <Link className="font-medium text-teal-800 underline" href="/">
              TikTok User Finder
            </Link>
            ,{" "}
            <Link
              className="font-medium text-teal-800 underline"
              href="/tiktok-region-finder"
            >
              Region Finder
            </Link>
            , or{" "}
            <Link
              className="font-medium text-teal-800 underline"
              href="/tiktok-story-viewer"
            >
              Story Viewer
            </Link>
            .
          </p>
        </div>
      </section>

      <RelatedTools current="reposts" />
      <RepostFAQ />
    </main>
  );
}
