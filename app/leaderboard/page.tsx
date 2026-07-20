import type { Metadata } from "next";
import { LeaderboardHero } from "@/components/leaderboard/leaderboard-hero";
import {
  LeaderboardResults,
  type LeaderboardRow
} from "@/components/leaderboard/leaderboard-results";
import { TeamStatus } from "@/lib/db-types";
import { db } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Leaderboard | SolveSprint",
  description:
    "Verified SolveSprint team standings based on points awarded for completed challenge work."
};

type AggregatedTeam = Omit<LeaderboardRow, "rank"> & {
  latestAwardAt: Date;
};

async function getLeaderboard(): Promise<LeaderboardRow[]> {
  const awards = await db.award.findMany({
    where: {
      points: { gte: 0 },
      team: { status: TeamStatus.REGISTERED }
    },
    orderBy: { createdAt: "asc" },
    select: {
      teamId: true,
      challengeId: true,
      points: true,
      createdAt: true,
      team: {
        select: {
          teamName: true
        }
      },
      challenge: {
        select: {
          title: true
        }
      }
    }
  });

  const teams = new Map<
    string,
    AggregatedTeam & {
      challengeIds: Set<string>;
    }
  >();

  for (const award of awards) {
    const existing = teams.get(award.teamId);

    if (existing) {
      existing.points += award.points;
      existing.challengeIds.add(award.challengeId);
      existing.awardedChallengeCount = existing.challengeIds.size;

      if (award.createdAt > existing.latestAwardAt) {
        existing.latestAwardAt = award.createdAt;
        existing.latestChallengeTitle = award.challenge.title;
      }
      continue;
    }

    teams.set(award.teamId, {
      teamId: award.teamId,
      teamName: award.team.teamName,
      points: award.points,
      awardedChallengeCount: 1,
      latestChallengeTitle: award.challenge.title,
      latestAwardAt: award.createdAt,
      challengeIds: new Set([award.challengeId])
    });
  }

  const sorted = Array.from(teams.values()).sort((a, b) => b.points - a.points);
  let previousPoints: number | undefined;
  let displayedRank = 0;

  return sorted.map((team, index) => {
    if (team.points !== previousPoints) displayedRank = index + 1;
    previousPoints = team.points;

    return {
      teamId: team.teamId,
      teamName: team.teamName,
      points: team.points,
      awardedChallengeCount: team.awardedChallengeCount,
      latestChallengeTitle: team.latestChallengeTitle,
      rank: displayedRank
    };
  });
}

export default async function LeaderboardPage() {
  const leaderboard = await getLeaderboard();

  return (
    <div className="leaderboard-page">
      <LeaderboardHero />
      <LeaderboardResults rows={leaderboard} />
    </div>
  );
}
