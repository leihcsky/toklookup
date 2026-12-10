import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatRegion, regionFlagEmoji } from "../lib/format";
import { aggregatePostingCountry } from "../lib/tiktok/normalizer";
import {
  extractLocationCreatedFromVideoHtml,
  parsePostLocationPage,
} from "../lib/tiktok/posts-parser";

describe("aggregatePostingCountry", () => {
  it("returns null for empty input", () => {
    assert.deepEqual(aggregatePostingCountry([]), {
      postingCountry: null,
      postingCountrySampleSize: 0,
      postingCountryShare: null,
    });
  });

  it("picks the majority country and share", () => {
    assert.deepEqual(aggregatePostingCountry(["us", "US", "gb", "us"]), {
      postingCountry: "US",
      postingCountrySampleSize: 4,
      postingCountryShare: 0.75,
    });
  });

  it("returns null country on a top-place tie", () => {
    assert.deepEqual(aggregatePostingCountry(["US", "GB"]), {
      postingCountry: null,
      postingCountrySampleSize: 2,
      postingCountryShare: null,
    });
  });

  it("ignores invalid codes", () => {
    assert.deepEqual(aggregatePostingCountry(["US", "USA", "", "xx1"]), {
      postingCountry: "US",
      postingCountrySampleSize: 1,
      postingCountryShare: 1,
    });
  });
});

describe("parsePostLocationPage", () => {
  it("reads id and locationCreated from itemList", () => {
    const posts = parsePostLocationPage({
      itemList: [
        { id: "1", locationCreated: "us" },
        { id: "2", locationCreated: "GB" },
        { id: "1", locationCreated: "US" },
        { id: "3", privateItem: true, locationCreated: "FR" },
        { id: 4 },
      ],
    });

    assert.deepEqual(posts, [
      { id: "1", locationCreated: "US" },
      { id: "2", locationCreated: "GB" },
      { id: "4", locationCreated: null },
    ]);
  });

  it("returns empty for invalid payloads", () => {
    assert.deepEqual(parsePostLocationPage(null), []);
    assert.deepEqual(parsePostLocationPage({}), []);
  });
});

describe("extractLocationCreatedFromVideoHtml", () => {
  it("reads locationCreated from video-detail rehydration JSON", () => {
    const payload = {
      __DEFAULT_SCOPE__: {
        "webapp.video-detail": {
          itemInfo: {
            itemStruct: {
              id: "7717095199163436318",
              locationCreated: "US",
            },
          },
        },
      },
    };
    const html = `<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">${JSON.stringify(payload)}</script>`;
    assert.equal(extractLocationCreatedFromVideoHtml(html), "US");
  });

  it("falls back to a raw locationCreated match", () => {
    const html = `<html>"locationCreated":"gb"</html>`;
    assert.equal(extractLocationCreatedFromVideoHtml(html), "GB");
  });
});

describe("formatRegion and regionFlagEmoji", () => {
  it("formats ISO codes with English names", () => {
    assert.equal(formatRegion("us"), "United States (US)");
    assert.equal(formatRegion(null), "—");
  });

  it("builds regional-indicator flags", () => {
    assert.equal(regionFlagEmoji("US"), "🇺🇸");
    assert.equal(regionFlagEmoji("gb"), "🇬🇧");
    assert.equal(regionFlagEmoji(null), null);
    assert.equal(regionFlagEmoji("USA"), null);
  });
});

describe("embed video id extraction", () => {
  it("matches public embed href patterns", () => {
    const html = `
      <a href="https://www.tiktok.com/@huttonbutlerr/video/7717095199163436318">a</a>
      <a href="/@huttonbutlerr/video/7717029060060138766">b</a>
      <a href="https://www.tiktok.com/@other/video/111">skip short</a>
    `;
    const ids = [
      ...new Set([...html.matchAll(/\/@[\w.-]+\/video\/(\d{10,})/g)].map((m) => m[1])),
    ];
    assert.deepEqual(ids, ["7717095199163436318", "7717029060060138766"]);
  });
});
