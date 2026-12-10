export type ToolType = "user" | "region" | "story" | "repost";

export type EntryPoint = "form" | "deep_link" | "recent";

export type ErrorType =
  | "not_found"
  | "private_or_unavailable"
  | "rate_limited"
  | "upstream"
  | "timeout"
  | "network"
  | "unknown";

export type ResultState = "complete" | "partial" | "empty";

/** Only low-cardinality enums / buckets. Never usernames, IDs, or raw errors. */
export type AnalyticsProps = {
  tool_type?: ToolType;
  entry_point?: EntryPoint;
  error_type?: ErrorType;
  result_state?: ResultState;
  duration_bucket?: string;
  duration_ms?: number;
};

export type AnalyticsEventName =
  | "lookup_submit"
  | "lookup_success"
  | "lookup_failed"
  | "validation_error"
  | "lookup_retry"
  | "region_found"
  | "region_missing"
  | "posting_country_found"
  | "posting_country_missing"
  | "story_load_success"
  | "story_load_failed"
  | "repost_load_success"
  | "repost_load_failed"
  | "copy_result";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export {};
