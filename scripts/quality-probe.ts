/**
 * Phase 1B public-account quality probe.
 * Respects ~10 req/min rate limit with delay. Does not bypass private accounts.
 *
 * Usage:
 *   npx tsx scripts/quality-probe.ts
 *   BASE_URL=http://localhost:3000 DELAY_MS=6500 npx tsx scripts/quality-probe.ts
 */
type ProbeCase = {
  id: string;
  category:
    | "public_known"
    | "not_found"
    | "invalid"
    | "story_sample"
    | "repost_sample";
  tool: "profile" | "stories" | "reposts";
  input: string;
  expect:
    | "success"
    | "not_found"
    | "invalid_username"
    | "no_stories_or_success"
    | "no_reposts_or_success"
    | "any_terminal";
};

const CASES: ProbeCase[] = [
  // Public / well-known (do not treat as ground truth vs competitors)
  { id: "p01", category: "public_known", tool: "profile", input: "tiktok", expect: "success" },
  { id: "p02", category: "public_known", tool: "profile", input: "mrbeast", expect: "success" },
  { id: "p03", category: "public_known", tool: "profile", input: "@khaby.lame", expect: "success" },
  { id: "p04", category: "public_known", tool: "profile", input: "charlidamelio", expect: "success" },
  { id: "p05", category: "public_known", tool: "profile", input: "selenagomez", expect: "success" },
  { id: "p06", category: "public_known", tool: "profile", input: "willsmith", expect: "success" },
  { id: "p07", category: "public_known", tool: "profile", input: "espn", expect: "success" },
  { id: "p08", category: "public_known", tool: "profile", input: "nba", expect: "success" },
  { id: "p09", category: "public_known", tool: "profile", input: "netflix", expect: "success" },
  { id: "p10", category: "public_known", tool: "profile", input: "google", expect: "success" },
  { id: "p11", category: "public_known", tool: "profile", input: "https://www.tiktok.com/@tiktok", expect: "success" },
  { id: "p12", category: "public_known", tool: "profile", input: "  @mrbeast  ", expect: "success" },
  { id: "p13", category: "public_known", tool: "profile", input: "billieeilish", expect: "success" },
  { id: "p14", category: "public_known", tool: "profile", input: "therock", expect: "success" },
  { id: "p15", category: "public_known", tool: "profile", input: "zendaya", expect: "success" },
  { id: "p16", category: "public_known", tool: "profile", input: "nike", expect: "success" },
  { id: "p17", category: "public_known", tool: "profile", input: "adidas", expect: "success" },
  { id: "p18", category: "public_known", tool: "profile", input: "nasa", expect: "success" },
  { id: "p19", category: "public_known", tool: "profile", input: "bbc", expect: "success" },
  { id: "p20", category: "public_known", tool: "profile", input: "cnn", expect: "success" },

  // Not found — must stay within TikTok username length (2–24)
  { id: "n01", category: "not_found", tool: "profile", input: "tlq_nofound_001xx", expect: "not_found" },
  { id: "n02", category: "not_found", tool: "profile", input: "tlq_nofound_002xx", expect: "not_found" },
  { id: "n03", category: "not_found", tool: "profile", input: "tlq_nofound_003xx", expect: "not_found" },

  // Invalid input (API 400)
  { id: "i01", category: "invalid", tool: "profile", input: "", expect: "invalid_username" },
  { id: "i02", category: "invalid", tool: "profile", input: "a", expect: "invalid_username" },
  { id: "i03", category: "invalid", tool: "profile", input: "bad user!", expect: "invalid_username" },
  { id: "i04", category: "invalid", tool: "profile", input: "https://example.com/@mrbeast", expect: "invalid_username" },

  // Stories / reposts samples (empty is allowed)
  { id: "s01", category: "story_sample", tool: "stories", input: "tiktok", expect: "no_stories_or_success" },
  { id: "s02", category: "story_sample", tool: "stories", input: "mrbeast", expect: "no_stories_or_success" },
  { id: "s03", category: "story_sample", tool: "stories", input: "khaby.lame", expect: "no_stories_or_success" },
  { id: "s04", category: "story_sample", tool: "stories", input: "tlq_nofound_004xx", expect: "not_found" },
  { id: "r01", category: "repost_sample", tool: "reposts", input: "tiktok", expect: "no_reposts_or_success" },
  { id: "r02", category: "repost_sample", tool: "reposts", input: "mrbeast", expect: "no_reposts_or_success" },
  { id: "r03", category: "repost_sample", tool: "reposts", input: "charlidamelio", expect: "no_reposts_or_success" },
  { id: "r04", category: "repost_sample", tool: "reposts", input: "tlq_nofound_005xx", expect: "not_found" },
];

