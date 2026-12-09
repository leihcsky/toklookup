import type { AnalyticsEventName, AnalyticsProps } from "@/lib/analytics/types";

const ALLOWED_KEYS = new Set([
  "tool_type",
  "entry_point",
  "error_type",
  "result_state",
  "duration_bucket",
  "duration_ms",
]);

function toSafeProps(
  props?: AnalyticsProps,
): Record<string, string | number> | undefined {
  if (!props) {
    return undefined;
  }

  const out: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!ALLOWED_KEYS.has(key) || value === undefined || value === null) {
      continue;
    }
    if (typeof value === "number" && Number.isFinite(value)) {
      out[key] = Math.round(value);
      continue;
    }
    if (typeof value === "string" && value.length > 0 && value.length <= 64) {
      out[key] = value;
    }
  }

  return Object.keys(out).length > 0 ? out : undefined;
}

/**
 * Fire-and-forget analytics. Never throws; never blocks the tool UX.
 * Does not fingerprint; sends only allow-listed low-cardinality props.
 */
export function track(event: AnalyticsEventName, props?: AnalyticsProps): void {
  try {
    if (typeof window === "undefined") {
      return;
    }

    const safe = toSafeProps(props);

    if (typeof window.gtag === "function") {
      window.gtag("event", event, safe ?? {});
    }
  } catch {
    // Analytics must never break lookups.
  }
}

export function durationBucket(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) {
    return "unknown";
  }
  if (ms < 100) return "0_100";
  if (ms < 300) return "100_300";
  if (ms < 800) return "300_800";
  if (ms < 2000) return "800_2000";
  if (ms < 5000) return "2000_5000";
  return "5000_plus";
}

export function timingProps(startedAt: number): Pick<
  AnalyticsProps,
  "duration_ms" | "duration_bucket"
> {
  const duration_ms = Math.max(0, Date.now() - startedAt);
  return {
    duration_ms,
    duration_bucket: durationBucket(duration_ms),
  };
}
