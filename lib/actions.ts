"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { awardTypes, deliverables, interests, rubricDefaults } from "@/lib/constants";
import {
  AwardType,
  ChallengeCategory,
  ChallengeStatus,
  OrganizationType,
  Role,
  TeamMemberStatus,
  TeamRole,
  TeamStatus,
  type ChallengeStatusValue
} from "@/lib/db-types";
import {
  createSession,
  getCurrentUser,
  hashPassword,
  requireAdmin,
  requireOrganization,
  requireStudent,
  verifyPassword
} from "@/lib/auth";
import { db } from "@/lib/prisma";
import { appUrl, normalizeEmail, safeInt, slugify } from "@/lib/utils";
import { checkboxValue, formValue, formValues, type FormState } from "@/lib/forms";
import { createInviteToken, hashInviteToken, inviteExpiry } from "@/lib/invites";
import { sendEmail } from "@/lib/email";
import { isRegistrationOpen } from "@/lib/challenges";

const requiredCheck = z.boolean().refine(Boolean, "Required.");
const password = z.string().min(8, "Use at least 8 characters.");
const studentPassword = z.string().min(12, "Use at least 12 characters.");
const optionalUrl = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || undefined)
  .pipe(z.string().url("Enter a valid URL.").optional());

const studentSchema = z
  .object({
    firstName: z.string().min(1, "First name is required."),
    lastName: z.string().min(1, "Last name is required."),
    email: z.string().email("Enter a valid email address.").transform(normalizeEmail),
    password: studentPassword,
    confirmPassword: z.string(),
    grade: z.string().min(1, "Grade is required."),
    schoolName: z.string().min(1, "School name is required."),
    city: z.string().min(1, "City is required."),
    state: z.string().min(1, "State is required."),
    country: z.string().min(1, "Country is required."),
    interests: z.array(z.string()).default([]),
    parentConsent: requiredCheck,
    agree: requiredCheck
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords must match."
  });

const studentProfileSchema = z.object({
  firstName: z.string().min(1, "First name is required."),
  lastName: z.string().min(1, "Last name is required."),
  grade: z.string().min(1, "Grade is required."),
  schoolName: z.string().min(1, "School name is required."),
  city: z.string().min(1, "City is required."),
  state: z.string().min(1, "State is required."),
  country: z.string().min(1, "Country is required."),
  interests: z.array(z.string()).default([]),
  isPublic: z.boolean()
});

const organizationSchema = z
  .object({
    organizationName: z.string().min(2, "Organization name is required."),
    organizationType: z.nativeEnum(OrganizationType),
    website: optionalUrl,
    contactFirstName: z.string().min(1, "Contact first name is required."),
    contactLastName: z.string().min(1, "Contact last name is required."),
    contactRole: z.string().min(2, "Role or job title is required."),
    contactEmail: z.string().email("Enter a valid email address.").transform(normalizeEmail),
    password,
    confirmPassword: z.string(),
    city: z.string().min(1, "City is required."),
    state: z.string().min(1, "State is required."),
    country: z.string().min(1, "Country is required."),
    description: z.string().min(20, "Add a short but useful organization description."),
    authorized: requiredCheck,
    agree: requiredCheck
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords must match."
  });

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address.").transform(normalizeEmail),
  password: z.string().min(1, "Password is required."),
  next: z.string().optional()
});

const dateString = z
  .string()
  .min(1, "Date is required.")
  .refine((value) => !Number.isNaN(new Date(value).getTime()), "Enter a valid date.");

