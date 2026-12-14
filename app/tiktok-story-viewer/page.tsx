import { RelatedTools } from "@/components/RelatedTools";
import { StoryFAQ, STORY_FAQS } from "@/components/StoryFAQ";
import { StoryLookupTool } from "@/components/StoryLookupTool";
import { SITE, siteUrl } from "@/lib/brand";
import { STORY_SEO, storyMetadata } from "@/lib/seo";
import type { Metadata } from "next";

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
    body: "If a public story is active, open a cover to watch here. Download when a public file is returned.",
  },
];

const TIMELINE = [
  {
    title: "Creator posts a story",
    body: "A public story goes live on that account’s profile (often shown as a ring on the avatar).",
  },
  {
    title: "Usually about 24 hours",
    body: "While it is still active and public, this viewer can load it by username — without your TikTok login.",
  },
  {
    title: "Expires or is deleted",
    body: "After the window ends, or if the creator removes it early, the story is gone. TokLookup has no archive.",
  },
];

const VISIBILITY_ROWS = [
  {
    type: "Public story",
    who: "Anyone who can open the public profile",
    here: "Yes — while it is still active",
  },
  {
    type: "Friends-only story",
    who: "Approved friends inside TikTok",
    here: "No",
  },
  {
    type: "Private account",
    who: "Approved followers only",
    here: "No",
  },
  {
    type: "Expired / deleted story",
    who: "Nobody — it is gone",
    here: "No — not recoverable here",
  },
];

const EMPTY_CHECKS = [
  "Does the profile show a story ring in the TikTok app right now?",
  "Is the username spelled correctly (or did you paste the right profile URL)?",
  "Is the account public, or is it private?",
  "Could the story be Friends-only instead of public?",
  "Has it already expired or been deleted within the usual ~24-hour window?",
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
          The ~24-hour story timeline
        </h2>
        <p className="max-w-2xl text-sm leading-7 text-zinc-600">
          Stories are temporary. This page only works while a public story is
          still live — it is not a library of old stories.
        </p>
        <ol className="grid gap-4 md:grid-cols-3">
          {TIMELINE.map((item, index) => (
            <li
              key={item.title}
              className="rounded-3xl border border-zinc-200 bg-white p-5"
            >
              <p className="text-sm font-semibold text-teal-800">
                {index + 1}
              </p>
              <h3 className="mt-2 font-semibold text-zinc-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-600">{item.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
          Who can see which stories
        </h2>
        <div className="overflow-x-auto rounded-3xl border border-zinc-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-900">
              <tr>
                <th className="px-4 py-3 font-semibold">Story type</th>
                <th className="px-4 py-3 font-semibold">Who can see it on TikTok</th>
                <th className="px-4 py-3 font-semibold">Available here?</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 text-zinc-600">
              {VISIBILITY_ROWS.map((row) => (
                <tr key={row.type}>
                  <td className="px-4 py-3 font-medium text-zinc-900">
                    {row.type}
                  </td>
                  <td className="px-4 py-3">{row.who}</td>
                  <td className="px-4 py-3">{row.here}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4 rounded-3xl border border-dashed border-zinc-300 bg-zinc-50 p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
            What a result looks like
          </h2>
          <span className="rounded-full border border-zinc-300 bg-white px-2.5 py-0.5 text-xs font-medium text-zinc-600">
            Example — not a live lookup
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <p className="text-sm font-semibold text-zinc-900">
              When a public story is live
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              You see story covers in a grid. Tap a cover to preview in a
              vertical player. Download appears when TikTok returns a public
              file.
            </p>
            <div className="mt-4 flex gap-2">
              <div className="h-20 w-14 rounded-lg bg-zinc-200" />
              <div className="h-20 w-14 rounded-lg bg-zinc-200" />
              <div className="h-20 w-14 rounded-lg bg-zinc-200" />
            </div>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <p className="text-sm font-semibold text-zinc-900">
              When there is nothing to show
            </p>
            <p className="mt-2 text-sm leading-6 text-zinc-600">
              The page explains that no active public story was found — usually
              because nothing is live, the story is restricted, or it already
              expired. That empty state is intentional, not a failed guess.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
          Empty result checklist
        </h2>
        <p className="max-w-2xl text-sm leading-7 text-zinc-600">
          If the lookup returns no stories, work through these checks before
          assuming the tool is broken:
        </p>
        <ul className="max-w-2xl space-y-2 text-sm leading-6 text-zinc-600">
          {EMPTY_CHECKS.map((item) => (
            <li key={item} className="flex gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-800" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3 rounded-3xl border border-zinc-200 bg-white p-5 sm:p-8">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
          About story downloads
        </h2>
        <p className="max-w-2xl text-sm leading-7 text-zinc-600">
          Download is limited to the public story file this page returns for a
          currently active story. Only save stories you have a right to keep.
          This is not a general TikTok video downloader for the For You feed,
          and it cannot recover stories after they expire.
        </p>
      </section>

      <RelatedTools current="stories" />
      <StoryFAQ />
    </main>
  );
}
