import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createLookupRequestGate,
  isEmptySuccessStatus,
  mapStatusToErrorType,
} from "../lib/analytics/lookup";
import {
  sanitizeAnalyticsPath,
  sanitizeAnalyticsUrl,
} from "../lib/analytics/sanitize";
import { durationBucket } from "../lib/analytics/track";

describe("sanitizeAnalyticsUrl", () => {
  it("strips username and q but keeps utm", () => {
    const cleaned = sanitizeAnalyticsUrl(
      "https://toklookup.click/?username=secret&utm_source=x&q=also",
    );
    assert.equal(
      cleaned,
      "https://toklookup.click/?utm_source=x",
    );
  });

  it("leaves clean tool paths unchanged", () => {
    assert.equal(
      sanitizeAnalyticsUrl("https://toklookup.click/tiktok-story-viewer"),
      "https://toklookup.click/tiktok-story-viewer",
    );
  });
});

describe("sanitizeAnalyticsPath", () => {
  it("removes sensitive query keys from path+search", () => {
    assert.equal(
      sanitizeAnalyticsPath("/", "?username=a&utm_campaign=spring"),
      "/?utm_campaign=spring",
    );
  });
});

describe("durationBucket", () => {
  it("maps ranges to low-cardinality labels", () => {
    assert.equal(durationBucket(50), "0_100");
    assert.equal(durationBucket(150), "100_300");
    assert.equal(durationBucket(500), "300_800");
    assert.equal(durationBucket(1200), "800_2000");
    assert.equal(durationBucket(3000), "2000_5000");
    assert.equal(durationBucket(9000), "5000_plus");
  });
});

describe("mapStatusToErrorType", () => {
  it("maps API statuses to allow-listed error types", () => {
    assert.equal(mapStatusToErrorType("not_found"), "not_found");
    assert.equal(mapStatusToErrorType("private"), "private_or_unavailable");
    assert.equal(mapStatusToErrorType("rate_limited"), "rate_limited");
    assert.equal(mapStatusToErrorType("unavailable"), "upstream");
    assert.equal(mapStatusToErrorType("parse_error"), "upstream");
    assert.equal(mapStatusToErrorType("fetch_error"), "network");
  });
});

describe("isEmptySuccessStatus", () => {
  it("treats no_stories and no_reposts as empty success", () => {
    assert.equal(isEmptySuccessStatus("no_stories"), true);
    assert.equal(isEmptySuccessStatus("no_reposts"), true);
    assert.equal(isEmptySuccessStatus("success"), false);
  });
});

describe("createLookupRequestGate", () => {
  it("marks older requests stale after a newer begin", () => {
    const gate = createLookupRequestGate();
    const first = gate.begin();
    assert.equal(gate.isCurrent(first.id), true);
    assert.equal(gate.isBusy(), true);

    const second = gate.begin();
    assert.equal(gate.isCurrent(first.id), false);
    assert.equal(gate.isCurrent(second.id), true);

    gate.settle(second.id);
    assert.equal(gate.isBusy(), false);
  });
});