const challengeSchema = z
  .object({
    title: z.string().min(8, "Use at least 8 characters."),
    category: z.nativeEnum(ChallengeCategory),
    shortSummary: z.string().min(30, "Use at least 30 characters."),
    problemStatement: z.string().min(100, "Use at least 100 characters."),
    background: z.string().min(20, "Background is required."),
    goal: z.string().min(20, "Organization goal is required."),
    deliverables: z.array(z.string()).min(1, "Choose at least one deliverable."),
    minTeamSize: z.number().int().min(1, "Minimum team size must be at least 1."),
    maxTeamSize: z.number().int().min(1, "Maximum team size must be at least 1."),
    eligibilityNotes: z.string().optional(),
    registrationOpenAt: dateString,
    registrationCloseAt: dateString,
    submissionDeadline: dateString,
    judgingStartsAt: dateString,
    winnerAnnouncementAt: dateString,
    prizeDescription: z.string().optional(),
    prizeCashValue: z.number().int().min(0).optional(),
    recognitionDescription: z.string().optional(),
    rubric: z.array(z.object({ label: z.string(), points: z.number().int().min(0).max(100) })),
    privateDataSafe: requiredCheck,
    dangerousSafe: requiredCheck,
    laborSafe: requiredCheck,
    doableSafe: requiredCheck,
    reviewSafe: requiredCheck
  })
  .superRefine((data, ctx) => {
    if (data.maxTeamSize < data.minTeamSize) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["maxTeamSize"],
        message: "Maximum team size must be greater than or equal to minimum team size."
      });
    }

    const registrationOpen = new Date(data.registrationOpenAt);
    const registrationClose = new Date(data.registrationCloseAt);
    const submissionDeadline = new Date(data.submissionDeadline);
    const judgingStarts = new Date(data.judgingStartsAt);
    const winnerAnnouncement = new Date(data.winnerAnnouncementAt);

    if (registrationClose <= registrationOpen) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["registrationCloseAt"],
        message: "Registration close must be after registration open."
      });
    }
    if (submissionDeadline <= registrationClose) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["submissionDeadline"],
        message: "Submission deadline must be after registration close."
      });
    }
    if (judgingStarts < submissionDeadline) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["judgingStartsAt"],
        message: "Judging should start after the submission deadline."
      });
    }
    if (winnerAnnouncement <= submissionDeadline) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["winnerAnnouncementAt"],
        message: "Winner announcement must be after the submission deadline."
      });
    }

    const total = data.rubric.reduce((sum, item) => sum + item.points, 0);
    if (total !== 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["rubric"],
        message: "Rubric points must total 100."
      });
    }
  });

const teamSchema = z.object({
  slug: z.string().min(1),
  teamName: z.string().min(3, "Team name must be at least 3 characters."),
  invitePermission: requiredCheck,
  acceptInviteRule: requiredCheck,
  acceptedCountsRule: requiredCheck,
  agreeRules: requiredCheck
});

const submissionSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(3, "Submission title is required."),
  summary: z.string().min(30, "Use at least 30 characters."),
  submissionLink: z.string().url("Enter a valid submission link."),
  fileUrl: optionalUrl,
  notes: z.string().optional(),
  originalWork: requiredCheck,
  shareCredit: requiredCheck
});

function stateFromError<T extends Record<string, unknown>>(
  message: string,
  errors: Record<string, string[] | undefined>,
  values: T
): FormState<T> {
  return { message, errors, values };
}

function safeNext(next?: string) {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return null;
  return next;
}

async function uniqueSlug(title: string, existingId?: string) {
  const base = slugify(title) || "challenge";
  let slug = base;
  let suffix = 2;

  while (
    await db.challenge.findFirst({
      where: {
        slug,
        ...(existingId ? { id: { not: existingId } } : {})
      },
      select: { id: true }
    })
  ) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

function studentValues(formData: FormData) {
  return {
    firstName: formValue(formData, "firstName"),
    lastName: formValue(formData, "lastName"),
    email: formValue(formData, "email"),
    password: formValue(formData, "password"),
    confirmPassword: formValue(formData, "confirmPassword"),
    grade: formValue(formData, "grade"),
    schoolName: formValue(formData, "schoolName"),
    city: formValue(formData, "city"),
    state: formValue(formData, "state"),
    country: formValue(formData, "country"),
    interests: formValues(formData, "interests").filter((interest) => interests.includes(interest)),
    parentConsent: checkboxValue(formData, "parentConsent"),
    agree: checkboxValue(formData, "agree")
  };
}

export async function studentSignupAction(_: FormState, formData: FormData): Promise<FormState> {
  const values = studentValues(formData);
  const parsed = studentSchema.safeParse(values);
  if (!parsed.success) {
    return stateFromError("Please fix the highlighted fields.", parsed.error.flatten().fieldErrors, values);
  }

  const existing = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return stateFromError(
      "An account already exists for this email.",
      { email: ["We could not create an account with these details. Try logging in or use a different email."] },
      values
    );
  }

  const user = await db.user.create({
    data: {
      email: parsed.data.email,
      passwordHash: await hashPassword(parsed.data.password),
      role: Role.STUDENT,
      studentProfile: {
        create: {
          firstName: parsed.data.firstName,
          lastName: parsed.data.lastName,
          grade: parsed.data.grade,
          schoolName: parsed.data.schoolName,
          city: parsed.data.city,
          state: parsed.data.state,
          country: parsed.data.country,
          interests: JSON.stringify(parsed.data.interests),
          parentConsent: parsed.data.parentConsent
        }
      }
    }
  });

  await createSession(user);
  redirect("/student/my-challenges?welcome=1");
}

