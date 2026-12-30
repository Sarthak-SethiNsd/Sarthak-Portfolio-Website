/* ------------------------------------------------------------------ */
/*  GeeksforGeeks Stats Service                                       */
/*  Fetches the live solved count directly from GeeksforGeeks' public */
/*  submissions API, with gfg-stats.tashif.codes as fallback.         */
/*  Requests are server-side and contain no credentials.              */
/* ------------------------------------------------------------------ */

import type { GFGProfile } from "@/lib/cp/types";

const GFG_PRACTICE_API_URL =
  "https://practiceapi.geeksforgeeks.org/api/v1/user/problems/submissions/";
const GFG_STATS_API_BASE_URL = "https://gfg-stats.tashif.codes";
const REQUEST_TIMEOUT_MS = 10_000;

interface GFGPracticeSubmissionsResponse {
  status?: string;
  count?: unknown;
  result?: Record<string, unknown>;
}

interface GFGStatsResponse {
  status?: string;
  username?: string;
  data?: {
    totalSolved?: unknown;
    byDifficulty?: {
      school?: unknown;
      basic?: unknown;
      easy?: unknown;
      medium?: unknown;
      hard?: unknown;
    };
  };
}

function isNonNegativeInt(val: unknown): val is number {
  return typeof val === "number" && Number.isInteger(val) && val >= 0;
}

function parseCount(val: unknown): number {
  return isNonNegativeInt(val) ? val : 0;
}

function countBucket(bucket: unknown): number {
  return bucket && typeof bucket === "object" && !Array.isArray(bucket)
    ? Object.keys(bucket).length
    : 0;
}

async function fetchFromOfficialGFGAPI(
  username: string,
  displayName: string,
  profileUrl: string,
  bypassCache: boolean,
): Promise<GFGProfile> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const fetchOptions = bypassCache
    ? { cache: "no-store" as const }
    : { next: { revalidate: 300 } };

  try {
    const res = await fetch(GFG_PRACTICE_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "Mozilla/5.0 (compatible; PortfolioBot/1.0)",
      },
      body: JSON.stringify({
        handle: username,
        requestType: "",
        year: "",
        month: "",
      }),
      ...fetchOptions,
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`GFG official API request failed with status ${res.status}`);
    }

    const payload = (await res.json()) as GFGPracticeSubmissionsResponse;

    if (
      payload.status !== "success" ||
      !payload.result ||
      typeof payload.result !== "object" ||
      Array.isArray(payload.result)
    ) {
      throw new Error("GFG official API response did not include valid results");
    }

    const buckets = Object.fromEntries(
      Object.entries(payload.result).map(([key, value]) => [
        key.toLowerCase(),
        countBucket(value),
      ]),
    );

    const schoolSolved = buckets.school ?? 0;
    const basicSolved = buckets.basic ?? 0;
    const easySolved = buckets.easy ?? 0;
    const mediumSolved = buckets.medium ?? 0;
    const hardSolved = buckets.hard ?? 0;
    const sumSolved =
      schoolSolved + basicSolved + easySolved + mediumSolved + hardSolved;
    const totalSolved = isNonNegativeInt(payload.count)
      ? payload.count
      : sumSolved;

    return {
      username,
      displayName,
      totalSolved,
      schoolSolved,
      basicSolved,
      easySolved,
      mediumSolved,
      hardSolved,
      profileUrl,
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("GFG official API request timed out");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchFromFallbackGFGStatsAPI(
  username: string,
  displayName: string,
  profileUrl: string,
  bypassCache: boolean,
): Promise<GFGProfile> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const fetchOptions = bypassCache
    ? { cache: "no-store" as const }
    : { next: { revalidate: 300 } };

  try {
    const res = await fetch(
      `${GFG_STATS_API_BASE_URL}/${encodeURIComponent(username)}/stats`,
      {
        ...fetchOptions,
        signal: controller.signal,
      },
    );

    if (!res.ok) {
      throw new Error(`GFG stats fallback failed with status ${res.status}`);
    }

    const payload = (await res.json()) as GFGStatsResponse;
    const totalSolved = payload.data?.totalSolved;

    if (payload.status !== "success" || !isNonNegativeInt(totalSolved)) {
      throw new Error("GFG stats response did not include a valid totalSolved value");
    }

    const byDiff = payload.data?.byDifficulty;

    return {
      username,
      displayName,
      totalSolved,
      schoolSolved: parseCount(byDiff?.school),
      basicSolved: parseCount(byDiff?.basic),
      easySolved: parseCount(byDiff?.easy),
      mediumSolved: parseCount(byDiff?.medium),
      hardSolved: parseCount(byDiff?.hard),
      profileUrl,
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("GFG stats fallback timed out");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Fetch a GFG user's current solved-problem count and difficulty breakdown.
 *
 * Uses GeeksforGeeks' live submissions API first to avoid stale third-party
 * proxy caching, and falls back to `gfg-stats.tashif.codes` if unavailable.
 */
export async function fetchGFGProfile(
  username: string,
  displayName: string,
  profileUrl: string,
  bypassCache = false,
): Promise<GFGProfile> {
  try {
    return await fetchFromOfficialGFGAPI(
      username,
      displayName,
      profileUrl,
      bypassCache,
    );
  } catch (primaryError) {
    const message =
      primaryError instanceof Error ? primaryError.message : "Unknown error";
    console.warn(`Primary GFG API failed (${message}); trying fallback API.`);
    return fetchFromFallbackGFGStatsAPI(
      username,
      displayName,
      profileUrl,
      bypassCache,
    );
  }
}
