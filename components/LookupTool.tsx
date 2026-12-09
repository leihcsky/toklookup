"use client";

import { ErrorMessage } from "@/components/ErrorMessage";
import { ProfileCard } from "@/components/ProfileCard";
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

export function LookupTool() {
  return (
    <Suspense fallback={<div className="min-h-28" />}>
      <LookupToolInner />
    </Suspense>
  );
}

function LookupToolInner() {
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
      trackValidationError("user", entryPoint);
      return;
    }

    const gate = gateRef.current;
    if (gate.isBusy()) {
      trackLookupRetry("user");
    }

    const request = gate.begin();
    trackLookupSubmit("user", entryPoint);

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
        trackLookupSuccess({
          toolType: "user",
          entryPoint,
          startedAt: request.startedAt,
          resultState: found.userId ? "complete" : "partial",
        });
        trackRegionAvailability(found.region);
        trackPostingCountryAvailability(found.postingCountry);
      } else {
        const attempted = normalizeUsername(value);
        if (attempted) {
          setRecentSearches((current) => rememberSearch(attempted, current));
        }

        setProfile(data.profile ?? null);
        setError(data.message || USER_MESSAGES.unavailable);
        trackLookupFailed({
          toolType: "user",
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
        toolType: "user",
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
      />
      {error ? <ErrorMessage message={error} /> : null}
      {profile ? <ProfileCard profile={profile} /> : null}
    </div>
  );
}
