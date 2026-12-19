import { createHash, randomBytes } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import {
  assessmentInvitations,
  organizationInvitations,
  organizationMembers,
  organizations,
  people,
  users,
  type User,
} from "../drizzle/schema.js";
import { getDb } from "./db.js";

export type OrganizationRole = "owner" | "admin" | "recruiter" | "viewer";
export type OrganizationContext = { id: number; name: string; slug: string; role: OrganizationRole };

async function requireDb() {
  const db = await getDb();
  if (!db) throw new Error("La base de datos no está disponible.");
  return db;
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function createToken() {
  return randomBytes(32).toString("base64url");
}

function createSlug(name: string) {
  const base = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "empresa";
  return `${base}-${randomBytes(4).toString("hex")}`;
}

export async function listOrganizationsForUser(userId: number) {
  const db = await requireDb();
  return db.select({
    id: organizations.id,
    name: organizations.name,
    slug: organizations.slug,
    legalName: organizations.legalName,
    role: organizationMembers.role,
  }).from(organizationMembers)
    .innerJoin(organizations, eq(organizationMembers.organizationId, organizations.id))
    .where(eq(organizationMembers.userId, userId))
    .orderBy(organizations.name);
}

export async function getOrganizationContext(userId: number, requestedOrganizationId?: number | null): Promise<OrganizationContext | null> {
  const memberships = await listOrganizationsForUser(userId);
  const selected = (requestedOrganizationId ? memberships.find(item => item.id === requestedOrganizationId) : undefined) ?? memberships[0];
  return selected ? { id: selected.id, name: selected.name, slug: selected.slug, role: selected.role } : null;
}

export async function createOrganizationForUser(userId: number, input: { name: string; legalName?: string | null }) {
  const db = await requireDb();
  const [organization] = await db.insert(organizations).values({
    name: input.name.trim(),
    slug: createSlug(input.name),
    legalName: input.legalName?.trim() || null,
  }).returning({ id: organizations.id, name: organizations.name, slug: organizations.slug });
  await db.insert(organizationMembers).values({ organizationId: organization.id, userId, role: "owner" });
  return { ...organization, role: "owner" as const };
}

export async function listOrganizationMembers(organizationId: number) {
  const db = await requireDb();
  return db.select({
    id: organizationMembers.id,
    userId: users.id,
    name: users.name,
    email: users.email,
    role: organizationMembers.role,
    createdAt: organizationMembers.createdAt,
  }).from(organizationMembers)
    .innerJoin(users, eq(organizationMembers.userId, users.id))
    .where(eq(organizationMembers.organizationId, organizationId))
    .orderBy(users.name);
}

export async function listOrganizationInvitations(organizationId: number) {
  const db = await requireDb();
  return db.select({
    id: organizationInvitations.id,
    email: organizationInvitations.email,
    role: organizationInvitations.role,
    status: organizationInvitations.status,
    expiresAt: organizationInvitations.expiresAt,
    createdAt: organizationInvitations.createdAt,
  }).from(organizationInvitations)
    .where(eq(organizationInvitations.organizationId, organizationId))
    .orderBy(desc(organizationInvitations.createdAt));
}

export async function createOrganizationInvitation(organizationId: number, invitedByUserId: number, input: { email: string; role: Exclude<OrganizationRole, "owner"> }) {
  const db = await requireDb();
  const email = normalizeEmail(input.email);
  await db.update(organizationInvitations).set({ status: "revoked" })
    .where(and(eq(organizationInvitations.organizationId, organizationId), eq(organizationInvitations.email, email), eq(organizationInvitations.status, "pending")));
  const token = createToken();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const [record] = await db.insert(organizationInvitations).values({
    organizationId,
    email,
    role: input.role,
    tokenHash: hashToken(token),
    expiresAt,
    invitedByUserId,
  }).returning({ id: organizationInvitations.id });
  return { invitationId: record.id, token, email, role: input.role, expiresAt };
}

export async function inspectOrganizationInvitation(token: string) {
  const db = await requireDb();
  const rows = await db.select({
    id: organizationInvitations.id,
    email: organizationInvitations.email,
    role: organizationInvitations.role,
    status: organizationInvitations.status,
    expiresAt: organizationInvitations.expiresAt,
    organizationId: organizations.id,
    organizationName: organizations.name,
  }).from(organizationInvitations)
    .innerJoin(organizations, eq(organizationInvitations.organizationId, organizations.id))
    .where(eq(organizationInvitations.tokenHash, hashToken(token)))
    .limit(1);
  const invitation = rows[0];
  if (!invitation) throw new Error("La invitación no existe.");
  const expired = invitation.expiresAt.getTime() <= Date.now();
  return { ...invitation, expired, available: invitation.status === "pending" && !expired };
}

export async function acceptOrganizationInvitation(token: string, user: User) {
  const db = await requireDb();
  const invitation = await inspectOrganizationInvitation(token);
  if (!invitation.available) throw new Error("La invitación ya no está disponible.");
  if (!user.email || normalizeEmail(user.email) !== normalizeEmail(invitation.email)) throw new Error("Inicia sesión con el correo al que se envió la invitación.");
  await db.insert(organizationMembers).values({
    organizationId: invitation.organizationId,
    userId: user.id,
    role: invitation.role,
  }).onConflictDoUpdate({
    target: [organizationMembers.organizationId, organizationMembers.userId],
    set: { role: invitation.role, updatedAt: new Date() },
  });
  await db.update(organizationInvitations).set({ status: "accepted", acceptedByUserId: user.id, acceptedAt: new Date() })
    .where(eq(organizationInvitations.id, invitation.id));
  return { success: true, organizationId: invitation.organizationId } as const;
}

export async function createAssessmentInvitation(organizationId: number, invitedByUserId: number, input: { personId: number; process: string }) {
  const db = await requireDb();
  const person = await db.select().from(people)
    .where(and(eq(people.id, input.personId), eq(people.organizationId, organizationId)))
    .limit(1);
  if (!person[0]) throw new Error("La persona no pertenece a la organización.");
  await db.update(assessmentInvitations).set({ status: "revoked" })
    .where(and(
      eq(assessmentInvitations.organizationId, organizationId),
      eq(assessmentInvitations.personId, input.personId),
      eq(assessmentInvitations.process, input.process),
      eq(assessmentInvitations.status, "pending"),
    ));
  const token = createToken();
  const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  const [record] = await db.insert(assessmentInvitations).values({
    organizationId,
    personId: input.personId,
    process: input.process,
    email: normalizeEmail(person[0].email),
    tokenHash: hashToken(token),
    expiresAt,
    invitedByUserId,
  }).returning({ id: assessmentInvitations.id });
  return { invitationId: record.id, token, email: person[0].email, expiresAt };
}

export async function inspectAssessmentInvitation(token: string) {
  const db = await requireDb();
  const rows = await db.select({
    id: assessmentInvitations.id,
    email: assessmentInvitations.email,
    process: assessmentInvitations.process,
    status: assessmentInvitations.status,
    expiresAt: assessmentInvitations.expiresAt,
    organizationId: organizations.id,
    organizationName: organizations.name,
    personId: people.id,
    personName: people.fullName,
  }).from(assessmentInvitations)
    .innerJoin(organizations, eq(assessmentInvitations.organizationId, organizations.id))
    .innerJoin(people, eq(assessmentInvitations.personId, people.id))
    .where(eq(assessmentInvitations.tokenHash, hashToken(token)))
    .limit(1);
  const invitation = rows[0];
  if (!invitation) throw new Error("La invitación no existe.");
  const expired = invitation.expiresAt.getTime() <= Date.now();
  return { ...invitation, expired, available: invitation.status === "pending" && !expired };
}

export async function acceptAssessmentInvitation(token: string, user: User) {
  const db = await requireDb();
  const invitation = await inspectAssessmentInvitation(token);
  if (!invitation.available && invitation.status !== "accepted") throw new Error("La invitación ya no está disponible.");
  if (!user.email || normalizeEmail(user.email) !== normalizeEmail(invitation.email)) throw new Error("Inicia sesión con el correo de la persona evaluada.");
  await db.update(people).set({ userId: user.id }).where(eq(people.id, invitation.personId));
  await db.update(assessmentInvitations).set({ status: "accepted", acceptedByUserId: user.id, acceptedAt: new Date() })
    .where(eq(assessmentInvitations.id, invitation.id));
  return { success: true } as const;
}

