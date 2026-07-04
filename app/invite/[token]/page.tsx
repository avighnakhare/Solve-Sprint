import { Button, ButtonLink, Card, EmptyState, Notice, PageHeader } from "@/components/ui";
import { InviteSignupForm } from "@/components/forms/invite-signup-form";
import { acceptInviteAction, declineInviteAction } from "@/lib/actions";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { hashInviteToken } from "@/lib/invites";
import { formatDateTime } from "@/lib/utils";

export default async function InvitePage({
  params,
  searchParams
}: {
  params: { token: string };
  searchParams: { declined?: string; invalid?: string; wrongAccount?: string; duplicate?: string; intent?: string };
}) {
  if (searchParams.declined) {
    return (
      <section className="bg-mist py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <EmptyState title="You declined this invitation." body="The invite token can no longer be used." />
        </div>
      </section>
    );
  }

  const invite = await db.teamMember.findFirst({
    where: {
      inviteTokenHash: hashInviteToken(params.token),
      status: "PENDING"
    },
    include: {
      team: {
        include: {
          challenge: true,
          leadStudent: { include: { user: true } }
        }
      }
    }
  });

  if (!invite || searchParams.invalid || !invite.inviteTokenExpiresAt || invite.inviteTokenExpiresAt < new Date()) {
    return (
      <section className="bg-mist py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <EmptyState title="This invitation is invalid or expired." body="Ask the team lead to send a new invite if registration is still open." />
        </div>
      </section>
    );
  }

  const [currentUser, existingUser] = await Promise.all([
    getCurrentUser(),
    db.user.findUnique({ where: { email: invite.invitedEmail }, include: { studentProfile: true } })
  ]);
  const leadName = `${invite.team.leadStudent.firstName} ${invite.team.leadStudent.lastName}`;
  const canAcceptLoggedIn = currentUser?.email.toLowerCase() === invite.invitedEmail && currentUser.studentProfile;

  return (
    <section className="bg-mist py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-orange/20 bg-gradient-to-br from-white via-cream to-mint/40 p-6 shadow-card sm:p-8">
          <PageHeader
            eyebrow="Team invite"
            title={`Join ${invite.team.teamName}`}
            body={`${leadName} invited you to join a SolveSprint team.`}
          />
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <Card>
            <h2 className="text-xl font-semibold text-ink">{invite.team.challenge.title}</h2>
            <div className="mt-5 space-y-3 text-sm text-slate-700">
              <p>Team: {invite.team.teamName}</p>
              <p>Invited email: {invite.invitedEmail}</p>
              <p>Team lead: {leadName}</p>
              <p>Invite expires: {formatDateTime(invite.inviteTokenExpiresAt)}</p>
            </div>
            <form action={declineInviteAction} className="mt-6">
              <input type="hidden" name="token" value={params.token} />
              <Button type="submit" variant="secondary">Decline invitation</Button>
            </form>
          </Card>
          <Card>
            {searchParams.wrongAccount ? <Notice tone="error">Log in with {invite.invitedEmail} to accept this invitation.</Notice> : null}
            {searchParams.duplicate ? <Notice tone="error">This student or email is already on another team for this challenge.</Notice> : null}
            {existingUser ? (
              canAcceptLoggedIn ? (
                <form action={acceptInviteAction} className="space-y-5">
                  <input type="hidden" name="token" value={params.token} />
                  <Notice tone="info">You are logged in with the invited email.</Notice>
                  <Button type="submit">{searchParams.intent === "decline" ? "Accept instead" : "Accept invitation"}</Button>
                </form>
              ) : (
                <div className="space-y-5">
                  <Notice tone="info">An account already exists for this email. Log in with {invite.invitedEmail} to accept.</Notice>
                  <ButtonLink href={`/login?next=/invite/${params.token}`}>Log in to accept</ButtonLink>
                </div>
              )
            ) : (
              <div>
                <h2 className="text-xl font-semibold text-ink">Create your student account</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">Your email is locked to the invited address.</p>
                <div className="mt-6">
                  <InviteSignupForm email={invite.invitedEmail} token={params.token} />
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </section>
  );
}
