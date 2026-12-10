import { durationBucket, timingProps, track } from "@/lib/analytics/track";
import type {
  EntryPoint,
  ErrorType,
  ResultState,
  ToolType,
} from "@/lib/analytics/types";
import type { LookupStatus } from "@/lib/tiktok/types";

export type LookupRequestGate = {
  /** Start a new in-flight request; previous responses become stale. */
  begin: () => { id: number; startedAt: number };
  isCurrent: (id: number) => boolean;
  /** True if a request is still considered in flight (not settled). */
  isBusy: () => boolean;
  settle: (id: number) => void;
};

export function createLookupRequestGate(): LookupRequestGate {
  let seq = 0;
  let busyId: number | null = null;

  return {
    begin() {
      seq += 1;
      busyId = seq;
      return { id: seq, startedAt: Date.now() };
    },
    isCurrent(id) {
      return id === seq;
    },
    isBusy() {
      return busyId !== null;
    },
    settle(id) {
      if (busyId === id) {
        busyId = null;
      }
    },
  };
}

export function trackLookupRetry(toolType: ToolType): void {
  track("lookup_retry", { tool_type: toolType });
}

export function mapStatusToErrorType(status: LookupStatus): ErrorType {
  switch (status) {
    case "not_found":
      return "not_found";
    case "private":
      return "private_or_unavailable";
    case "rate_limited":
      return "rate_limited";
    case "unavailable":
    case "parse_error":
      return "upstream";
    case "fetch_error":
      return "network";
    default:
      return "unknown";
  }
}

export function isEmptySuccessStatus(status: LookupStatus): boolean {
  return status === "no_stories" || status === "no_reposts";
}

export function trackValidationError(
  toolType: ToolType,
  entryPoint: EntryPoint,
): void {
  track("validation_error", {
    tool_type: toolType,
    entry_point: entryPoint,
  });
}

export function trackLookupSubmit(
  toolType: ToolType,
  entryPoint: EntryPoint,
): void {
  track("lookup_submit", {
    tool_type: toolType,
    entry_point: entryPoint,
  });
}

export function trackLookupSuccess(options: {
  toolType: ToolType;
  entryPoint: EntryPoint;
  startedAt: number;
  resultState: ResultState;
}): void {
  const timing = timingProps(options.startedAt);
  track("lookup_success", {
    tool_type: options.toolType,
    entry_point: options.entryPoint,
    result_state: options.resultState,
    ...timing,
  });
}

export function trackLookupFailed(options: {
  toolType: ToolType;
  entryPoint: EntryPoint;
  startedAt: number;
  status: LookupStatus;
}): void {
  const timing = timingProps(options.startedAt);
  track("lookup_failed", {
    tool_type: options.toolType,
    entry_point: options.entryPoint,
    error_type: mapStatusToErrorType(options.status),
    ...timing,
  });
}

export function trackNetworkFailed(options: {
  toolType: ToolType;
  entryPoint: EntryPoint;
  startedAt: number;
}): void {
  const timing = timingProps(options.startedAt);
  track("lookup_failed", {
    tool_type: options.toolType,
    entry_point: options.entryPoint,
    error_type: "network",
    ...timing,
  });
}

export function trackRegionAvailability(
  region: string | null | undefined,
  toolType: ToolType = "user",
): void {
  const hasRegion = Boolean(region && region.trim());
  track(hasRegion ? "region_found" : "region_missing", {
    tool_type: toolType,
  });
}

export function trackPostingCountryAvailability(
  postingCountry: string | null | undefined,
  toolType: ToolType = "user",
): void {
  const hasCountry = Boolean(postingCountry && postingCountry.trim());
  track(hasCountry ? "posting_country_found" : "posting_country_missing", {
    tool_type: toolType,
  });
}

export function trackStoryLoad(options: {
  ok: boolean;
  entryPoint: EntryPoint;
  startedAt: number;
  resultState?: ResultState;
  status?: LookupStatus;
}): void {
  const timing = timingProps(options.startedAt);
  if (options.ok) {
    track("story_load_success", {
      tool_type: "story",
      entry_point: options.entryPoint,
      result_state: options.resultState ?? "complete",
      ...timing,
    });
    return;
  }

  track("story_load_failed", {
    tool_type: "story",
    entry_point: options.entryPoint,
    error_type: options.status
      ? mapStatusToErrorType(options.status)
      : "network",
    ...timing,
  });
}

export function trackRepostLoad(options: {
  ok: boolean;
  entryPoint: EntryPoint;
  startedAt: number;
  resultState?: ResultState;
  status?: LookupStatus;
}): void {
  const timing = timingProps(options.startedAt);
  if (options.ok) {
    track("repost_load_success", {
      tool_type: "repost",
      entry_point: options.entryPoint,
      result_state: options.resultState ?? "complete",
      ...timing,
    });
    return;
  }

  track("repost_load_failed", {
    tool_type: "repost",
    entry_point: options.entryPoint,
    error_type: options.status
      ? mapStatusToErrorType(options.status)
      : "network",
    ...timing,
  });
}

export function trackCopyResult(toolType: ToolType = "user"): void {
  track("copy_result", { tool_type: toolType });
}

export { durationBucket };
