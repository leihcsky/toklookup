export const REGION_FAQS = [
  {
    question: "How do I find what country a TikTok account is from?",
    answer:
      "Paste the public username, @handle, or profile URL into this TikTok region finder and tap Check region. When TikTok makes the data available, you see the account region and/or the country recent public videos were uploaded from.",
  },
  {
    question: "Can I check a TikTok account’s country by username alone?",
    answer:
      "Yes. A public username is enough. You do not need email, phone number, login, or the account owner’s permission. Private accounts cannot be checked.",
  },
  {
    question: "Is the result the registered account region or where they post from?",
    answer:
      "It can be either, and this page shows both when available. Account region is TikTok’s public profile region field (often set around sign-up). Posted from is the majority upload country on recent public videos. They usually match, but travel, a move, a VPN, or a team posting from another country can make them differ.",
  },
  {
    question: "Is this someone’s live location or home address?",
    answer:
      "No. A TikTok region finder result is not GPS, not a city or street, not nationality, and not an IP track of the person. It is account-level or upload-country public data when TikTok exposes it.",
  },
  {
    question: "Why does the region or country show blank?",
    answer:
      "TikTok often hides the public profile region field. Posted from also needs recent public videos that include an upload country. If both are blank, the data was not available — TokLookup does not invent a country.",
  },
  {
    question: "Is the region here the same as on the TikTok User Finder?",
    answer:
      "Yes — the same public Account region and Posted from signals. This page is focused only on those country fields. The User Finder on the home page shows them plus User ID, bio, stats, and other public profile details.",
  },
  {
    question: "How do I check my own TikTok account region?",
    answer:
      "In the TikTok app: Profile → Menu → Settings and privacy → Account → User information → Account region. That in-app value is only for the logged-in owner. This free region finder is for looking up other public accounts (and your public signals the same way).",
  },
  {
    question: "Can the country be wrong or out of date?",
    answer:
      "Yes. Posted from reflects recent uploads, so an older “home” country can linger until newer videos dominate. Account region can also lag after a move. Treat the result as a public clue for market or content origin, not proof of where someone lives today.",
  },
];

export function RegionFAQ() {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
        TikTok region finder FAQ
      </h2>
      <div className="divide-y divide-zinc-200 overflow-hidden rounded-3xl border border-zinc-200 bg-white">
        {REGION_FAQS.map((item) => (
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