export async function organizationSignupAction(_: FormState, formData: FormData): Promise<FormState> {
  const values = {
    organizationName: formValue(formData, "organizationName"),
    organizationType: formValue(formData, "organizationType"),
    website: formValue(formData, "website"),
    contactFirstName: formValue(formData, "contactFirstName"),
    contactLastName: formValue(formData, "contactLastName"),
    contactRole: formValue(formData, "contactRole"),
    contactEmail: formValue(formData, "contactEmail"),
    password: formValue(formData, "password"),
    confirmPassword: formValue(formData, "confirmPassword"),
    city: formValue(formData, "city"),
    state: formValue(formData, "state"),
    country: formValue(formData, "country"),
    description: formValue(formData, "description"),
    authorized: checkboxValue(formData, "authorized"),
    agree: checkboxValue(formData, "agree")
  };
  const safeValues = {
    organizationName: values.organizationName,
    organizationType: values.organizationType,
    website: values.website,
    contactFirstName: values.contactFirstName,
    contactLastName: values.contactLastName,
    contactRole: values.contactRole,
    contactEmail: values.contactEmail,
    city: values.city,
    state: values.state,
    country: values.country,
    description: values.description,
    authorized: values.authorized,
    agree: values.agree
  };

  const parsed = organizationSchema.safeParse(values);
  if (!parsed.success) {
    return stateFromError("Please fix the highlighted fields.", parsed.error.flatten().fieldErrors, safeValues);
  }

  const existing = await db.user.findUnique({ where: { email: parsed.data.contactEmail } });
  if (existing) {
    return stateFromError(
      "We could not create an account with these details.",
      { contactEmail: ["Try logging in or use a different work email."] },
      safeValues
    );
  }

  const user = await db.user.create({
    data: {
      email: parsed.data.contactEmail,
      passwordHash: await hashPassword(parsed.data.password),
      // Public organization registration can never assign a privileged stored role.
      role: Role.ORGANIZATION,
      organizationProfile: {
        create: {
          organizationName: parsed.data.organizationName,
          organizationType: parsed.data.organizationType,
          website: parsed.data.website,
          contactFirstName: parsed.data.contactFirstName,
          contactLastName: parsed.data.contactLastName,
          contactRole: parsed.data.contactRole,
          city: parsed.data.city,
          state: parsed.data.state,
          country: parsed.data.country,
          description: parsed.data.description
        }
      }
    }
  });

  await createSession(user);
  redirect("/org/dashboard?welcome=1");
}

export async function loginAction(_: FormState, formData: FormData): Promise<FormState> {
  const values = {
    email: formValue(formData, "email"),
    password: formValue(formData, "password"),
    next: formValue(formData, "next")
  };
  const safeValues = {
    email: values.email,
    next: values.next
  };

  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    return stateFromError("Please fix the highlighted fields.", parsed.error.flatten().fieldErrors, safeValues);
  }

  const user = await db.user.findUnique({
    where: { email: parsed.data.email },
    include: { studentProfile: true, organizationProfile: true }
  });

  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return stateFromError(
      "The email or password is incorrect.",
      { password: ["Check your email and password."] },
      safeValues
    );
  }

  await createSession(user);
  const next = safeNext(parsed.data.next);
  if (next) redirect(next);
  if (user.role === Role.ADMIN) redirect("/admin");
  if (user.organizationProfile) redirect("/org/dashboard");
  redirect("/student/my-challenges");
}

export async function updateStudentProfileAction(_: FormState, formData: FormData): Promise<FormState> {
  const { student } = await requireStudent();
  const values = {
    firstName: formValue(formData, "firstName"),
    lastName: formValue(formData, "lastName"),
    grade: formValue(formData, "grade"),
    schoolName: formValue(formData, "schoolName"),
    city: formValue(formData, "city"),
    state: formValue(formData, "state"),
    country: formValue(formData, "country"),
    interests: formValues(formData, "interests").filter((interest) => interests.includes(interest)),
    isPublic: checkboxValue(formData, "isPublic")
  };

  const parsed = studentProfileSchema.safeParse(values);
  if (!parsed.success) {
    return stateFromError("Please fix the highlighted fields.", parsed.error.flatten().fieldErrors, values);
  }

  await db.studentProfile.update({
    where: { id: student.id },
    data: {
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      grade: parsed.data.grade,
      schoolName: parsed.data.schoolName,
      city: parsed.data.city,
      state: parsed.data.state,
      country: parsed.data.country,
      interests: JSON.stringify(parsed.data.interests),
      isPublic: parsed.data.isPublic
    }
  });

  revalidatePath("/student/profile");
  return { success: "Profile updated.", values };
}

