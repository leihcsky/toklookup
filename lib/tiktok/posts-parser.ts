import { extractScriptJson } from "./parser";

export type PostLocationItem = {
  id: string;
  locationCreated: string | null;
};

const REHYDRATION_SCRIPT_ID = "__UNIVERSAL_DATA_FOR_REHYDRATION__";
const VIDEO_DETAIL_KEY = "webapp.video-detail";

export function parsePostLocationPage(payload: unknown): PostLocationItem[] {
  if (!isRecord(payload)) {
    return [];
  }

  const rawList = payload.itemList;
  const items = Array.isArray(rawList)
    ? rawList
    : isRecord(rawList)
      ? Object.values(rawList)
      : [];

  const posts: PostLocationItem[] = [];
  const seen = new Set<string>();

  for (const raw of items) {
    const post = normalizePostLocationItem(raw);
    if (post && !seen.has(post.id)) {
      seen.add(post.id);
      posts.push(post);
    }
  }

  return posts;
}

export function extractLocationCreatedFromVideoHtml(html: string): string | null {
  if (!html.trim()) {
    return null;
  }

  const rehydration = extractScriptJson(html, REHYDRATION_SCRIPT_ID);
  const fromStruct = locationFromVideoDetail(rehydration);
  if (fromStruct) {
    return fromStruct;
  }

  const match = html.match(/"locationCreated"\s*:\s*"([A-Za-z]{2})"/);
  return match?.[1] ? match[1].toUpperCase() : null;
}

function normalizePostLocationItem(raw: unknown): PostLocationItem | null {
  if (!isRecord(raw)) {
    return null;
  }

  const id =
    typeof raw.id === "string" || typeof raw.id === "number" ? String(raw.id) : "";
  if (!id || raw.privateItem === true || raw.secret === true) {
    return null;
  }

  return {
    id,
    locationCreated: normalizeCountryCode(raw.locationCreated),
  };
}

function locationFromVideoDetail(data: unknown): string | null {
  if (!isRecord(data)) {
    return null;
  }

  const scope = isRecord(data.__DEFAULT_SCOPE__) ? data.__DEFAULT_SCOPE__ : data;
  const detail = scope[VIDEO_DETAIL_KEY];
  if (!isRecord(detail)) {
    return null;
  }

  const itemInfo = isRecord(detail.itemInfo) ? detail.itemInfo : null;
  const item = isRecord(itemInfo?.itemStruct)
    ? itemInfo.itemStruct
    : isRecord(itemInfo?.item)
      ? itemInfo.item
      : null;

  return item ? normalizeCountryCode(item.locationCreated) : null;
}

function normalizeCountryCode(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const code = value.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(code) ? code : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
