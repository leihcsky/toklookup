"use client";

import { ErrorMessage } from "@/components/ErrorMessage";
import { RegionResultCard } from "@/components/RegionResultCard";
import { SearchBox } from "@/components/SearchBox";
import {
  createLookupRequestGate,
  trackLookupFailed,
  trackLookupRetry,
  trackLookupSubmit,
  trackLookupSuccess,
  trackNetworkFailed,
  trackPostingCountryAvailability,
  trackRegionAvailability,
  trackValidationError,
} from "@/lib/analytics/lookup";
import type { EntryPoint } from "@/lib/analytics/types";
import {
  clearRecentSearches,
  forgetSearch,
  readRecentSearches,
  rememberSearch,
} from "@/lib/recent-searches";
import { USER_MESSAGES } from "@/lib/tiktok/messages";
import type { LookupStatus, TikTokProfile } from "@/lib/tiktok/types";
import { normalizeUsername } from "@/lib/tiktok/username";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

type ApiResponse = {
  success: boolean;
  status: LookupStatus;
  cached: boolean;
  message?: string;
  profile?: TikTokProfile;
};

export function RegionLookupTool() {
  return (
    <Suspense fallback={<div className="min-h-28" />}>
      <RegionLookupToolInner />
    </Suspense>
  );
}

function RegionLookupToolInner() {
  const searchParams = useSearchParams();
  const usernameFromUrl = (
    searchParams.get("username") ??
    searchParams.get("q") ??
    ""
  ).trim();
  const [query, setQuery] = useState(usernameFromUrl);
  const [loading, setLoading] = useState(Boolean(usernameFromUrl));
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<TikTokProfile | null>(null);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const gateRef = useRef(createLookupRequestGate());

  useEffect(() => {
    setRecentSearches(readRecentSearches());
  }, []);

  useEffect(() => {
    if (!usernameFromUrl) {
      return;
    }
    void handleSubmit(usernameFromUrl, "deep_link");
    // Lookup once when the page is opened with a username.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usernameFromUrl]);

  async function handleSubmit(
    nextQuery = query,
    entryPoint: EntryPoint = "form",
  ) {
    const value = nextQuery.trim();
    if (!value) {
      setProfile(null);
      setError(USER_MESSAGES.invalid_username);
      trackValidationError("region", entryPoint);
      return;
    }

    const gate = gateRef.current;
    if (gate.isBusy()) {
      trackLookupRetry("region");
    }

    const request = gate.begin();
    trackLookupSubmit("region", entryPoint);

    setQuery(value);
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/tiktok/profile?username=${encodeURIComponent(value)}`,
      );
      const data = (await response.json()) as ApiResponse;

      if (!gate.isCurrent(request.id)) {
        return;
      }

      if (data.success && data.profile) {
        const found = data.profile;
        setProfile(found);
        setError(null);
        setRecentSearches((current) => rememberSearch(found.username, current));
        const hasCountrySignal = Boolean(
          found.region?.trim() || found.postingCountry?.trim(),
        );
        trackLookupSuccess({
          toolType: "region",
          entryPoint,
          startedAt: request.startedAt,
          resultState: hasCountrySignal ? "complete" : "partial",
        });
        trackRegionAvailability(found.region, "region");
        trackPostingCountryAvailability(found.postingCountry, "region");
      } else {
        const attempted = normalizeUsername(value);
        if (attempted) {
          setRecentSearches((current) => rememberSearch(attempted, current));
        }

        setProfile(data.profile ?? null);
        setError(data.message || USER_MESSAGES.unavailable);
        trackLookupFailed({
          toolType: "region",
          entryPoint,
          startedAt: request.startedAt,
          status: data.status || "unavailable",
        });
      }
    } catch {
      if (!gate.isCurrent(request.id)) {
        return;
      }
      setProfile(null);
      setError(USER_MESSAGES.fetch_error);
      trackNetworkFailed({
        toolType: "region",
        entryPoint,
        startedAt: request.startedAt,
      });
    } finally {
      if (gate.isCurrent(request.id)) {
        gate.settle(request.id);
        setLoading(false);
      }
    }
  }

  return (
    <div className="min-w-0 space-y-5">
      <SearchBox
        value={query}
        loading={loading}
        recentSearches={recentSearches}
        onChange={setQuery}
        onSubmit={() => handleSubmit(query, "form")}
        onSelectRecent={(username) => handleSubmit(`@${username}`, "recent")}
        onRemoveRecent={(username) =>
          setRecentSearches((current) => forgetSearch(username, current))
        }
        onClearRecent={() => setRecentSearches(clearRecentSearches())}
        inputId="tiktok-region-username"
        submitLabel="Check region"
        loadingLabel="Checking…"
      />
      {error ? <ErrorMessage message={error} /> : null}
      {profile ? <RegionResultCard profile={profile} /> : null}
    </div>
  );
}