function challengeValues(formData: FormData) {
  const cashValue = safeInt(formData.get("prizeCashValue"));
  return {
    title: formValue(formData, "title"),
    category: formValue(formData, "category"),
    shortSummary: formValue(formData, "shortSummary"),
    problemStatement: formValue(formData, "problemStatement"),
    background: formValue(formData, "background"),
    goal: formValue(formData, "goal"),
    deliverables: formValues(formData, "deliverables").filter((item) => deliverables.includes(item)),
    minTeamSize: safeInt(formData.get("minTeamSize")) ?? 1,
    maxTeamSize: safeInt(formData.get("maxTeamSize")) ?? 4,
    eligibilityNotes: formValue(formData, "eligibilityNotes"),
    registrationOpenAt: formValue(formData, "registrationOpenAt"),
    registrationCloseAt: formValue(formData, "registrationCloseAt"),
    submissionDeadline: formValue(formData, "submissionDeadline"),
    judgingStartsAt: formValue(formData, "judgingStartsAt"),
    winnerAnnouncementAt: formValue(formData, "winnerAnnouncementAt"),
    prizeDescription: formValue(formData, "prizeDescription"),
    prizeCashValue: cashValue,
    recognitionDescription: formValue(formData, "recognitionDescription"),
    rubric: rubricDefaults.map((item) => ({
      label: item.label,
      points: safeInt(formData.get(`rubric-${slugify(item.label)}`)) ?? 0
    })),
    privateDataSafe: checkboxValue(formData, "privateDataSafe"),
    dangerousSafe: checkboxValue(formData, "dangerousSafe"),
    laborSafe: checkboxValue(formData, "laborSafe"),
    doableSafe: checkboxValue(formData, "doableSafe"),
    reviewSafe: checkboxValue(formData, "reviewSafe")
  };
}

function challengeData(data: z.infer<typeof challengeSchema>, slug: string) {
  return {
    title: data.title,
    slug,
    category: data.category,
    shortSummary: data.shortSummary,
    problemStatement: data.problemStatement,
    background: data.background,
    goal: data.goal,
    deliverables: JSON.stringify(data.deliverables),
    minTeamSize: data.minTeamSize,
    maxTeamSize: data.maxTeamSize,
    eligibilityNotes: data.eligibilityNotes || null,
    registrationOpenAt: new Date(data.registrationOpenAt),
    registrationCloseAt: new Date(data.registrationCloseAt),
    submissionDeadline: new Date(data.submissionDeadline),
    judgingStartsAt: new Date(data.judgingStartsAt),
    winnerAnnouncementAt: new Date(data.winnerAnnouncementAt),
    prizeDescription: data.prizeDescription || null,
    prizeCashValue: data.prizeCashValue ?? null,
    recognitionDescription: data.recognitionDescription || null,
    rubricJson: JSON.stringify(data.rubric),
    status: ChallengeStatus.SUBMITTED_FOR_REVIEW,
    adminReviewNotes: null
  };
}

export async function createChallengeAction(_: FormState, formData: FormData): Promise<FormState> {
  const { organization } = await requireOrganization();
  const values = challengeValues(formData);
  const parsed = challengeSchema.safeParse(values);

  if (!parsed.success) {
    return stateFromError("Please fix the highlighted fields.", parsed.error.flatten().fieldErrors, values);
  }

  await db.challenge.create({
    data: {
      organizationId: organization.id,
      ...challengeData(parsed.data, await uniqueSlug(parsed.data.title))
    }
  });

  revalidatePath("/org/dashboard");
  redirect("/org/dashboard?submitted=1");
}

