import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("public registration cannot grant administrator access through an email allowlist", async () => {
  const [auth, actions, exampleEnv] = await Promise.all([
    read("lib/auth.ts"),
    read("lib/actions.ts"),
    read(".env.example")
  ]);

  assert.doesNotMatch(auth, /ADMIN_EMAILS|adminEmailSet/);
  assert.doesNotMatch(actions, /roleForNewUser/);
  assert.doesNotMatch(exampleEnv, /ADMIN_EMAILS/);
  assert.match(actions, /role:\s*Role\.STUDENT/);
  assert.match(actions, /role:\s*Role\.ORGANIZATION/);
});

test("team submission writes require the registered lead", async () => {
  const [actions, page] = await Promise.all([
    read("lib/actions.ts"),
    read("app/challenges/[slug]/submit/page.tsx")
  ]);

  assert.match(actions, /submitSolutionAction[\s\S]*role:\s*TeamRole\.LEAD/);
  assert.match(page, /role:\s*TeamRole\.LEAD/);
  assert.match(page, /Only the team lead can submit/);
});

test("admin challenge decisions use an explicit transition matrix", async () => {
  const actions = await read("lib/actions.ts");

  assert.match(actions, /const transitionAllowed/);
  assert.match(actions, /invalidTransition=1/);
  assert.match(actions, /ChallengeStatus\.SUBMITTED_FOR_REVIEW/);
  assert.match(actions, /ChallengeStatus\.COMPLETED/);
});

test("awards are unique and require a submitted registered team after the deadline", async () => {
  const [schema, actions, migration] = await Promise.all([
    read("prisma/schema.prisma"),
    read("lib/actions.ts"),
    read("prisma/migrations/20260720010000_prevent_duplicate_awards/migration.sql")
  ]);

  assert.match(schema, /@@unique\(\[challengeId, teamId, awardType\]\)/);
  assert.match(migration, /CREATE UNIQUE INDEX/);
  assert.match(actions, /submissionDeadline:\s*\{\s*lt:\s*new Date\(\)\s*\}/);
  assert.match(actions, /submission:\s*\{\s*isNot:\s*null\s*\}/);
  assert.match(actions, /P2002/);
});

test("public lifecycle language does not imply results publication", async () => {
  const challenges = await read("lib/challenges.ts");

  assert.doesNotMatch(challenges, /Results published/);
  assert.match(challenges, /completed:\s*"Completed"/);
});
