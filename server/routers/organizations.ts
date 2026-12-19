import { z } from "zod";
import { ORGANIZATION_COOKIE_NAME } from "../../shared/const.js";
import { getSessionCookieOptions } from "../_core/cookies.js";
import { organizationAdminProcedure, protectedProcedure, publicProcedure, router } from "../_core/trpc.js";
import {
  acceptAssessmentInvitation,
  acceptOrganizationInvitation,
  createOrganizationForUser,
  createOrganizationInvitation,
  inspectAssessmentInvitation,
  inspectOrganizationInvitation,
  listOrganizationInvitations,
  listOrganizationMembers,
  listOrganizationsForUser,
} from "../organizations.js";

function setOrganizationCookie(ctx: { req: Parameters<typeof getSessionCookieOptions>[0]; res: { cookie: Function } }, organizationId: number) {
  ctx.res.cookie(ORGANIZATION_COOKIE_NAME, String(organizationId), {
    ...getSessionCookieOptions(ctx.req),
    maxAge: 1000 * 60 * 60 * 24 * 365,
  });
}

export const organizationsRouter = router({
  mine: protectedProcedure.query(({ ctx }) => listOrganizationsForUser(ctx.user.id)),
  create: protectedProcedure.input(z.object({
    name: z.string().min(3).max(180),
    legalName: z.string().max(240).optional(),
  })).mutation(async ({ ctx, input }) => {
    const organization = await createOrganizationForUser(ctx.user.id, input);
    setOrganizationCookie(ctx, organization.id);
    return organization;
  }),
  select: protectedProcedure.input(z.object({ organizationId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
    const memberships = await listOrganizationsForUser(ctx.user.id);
    if (!memberships.some(item => item.id === input.organizationId)) throw new Error("No tienes acceso a esa organización.");
    setOrganizationCookie(ctx, input.organizationId);
    return { success: true } as const;
  }),
  members: organizationAdminProcedure.query(({ ctx }) => listOrganizationMembers(ctx.organization.id)),
  invitations: router({
    list: organizationAdminProcedure.query(({ ctx }) => listOrganizationInvitations(ctx.organization.id)),
    create: organizationAdminProcedure.input(z.object({
      email: z.string().email(),
      role: z.enum(["admin", "recruiter", "viewer"]),
    })).mutation(({ ctx, input }) => createOrganizationInvitation(ctx.organization.id, ctx.user.id, input)),
    inspect: publicProcedure.input(z.object({ token: z.string().min(20).max(200) })).query(({ input }) => inspectOrganizationInvitation(input.token)),
    accept: protectedProcedure.input(z.object({ token: z.string().min(20).max(200) })).mutation(async ({ ctx, input }) => {
      const result = await acceptOrganizationInvitation(input.token, ctx.user);
      setOrganizationCookie(ctx, result.organizationId);
      return result;
    }),
  }),
  assessmentInvitations: router({
    inspect: publicProcedure.input(z.object({ token: z.string().min(20).max(200) })).query(({ input }) => inspectAssessmentInvitation(input.token)),
    accept: protectedProcedure.input(z.object({ token: z.string().min(20).max(200) })).mutation(({ ctx, input }) => acceptAssessmentInvitation(input.token, ctx.user)),
  }),
});

