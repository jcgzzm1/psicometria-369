import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  acceptConsent,
  bootstrapCatalog,
  completeAssignment,
  createAssignment,
  createAssignmentBattery,
  createPerson,
  getOrganization,
  getPersonHistory,
  getAdminDashboard,
  getAssignmentSession,
  getEvaluationResult,
  listAdminAssignments,
  listPeople,
  listTests,
  listUserAssignments,
  saveItemResponse,
  updateTestScoringConfig,
  updateOrganizationPrivacy,
} from "../db.js";
import { createAssessmentInvitation } from "../organizations.js";
import { adminProcedure, protectedProcedure, router } from "../_core/trpc.js";

const scoringConfigSchema = z.object({
  lowMax: z.number().min(0).max(100),
  mediumMax: z.number().min(0).max(100),
  referenceLabel: z.string().min(3).max(120),
  version: z.string().min(1).max(50),
  mode: z.enum(["performance", "profile", "situational"]).optional(),
  evidenceStatus: z.enum(["pilot", "validated"]).optional(),
  construct: z.string().min(3).max(240).optional(),
  source: z.string().min(3).max(500).optional(),
  percentileReference: z.object({
    p25Score: z.number().min(1).max(98),
    p50Score: z.number().min(2).max(99),
    p75Score: z.number().min(3).max(100),
  }).optional(),
}).refine(value => value.lowMax < value.mediumMax, {
  message: "El máximo bajo debe ser menor que el máximo medio.",
}).refine(value => !value.percentileReference || (value.percentileReference.p25Score < value.percentileReference.p50Score && value.percentileReference.p50Score < value.percentileReference.p75Score), {
  message: "La referencia debe respetar P25 < P50 < P75.",
});

export const psychometricsRouter = router({
  catalog: router({
    bootstrap: adminProcedure.mutation(async () => bootstrapCatalog()),
    list: protectedProcedure.query(async ({ ctx }) => listTests(ctx.organization?.id)),
    updateScoring: adminProcedure
      .input(z.object({ testId: z.number().int().positive(), scoringConfig: scoringConfigSchema }))
      .mutation(async ({ ctx, input }) => updateTestScoringConfig(ctx.organization.id, input.testId, input.scoringConfig)),
  }),
  people: router({
    list: adminProcedure.query(async ({ ctx }) => listPeople(ctx.organization.id)),
    history: adminProcedure.input(z.object({ personId: z.number().int().positive() })).query(async ({ ctx, input }) => getPersonHistory(ctx.organization.id, input.personId)),
    create: adminProcedure
      .input(z.object({
        fullName: z.string().min(3).max(120),
        email: z.string().email(),
        personType: z.enum(["candidate", "employee"]),
        position: z.string().min(2).max(120),
        area: z.string().min(2).max(120),
      }))
      .mutation(async ({ ctx, input }) => createPerson(ctx.organization.id, input)),
  }),
  organization: router({
    get: adminProcedure.query(async ({ ctx }) => getOrganization(ctx.organization.id)),
    updatePrivacy: adminProcedure.input(z.object({
      name: z.string().min(3).max(180),
      legalName: z.string().min(3).max(240),
      address: z.string().min(8).max(1000),
      privacyContactEmail: z.string().email(),
      privacyChannel: z.string().min(8).max(320),
      privacyNoticeVersion: z.string().min(3).max(50),
    })).mutation(async ({ ctx, input }) => updateOrganizationPrivacy(ctx.organization.id, input)),
  }),
  assignments: router({
    listAdmin: adminProcedure.query(async ({ ctx }) => listAdminAssignments(ctx.organization.id)),
    create: adminProcedure
      .input(z.object({
        personId: z.number().int().positive(),
        testId: z.number().int().positive(),
        process: z.string().min(2).max(120),
      }))
      .mutation(async ({ ctx, input }) => {
        const assignment = await createAssignment(ctx.organization.id, input);
        const invitation = await createAssessmentInvitation(ctx.organization.id, ctx.user.id, { personId: input.personId, process: input.process });
        return { ...assignment, invitation };
      }),
    createBattery: adminProcedure
      .input(z.object({
        personId: z.number().int().positive(),
        testIds: z.array(z.number().int().positive()).min(1).max(10),
        process: z.string().min(2).max(120),
      }))
      .mutation(async ({ ctx, input }) => {
        const assignments = await createAssignmentBattery(ctx.organization.id, input);
        const invitation = await createAssessmentInvitation(ctx.organization.id, ctx.user.id, { personId: input.personId, process: input.process });
        return { ...assignments, invitation };
      }),
    mine: protectedProcedure.query(async ({ ctx }) => listUserAssignments(ctx.user)),
    session: protectedProcedure
      .input(z.object({ assignmentId: z.number().int().positive() }))
      .query(async ({ ctx, input }) => getAssignmentSession(input.assignmentId, ctx.user, ctx.organization?.id)),
    acceptConsent: protectedProcedure
      .input(z.object({ assignmentId: z.number().int().positive(), documentVersion: z.string().min(1).max(50) }))
      .mutation(async ({ ctx, input }) => acceptConsent(input.assignmentId, input.documentVersion, ctx.user, ctx.organization?.id)),
    saveResponse: protectedProcedure
      .input(z.object({ assignmentId: z.number().int().positive(), itemId: z.number().int().positive(), value: z.number().min(0).max(5) }))
      .mutation(async ({ ctx, input }) => saveItemResponse(input.assignmentId, input.itemId, input.value, ctx.user, ctx.organization?.id)),
    complete: protectedProcedure
      .input(z.object({ assignmentId: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => completeAssignment(input.assignmentId, ctx.user, ctx.organization?.id)),
    result: protectedProcedure
      .input(z.object({ assignmentId: z.number().int().positive() }))
      .query(async ({ ctx, input }) => {
        const result = await getEvaluationResult(input.assignmentId, ctx.user, ctx.organization?.id);
        if (!result) throw new TRPCError({ code: "NOT_FOUND", message: "El resultado aún no está disponible." });
        return result;
      }),
  }),
  dashboard: router({
    overview: adminProcedure.query(async ({ ctx }) => getAdminDashboard(ctx.organization.id)),
  }),
});