export async function updateChallengeAction(_: FormState, formData: FormData): Promise<FormState> {
  const { organization } = await requireOrganization();
  const challengeId = formValue(formData, "challengeId");
  const challenge = await db.challenge.findFirst({
    where: { id: challengeId, organizationId: organization.id }
  });

  if (!challenge) {
    return { message: "Challenge not found." };
  }

  if (!["DRAFT", "REJECTED", "REQUESTED_EDITS"].includes(challenge.status)) {
    return { message: "This challenge cannot be edited in its current status." };
  }

  const values = challengeValues(formData);
  const parsed = challengeSchema.safeParse(values);

  if (!parsed.success) {
    return stateFromError("Please fix the highlighted fields.", parsed.error.flatten().fieldErrors, {
      ...values,
      challengeId
    });
  }

  await db.challenge.update({
    where: { id: challenge.id },
    data: challengeData(parsed.data, await uniqueSlug(parsed.data.title, challenge.id))
  });

  revalidatePath("/org/dashboard");
  redirect("/org/dashboard?resubmitted=1");
}

async function hasDuplicateMembership(args: {
  challengeId: string;
  email: string;
  studentId?: string;
  excludeMemberId?: string;
}) {
  const existingUser = await db.user.findUnique({
    where: { email: args.email },
    include: { studentProfile: true }
  });

  return db.teamMember.findFirst({
    where: {
      id: args.excludeMemberId ? { not: args.excludeMemberId } : undefined,
      status: { in: [TeamMemberStatus.ACCEPTED, TeamMemberStatus.PENDING] },
      team: {
        challengeId: args.challengeId,
        status: TeamStatus.REGISTERED
      },
      OR: [
        { invitedEmail: args.email },
        ...(args.studentId ? [{ studentId: args.studentId }] : []),
        ...(existingUser?.studentProfile ? [{ studentId: existingUser.studentProfile.id }] : [])
      ]
    }
  });
}

