/** Query keys that may contain user-entered TikTok handles or URLs. */
const SENSITIVE_QUERY_KEYS = new Set(["username", "q"]);

/**
 * Strip sensitive lookup params from a URL used for analytics page location.
 * Keeps marketing params (utm_*, ref, source, gclid, …).
 */
export function sanitizeAnalyticsUrl(href: string): string {
  try {
    const url = new URL(href);
    for (const key of [...url.searchParams.keys()]) {
      if (SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) {
        url.searchParams.delete(key);
      }
    }
    const search = url.searchParams.toString();
    return `${url.origin}${url.pathname}${search ? `?${search}` : ""}${url.hash}`;
  } catch {
    return href.split("?")[0] ?? href;
  }
}

export function sanitizeAnalyticsPath(pathname: string, search = ""): string {
  try {
    const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
    for (const key of [...params.keys()]) {
      if (SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) {
        params.delete(key);
      }
    }
    const next = params.toString();
    return `${pathname}${next ? `?${next}` : ""}`;
  } catch {
    return pathname;
  }
}
