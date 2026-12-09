import { aggregatePostingCountry } from "./normalizer";
import {
  PROFILE_HEADERS,
  cookieHeaderFrom,
  mergeCookies,
} from "./public-page-provider";
import {
  extractLocationCreatedFromVideoHtml,
  parsePostLocationPage,
  type PostLocationItem,
} from "./posts-parser";
import type { TikTokProfile } from "./types";

const LIST_TIMEOUT_MS = 4_000;
const EMBED_TIMEOUT_MS = 6_000;
const VIDEO_TIMEOUT_MS = 8_000;
const ENRICH_BUDGET_MS = 20_000;
const PAGE_SIZE = 12;
const MAX_VIDEO_DETAILS = 5;

const EMPTY_POSTING = {
  postingCountry: null,
  postingCountrySampleSize: 0,
  postingCountryShare: null,
} as const;

export async function enrichProfileWithPostingCountry(
  profile: TikTokProfile,
  cookies: string | null,
): Promise<TikTokProfile> {
  if (!profile.secUid) {
    return { ...profile, ...EMPTY_POSTING };
  }

  const startedAt = Date.now();
  const remaining = () => Math.max(500, ENRICH_BUDGET_MS - (Date.now() - startedAt));

  try {
    const list = await fetchRecentPosts(
      profile,
      cookies,
      Math.min(LIST_TIMEOUT_MS, remaining()),
    );
    let posts = list.posts;
    const nextCookies = list.cookies;

    // `/api/post/item_list/` often returns an empty 200 without browser signatures.
    // The public embed page still lists recent video IDs in HTML.
    if (posts.length === 0) {
      const embedIds = await fetchVideoIdsFromEmbed(
        profile.username,
        Math.min(EMBED_TIMEOUT_MS, remaining()),
      );
      posts = embedIds.map((id) => ({ id, locationCreated: null }));
    }

    if (posts.length === 0) {
      return { ...profile, ...EMPTY_POSTING };
    }

    let codes = posts
      .map((post) => post.locationCreated)
      .filter((code): code is string => Boolean(code));

    if (codes.length === 0) {
      const missingIds = posts
        .filter((post) => !post.locationCreated)
        .map((post) => post.id)
        .slice(0, MAX_VIDEO_DETAILS);

      if (missingIds.length > 0 && remaining() > 1_000) {
        codes = await fetchLocationCodesFromVideos(
          profile.username,
          missingIds,
          nextCookies,
          remaining(),
        );
      }
    }

    return {
      ...profile,
      ...aggregatePostingCountry(codes),
    };
  } catch {
    return { ...profile, ...EMPTY_POSTING };
  }
}

async function fetchRecentPosts(
  profile: TikTokProfile,
  cookies: string | null,
  timeoutMs: number,
): Promise<{ posts: PostLocationItem[]; cookies: string | null }> {
  if (!profile.secUid) {
    return { posts: [], cookies };
  }

  const url = new URL("https://www.tiktok.com/api/post/item_list/");
  url.searchParams.set("aid", "1988");
  url.searchParams.set("app_language", "en");
  url.searchParams.set("count", String(PAGE_SIZE));
  url.searchParams.set("cursor", "0");
  url.searchParams.set("secUid", profile.secUid);

  let response: Response;
  try {
    response = await fetch(url, {
      method: "GET",
      headers: {
        ...PROFILE_HEADERS,
        Accept: "application/json, text/plain, */*",
        Referer: `https://www.tiktok.com/@${encodeURIComponent(profile.username)}`,
        ...(cookies ? { Cookie: cookies } : {}),
      },
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    return { posts: [], cookies };
  }

  const nextCookies = mergeCookies(cookies, cookieHeaderFrom(response));
  if (!response.ok) {
    return { posts: [], cookies: nextCookies };
  }

  let json: unknown;
  try {
    const text = await response.text();
    if (!text.trim()) {
      return { posts: [], cookies: nextCookies };
    }
    json = JSON.parse(text);
  } catch {
    return { posts: [], cookies: nextCookies };
  }

  if (!isRecord(json)) {
    return { posts: [], cookies: nextCookies };
  }

  const statusCode = Number(json.statusCode ?? json.status_code ?? 0);
  if (Number.isFinite(statusCode) && statusCode !== 0) {
    return { posts: [], cookies: nextCookies };
  }

  return {
    posts: parsePostLocationPage(json).slice(0, PAGE_SIZE),
    cookies: nextCookies,
  };
}

async function fetchVideoIdsFromEmbed(
  username: string,
  timeoutMs: number,
): Promise<string[]> {
  try {
    const response = await fetch(
      `https://www.tiktok.com/embed/@${encodeURIComponent(username)}`,
      {
        method: "GET",
        headers: PROFILE_HEADERS,
        redirect: "follow",
        cache: "no-store",
        signal: AbortSignal.timeout(timeoutMs),
      },
    );
    if (!response.ok) {
      return [];
    }
    const html = await response.text();
    const ids = [...html.matchAll(/\/video\/(\d{10,})/g)].map((m) => m[1]);
    return [...new Set(ids)].slice(0, PAGE_SIZE);
  } catch {
    return [];
  }
}

async function fetchLocationCodesFromVideos(
  username: string,
  videoIds: string[],
  cookies: string | null,
  budgetMs: number,
): Promise<string[]> {
  // Video HTML pages often need a few seconds; keep a floor so parallel
  // requests are not aborted before TikTok responds.
  const perRequest = Math.min(
    VIDEO_TIMEOUT_MS,
    Math.max(4_000, Math.floor(budgetMs / Math.max(1, Math.ceil(videoIds.length / 2)))),
  );

  const results = await Promise.all(
    videoIds.map(async (id) => {
      try {
        const response = await fetch(
          `https://www.tiktok.com/@${encodeURIComponent(username)}/video/${id}`,
          {
            method: "GET",
            headers: {
              ...PROFILE_HEADERS,
              Referer: `https://www.tiktok.com/@${encodeURIComponent(username)}`,
              ...(cookies ? { Cookie: cookies } : {}),
            },
            redirect: "follow",
            cache: "no-store",
            signal: AbortSignal.timeout(perRequest),
          },
        );
        if (!response.ok) {
          return null;
        }
        const html = await response.text();
        return extractLocationCreatedFromVideoHtml(html);
      } catch {
        return null;
      }
    }),
  );

  return results.filter((code): code is string => Boolean(code));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