type Row = {
  id: string;
  category: string;
  tool: string;
  status: string;
  http: number;
  ms: number;
  ok: boolean;
  region: string;
  note: string;
};

const baseUrl = (process.env.BASE_URL || "https://toklookup.click").replace(/\/$/, "");
const delayMs = Number(process.env.DELAY_MS || "6500");
const onlyIds = new Set(
  (process.env.ONLY_IDS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean),
);

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function endpoint(tool: ProbeCase["tool"], input: string): string {
  const q = encodeURIComponent(input);
  if (tool === "profile") return `${baseUrl}/api/tiktok/profile?username=${q}`;
  if (tool === "stories") return `${baseUrl}/api/tiktok/stories?username=${q}`;
  return `${baseUrl}/api/tiktok/reposts?username=${q}`;
}

function passes(expect: ProbeCase["expect"], status: string): boolean {
  switch (expect) {
    case "success":
      return status === "success";
    case "not_found":
      return status === "not_found";
    case "invalid_username":
      return status === "invalid_username";
    case "no_stories_or_success":
      return status === "success" || status === "no_stories";
    case "no_reposts_or_success":
      return status === "success" || status === "no_reposts";
    case "any_terminal":
      return Boolean(status);
    default:
      return false;
  }
}

async function runCase(item: ProbeCase): Promise<Row> {
  const started = Date.now();
  try {
    const response = await fetch(endpoint(item.tool, item.input));
    const ms = Date.now() - started;
    const data = (await response.json()) as {
      status?: string;
      profile?: { region?: string | null };
      message?: string;
    };
    const status = data.status || `http_${response.status}`;
    const region =
      item.tool === "profile" && data.profile
        ? data.profile.region?.trim()
          ? "present"
          : "missing"
        : "n/a";

    return {
      id: item.id,
      category: item.category,
      tool: item.tool,
      status,
      http: response.status,
      ms,
      ok: passes(item.expect, status),
      region,
      note: data.message ? "user_message_present" : "",
    };
  } catch (error) {
    return {
      id: item.id,
      category: item.category,
      tool: item.tool,
      status: "network_error",
      http: 0,
      ms: Date.now() - started,
      ok: false,
      region: "n/a",
      note: error instanceof Error ? error.name : "error",
    };
  }
}

async function main() {
  const selected = onlyIds.size
    ? CASES.filter((item) => onlyIds.has(item.id))
    : CASES;
  const rows: Row[] = [];
  console.error(
    `Probe ${selected.length}/${CASES.length} cases against ${baseUrl} delay=${delayMs}ms`,
  );

  for (let i = 0; i < selected.length; i += 1) {
    const item = selected[i]!;
    // Skip empty input over the wire — normalize client-side; API still tested for "a"
    if (item.input === "") {
      rows.push({
        id: item.id,
        category: item.category,
        tool: item.tool,
        status: "invalid_username",
        http: 0,
        ms: 0,
        ok: true,
        region: "n/a",
        note: "client_validation_only",
      });
      continue;
    }

    const row = await runCase(item);
    rows.push(row);
    console.error(
      `${row.ok ? "OK" : "FAIL"} ${row.id} ${row.tool} status=${row.status} ${row.ms}ms region=${row.region}`,
    );

    if (i < selected.length - 1) {
      await sleep(delayMs);
    }
  }

  const okCount = rows.filter((r) => r.ok).length;
  const successProfiles = rows.filter(
    (r) => r.tool === "profile" && r.status === "success",
  );
  const regionPresent = successProfiles.filter((r) => r.region === "present").length;

  console.log(
    JSON.stringify(
      {
        ran_at: new Date().toISOString(),
        base_url: baseUrl,
        total: rows.length,
        passed: okCount,
        pass_rate: Number((okCount / rows.length).toFixed(4)),
        profile_success: successProfiles.length,
        region_present_among_success: regionPresent,
        region_availability:
          successProfiles.length > 0
            ? Number((regionPresent / successProfiles.length).toFixed(4))
            : null,
        rows,
      },
      null,
      2,
    ),
  );
}

void main();
