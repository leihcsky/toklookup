"use client";

import { ErrorMessage } from "@/components/ErrorMessage";
import { ProfileStrip } from "@/components/ProfileStrip";
import { SearchBox } from "@/components/SearchBox";
import { StoryGrid } from "@/components/StoryGrid";
import {
  createLookupRequestGate,
  trackLookupFailed,
  trackLookupRetry,
  trackLookupSubmit,
  trackLookupSuccess,
  trackNetworkFailed,
  trackStoryLoad,
  trackValidationError,
} from "@/lib/analytics/lookup";
import type { EntryPoint } from "@/lib/analytics/types";
import {
  STORY_SEARCHES_KEY,
  clearRecentSearches,
  forgetSearch,
  readRecentSearches,
  rememberSearch,
} from "@/lib/recent-searches";
import { STORY_MESSAGES } from "@/lib/tiktok/messages";
import type { LookupStatus, TikTokProfile, TikTokStory } from "@/lib/tiktok/types";
import { normalizeUsername } from "@/lib/tiktok/username";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

type ApiResponse = {
  success: boolean;
  status: LookupStatus;
  cached: boolean;
  message?: string;
  profile?: TikTokProfile;
  stories?: TikTokStory[];
};

export function StoryLookupTool() {
  return (
    <Suspense fallback={<div className="min-h-28" />}>
      <StoryLookupToolInner />
    </Suspense>
  );
}

function StoryLookupToolInner() {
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
  const [stories, setStories] = useState<TikTokStory[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const gateRef = useRef(createLookupRequestGate());

  useEffect(() => {
    setRecentSearches(readRecentSearches(STORY_SEARCHES_KEY));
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
      setStories([]);
      setError(STORY_MESSAGES.invalid_username);
      trackValidationError("story", entryPoint);
      return;
    }

    const gate = gateRef.current;
    if (gate.isBusy()) {
      trackLookupRetry("story");
    }

    const request = gate.begin();
    trackLookupSubmit("story", entryPoint);

    setQuery(value);
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/tiktok/stories?username=${encodeURIComponent(value)}`,
      );
      const data = (await response.json()) as ApiResponse;

      if (!gate.isCurrent(request.id)) {
        return;
      }

      const attempted = data.profile?.username || normalizeUsername(value);
      if (attempted) {
        setRecentSearches((current) =>
          rememberSearch(attempted, current, STORY_SEARCHES_KEY),
        );
      }

      setProfile(data.profile ?? null);
      setStories(data.stories ?? []);

      if (data.status === "success") {
        setError(null);
        const resultState =
          (data.stories?.length ?? 0) > 0 ? "complete" : "empty";
        trackLookupSuccess({
          toolType: "story",
          entryPoint,
          startedAt: request.startedAt,
          resultState,
        });
        trackStoryLoad({
          ok: true,
          entryPoint,
          startedAt: request.startedAt,
          resultState,
        });
      } else if (data.status === "no_stories") {
        setError(data.message || STORY_MESSAGES.no_stories);
        trackLookupSuccess({
          toolType: "story",
          entryPoint,
          startedAt: request.startedAt,
          resultState: "empty",
        });
        trackStoryLoad({
          ok: true,
          entryPoint,
          startedAt: request.startedAt,
          resultState: "empty",
        });
      } else {
        setError(data.message || STORY_MESSAGES.unavailable);
        trackLookupFailed({
          toolType: "story",
          entryPoint,
          startedAt: request.startedAt,
          status: data.status || "unavailable",
        });
        trackStoryLoad({
          ok: false,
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
      setStories([]);
      setError(STORY_MESSAGES.fetch_error);
      trackNetworkFailed({
        toolType: "story",
        entryPoint,
        startedAt: request.startedAt,
      });
      trackStoryLoad({
        ok: false,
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
        inputId="tiktok-story-username"
        submitLabel="View Stories"
        loadingLabel="Loading stories…"
        onChange={setQuery}
        onSubmit={() => handleSubmit(query, "form")}
        onSelectRecent={(username) => handleSubmit(`@${username}`, "recent")}
        onRemoveRecent={(username) =>
          setRecentSearches((current) =>
            forgetSearch(username, current, STORY_SEARCHES_KEY),
          )
        }
        onClearRecent={() =>
          setRecentSearches(clearRecentSearches(STORY_SEARCHES_KEY))
        }
      />
      {error ? <ErrorMessage message={error} /> : null}
      {profile ? <ProfileStrip profile={profile} /> : null}
      {stories.length > 0 && profile ? (
        <StoryGrid username={profile.username} stories={stories} />
      ) : null}
    </div>
  );
}
