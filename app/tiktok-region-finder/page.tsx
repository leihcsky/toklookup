import { RegionFAQ, REGION_FAQS } from "@/components/RegionFAQ";
import { RegionLookupTool } from "@/components/RegionLookupTool";
import { RelatedTools } from "@/components/RelatedTools";
import { SITE, siteUrl } from "@/lib/brand";
import { REGION_SEO, regionMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = regionMetadata;

const HIGHLIGHTS = [
  "Free TikTok region finder",
  "Country by username",
  "No login",
  "Public accounts only",
];

const STEPS = [
  {
    title: "Copy the TikTok username",
    body: "Use the @handle from the profile, or copy the public profile URL from the browser or the Share → Copy link action in the app.",
  },
  {
    title: "Paste it into this region finder",
    body: "Enter the username or profile URL above and tap Check region. No TikTok login is required.",
  },
  {
    title: "Read the country or region",
    body: "When available, you get Account region and Posted from (upload country) on the same page — with a clear blank state if TikTok does not expose either signal.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: `${SITE.name} TikTok Region Finder`,
      url: siteUrl("/tiktok-region-finder"),
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      description: REGION_SEO.description,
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
          name: "TikTok Region Finder",
          item: siteUrl("/tiktok-region-finder"),
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: REGION_FAQS.map((item) => ({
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

export default function RegionFinderPage() {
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
          TikTok Region Finder
        </h1>
        <p className="max-w-2xl text-base leading-7 text-zinc-600 sm:text-lg sm:leading-8">
          Free TikTok region finder and country checker: look up a public
          account’s country or region by username or profile URL. No login. See
          Account region and Posted from together when TikTok makes those
          signals public — not live GPS, nationality, or a home address.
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
        <RegionLookupTool />
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
          How to check a TikTok account’s country or region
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
            What “country” means on this page
          </h2>
          <p className="text-sm leading-7 text-zinc-600">
            People search “TikTok region finder” or “TikTok country finder” for
            the same job: which country is tied to a public account. Here that
            can mean Account region (public profile field when present) or
            Posted from (upload country on recent public videos). Both sit on
            this page so you can compare them. Need User ID or full stats too?
            Use the{" "}
            <Link className="font-medium text-teal-800 underline" href="/">
              TikTok User Finder
            </Link>
            .
          </p>
        </div>
        <div className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
            Accuracy and limits
          </h2>
          <p className="text-sm leading-7 text-zinc-600">
            Public accounts only. Blank means TikTok did not expose the field —
            we do not guess from your IP. Results can lag after a move or when
            videos are posted from more than one country. This is a public-data
            checker, not a people tracker.
          </p>
        </div>
      </section>

      <RelatedTools current="region" />
      <RegionFAQ />
    </main>
  );
}
