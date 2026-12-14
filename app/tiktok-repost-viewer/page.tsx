import { RelatedTools } from "@/components/RelatedTools";
import { RepostFAQ, REPOST_FAQS } from "@/components/RepostFAQ";
import { RepostLookupTool } from "@/components/RepostLookupTool";
import { SITE, siteUrl } from "@/lib/brand";
import { REPOST_SEO, repostMetadata } from "@/lib/seo";
import type { Metadata } from "next";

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
    body: "When the Reposts tab is public, you see shared videos newest first — with original creator and captions when TikTok provides them.",
  },
  {
    title: "Watch without the app",
    body: "Tap a cover to play here. Load more for older public pages. Hidden tabs and private accounts stay closed.",
  },
];

const PLATFORM_ROWS = [
  {
    place: "TikTok app",
    tab: "Reposts tab often visible on public profiles",
    login: "Usually signed in",
    watch: "In-app player",
  },
  {
    place: "TikTok website (desktop)",
    tab: "Reposts tab often missing or thinner",
    login: "Optional / limited",
    watch: "Harder to browse reposts",
  },
  {
    place: "This Repost Viewer",
    tab: "Loads the public list by username when TikTok exposes it",
    login: "No TikTok login or follow",
    watch: "Watch covers in the browser",
  },
];

const SHARE_TYPES = [
  {
    name: "Repost",
    body: "Shares someone else’s video to your followers and files it on your Reposts tab — no new clip filmed. This page lists reposts only.",
  },
  {
    name: "Duet",
    body: "Creates a new side-by-side video reacting to the original. Duets are not listed here as “reposts.”",
  },
  {
    name: "Stitch",
    body: "Creates a new video that reuses a clip from the original. Stitches are not the same as reposts and are not listed here.",
  },
];

const RESULT_FIELDS = [
  {
    label: "Reposted videos",
    detail: "Public reposts in a grid, newest first when TikTok returns them that way",
  },
  {
    label: "Original creator",
    detail: "The @username of the person who made each reposted video",
  },
  {
    label: "Captions",
    detail: "The caption from the original post, when available",
  },
  {
    label: "Plays and likes",
    detail: "Public play and like counts for each reposted item",
  },
  {
    label: "Photo posts",
    detail: "Reposted photo carousels, viewable image by image when returned",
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
          App vs website vs this page
        </h2>
        <p className="max-w-2xl text-sm leading-7 text-zinc-600">
          Many people search for a repost viewer because the desktop site does
          not show the same Reposts tab as the app. This comparison is the job
          this page is built for.
        </p>
        <div className="overflow-x-auto rounded-3xl border border-zinc-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-900">
              <tr>
                <th className="px-4 py-3 font-semibold">Where</th>
                <th className="px-4 py-3 font-semibold">Reposts tab</th>
                <th className="px-4 py-3 font-semibold">Login</th>
                <th className="px-4 py-3 font-semibold">Watching</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 text-zinc-600">
              {PLATFORM_ROWS.map((row) => (
                <tr key={row.place}>
                  <td className="px-4 py-3 font-medium text-zinc-900">
                    {row.place}
                  </td>
                  <td className="px-4 py-3">{row.tab}</td>
                  <td className="px-4 py-3">{row.login}</td>
                  <td className="px-4 py-3">{row.watch}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
          Repost vs Duet vs Stitch
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {SHARE_TYPES.map((item) => (
            <div
              key={item.name}
              className="rounded-3xl border border-zinc-200 bg-white p-5"
            >
              <h3 className="font-semibold text-zinc-900">{item.name}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-600">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
          What appears in the list
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {RESULT_FIELDS.map((field) => (
            <div
              key={field.label}
              className="rounded-2xl border border-zinc-200 bg-white px-3 py-3 sm:px-4 sm:py-4"
            >
              <h3 className="font-semibold text-zinc-900">{field.label}</h3>
              <p className="mt-1 text-sm leading-6 text-zinc-600">
                {field.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-3xl border border-dashed border-zinc-300 bg-zinc-50 p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
            Example list cards
          </h2>
          <span className="rounded-full border border-zinc-300 bg-white px-2.5 py-0.5 text-xs font-medium text-zinc-600">
            Example — not a live lookup
          </span>
        </div>
        <p className="max-w-2xl text-sm leading-7 text-zinc-600">
          When the Reposts tab is public, results look similar to these cards.
          A blank list can mean no public reposts — not that the person never
          reposted in the past.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <div className="flex gap-3">
              <div className="h-16 w-12 shrink-0 rounded-lg bg-zinc-200" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-zinc-900">
                  Original by @creator_one
                </p>
                <p className="mt-1 truncate text-sm text-zinc-600">
                  Example caption about a cooking tip…
                </p>
                <p className="mt-2 text-xs text-zinc-500">
                  Public repost · plays & likes when available
                </p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <div className="flex gap-3">
              <div className="h-16 w-12 shrink-0 rounded-lg bg-zinc-200" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-zinc-900">
                  Original by @creator_two
                </p>
                <p className="mt-1 truncate text-sm text-zinc-600">
                  Example caption about a travel clip…
                </p>
                <p className="mt-2 text-xs text-zinc-500">
                  Newest public reposts first
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-8 rounded-3xl border border-zinc-200 bg-white p-5 sm:grid-cols-2 sm:p-8">
        <div className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
            When the Reposts tab is hidden
          </h2>
          <p className="text-sm leading-7 text-zinc-600">
            Creators can hide the Reposts tab. Desktop TikTok may also omit it
            even when the app shows it. This viewer cannot unlock a hidden
            list — it only shows what TikTok already makes public.
          </p>
        </div>
        <div className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
            Empty list does not mean “never”
          </h2>
          <p className="text-sm leading-7 text-zinc-600">
            No results can mean zero public reposts, a hidden tab, a private
            account, a wrong username, or an empty response from TikTok. It is
            not proof the account never reposted anything in the past.
          </p>
        </div>
      </section>

      <RelatedTools current="reposts" />
      <RepostFAQ />
    </main>
  );
}
