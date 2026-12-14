export const REPOST_FAQS = [
  {
    question: "How do I see someone’s TikTok reposts?",
    answer:
      "Paste their public username, @handle, or profile URL into this TikTok repost viewer and tap View Reposts. When the account keeps its Reposts tab public, you get the same public reposts newest first, and you can watch them here without opening the TikTok app.",
  },
  {
    question: "Why can’t I see reposts on TikTok on desktop / PC?",
    answer:
      "TikTok’s Reposts tab is often missing or thinner on the website than in the app. If the profile shows no Reposts tab in a browser, try the app — or use this page to load public reposts by username when TikTok still exposes them.",
  },
  {
    question: "Why are there no reposts here?",
    answer:
      "Common reasons: the account never reposted anything, it hid the Reposts tab, the account is private, the username is wrong, or TikTok returned an empty public list. A blank result is not proof the person never reposted in the past.",
  },
  {
    question: "Can I see reposts from a private account?",
    answer:
      "No. Private accounts stay closed unless you are an approved follower inside TikTok. This tool only lists reposts TikTok already makes public.",
  },
  {
    question: "Will they know I checked their reposts?",
    answer:
      "The lookup runs without your TikTok login, so it is not attributed to your TikTok username. If you later open a video on TikTok itself while signed in, that separate visit follows TikTok’s normal rules.",
  },
  {
    question: "What is a TikTok repost (vs a Duet or Stitch)?",
    answer:
      "A repost shares someone else’s video to your followers and files it on your Reposts tab without filming a new clip. A Duet or Stitch creates a new video reacting to or remixing the original. This viewer lists reposts only.",
  },
  {
    question: "Are reposts shown newest first?",
    answer:
      "Yes. When TikTok returns a public list, this page shows reposts newest first. Use Load more for older public pages when more results are available.",
  },
  {
    question: "Can I see very old reposts?",
    answer:
      "Only if TikTok still returns them in the public pages. Very old items may drop off. A blank or short list does not guarantee a complete lifetime history.",
  },
  {
    question: "Do I need to follow them to see reposts?",
    answer:
      "No. For a public account with a visible Reposts tab, you do not need to follow, subscribe, or log in. Hidden tabs and private accounts remain unavailable.",
  },
];

export function RepostFAQ() {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
        TikTok repost viewer FAQ
      </h2>
      <div className="divide-y divide-zinc-200 overflow-hidden rounded-3xl border border-zinc-200 bg-white">
        {REPOST_FAQS.map((item) => (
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
