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
    body: "Use the @handle from the profile, or copy the public profile URL from Share → Copy link in the app.",
  },
  {
    title: "Paste it into this region finder",
    body: "Enter the username or profile URL above and tap Check region. No TikTok login is required.",
  },
  {
    title: "Compare the two country signals",
    body: "When available, read Account region and Posted from side by side — or a clear blank if TikTok did not expose either.",
  },
];

const SIGNAL_ROWS = [
  {
    signal: "Account region",
    source: "Public profile region field",
    means: "Country/region often set around sign-up",
    blankWhen: "TikTok hides the field on that profile",
  },
  {
    signal: "Posted from",
    source: "Recent public video upload country",
    means: "Where recent videos were uploaded from",
    blankWhen: "No recent public videos with locationCreated",
  },
];

const BLANK_REASONS = [
  "The account is private — public region signals are not available.",
  "TikTok hid the public Account region field on this profile.",
  "There are no recent public videos, so Posted from cannot be built.",
  "Recent videos exist, but TikTok did not attach an upload country.",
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
        <ol className="max-w-2xl space-y-3 text-sm leading-6 text-zinc-600">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <span className="font-semibold text-teal-800">{index + 1}.</span>
              <span>
                <span className="font-medium text-zinc-900">{step.title}. </span>
                {step.body}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
          Account region vs Posted from
        </h2>
        <p className="max-w-2xl text-sm leading-7 text-zinc-600">
          Searches for “TikTok region finder” and “TikTok country finder” usually
          mean the same job. This page shows two public signals so you can
          compare them when both exist — or see which one is missing.
        </p>
        <div className="overflow-x-auto rounded-3xl border border-zinc-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-900">
              <tr>
                <th className="px-4 py-3 font-semibold">Signal</th>
                <th className="px-4 py-3 font-semibold">Source</th>
                <th className="px-4 py-3 font-semibold">What it means</th>
                <th className="px-4 py-3 font-semibold">Blank when</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 text-zinc-600">
              {SIGNAL_ROWS.map((row) => (
                <tr key={row.signal}>
                  <td className="px-4 py-3 font-medium text-zinc-900">
                    {row.signal}
                  </td>
                  <td className="px-4 py-3">{row.source}</td>
                  <td className="px-4 py-3">{row.means}</td>
                  <td className="px-4 py-3">{row.blankWhen}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="max-w-2xl text-sm leading-7 text-zinc-600">
          When the two disagree, common explanations are travel, a recent move,
          a VPN, or a team posting from another country. Neither value is live
          GPS or a street address.
        </p>
      </section>

      <section className="space-y-4 rounded-3xl border border-dashed border-zinc-300 bg-zinc-50 p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
            Example result layout
          </h2>
          <span className="rounded-full border border-zinc-300 bg-white px-2.5 py-0.5 text-xs font-medium text-zinc-600">
            Example — not a live lookup
          </span>
        </div>
        <p className="max-w-2xl text-sm leading-7 text-zinc-600">
          After a successful public lookup, the page looks like this. Real
          accounts can show one signal, both, or neither.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Username
            </p>
            <p className="mt-1 font-semibold text-zinc-900">@example_creator</p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Account region
            </p>
            <p className="mt-1 font-semibold text-zinc-900">United States</p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Posted from
            </p>
            <p className="mt-1 font-semibold text-zinc-900">United States</p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
          Four reasons the country shows blank
        </h2>
        <ul className="max-w-2xl space-y-2 text-sm leading-6 text-zinc-600">
          {BLANK_REASONS.map((reason) => (
            <li key={reason} className="flex gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-800" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
        <p className="max-w-2xl text-sm leading-7 text-zinc-600">
          Blank means TikTok did not expose the field. TokLookup does not guess
          from your IP or invent a country.
        </p>
      </section>

      <section className="space-y-3 rounded-3xl border border-zinc-200 bg-white p-5 sm:p-8">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
          When to use this page vs the User Finder
        </h2>
        <p className="max-w-2xl text-sm leading-7 text-zinc-600">
          Use this Region Finder when you only need country or region signals.
          If you also need User ID, bio, follower counts, or other public
          profile fields, open the{" "}
          <Link className="font-medium text-teal-800 underline" href="/">
            TikTok User Finder
          </Link>{" "}
          on the home page instead.
        </p>
      </section>

      <RelatedTools current="region" />
      <RegionFAQ />
    </main>
  );
}
