import { NextResponse } from "next/server";
import { getCompetitiveProgrammingData } from "@/lib/cp";

export const revalidate = 1800;

export async function GET() {
  const data = await getCompetitiveProgrammingData();

  const totalSolved =
    (data.codeforces?.totalSolved ?? 0) +
    (data.leetcode?.totalSolved ?? 0) +
    (data.codechef?.totalSolved ?? 0) +
    (data.gfg?.totalSolved ?? 0);

  const totalContests =
    (data.codeforces?.contestsAttended ?? 0) +
    (data.leetcode?.contestsAttended ?? 0) +
    (data.codechef?.contestsAttended ?? 0);

  const payload = {
    summary: {
      totalSolved,
      totalContests,
      enabledPlatforms: data.enabledPlatforms,
    },
    platforms: {
      leetcode: data.leetcode
        ? {
            username: data.leetcode.username,
            totalSolved: data.leetcode.totalSolved,
            easySolved: data.leetcode.easySolved,
            mediumSolved: data.leetcode.mediumSolved,
            hardSolved: data.leetcode.hardSolved,
            contestRating: data.leetcode.contestRating,
            contestsAttended: data.leetcode.contestsAttended,
            profileUrl: data.leetcode.profileUrl,
          }
        : null,
      codeforces: data.codeforces
        ? {
            username: data.codeforces.username,
            currentRating: data.codeforces.currentRating,
            maxRating: data.codeforces.maxRating,
            currentRank: data.codeforces.currentRank,
            highestRank: data.codeforces.highestRank,
            totalSolved: data.codeforces.totalSolved,
            contestsAttended: data.codeforces.contestsAttended,
            profileUrl: data.codeforces.profileUrl,
          }
        : null,
      codechef: data.codechef
        ? {
            username: data.codechef.username,
            currentRating: data.codechef.currentRating,
            highestRating: data.codechef.highestRating,
            stars: data.codechef.stars,
            globalRank: data.codechef.globalRank,
            totalSolved: data.codechef.totalSolved,
            contestsAttended: data.codechef.contestsAttended,
            profileUrl: data.codechef.profileUrl,
          }
        : null,
      gfg: data.gfg
        ? {
            username: data.gfg.username,
            displayName: data.gfg.displayName,
            totalSolved: data.gfg.totalSolved,
            schoolSolved: data.gfg.schoolSolved,
            basicSolved: data.gfg.basicSolved,
            easySolved: data.gfg.easySolved,
            mediumSolved: data.gfg.mediumSolved,
            hardSolved: data.gfg.hardSolved,
            profileUrl: data.gfg.profileUrl,
          }
        : null,
    },
    errors: data.errors,
    fetchedAt: data.fetchedAt,
  };

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400",
    },
  });
}
