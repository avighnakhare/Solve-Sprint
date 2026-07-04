import { Prisma } from "@prisma/client";
import { db } from "@/lib/prisma";
import { ChallengeStatus, TeamMemberStatus, TeamStatus, type ChallengeStatusValue } from "@/lib/db-types";

export const publicChallengeStatuses: ChallengeStatusValue[] = [
  ChallengeStatus.APPROVED,
  ChallengeStatus.ACTIVE,
  ChallengeStatus.CLOSED,
  ChallengeStatus.COMPLETED
];

export function isRegistrationOpen(challenge: {
  status: ChallengeStatusValue | string;
  registrationOpenAt: Date;
  registrationCloseAt: Date;
}) {
  const now = new Date();
  return (
    (challenge.status === ChallengeStatus.APPROVED || challenge.status === ChallengeStatus.ACTIVE) &&
    challenge.registrationOpenAt <= now &&
    challenge.registrationCloseAt >= now
  );
}

export async function getChallengeCounts(challengeId: string) {
  const [teams, participants] = await Promise.all([
    db.team.count({
      where: {
        challengeId,
        status: TeamStatus.REGISTERED
      }
    }),
    db.teamMember.count({
      where: {
        status: TeamMemberStatus.ACCEPTED,
        team: {
          challengeId,
          status: TeamStatus.REGISTERED
        }
      }
    })
  ]);

  return { teams, participants };
}

export async function getChallengeCards(args: {
  where?: Prisma.ChallengeWhereInput;
  orderBy?: Prisma.ChallengeOrderByWithRelationInput;
}) {
  const challenges = await db.challenge.findMany({
    where: args.where,
    orderBy: args.orderBy,
    include: {
      organization: true,
      teams: {
        where: { status: TeamStatus.REGISTERED },
        select: {
          id: true,
          members: {
            where: { status: TeamMemberStatus.ACCEPTED },
            select: { id: true }
          }
        }
      }
    }
  });

  return challenges.map((challenge) => ({
    ...challenge,
    teamCount: challenge.teams.length,
    participantCount: challenge.teams.reduce((sum, team) => sum + team.members.length, 0)
  }));
}

export async function userTeamForChallenge(challengeId: string, studentId: string, email: string) {
  return db.teamMember.findFirst({
    where: {
      status: { in: [TeamMemberStatus.ACCEPTED, TeamMemberStatus.PENDING] },
      team: { challengeId },
      OR: [{ studentId }, { invitedEmail: email }]
    },
    include: {
      team: {
        include: {
          challenge: true,
          submission: true,
          members: true
        }
      }
    }
  });
}
