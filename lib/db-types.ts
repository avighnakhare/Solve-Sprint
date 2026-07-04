export const Role = {
  STUDENT: "STUDENT",
  ORGANIZATION: "ORGANIZATION",
  ADMIN: "ADMIN"
} as const;
export type RoleValue = (typeof Role)[keyof typeof Role];

export const OrganizationType = {
  COMPANY: "COMPANY",
  COLLEGE: "COLLEGE",
  NONPROFIT: "NONPROFIT",
  SPONSOR: "SPONSOR",
  OTHER: "OTHER"
} as const;
export type OrganizationTypeValue = (typeof OrganizationType)[keyof typeof OrganizationType];

export const ChallengeCategory = {
  BUSINESS: "BUSINESS",
  MARKETING: "MARKETING",
  PRODUCT_DESIGN: "PRODUCT_DESIGN",
  AI: "AI",
  TECH_FOR_GOOD: "TECH_FOR_GOOD",
  SUSTAINABILITY: "SUSTAINABILITY",
  SOCIAL_IMPACT: "SOCIAL_IMPACT",
  COLLEGE_OUTREACH: "COLLEGE_OUTREACH",
  OTHER: "OTHER"
} as const;
export type ChallengeCategoryValue = (typeof ChallengeCategory)[keyof typeof ChallengeCategory];

export const ChallengeStatus = {
  DRAFT: "DRAFT",
  SUBMITTED_FOR_REVIEW: "SUBMITTED_FOR_REVIEW",
  REQUESTED_EDITS: "REQUESTED_EDITS",
  APPROVED: "APPROVED",
  ACTIVE: "ACTIVE",
  CLOSED: "CLOSED",
  COMPLETED: "COMPLETED",
  REJECTED: "REJECTED"
} as const;
export type ChallengeStatusValue = (typeof ChallengeStatus)[keyof typeof ChallengeStatus];

export const TeamStatus = {
  REGISTERED: "REGISTERED",
  CANCELED: "CANCELED",
  DISQUALIFIED: "DISQUALIFIED"
} as const;
export type TeamStatusValue = (typeof TeamStatus)[keyof typeof TeamStatus];

export const TeamRole = {
  LEAD: "LEAD",
  MEMBER: "MEMBER"
} as const;
export type TeamRoleValue = (typeof TeamRole)[keyof typeof TeamRole];

export const TeamMemberStatus = {
  ACCEPTED: "ACCEPTED",
  PENDING: "PENDING",
  DECLINED: "DECLINED"
} as const;
export type TeamMemberStatusValue = (typeof TeamMemberStatus)[keyof typeof TeamMemberStatus];

export const AwardType = {
  OVERALL_WINNER: "OVERALL_WINNER",
  RUNNER_UP: "RUNNER_UP",
  MOST_CREATIVE: "MOST_CREATIVE",
  MOST_PRACTICAL: "MOST_PRACTICAL",
  BEST_PRESENTATION: "BEST_PRESENTATION",
  JUDGE_RECOGNITION: "JUDGE_RECOGNITION"
} as const;
export type AwardTypeValue = (typeof AwardType)[keyof typeof AwardType];
