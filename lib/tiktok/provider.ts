import { enrichProfileWithPostingCountry } from "./posts-provider";
import { fetchPublicProfilePage } from "./public-page-provider";
import type { LookupResult, TikTokDataProvider } from "./types";

async function getProfileWithPostingCountry(username: string): Promise<LookupResult> {
  const page = await fetchPublicProfilePage(username);
  const { result, cookies } = page;

  if (result.status === "success" && result.profile?.secUid) {
    const profile = await enrichProfileWithPostingCountry(result.profile, cookies);
    return { status: "success", profile };
  }

  return result;
}

export const tiktokDataProvider: TikTokDataProvider = {
  getProfile: getProfileWithPostingCountry,
};
