import { Button, ButtonLink, Card, EmptyState, Notice } from "@/components/ui";
import { FocusedFlowShell } from "@/components/focused-flow-shell";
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
      <FocusedFlowShell eyebrow="Team invitation" title="Invitation declined." body="The invitation has been closed and its token can no longer be used.">
        <EmptyState title="No further action is required." body="You can still browse public challenges or join another team through a new invitation." actions={<ButtonLink href="/challenges">Browse challenges</ButtonLink>} />
      </FocusedFlowShell>
    );
  }

  const invite = await db.teamMember.findFirst({
    where: { inviteTokenHash: hashInviteToken(params.token), status: "PENDING" },
    include: { team: { include: { challenge: true, leadStudent: { include: { user: true } } } } }
  });

  if (!invite || searchParams.invalid || !invite.inviteTokenExpiresAt || invite.inviteTokenExpiresAt < new Date()) {
    return (
      <FocusedFlowShell eyebrow="Team invitation" title="This invitation is unavailable." body="It may have expired, already been used, or been replaced by the team lead.">
        <EmptyState title="Ask the team lead for a new invitation." body="A new link can be used only while challenge registration remains open." actions={<ButtonLink href="/challenges" variant="secondary">Browse challenges</ButtonLink>} />
      </FocusedFlowShell>
    );
  }

  const [currentUser, existingUser] = await Promise.all([
    getCurrentUser(),
    db.user.findUnique({ where: { email: invite.invitedEmail }, include: { studentProfile: true } })
  ]);
  const leadName = `${invite.team.leadStudent.firstName} ${invite.team.leadStudent.lastName}`;
  const canAcceptLoggedIn = currentUser?.email.toLowerCase() === invite.invitedEmail && currentUser.studentProfile;

  return (
    <FocusedFlowShell
      eyebrow="Team invitation"
      title={`Join ${invite.team.teamName}`}
      body={`${leadName} invited you to work on ${invite.team.challenge.title}. Review the team and choose how to respond.`}
    >
      <div className="focused-auth-grid">
        <aside>
          <h2>Invitation details</h2>
          <dl>
            <div><dt>Challenge</dt><dd>{invite.team.challenge.title}</dd></div>
            <div><dt>Team</dt><dd>{invite.team.teamName}</dd></div>
            <div><dt>Team lead</dt><dd>{leadName}</dd></div>
            <div><dt>Invited account</dt><dd>{invite.invitedEmail}</dd></div>
            <div><dt>Expires</dt><dd>{formatDateTime(invite.inviteTokenExpiresAt)}</dd></div>
          </dl>
          <form action={declineInviteAction}>
            <input type="hidden" name="token" value={params.token} />
            <Button type="submit" variant="secondary">Decline invitation</Button>
          </form>
        </aside>
        <Card>
          {searchParams.wrongAccount ? <Notice tone="error">Log in with the invited account to accept this invitation.</Notice> : null}
          {searchParams.duplicate ? <Notice tone="error">This student is already accepted or pending on another team for the challenge.</Notice> : null}
          {existingUser ? (
            canAcceptLoggedIn ? (
              <form action={acceptInviteAction} className="space-y-5">
                <input type="hidden" name="token" value={params.token} />
                <Notice tone="info">You are signed in with the invited account.</Notice>
                <Button type="submit">{searchParams.intent === "decline" ? "Accept instead" : "Accept invitation"}</Button>
              </form>
            ) : (
              <div className="space-y-5">
                <h2 className="text-xl font-semibold text-ink">Sign in to respond</h2>
                <p className="text-sm leading-6 text-slate-600">An account already exists for the invited address. Sign in with that account to protect the invitation.</p>
                <ButtonLink href={`/login?next=/invite/${params.token}`}>Log in to accept</ButtonLink>
              </div>
            )
          ) : (
            <div>
              <h2 className="text-xl font-semibold text-ink">Create the invited student account</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">The email is locked to the invitation and will join the team after account creation.</p>
              <div className="mt-6"><InviteSignupForm email={invite.invitedEmail} token={params.token} /></div>
            </div>
          )}
        </Card>
      </div>
    </FocusedFlowShell>
  );
}
