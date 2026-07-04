import { Edit, Eye, Plus, Sparkles } from "lucide-react";
import { Badge, ButtonLink, Card, EmptyState, Notice, StatCard } from "@/components/ui";
import { DashboardShell } from "@/components/dashboard-shell";
import { ChallengeStatusBadge } from "@/components/status-badges";
import { requireOrganization } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export default async function OrgDashboardPage({
  searchParams
}: {
  searchParams: { welcome?: string; submitted?: string; resubmitted?: string };
}) {
  const { organization } = await requireOrganization();
  const challenges = await db.challenge.findMany({
    where: { organizationId: organization.id },
    orderBy: { createdAt: "desc" },
    include: {
      teams: {
        where: { status: "REGISTERED" },
        include: { members: { where: { status: "ACCEPTED" } } }
      }
    }
  });
  const pendingCount = challenges.filter((challenge) => challenge.status === "SUBMITTED_FOR_REVIEW").length;
  const approvedCount = challenges.filter((challenge) => challenge.status === "APPROVED").length;
  const activeCount = challenges.filter((challenge) => challenge.status === "ACTIVE").length;

  return (
    <DashboardShell
      title={organization.organizationName}
      body={`${organization.organizationType.toLowerCase().replace(/_/g, " ")} account - ${organization.status.toLowerCase().replace(/_/g, " ")}`}
      actions={<ButtonLink href="/org/challenges/new"><Plus className="h-4 w-4" /> Create Challenge</ButtonLink>}
    >
      <div className="space-y-4">
        {searchParams.welcome ? <Notice>Organization account created.</Notice> : null}
        {searchParams.submitted ? <Notice>Your challenge was submitted for review. It will appear publicly only if approved.</Notice> : null}
        {searchParams.resubmitted ? <Notice>Challenge edits submitted for review.</Notice> : null}
      </div>
      <Card className="mt-6 bg-gradient-to-br from-white via-cream to-peach/60">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge tone="orange">Organization profile</Badge>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink">{organization.organizationName}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
              {organization.description}
            </p>
          </div>
          <ButtonLink href="/org/challenges/new" variant="warm"><Plus className="h-4 w-4" /> Create Challenge</ButtonLink>
        </div>
      </Card>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Challenges created" value={challenges.length} tone="blue" />
        <StatCard label="Pending review" value={pendingCount} tone="orange" />
        <StatCard label="Approved" value={approvedCount} tone="green" />
        <StatCard label="Active" value={activeCount} tone="lavender" />
        <StatCard label="Registered teams" value={challenges.reduce((sum, challenge) => sum + challenge.teams.length, 0)} tone="pink" />
        <StatCard label="Accepted participants" value={challenges.reduce((sum, challenge) => sum + challenge.teams.reduce((teamSum, team) => teamSum + team.members.length, 0), 0)} tone="teal" />
      </div>
      <div className="mt-8">
        {challenges.length ? (
          <div className="space-y-4">
            {challenges.map((challenge) => {
              const acceptedParticipants = challenge.teams.reduce((sum, team) => sum + team.members.length, 0);
              const canEdit = ["DRAFT", "REJECTED", "REQUESTED_EDITS"].includes(challenge.status);
              return (
                <Card key={challenge.id} className="transition duration-200 hover:-translate-y-0.5 hover:shadow-lift">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <ChallengeStatusBadge status={challenge.status} />
                      <h2 className="mt-3 text-xl font-semibold text-ink">{challenge.title}</h2>
                      <div className="mt-4 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
                        <p className="rounded-2xl bg-cream px-3 py-2">Created {formatDate(challenge.createdAt)}</p>
                        <p className="rounded-2xl bg-sky/50 px-3 py-2">Registration: {formatDate(challenge.registrationCloseAt)}</p>
                        <p className="rounded-2xl bg-mint/60 px-3 py-2">Submission: {formatDate(challenge.submissionDeadline)}</p>
                        <p className="rounded-2xl bg-lavender/55 px-3 py-2">Teams: {challenge.teams.length} - Participants: {acceptedParticipants}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <ButtonLink href={`/org/challenges/${challenge.id}`} variant="secondary" className="px-4 py-2">
                        <Eye className="h-4 w-4" />
                        View
                      </ButtonLink>
                      {canEdit ? (
                        <ButtonLink href={`/org/challenges/${challenge.id}/edit`} className="px-4 py-2">
                          <Edit className="h-4 w-4" />
                          Edit
                        </ButtonLink>
                      ) : null}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="You have not created any challenges yet."
            body="Create your first challenge and submit it for admin review."
            actions={<ButtonLink href="/org/challenges/new" variant="warm">Create Your First Challenge</ButtonLink>}
            icon={<Sparkles className="h-6 w-6" />}
          />
        )}
      </div>
    </DashboardShell>
  );
}
