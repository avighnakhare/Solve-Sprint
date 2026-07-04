import bcrypt from "bcryptjs";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { User } from "@prisma/client";
import { Role, type RoleValue } from "@/lib/db-types";
import { db } from "@/lib/prisma";
import { normalizeEmail } from "@/lib/utils";

export const SESSION_COOKIE = "solvesprint_session";

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret && process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET is required in production.");
  }
  return new TextEncoder().encode(secret || "dev-only-change-this-solvesprint-secret");
}

export function adminEmailSet() {
  return new Set(
    (process.env.ADMIN_EMAILS || "")
      .split(/[,;\s]+/)
      .map((email) => normalizeEmail(email.replace(/^mailto:/, "")))
      .filter(Boolean)
  );
}

export function effectiveRoleFor(user: Pick<User, "email" | "role">): RoleValue {
  return adminEmailSet().has(normalizeEmail(user.email)) ? Role.ADMIN : (user.role as RoleValue);
}

export function roleForNewUser(email: string, fallback: RoleValue | string) {
  return adminEmailSet().has(normalizeEmail(email)) ? Role.ADMIN : fallback;
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash);
}

export async function createSession(user: Pick<User, "id" | "email" | "role">) {
  const token = await new SignJWT({
    sub: user.id,
    role: effectiveRoleFor(user)
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(secretKey());

  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14
  });
}

export async function destroySession() {
  cookies().delete(SESSION_COOKIE);
}

export async function getCurrentUser() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const verified = await jwtVerify(token, secretKey());
    const userId = verified.payload.sub;
    if (!userId) return null;

    const user = await db.user.findUnique({
      where: { id: userId },
      include: {
        studentProfile: true,
        organizationProfile: true
      }
    });

    if (!user) return null;
    return {
      ...user,
      effectiveRole: effectiveRoleFor(user)
    };
  } catch {
    return null;
  }
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireStudent() {
  const user = await requireUser();
  if (!user.studentProfile && user.effectiveRole !== Role.ADMIN) redirect("/login");
  if (!user.studentProfile) redirect("/student/signup");
  return { user, student: user.studentProfile };
}

export async function requireOrganization() {
  const user = await requireUser();
  if (!user.organizationProfile) redirect("/login");
  return { user, organization: user.organizationProfile };
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.effectiveRole !== Role.ADMIN) redirect("/");
  return user;
}