export async function createTeamAction(_: FormState, formData: FormData): Promise<FormState> {
  const { user, student } = await requireStudent();
  const values = {
    slug: formValue(formData, "slug"),
    teamName: formValue(formData, "teamName"),
    invitePermission: checkboxValue(formData, "invitePermission"),
    acceptInviteRule: checkboxValue(formData, "acceptInviteRule"),
    acceptedCountsRule: checkboxValue(formData, "acceptedCountsRule"),
    agreeRules: checkboxValue(formData, "agreeRules"),
    teammateName: formValues(formData, "teammateName"),
    teammateEmail: formValues(formData, "teammateEmail")
  };

  const parsed = teamSchema.safeParse(values);
  if (!parsed.success) {
    return stateFromError("Please fix the highlighted fields.", parsed.error.flatten().fieldErrors, values);
  }

  const challenge = await db.challenge.findUnique({
    where: { slug: parsed.data.slug },
    include: { organization: true }
  });
  if (!challenge || !["APPROVED", "ACTIVE"].includes(challenge.status)) {
    return { message: "This challenge is not open for registration.", values };
  }
  if (!isRegistrationOpen(challenge)) {
    return { message: "Registration is closed for this challenge.", values };
  }

  const teammateNames = formData.getAll("teammateName").map((value) => (typeof value === "string" ? value.trim() : ""));
  const teammateEmails = formData.getAll("teammateEmail").map((value) =>
    typeof value === "string" ? normalizeEmail(value) : ""
  );
  const invites = teammateEmails
    .map((email, index) => ({ email, name: teammateNames[index]?.trim() || email }))
    .filter((invite) => invite.email || invite.name);

  const invalidInvite = invites.find((invite) => !invite.email || !z.string().email().safeParse(invite.email).success);
  if (invalidInvite) {
    return stateFromError("Please fix teammate emails.", { teammateEmail: ["Enter valid emails for all invited teammates."] }, values);
  }

  const uniqueEmails = new Set(invites.map((invite) => invite.email));
  if (uniqueEmails.size !== invites.length || uniqueEmails.has(normalizeEmail(user.email))) {
    return stateFromError("Each teammate email must be unique.", { teammateEmail: ["Do not duplicate teammate emails."] }, values);
  }

  const totalPotentialMembers = 1 + invites.length;
  if (totalPotentialMembers > challenge.maxTeamSize) {
    return stateFromError(
      "This team is too large for the challenge.",
      { teammateEmail: [`Team size cannot exceed ${challenge.maxTeamSize}.`] },
      values
    );
  }
  if (totalPotentialMembers < challenge.minTeamSize) {
    return stateFromError(
      "This team is below the challenge minimum.",
      { teammateEmail: [`Invite enough teammates to meet the minimum team size of ${challenge.minTeamSize}.`] },
      values
    );
  }

  const leadDuplicate = await hasDuplicateMembership({
    challengeId: challenge.id,
    email: normalizeEmail(user.email),
    studentId: student.id
  });
  if (leadDuplicate) {
    return { message: "You are already on a team for this challenge.", values };
  }

  for (const invite of invites) {
    const duplicate = await hasDuplicateMembership({ challengeId: challenge.id, email: invite.email });
    if (duplicate) {
      return stateFromError(
        "A teammate is already registered or invited for this challenge.",
        { teammateEmail: [`${invite.email} is already on another team or invite list.`] },
        values
      );
    }
  }

  const leadName = `${student.firstName} ${student.lastName}`;
  const inviteRecords = invites.map((invite) => {
    const token = createInviteToken();
    return {
      ...invite,
      ...token,
      expiresAt: inviteExpiry(challenge.registrationCloseAt)
    };
  });

  try {
    await db.$transaction(async (tx) => {
      const team = await tx.team.create({
        data: {
          challengeId: challenge.id,
          teamName: parsed.data.teamName,
          leadStudentId: student.id,
          members: {
            create: {
              studentId: student.id,
              invitedName: leadName,
              invitedEmail: normalizeEmail(user.email),
              role: TeamRole.LEAD,
              status: TeamMemberStatus.ACCEPTED,
              respondedAt: new Date()
            }
          }
        }
      });

      for (const invite of inviteRecords) {
        await tx.teamMember.create({
          data: {
            teamId: team.id,
            invitedName: invite.name,
            invitedEmail: invite.email,
            role: TeamRole.MEMBER,
            status: TeamMemberStatus.PENDING,
            inviteTokenHash: invite.tokenHash,
            inviteTokenExpiresAt: invite.expiresAt
          }
        });
      }
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { message: "A team with this name already exists for this challenge.", values };
    }
    throw error;
  }

  const results = await Promise.all(
    inviteRecords.map((invite) => {
      const acceptLink = appUrl(`/invite/${invite.token}?intent=accept`);
      const declineLink = appUrl(`/invite/${invite.token}?intent=decline`);
      const text = `Hi ${invite.name}, ${leadName} invited you to join team ${parsed.data.teamName} for the SolveSprint challenge ${challenge.title}. You can accept or decline this invitation.`;
      return sendEmail({
        to: invite.email,
        subject: "You've been invited to join a SolveSprint team",
        text,
        html: `<p>${text}</p><p><a href="${acceptLink}">Accept invitation</a></p><p><a href="${declineLink}">Decline invitation</a></p>`,
        links: {
          "Accept invitation": acceptLink,
          "Decline invitation": declineLink
        }
      });
    })
  );

  revalidatePath("/student/my-challenges");
  revalidatePath(`/challenges/${challenge.slug}`);
  if (results.some((result) => result.error)) redirect("/student/my-challenges?inviteError=1");
  if (results.some((result) => result.devLogged)) redirect("/student/my-challenges?inviteLogged=1");
  redirect("/student/my-challenges?teamCreated=1");
}

async function inviteByToken(token: string) {
  return db.teamMember.findFirst({
    where: {
      inviteTokenHash: hashInviteToken(token),
      status: TeamMemberStatus.PENDING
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
}

export async function acceptInviteAction(formData: FormData) {
  const token = formValue(formData, "token");
  const invite = await inviteByToken(token);
  if (!invite || !invite.inviteTokenExpiresAt || invite.inviteTokenExpiresAt < new Date()) {
    redirect(`/invite/${token}?invalid=1`);
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=/invite/${token}`);
  }
  if (normalizeEmail(user.email) !== invite.invitedEmail || !user.studentProfile) {
    redirect(`/invite/${token}?wrongAccount=1`);
  }

  const duplicate = await hasDuplicateMembership({
    challengeId: invite.team.challengeId,
    email: invite.invitedEmail,
    studentId: user.studentProfile.id,
    excludeMemberId: invite.id
  });
  if (duplicate) {
    redirect(`/invite/${token}?duplicate=1`);
  }

  await db.teamMember.update({
    where: { id: invite.id },
    data: {
      studentId: user.studentProfile.id,
      status: TeamMemberStatus.ACCEPTED,
      inviteTokenHash: null,
      respondedAt: new Date()
    }
  });

  revalidatePath("/student/my-challenges");
  revalidatePath(`/challenges/${invite.team.challenge.slug}`);
  redirect("/student/my-challenges?joined=1");
}

export async function declineInviteAction(formData: FormData) {
  const token = formValue(formData, "token");
  const invite = await inviteByToken(token);
  if (!invite) redirect(`/invite/${token}?invalid=1`);

  await db.teamMember.update({
    where: { id: invite.id },
    data: {
      status: TeamMemberStatus.DECLINED,
      inviteTokenHash: null,
      respondedAt: new Date()
    }
  });

  revalidatePath(`/challenges/${invite.team.challenge.slug}`);
  redirect(`/invite/${token}?declined=1`);
}

export async function inviteStudentSignupAction(_: FormState, formData: FormData): Promise<FormState> {
  const token = formValue(formData, "token");
  const invite = await inviteByToken(token);
  if (!invite || !invite.inviteTokenExpiresAt || invite.inviteTokenExpiresAt < new Date()) {
    return { message: "This invitation is invalid or expired." };
  }

  const values = {
    ...studentValues(formData),
    email: invite.invitedEmail
  };
  const parsed = studentSchema.safeParse(values);
  if (!parsed.success) {
    return stateFromError("Please fix the highlighted fields.", parsed.error.flatten().fieldErrors, values);
  }

  const existing = await db.user.findUnique({ where: { email: invite.invitedEmail } });
  if (existing) {
    return stateFromError("We could not create an account with these details.", { email: ["Log in to accept the invitation or contact the team lead."] }, values);
  }

  const duplicate = await hasDuplicateMembership({
    challengeId: invite.team.challengeId,
    email: invite.invitedEmail,
    excludeMemberId: invite.id
  });
  if (duplicate) {
    return { message: "This email is already on another team for this challenge.", values };
  }

  const user = await db.user.create({
    data: {
      email: invite.invitedEmail,
      passwordHash: await hashPassword(parsed.data.password),
      role: Role.STUDENT,
      studentProfile: {
        create: {
          firstName: parsed.data.firstName,
          lastName: parsed.data.lastName,
          grade: parsed.data.grade,
          schoolName: parsed.data.schoolName,
          city: parsed.data.city,
          state: parsed.data.state,
          country: parsed.data.country,
          interests: JSON.stringify(parsed.data.interests),
          parentConsent: parsed.data.parentConsent
        }
      }
    },
    include: { studentProfile: true }
  });

  await db.teamMember.update({
    where: { id: invite.id },
    data: {
      studentId: user.studentProfile?.id,
      status: TeamMemberStatus.ACCEPTED,
      inviteTokenHash: null,
      respondedAt: new Date()
    }
  });

  await createSession(user);
  revalidatePath("/student/my-challenges");
  redirect("/student/my-challenges?joined=1");
}

export async function submitSolutionAction(_: FormState, formData: FormData): Promise<FormState> {
  const { user, student } = await requireStudent();
  const values = {
    slug: formValue(formData, "slug"),
    title: formValue(formData, "title"),
    summary: formValue(formData, "summary"),
    submissionLink: formValue(formData, "submissionLink"),
    fileUrl: formValue(formData, "fileUrl"),
    notes: formValue(formData, "notes"),
    originalWork: checkboxValue(formData, "originalWork"),
    shareCredit: checkboxValue(formData, "shareCredit")
  };

  const parsed = submissionSchema.safeParse(values);
  if (!parsed.success) {
    return stateFromError("Please fix the highlighted fields.", parsed.error.flatten().fieldErrors, values);
  }

  const challenge = await db.challenge.findUnique({ where: { slug: parsed.data.slug } });
  if (!challenge) return { message: "Challenge not found.", values };
  if (challenge.submissionDeadline < new Date()) {
    return { message: "The submission deadline has passed.", values };
  }

  const membership = await db.teamMember.findFirst({
    where: {
      studentId: student.id,
      status: TeamMemberStatus.ACCEPTED,
      role: TeamRole.LEAD,
      team: { challengeId: challenge.id, status: TeamStatus.REGISTERED }
    },
    include: { team: true }
  });

  if (!membership) {
    return { message: "Only the registered team lead can submit for this challenge.", values };
  }

  await db.submission.upsert({
    where: { teamId: membership.teamId },
    create: {
      teamId: membership.teamId,
      challengeId: challenge.id,
      title: parsed.data.title,
      summary: parsed.data.summary,
      submissionLink: parsed.data.submissionLink,
      fileUrl: parsed.data.fileUrl,
      notes: parsed.data.notes,
      status: "SUBMITTED"
    },
    update: {
      title: parsed.data.title,
      summary: parsed.data.summary,
      submissionLink: parsed.data.submissionLink,
      fileUrl: parsed.data.fileUrl,
      notes: parsed.data.notes,
      status: "SUBMITTED"
    }
  });

  revalidatePath("/student/my-challenges");
  redirect("/student/my-challenges?submitted=1");
}

export async function adminChallengeAction(formData: FormData) {
  const user = await requireAdmin();
  const challengeId = formValue(formData, "challengeId");
  const intent = formValue(formData, "intent");
  const reason = formValue(formData, "reason");
  const challenge = await db.challenge.findUnique({ where: { id: challengeId } });
  if (!challenge) redirect("/admin");

  let status: ChallengeStatusValue | null = null;
  const transitionAllowed =
    (intent === "approve" && challenge.status === ChallengeStatus.SUBMITTED_FOR_REVIEW) ||
    (["reject", "request_edits"].includes(intent) && challenge.status === ChallengeStatus.SUBMITTED_FOR_REVIEW) ||
    (intent === "mark_active" && challenge.status === ChallengeStatus.APPROVED) ||
    (intent === "mark_closed" &&
      (challenge.status === ChallengeStatus.APPROVED || challenge.status === ChallengeStatus.ACTIVE)) ||
    (intent === "mark_completed" &&
      (challenge.status === ChallengeStatus.ACTIVE || challenge.status === ChallengeStatus.CLOSED));

  if (!transitionAllowed) {
    redirect(`/admin/challenges/${challengeId}?invalidTransition=1`);
  }

  if (intent === "approve") {
    const now = new Date();
    status =
      challenge.registrationOpenAt <= now && challenge.registrationCloseAt >= now
        ? ChallengeStatus.ACTIVE
        : ChallengeStatus.APPROVED;
  }
  if (intent === "reject") status = ChallengeStatus.REJECTED;
  if (intent === "request_edits") status = ChallengeStatus.REQUESTED_EDITS;
  if (intent === "mark_active") status = ChallengeStatus.ACTIVE;
  if (intent === "mark_completed") status = ChallengeStatus.COMPLETED;
  if (intent === "mark_closed") status = ChallengeStatus.CLOSED;
  if (!status) redirect(`/admin/challenges/${challengeId}`);
  if (["reject", "request_edits"].includes(intent) && !reason) {
    redirect(`/admin/challenges/${challengeId}?reasonRequired=1`);
  }

  await db.challenge.update({
    where: { id: challengeId },
    data: {
      status,
      adminReviewNotes: reason || challenge.adminReviewNotes
    }
  });

  await db.auditLog.create({
    data: {
      userId: user.id,
      action: intent,
      entityType: "Challenge",
      entityId: challengeId,
      metadataJson: JSON.stringify({ status, reason })
    }
  });

  revalidatePath("/admin");
  revalidatePath(`/admin/challenges/${challengeId}`);
  revalidatePath("/challenges");
  redirect(`/admin/challenges/${challengeId}?updated=1`);
}

export async function addAwardAction(formData: FormData) {
  const user = await requireAdmin();
  const challengeId = formValue(formData, "challengeId");
  const teamId = formValue(formData, "teamId");
  const awardType = formValue(formData, "awardType");
  const points = safeInt(formData.get("points"));
  const judgeComment = formValue(formData, "judgeComment");

  if (!awardTypes.some((type) => type.value === awardType) || !points || points < 1) {
    redirect(`/admin/challenges/${challengeId}?awardError=1`);
  }

  const team = await db.team.findFirst({
    where: {
      id: teamId,
      challengeId,
      status: TeamStatus.REGISTERED,
      submission: { isNot: null },
      challenge: { submissionDeadline: { lt: new Date() } }
    }
  });
  if (!team) redirect(`/admin/challenges/${challengeId}?awardError=1`);

  try {
    await db.award.create({
      data: {
        challengeId,
        teamId,
        awardType,
        points,
        judgeComment: judgeComment || null
      }
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      redirect(`/admin/challenges/${challengeId}?awardDuplicate=1`);
    }
    throw error;
  }

  await db.auditLog.create({
    data: {
      userId: user.id,
      action: "add_award",
      entityType: "Award",
      entityId: teamId,
      metadataJson: JSON.stringify({ awardType, points })
    }
  });

  revalidatePath("/leaderboard");
  revalidatePath(`/admin/challenges/${challengeId}`);
  redirect(`/admin/challenges/${challengeId}?awardAdded=1`);
}
