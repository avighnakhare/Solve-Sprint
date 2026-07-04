import { Trophy } from "lucide-react";
import { EmptyState, PageHeader, Card, Badge } from "@/components/ui";
import { db } from "@/lib/prisma";
import { labelFor } from "@/lib/constants";

export default async function LeaderboardPage() {
  const awards = await db.award.findMany({
    orderBy: [{ points: "desc" }, { createdAt: "asc" }],
    include: {
      challenge: true,
      team: {
        include: {
          awards: true
        }
      }
    }
  });

  const rows = awards.reduce<Record<string, { teamName: string; points: number; awards: string[]; challengeIds: Set<string> }>>(
    (acc, award) => {
      const existing = acc[award.teamId] || {
        teamName: award.team.teamName,
        points: 0,
        awards: [],
        challengeIds: new Set<string>()
      };
      existing.points += award.points;
      existing.awards.push(labelFor(award.awardType));
      existing.challengeIds.add(award.challengeId);
      acc[award.teamId] = existing;
      return acc;
    },
    {}
  );
  const leaderboard = Object.values(rows).sort((a, b) => b.points - a.points);

  return (
    <section className="bg-mist py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-orange/20 bg-gradient-to-br from-white via-cream to-lavender/50 p-6 shadow-card sm:p-8">
          <PageHeader
            eyebrow="Leaderboard"
            title="Real awarded teams only."
            body="This page is empty until an admin adds awards for registered teams."
          />
        </div>
        <div className="mt-8">
          {leaderboard.length ? (
            <div className="space-y-4">
              {leaderboard.map((row, index) => (
                <Card key={row.teamName} className="flex flex-col gap-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-lift sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange text-lg font-semibold text-midnight">
                      {index + 1}
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-ink">{row.teamName}</h2>
                      <p className="text-sm text-slate-600">Challenge count: {row.challengeIds.size}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="green">{row.points} points</Badge>
                    {row.awards.map((award, awardIndex) => <Badge key={`${award}-${awardIndex}`}>{award}</Badge>)}
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Leaderboards will appear after completed challenges."
              body="No awards have been added yet, so there are no public leaderboard entries."
              icon={<Trophy className="h-6 w-6" />}
            />
          )}
        </div>
      </div>
    </section>
  );
}
