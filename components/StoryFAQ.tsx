export const STORY_FAQS = [
  {
    question: "Can I watch TikTok stories anonymously?",
    answer:
      "For public accounts with a currently active story, yes. Paste the username into this TikTok story viewer — you do not log in with TikTok, so the request is not tied to your TikTok username. Private accounts, Friends-only stories, and expired stories stay unavailable.",
  },
  {
    question: "Will the creator know I viewed their story?",
    answer:
      "On TikTok, the viewer list is built from logged-in TikTok accounts. This page does not use your TikTok login, so your account is not sent as a viewer. TikTok can change how lists work; we do not promise a view is invisible forever.",
  },
  {
    question: "Why are there no stories?",
    answer:
      "Most often the account has no active public story right now. Stories usually disappear after about 24 hours. Other common reasons: the username is wrong, the account is private, the story was Friends-only, or it was deleted early. No blue ring on the profile picture in TikTok usually means there is nothing live to show here either.",
  },
  {
    question: "Can I view private TikTok stories?",
    answer:
      "No. Private accounts and Friends-only stories are not public. A legitimate story viewer cannot bypass that.",
  },
  {
    question: "How is this different from watching a normal TikTok video?",
    answer:
      "Feed videos stay on the profile until the creator removes them. Stories are temporary posts that usually last about 24 hours. This page is only for those short-lived public stories — not a permanent video library or For You browser.",
  },
  {
    question: "How do I watch someone’s TikTok story by username?",
    answer:
      "Copy their @handle or public profile URL, paste it above, and tap the lookup button. If a public story is live, you can preview it here and download the file when TikTok returns one.",
  },
  {
    question: "Can I download a TikTok story?",
    answer:
      "When this page finds a currently active public story, you can download that public file from the player. Only save stories you have a right to keep. This is not a general TikTok video downloader for the whole For You feed.",
  },
  {
    question: "Can I see stories after 24 hours?",
    answer:
      "No. Once a story expires or is removed, TokLookup cannot recover it. There is no archive of past stories on this page.",
  },
];

export function StoryFAQ() {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
        TikTok story viewer FAQ
      </h2>
      <div className="divide-y divide-zinc-200 overflow-hidden rounded-3xl border border-zinc-200 bg-white">
        {STORY_FAQS.map((item) => (
          <details key={item.question} className="group px-4 py-3 sm:px-5 sm:py-4">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-3 py-1 text-zinc-900 [-webkit-tap-highlight-color:transparent] [&::-webkit-details-marker]:hidden">
              <h3 className="text-base font-medium leading-6">{item.question}</h3>
              <span
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-zinc-400 transition group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="mt-2 pr-8 text-sm leading-6 text-zinc-600">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
