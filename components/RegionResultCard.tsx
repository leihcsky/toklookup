import { CopyButton } from "@/components/CopyButton";
import { RegionFlag } from "@/components/RegionFlag";
import { formatRegion } from "@/lib/format";
import type { TikTokProfile } from "@/lib/tiktok/types";
import Link from "next/link";

type RegionResultCardProps = {
  profile: TikTokProfile;
};

export function RegionResultCard({ profile }: RegionResultCardProps) {
  const accountLabel = formatRegion(profile.region);
  const postedLabel = formatRegion(profile.postingCountry);
  const hasAccountRegion = Boolean(profile.region?.trim());
  const hasPostedFrom = Boolean(profile.postingCountry?.trim());

  return (
    <article className="min-w-0 overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-zinc-100 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-6">
        {profile.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.avatarUrl}
            alt=""
            width={64}
            height={64}
            className="h-14 w-14 shrink-0 rounded-full object-cover ring-4 ring-zinc-100 sm:h-16 sm:w-16"
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-lg font-semibold text-zinc-500 sm:h-16 sm:w-16">
            {profile.displayName.slice(0, 1).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold tracking-tight break-words text-zinc-900 sm:text-xl">
            {profile.displayName}
          </h2>
          <p className="mt-0.5 text-zinc-500">@{profile.username}</p>
        </div>
        <Link
          href={`/?username=${encodeURIComponent(profile.username)}`}
          className="inline-flex h-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-white hover:text-zinc-900"
        >
          Full profile
        </Link>
      </div>

      <div className="grid gap-3 p-4 sm:grid-cols-2 sm:gap-4 sm:p-6">
        <RegionSignal
          title="Account region"
          code={hasAccountRegion ? profile.region : null}
          value={accountLabel}
          copyValue={hasAccountRegion ? profile.region!.trim().toUpperCase() : null}
          present={hasAccountRegion}
          hint={
            hasAccountRegion
              ? "From TikTok’s public profile region field when present — usually the account country, not live GPS, residence, or nationality."
              : "TikTok did not include a public profile region for this account. That is common; it does not mean the lookup failed."
          }
        />
        <RegionSignal
          title="Posted from / country"
          code={hasPostedFrom ? profile.postingCountry : null}
          value={postedLabel}
          copyValue={
            hasPostedFrom ? profile.postingCountry!.trim().toUpperCase() : null
          }
          present={hasPostedFrom}
          hint={postedFromHint(profile, hasPostedFrom)}
        />
      </div>

      {!hasAccountRegion && !hasPostedFrom ? (
        <p className="border-t border-zinc-100 px-4 py-4 text-sm leading-6 text-zinc-600 sm:px-6">
          No country signal was available for this public account right now.
          Account region needs TikTok’s profile field; Posted from needs recent
          public videos with an upload country. TokLookup does not guess or use
          your request location.
        </p>
      ) : null}
    </article>
  );
}

function RegionSignal({
  title,
  code,
  value,
  copyValue,
  present,
  hint,
}: {
  title: string;
  code: string | null | undefined;
  value: string;
  copyValue: string | null;
  present: boolean;
  hint: string;
}) {
  return (
    <div className="min-w-0 rounded-2xl bg-zinc-50 px-4 py-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500 sm:text-xs">
          {title}
        </p>
        {copyValue ? <CopyButton value={copyValue} trackTool="region" /> : null}
      </div>
      <p
        className={`mt-2 flex flex-wrap items-center gap-2.5 text-xl font-semibold tracking-tight sm:text-2xl ${
          present ? "text-zinc-900" : "text-zinc-400"
        }`}
      >
        <RegionFlag code={code} />
        <span className="break-words">{value}</span>
      </p>
      <p className="mt-2 text-xs leading-5 text-zinc-500">{hint}</p>
    </div>
  );
}

function postedFromHint(profile: TikTokProfile, present: boolean): string {
  if (!present) {
    return "Majority upload country from recent public videos (locationCreated) when available. Blank if there are no public videos with that field, or it could not be read.";
  }

  const sample = profile.postingCountrySampleSize;
  const share =
    profile.postingCountryShare !== null && profile.postingCountryShare !== undefined
      ? Math.round(profile.postingCountryShare * 100)
      : null;
  const shareText = share !== null ? ` (${share}% of sample)` : "";

  return `From locationCreated on ${sample} recent public video${sample === 1 ? "" : "s"}${shareText}. Upload country for distribution — not live location or registered account region.`;
}
